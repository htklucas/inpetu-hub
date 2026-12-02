/**
 * Área do Gestor (login restrito): fila de aprovação, espaços, visitas, solicitantes, relatórios e chamados. Carregada sob demanda (React.lazy).
 */
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, History, Pencil, Plus, Upload, X } from 'lucide-react';
import { type Arte, type Espaco } from '../../config/espacos';
import { type AbaGestor } from './abas';
import { type AvisoAcao, AvisoDaAcao, ListaHistorico, LoginCard, Modal, ModalChamado, ModalStatus } from '../compartilhado';
import { CONTAS_DEMO, PRESTADORES } from '../../domain/dados';
import { BASE_RELATORIOS, MOTIVOS_RESERVA, MOTIVOS_VISITA, RECURSOS_ESPACO, STATUS_CHAMADO, TIPOS_ESPACO, TIPOS_SOLICITANTE } from '../../domain/dadosAreas';
import { FotoEspaco } from '../../ui/FotoEspaco';
import { useAvisoTemporario, useLoja } from '../../state/loja';
import { acimaDaCapacidade, emailNorm, faixa, fmtData, hoje, nomeDoEspaco, nomeDoPrestador, plural, somarDias, validarEmail } from '../../domain/regras';
import { calcularRelatorio, confirmadasNoMes, conflitoAgenda, contatoDe, DIAS_CURTOS, diaSemana, empresaOuVisitante, type FiltroRelatorio, fmtDataCurta, fmtHoras, formatarTelefone, itensDaSemana, segundaDa, temConflito, tituloSemana, validarNome, validarObrigatorio, validarTelefone } from '../../domain/regrasAreas';
import { type Chamado, type RefHistorico, type Reserva, type Solicitante, type StatusChamado, type TipoSolicitante, type Visita } from '../../domain/tipos';
import { Botao, CampoTexto, Chip, EstadoVazio, Pagina, Tag, TagStatus } from '../../ui/componentes';
import { CampoSelect, CampoTextarea, type Erros, focarPrimeiroErro, soComMensagem } from '../../ui/componentesAreas';

function Interruptor({ marcado, onMudar, rotulo, id }: { marcado: boolean; onMudar: (v: boolean) => void; rotulo: string; id?: string }) {
  return (
    <button type="button" role="switch" id={id} aria-checked={marcado} aria-label={rotulo} className="ip-switch" onClick={() => onMudar(!marcado)}>
      <span className="ip-switch-knob" />
    </button>
  );
}

function Indicador({ rotulo, valor, detalhe }: { rotulo: string; valor: string | number; detalhe?: string }) {
  return (
    <div className="ip-card p-5">
      <p className="text-xs font-medium text-ip-muted">{rotulo}</p>
      <p className="mt-1 text-3xl font-bold">{valor}</p>
      {detalhe && <p className="ip-t13 mt-1 text-ip-muted">{detalhe}</p>}
    </div>
  );
}

export function GestorLogin({ onSucesso }: { onSucesso: () => void }) {
  return (
    <LoginCard
      perfil="gestor"
      titulo="Área do gestor"
      subtitulo="Acesso restrito ao perfil Gestor do Hub."
      contas={CONTAS_DEMO.gestor.map((c) => ({ rotulo: c.nome, email: c.email, senha: c.senha }))}
      onSucesso={onSucesso}
    />
  );
}

/* ── Modais compartilhados ──────────────────────────────────────────────────── */

/** G2c–h e G4c–h: recusa com justificativa obrigatória. */
function ModalRecusa({
  aberto,
  titulo,
  linha1,
  linha2,
  motivos,
  nota,
  sugerido,
  onConfirmar,
  onFechar,
}: {
  aberto: boolean;
  titulo: string;
  linha1: string;
  linha2: string;
  motivos: { rotulo: string; texto: string }[];
  nota: string;
  sugerido?: { rotulo: string; texto: string };
  onConfirmar: (justificativa: string) => void;
  onFechar: () => void;
}) {
  const [texto, setTexto] = useState('');
  const [motivo, setMotivo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    if (!aberto) return;
    setTexto(sugerido ? sugerido.texto : '');
    setMotivo(sugerido ? sugerido.rotulo : null);
    setErro(null);
  }, [aberto]);

  const confirmar = () => {
    const e = texto.trim().length >= 10 ? null : 'Informe a justificativa da recusa (mínimo 10 caracteres).';
    setErro(e);
    if (e) focarPrimeiroErro(['justificativa'], { justificativa: e });
    else onConfirmar(texto.trim());
  };

  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onFechar}>
      <div className="ip-caixa">
        <p className="text-sm font-semibold">{linha1}</p>
        <p className="ip-t13 mt-1 text-ip-muted">{linha2}</p>
      </div>
      <p className="mt-5 text-xs font-medium text-ip-muted">Motivos frequentes</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {motivos.map((m) => (
          <Chip
            key={m.rotulo}
            ativo={motivo === m.rotulo}
            onClick={() => {
              setMotivo(m.rotulo);
              setTexto(m.texto);
              setErro(null);
            }}
          >
            {m.rotulo}
          </Chip>
        ))}
      </div>
      <CampoTextarea
        id="justificativa"
        rotulo="Justificativa (obrigatória)"
        valor={texto}
        onMudar={(v) => {
          setTexto(v);
          if (erro) setErro(null);
        }}
        erro={erro}
        linhas={4}
        className="mt-5"
      />
      <p className="ip-t13 mt-3 text-ip-muted">{nota}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Botao variante="secundario" onClick={onFechar}>
          Cancelar
        </Botao>
        <Botao onClick={confirmar}>Confirmar recusa</Botao>
      </div>
    </Modal>
  );
}

function ModalHistorico({ aberto, titulo, tipoRef, refId, onFechar }: { aberto: boolean; titulo: string; tipoRef: RefHistorico; refId: string; onFechar: () => void }) {
  const { estado } = useLoja();
  const itens = estado.historico.filter((h) => h.ref === tipoRef && h.refId === refId).sort((a, b) => a.quando.localeCompare(b.quando) || a.id.localeCompare(b.id));
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onFechar} largura={560}>
      <ListaHistorico itens={itens} />
      <p className="ip-t13 mt-5 text-ip-muted">O histórico é mantido por, no mínimo, 12 meses.</p>
      <div className="mt-5 flex justify-end">
        <Botao variante="secundario" onClick={onFechar}>
          Fechar
        </Botao>
      </div>
    </Modal>
  );
}

/* ── G2 · Fila de aprovação ─────────────────────────────────────────────────── */

function GestorFila() {
  const { estado, despachar } = useLoja();
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();
  const [recusando, setRecusando] = useState<Reserva | null>(null);
  const [verHistorico, setVerHistorico] = useState<Reserva | null>(null);
  const [visao, setVisao] = useState<'fila' | 'todas'>('fila');

  const pendentes = estado.reservas.filter((r) => r.status === 'Pendente').length;
  const ativos = estado.espacos.filter((x) => x.ativo).length;
  const lista = useMemo(() => {
    const base = visao === 'todas' ? estado.reservas : estado.reservas.filter((r) => r.status === 'Pendente' || r.confirmadaNaSessao || r.status === 'Recusada');
    return [...base].sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
  }, [estado.reservas, visao]);

  const aprovar = (r: Reserva) => {
    const nome = nomeDoEspaco(estado, r.espacoId);
    // Revalida o conflito na aprovação: a faixa pode ter sido ocupada por uma reserva confirmada depois do pedido.
    const bloco = temConflito(estado, { espacoId: r.espacoId, data: r.data, inicio: r.inicio, fim: r.fim }, { ignorarId: r.id, somenteConfirmados: true });
    if (bloco) {
      mostrar({
        tom: 'erro',
        titulo: 'Conflito de horário',
        texto: `A ${nome} já tem ${bloco.origem === 'reuniao' ? 'uma reunião interna' : 'uma reserva confirmada'} nesta faixa. Recuse esta solicitação.`,
      });
      return;
    }
    despachar({ tipo: 'reserva/decidir', id: r.id, decisao: 'Confirmada' });
    mostrar({
      tom: 'ok',
      titulo: 'Reserva confirmada',
      texto: `A ${nome} foi reservada para ${fmtData(r.data)}, ${faixa(r.inicio, r.fim)}. O solicitante será avisado por e-mail.`,
    });
  };

  const recusar = (justificativa: string) => {
    if (!recusando) return;
    const nome = nomeDoEspaco(estado, recusando.espacoId);
    despachar({ tipo: 'reserva/decidir', id: recusando.id, decisao: 'Recusada', motivo: justificativa });
    mostrar({ tom: 'erro', titulo: 'Solicitação recusada', texto: `A reserva da ${nome} foi recusada. O solicitante receberá a justificativa por e-mail.` });
    setRecusando(null);
  };

  const esp = recusando ? estado.espacos.find((x) => x.id === recusando.espacoId) : undefined;
  const sugerido =
    recusando && esp && acimaDaCapacidade(esp, recusando.participantes)
      ? {
          rotulo: 'Capacidade insuficiente',
          texto: `Capacidade insuficiente: a ${esp.nome} comporta até ${esp.capacidade} pessoas e a solicitação é para ${recusando.participantes} participantes.`,
        }
      : undefined;

  return (
    <Pagina titulo="Fila de aprovação" subtitulo="Reservas e visitas aguardando decisão do Gestor do Hub. Só chegam aqui solicitações sem conflito de horário.">
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Indicador rotulo="Pendentes" valor={pendentes} />
        <Indicador rotulo="Confirmadas no mês" valor={confirmadasNoMes(estado)} />
        <Indicador rotulo="Espaços ativos" valor={ativos} />
      </div>

      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="ip-h2">Reservas de espaço</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Exibir">
          <Chip ativo={visao === 'fila'} onClick={() => setVisao('fila')}>
            Fila e decisões de hoje
          </Chip>
          <Chip ativo={visao === 'todas'} onClick={() => setVisao('todas')}>
            Todas as reservas
          </Chip>
        </div>
      </div>

      {lista.length === 0 ? (
        <EstadoVazio titulo="Nenhuma solicitação pendente" texto="Quando alguém pedir um espaço, a reserva aparece aqui para decisão." />
      ) : (
        <ul className="flex flex-col gap-3">
          {lista.map((r) => {
            const e = estado.espacos.find((x) => x.id === r.espacoId);
            const acima = acimaDaCapacidade(e, r.participantes);
            return (
              <li key={r.id}>
                <article className="ip-card p-4 sm:p-5" aria-label={`Reserva ${r.id}`}>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
                    <div className="min-w-0 lg:w-56 lg:shrink-0">
                      <h3 className="text-base font-bold">{e ? e.nome : 'Espaço removido'}</h3>
                      <p className="ip-t13 mt-0.5 text-ip-muted">Capacidade: {e ? e.capacidade : '—'} pessoas</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{r.nome}</p>
                      <p className="ip-t13 mt-0.5 text-ip-muted">
                        {empresaOuVisitante(r.empresa)} · {r.tipo}
                      </p>
                      <p className="ip-t13 mt-1">{r.finalidade}</p>
                      {r.aceite && (
                        <p className="ip-t13 mt-1 text-ip-muted">Aceite dos Termos de Uso e ciência da Política: {new Date(r.aceite.aceitoEm).toLocaleString('pt-BR')}</p>
                      )}
                    </div>
                    <div className="lg:w-60 lg:shrink-0">
                      <p className="text-sm font-semibold">{fmtData(r.data)}</p>
                      <p className="ip-t13 mt-0.5 text-ip-muted">{faixa(r.inicio, r.fim)}</p>
                      <p className={`ip-t13 mt-0.5 ${acima ? 'font-medium text-ip-warn' : 'text-ip-muted'}`}>
                        {r.participantes} participantes{acima ? ' (acima da capacidade)' : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                      {r.status === 'Pendente' ? (
                        <>
                          <Botao variante="secundario" onClick={() => setRecusando(r)} ariaLabel={`Recusar reserva de ${r.nome}`}>
                            Recusar
                          </Botao>
                          <Botao onClick={() => aprovar(r)} ariaLabel={`Aprovar reserva de ${r.nome}`}>
                            Aprovar
                          </Botao>
                        </>
                      ) : (
                        <>
                          <TagStatus status={r.status} />
                          <Botao variante="fantasma" pequeno onClick={() => setVerHistorico(r)} ariaLabel={`Histórico da reserva ${r.id}`}>
                            <History size={16} aria-hidden="true" />
                            Histórico
                          </Botao>
                        </>
                      )}
                    </div>
                  </div>
                  {r.status === 'Recusada' && r.motivoRecusa && <p className="ip-t13 mt-3 text-ip-bad">Justificativa: {r.motivoRecusa}</p>}
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <ModalRecusa
        aberto={recusando !== null}
        titulo="Recusar solicitação"
        linha1={recusando ? `${nomeDoEspaco(estado, recusando.espacoId)} · ${fmtData(recusando.data)}, ${faixa(recusando.inicio, recusando.fim)}` : ''}
        linha2={recusando ? `${recusando.nome} · ${empresaOuVisitante(recusando.empresa)} · ${recusando.participantes} participantes` : ''}
        motivos={MOTIVOS_RESERVA}
        nota="O texto será enviado ao solicitante e fica registrado no histórico da reserva."
        sugerido={sugerido}
        onConfirmar={recusar}
        onFechar={() => setRecusando(null)}
      />
      <ModalHistorico aberto={verHistorico !== null} titulo={verHistorico ? `Histórico da reserva ${verHistorico.id}` : 'Histórico'} tipoRef="reserva" refId={verHistorico ? verHistorico.id : ''} onFechar={() => setVerHistorico(null)} />
    </Pagina>
  );
}

/* ── G3 · Cadastro de espaço ────────────────────────────────────────────────── */

interface FormEspaco {
  nome: string;
  tipo: string;
  capacidade: string;
  descricao: string;
  recursos: string[];
  ativo: boolean;
  fotos: string[];
}

function EspacoFormulario({ espaco, onCancelar, onSalvo }: { espaco: Espaco | null; onCancelar: () => void; onSalvo: (nome: string, novo: boolean) => void }) {
  const { estado, despachar } = useLoja();
  const [f, setF] = useState<FormEspaco>(
    espaco
      ? { nome: espaco.nome, tipo: espaco.tipo, capacidade: String(espaco.capacidade), descricao: espaco.descricao, recursos: espaco.recursos, ativo: espaco.ativo, fotos: espaco.fotos }
      : { nome: '', tipo: '', capacidade: '', descricao: '', recursos: [], ativo: true, fotos: [] },
  );
  const [erros, setErros] = useState<Erros>({});
  const entrada = useRef<HTMLInputElement>(null);

  const mudar = <K extends keyof FormEspaco>(campo: K, valor: FormEspaco[K]) => {
    setF((x) => ({ ...x, [campo]: valor }));
    if (erros[campo as string]) setErros((e) => ({ ...e, [campo as string]: '' }));
  };
  const alternarRecurso = (r: string) => mudar('recursos', f.recursos.includes(r) ? f.recursos.filter((x) => x !== r) : [...f.recursos, r]);
  const adicionarArquivos = (lista: FileList | null) => {
    if (!lista || lista.length === 0) return;
    const nomes = Array.from(lista).map((a) => a.name);
    mudar('fotos', [...f.fotos, ...nomes].slice(0, 6));
  };

  const salvar = () => {
    const nome = f.nome.trim();
    const cap = Number(f.capacidade);
    const duplicado = estado.espacos.some((x) => x.id !== (espaco ? espaco.id : '') && x.nome.trim().toLowerCase() === nome.toLowerCase());
    const e = soComMensagem({
      nome: !nome ? 'Informe o nome do espaço.' : duplicado ? 'Já existe um espaço com este nome.' : null,
      tipo: validarObrigatorio(f.tipo, 'Selecione o tipo do espaço.'),
      capacidade: /^\d+$/.test(f.capacidade.trim()) && cap >= 1 && cap <= 1000 ? null : 'Informe a capacidade (de 1 a 1000).',
    });
    setErros(e);
    if (Object.keys(e).length) {
      focarPrimeiroErro(['nome', 'tipo', 'capacidade'], e);
      return;
    }
    const arte: Arte = f.tipo === 'Auditório' ? 'auditorio' : f.tipo === 'Sala de mentoria' ? 'mentoria' : f.tipo === 'Sala de reuniões' ? 'sala' : 'generico';
    despachar({
      tipo: 'espaco/salvar',
      espaco: {
        id: espaco ? espaco.id : undefined,
        nome,
        tipo: f.tipo,
        capacidade: cap,
        descricao: f.descricao.trim(),
        recursos: f.recursos,
        ativo: f.ativo,
        arte: espaco ? espaco.arte : arte,
        foto: espaco ? espaco.foto : undefined,
        fotos: f.fotos,
      },
    });
    onSalvo(nome, !espaco);
  };

  const tipos = TIPOS_ESPACO.includes(f.tipo) || !f.tipo ? TIPOS_ESPACO : [...TIPOS_ESPACO, f.tipo];

  return (
    <Pagina titulo={espaco ? 'Editar espaço físico' : 'Cadastrar espaço físico'} subtitulo="Informe os dados do espaço. Ele só recebe reservas enquanto estiver ativo.">
      <form
        noValidate
        className="ip-card flex flex-col gap-6 p-4 sm:p-6"
        onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
          ev.preventDefault();
          salvar();
        }}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <CampoTexto id="nome" rotulo="Nome do espaço" obrigatorio valor={f.nome} onMudar={(v) => mudar('nome', v)} erro={erros.nome} />
          <CampoSelect id="tipo" rotulo="Tipo" obrigatorio valor={f.tipo} onMudar={(v) => mudar('tipo', v)} opcoes={tipos} vazio="Selecione" erro={erros.tipo} />
          <CampoTexto id="capacidade" rotulo="Capacidade máxima" obrigatorio valor={f.capacidade} onMudar={(v) => mudar('capacidade', v.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" erro={erros.capacidade} />
        </div>
        <CampoTextarea id="descricao" rotulo="Descrição" opcional valor={f.descricao} onMudar={(v) => mudar('descricao', v)} linhas={3} />

        <div>
          <p className="mb-1.5 text-xs font-medium text-ip-muted" id="fotos-rotulo">
            Fotos
          </p>
          <div
            className="ip-dropzone"
            aria-labelledby="fotos-rotulo"
            onDragOver={(ev: { preventDefault: () => void }) => ev.preventDefault()}
            onDrop={(ev: { preventDefault: () => void; dataTransfer: DataTransfer }) => {
              ev.preventDefault();
              adicionarArquivos(ev.dataTransfer.files);
            }}
          >
            <Upload size={22} className="text-ip-muted" aria-hidden="true" />
            <p className="text-sm text-ip-muted">Arraste as fotos aqui ou selecione do computador</p>
            <input
              ref={entrada}
              id="fotos-arquivos"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-label="Selecionar arquivos de foto"
              onChange={(ev: React.ChangeEvent<HTMLInputElement>) => {
                adicionarArquivos(ev.target.files);
                ev.target.value = '';
              }}
            />
            <Botao variante="secundario" onClick={() => entrada.current?.click()}>
              Selecionar fotos
            </Botao>
            {f.fotos.length > 0 && (
              <ul className="flex flex-wrap justify-center gap-2" aria-label="Fotos selecionadas">
                {f.fotos.map((n, i) => (
                  <li key={`${n}-${i}`} className="ip-tag ip-tag-info">
                    {n}
                    <button type="button" className="ml-1 inline-flex border-0 bg-transparent p-0 text-ip-primary" aria-label={`Remover ${n}`} onClick={() => mudar('fotos', f.fotos.filter((_, j) => j !== i))}>
                      <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-ip-muted" id="recursos-rotulo">
            Equipamentos e recursos
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="recursos-rotulo">
            {[...RECURSOS_ESPACO, ...f.recursos.filter((r) => !RECURSOS_ESPACO.includes(r))].map((r) => (
              <Chip key={r} ativo={f.recursos.includes(r)} onClick={() => alternarRecurso(r)}>
                {f.recursos.includes(r) ? '✓' : '+'} {r}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Interruptor id="espaco-ativo" marcado={f.ativo} onMudar={(v) => mudar('ativo', v)} rotulo="Espaço ativo" />
          <label htmlFor="espaco-ativo" className="text-sm">
            Espaço ativo (inativar mantém o histórico para relatórios)
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <Botao variante="secundario" onClick={onCancelar}>
            Cancelar
          </Botao>
          <Botao tipo="submit">Salvar espaço</Botao>
        </div>
      </form>
    </Pagina>
  );
}

function GestorEspacos() {
  const { estado, despachar } = useLoja();
  const [modo, setModo] = useState<'lista' | 'form'>('lista');
  const [editando, setEditando] = useState<Espaco | null>(null);
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();

  if (modo === 'form') {
    return (
      <EspacoFormulario
        espaco={editando}
        onCancelar={() => setModo('lista')}
        onSalvo={(nome, novo) => {
          setModo('lista');
          mostrar({ tom: 'ok', titulo: novo ? 'Espaço cadastrado' : 'Espaço atualizado', texto: `${nome} foi salvo.` });
        }}
      />
    );
  }

  const alternarAtivo = (x: Espaco) => {
    despachar({ tipo: 'espaco/ativo', id: x.id, ativo: !x.ativo });
    mostrar(
      x.ativo
        ? { tom: 'aviso', titulo: 'Espaço inativado', texto: `${x.nome} não recebe novas reservas; reservas e relatórios anteriores foram mantidos.` }
        : { tom: 'ok', titulo: 'Espaço ativado', texto: `${x.nome} volta a receber reservas.` },
    );
  };

  return (
    <Pagina
      titulo="Espaços"
      subtitulo="Cadastre e edite os espaços físicos do hub. Espaço inativo aparece como Indisponível e mantém o histórico."
      acao={
        <Botao
          onClick={() => {
            setEditando(null);
            setModo('form');
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Cadastrar espaço
        </Botao>
      }
    >
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />
      <ul className="flex flex-col gap-3">
        {estado.espacos.map((x) => (
          <li key={x.id}>
            <article className="ip-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="ip-foto">
                <FotoEspaco espaco={x} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-bold">{x.nome}</h2>
                  <Tag tom={x.ativo ? 'ok' : 'neutro'}>{x.ativo ? 'Ativo' : 'Inativo'}</Tag>
                </div>
                <p className="ip-t13 mt-1 font-medium text-ip-muted">
                  Capacidade: {x.capacidade} pessoas · {x.tipo}
                </p>
                {x.mobiliario && x.mobiliario.length > 0 && <p className="ip-t13 mt-1 text-ip-muted">{x.mobiliario.join(' · ')}</p>}
                <p className="ip-t13 mt-1 text-ip-muted">{x.recursos.length ? x.recursos.join(' · ') : 'Sem recursos cadastrados'}</p>
                {x.descricao && <p className="ip-t13 mt-1">{x.descricao}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:shrink-0">
                <div className="flex items-center gap-2">
                  <Interruptor id={`ativo-${x.id}`} marcado={x.ativo} onMudar={() => alternarAtivo(x)} rotulo={`Espaço ${x.nome} ativo`} />
                  <label htmlFor={`ativo-${x.id}`} className="text-sm">
                    Ativo
                  </label>
                </div>
                <Botao
                  variante="secundario"
                  onClick={() => {
                    setEditando(x);
                    setModo('form');
                  }}
                  ariaLabel={`Editar ${x.nome}`}
                >
                  <Pencil size={16} aria-hidden="true" />
                  Editar
                </Botao>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Pagina>
  );
}

/* ── G4 · Agenda de visitas técnicas ────────────────────────────────────────── */

function GestorVisitas() {
  const { estado, despachar } = useLoja();
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();
  const [recusando, setRecusando] = useState<Visita | null>(null);
  const [verHistorico, setVerHistorico] = useState<Visita | null>(null);
  const [visao, setVisao] = useState<'fila' | 'todas'>('fila');
  const [semana, setSemana] = useState<string>(() => {
    const primeira = estado.visitas.filter((v) => v.status === 'Pendente').sort((a, b) => a.data.localeCompare(b.data))[0];
    return segundaDa(primeira ? primeira.data : hoje());
  });

  const lista = useMemo(() => {
    const base = visao === 'todas' ? estado.visitas : estado.visitas.filter((v) => v.status === 'Pendente' || v.confirmadaNaSessao || v.status === 'Recusada');
    return [...base].sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
  }, [estado.visitas, visao]);
  const agenda = useMemo(() => itensDaSemana(estado, semana), [estado.reunioes, estado.reservas, estado.visitas, estado.espacos, semana]);
  const nomeCurto = (v: Visita) => v.instituicao.split(' · ')[0];

  const aprovar = (v: Visita) => {
    const conflito = conflitoAgenda(estado, v);
    if (conflito) {
      mostrar({
        tom: 'erro',
        titulo: 'Conflito de agenda',
        texto: `A visita de ${v.instituicao} sobrepõe ${conflito.item} (${faixa(conflito.inicio, conflito.fim)}). Recuse a visita ou libere a agenda antes de aprovar.`,
      });
      return;
    }
    despachar({ tipo: 'visita/decidir', id: v.id, decisao: 'Confirmada' });
    setSemana(segundaDa(v.data));
    mostrar({
      tom: 'ok',
      titulo: 'Visita aprovada',
      texto: `A visita da ${nomeCurto(v)} (${fmtData(v.data)}, ${faixa(v.inicio, v.fim)}) foi adicionada à agenda, sem conflito com reuniões internas.`,
    });
  };

  const recusar = (justificativa: string) => {
    if (!recusando) return;
    despachar({ tipo: 'visita/decidir', id: recusando.id, decisao: 'Recusada', motivo: justificativa });
    mostrar({ tom: 'erro', titulo: 'Visita recusada', texto: `A visita de ${recusando.instituicao} foi recusada. O solicitante receberá a justificativa por e-mail.` });
    setRecusando(null);
  };

  return (
    <Pagina titulo="Agenda de visitas técnicas" subtitulo="Solicitações exigem antecedência mínima de 3 dias úteis. Ao aprovar, a visita entra na agenda ao lado.">
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />
      <div className="ip-cols">
        <section className="ip-main" aria-labelledby="h-visitas">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="h-visitas" className="ip-h2">
              Solicitações de visita
            </h2>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Exibir">
              <Chip ativo={visao === 'fila'} onClick={() => setVisao('fila')}>
                Fila e decisões de hoje
              </Chip>
              <Chip ativo={visao === 'todas'} onClick={() => setVisao('todas')}>
                Todas as visitas
              </Chip>
            </div>
          </div>
          {lista.length === 0 ? (
            <EstadoVazio titulo="Nenhuma visita pendente" texto="Os pedidos feitos pelo formulário de visita técnica aparecem aqui." />
          ) : (
            <ul className="flex flex-col gap-3">
              {lista.map((v) => (
                <li key={v.id}>
                  <article className="ip-card p-4 sm:p-5" aria-label={`Visita ${v.id}`}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold">{v.instituicao}</h3>
                        <p className="ip-t13 mt-0.5 text-ip-muted">{v.objetivo}</p>
                        <p className="ip-t13 mt-2 font-medium">
                          {fmtData(v.data)} · {faixa(v.inicio, v.fim)} · {plural(v.visitantes, 'visitante', 'visitantes')}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        {v.status === 'Pendente' ? (
                          <>
                            <Botao variante="secundario" onClick={() => setRecusando(v)} ariaLabel={`Recusar visita de ${v.instituicao}`}>
                              Recusar
                            </Botao>
                            <Botao onClick={() => aprovar(v)} ariaLabel={`Aprovar visita de ${v.instituicao}`}>
                              Aprovar
                            </Botao>
                          </>
                        ) : (
                          <>
                            <TagStatus status={v.status} />
                            <Botao variante="fantasma" pequeno onClick={() => setVerHistorico(v)} ariaLabel={`Histórico da visita ${v.id}`}>
                              <History size={16} aria-hidden="true" />
                              Histórico
                            </Botao>
                          </>
                        )}
                      </div>
                    </div>
                    {v.status === 'Recusada' && v.motivoRecusa && <p className="ip-t13 mt-3 text-ip-bad">Justificativa: {v.motivoRecusa}</p>}
                  </article>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="ip-aside" aria-labelledby="h-agenda">
          <div className="ip-card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="h-agenda" className="ip-h2" aria-live="polite">
                Agenda da semana ({tituloSemana(semana)})
              </h2>
              <div className="flex shrink-0">
                <button type="button" className="ip-iconbtn text-ip-muted" aria-label="Semana anterior" onClick={() => setSemana(somarDias(semana, -7))}>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button type="button" className="ip-iconbtn text-ip-muted" aria-label="Próxima semana" onClick={() => setSemana(somarDias(semana, 7))}>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
            {agenda.length === 0 ? (
              <p className="mt-4 text-sm text-ip-muted">Nenhum compromisso nesta semana.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2">
                {agenda.map((i) => (
                  <li key={i.id} className={`ip-agenda ip-agenda-${i.tipo} ${i.pendente ? 'ip-agenda-pendente' : ''}`}>
                    <p className="text-xs font-semibold text-ip-muted">
                      {DIAS_CURTOS[diaSemana(i.data)]} {fmtDataCurta(i.data)} · {faixa(i.inicio, i.fim)}
                    </p>
                    <p className="text-sm font-semibold">
                      {i.titulo}
                      {i.tipo !== 'reuniao' && i.pendente ? ' (pendente)' : ''}
                      {i.tipo === 'visita' && !i.pendente ? ' (confirmada)' : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="ip-t13 mt-4 text-ip-muted">Reuniões internas aparecem na agenda para evitar sobreposição com as visitas.</p>
          </div>
        </aside>
      </div>

      <ModalRecusa
        aberto={recusando !== null}
        titulo="Recusar visita técnica"
        linha1={recusando ? `${recusando.instituicao} · ${fmtData(recusando.data)}, ${faixa(recusando.inicio, recusando.fim)}` : ''}
        linha2={recusando ? `${plural(recusando.visitantes, 'visitante', 'visitantes')} · ${recusando.objetivo}` : ''}
        motivos={MOTIVOS_VISITA}
        nota="O texto será enviado ao solicitante e fica registrado no histórico da visita."
        onConfirmar={recusar}
        onFechar={() => setRecusando(null)}
      />
      <ModalHistorico aberto={verHistorico !== null} titulo={verHistorico ? `Histórico da visita ${verHistorico.id}` : 'Histórico'} tipoRef="visita" refId={verHistorico ? verHistorico.id : ''} onFechar={() => setVerHistorico(null)} />
    </Pagina>
  );
}

/* ── G5 · Solicitantes e empresas (+ G5b · Cadastrar solicitante) ───────────── */

interface FormSolicitante {
  nome: string;
  tipo: string;
  email: string;
  telefone: string;
  empresa: string;
}

function SolicitanteFormulario({ solicitante, onCancelar, onSalvo }: { solicitante: Solicitante | null; onCancelar: () => void; onSalvo: (nome: string, novo: boolean) => void }) {
  const { estado, despachar } = useLoja();
  const [f, setF] = useState<FormSolicitante>(
    solicitante
      ? { nome: solicitante.nome, tipo: solicitante.tipo, email: solicitante.email, telefone: formatarTelefone(solicitante.telefone), empresa: solicitante.empresa }
      : { nome: '', tipo: '', email: '', telefone: '', empresa: '' },
  );
  const [erros, setErros] = useState<Erros>({});
  const mudar = (campo: keyof FormSolicitante, valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
  };

  const salvar = () => {
    const email = emailNorm(f.email);
    const duplicado = estado.solicitantes.some((s) => s.id !== (solicitante ? solicitante.id : '') && s.email === email);
    const e = soComMensagem({
      nome: validarNome(f.nome),
      tipo: validarObrigatorio(f.tipo, 'Selecione o tipo de solicitante.'),
      email: validarEmail(f.email) ?? (duplicado ? 'Este e-mail já está cadastrado.' : null),
      telefone: validarTelefone(f.telefone),
    });
    setErros(e);
    if (Object.keys(e).length) {
      focarPrimeiroErro(['nome', 'tipo', 'email', 'telefone', 'empresa'], e);
      return;
    }
    despachar({
      tipo: 'solicitante/salvar',
      dados: { id: solicitante ? solicitante.id : undefined, nome: f.nome.trim(), tipo: f.tipo as TipoSolicitante, email, telefone: f.telefone, empresa: f.empresa.trim() },
    });
    onSalvo(f.nome.trim(), !solicitante);
  };

  return (
    <Pagina titulo={solicitante ? 'Editar solicitante' : 'Cadastrar solicitante'} subtitulo="Os dados de contato e a empresa vinculada permitem relacionar reservas e chamados.">
      <form
        noValidate
        className="ip-card flex flex-col gap-5 p-4 sm:p-6"
        onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
          ev.preventDefault();
          salvar();
        }}
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <CampoTexto id="nome" rotulo="Nome completo" obrigatorio valor={f.nome} onMudar={(v) => mudar('nome', v)} erro={erros.nome} />
          <CampoSelect id="tipo" rotulo="Tipo de solicitante" obrigatorio valor={f.tipo} onMudar={(v) => mudar('tipo', v)} opcoes={TIPOS_SOLICITANTE} vazio="Selecione" erro={erros.tipo} />
          <CampoTexto id="email" rotulo="E-mail" tipo="email" obrigatorio valor={f.email} onMudar={(v) => mudar('email', v)} erro={erros.email} placeholder="nome@empresa.com.br" />
          <CampoTexto id="telefone" rotulo="Telefone" obrigatorio valor={f.telefone} onMudar={(v) => mudar('telefone', v)} mascara={formatarTelefone} erro={erros.telefone} placeholder="(48) 99999-0000" inputMode="tel" />
          <CampoTexto id="empresa" rotulo="Empresa / Startup" valor={f.empresa} onMudar={(v) => mudar('empresa', v)} dica="Opcional para visitantes e instituições." />
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <Botao variante="secundario" onClick={onCancelar}>
            Cancelar
          </Botao>
          <Botao tipo="submit">Salvar solicitante</Botao>
        </div>
      </form>
    </Pagina>
  );
}

function GestorSolicitantes() {
  const { estado } = useLoja();
  const [modo, setModo] = useState<'lista' | 'form'>('lista');
  const [editando, setEditando] = useState<Solicitante | null>(null);
  const [busca, setBusca] = useState('');
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();

  if (modo === 'form') {
    return (
      <SolicitanteFormulario
        solicitante={editando}
        onCancelar={() => setModo('lista')}
        onSalvo={(nome, novo) => {
          setModo('lista');
          mostrar({ tom: 'ok', titulo: novo ? 'Solicitante cadastrado' : 'Solicitante atualizado', texto: `${nome} foi salvo.` });
        }}
      />
    );
  }

  const termo = busca.trim().toLowerCase();
  const lista = estado.solicitantes.filter((s) => !termo || `${s.nome} ${s.email} ${s.empresa}`.toLowerCase().includes(termo));

  return (
    <Pagina
      titulo="Solicitantes e empresas"
      subtitulo="Empreendedores, residentes, visitantes e instituições, vinculados à empresa/startup."
      acao={
        <Botao
          onClick={() => {
            setEditando(null);
            setModo('form');
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Novo solicitante
        </Botao>
      }
    >
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />
      <CampoTexto id="busca-solicitante" rotulo="Buscar por nome, e-mail ou empresa" valor={busca} onMudar={setBusca} className="mb-4 max-w-md" />
      <div className="ip-card relative overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm" style={{ minWidth: 640 }}>
          <caption className="sr-only">Solicitantes cadastrados</caption>
          <thead>
            <tr className="border-b border-ip-line text-xs text-ip-muted">
              <th scope="col" className="px-4 py-3 font-semibold">
                Nome
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Tipo
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Empresa / Startup
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Contato
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {lista.map((s) => (
              <tr key={s.id} className="border-b border-ip-line last:border-b-0">
                <td className="px-4 py-3 font-semibold">{s.nome}</td>
                <td className="px-4 py-3">{s.tipo}</td>
                <td className="px-4 py-3">{s.empresa || '—'}</td>
                <td className="px-4 py-3 text-ip-muted">
                  {contatoDe(s.email, s.telefone)}
                </td>
                <td className="px-4 py-2 text-right">
                  <Botao
                    variante="secundario"
                    pequeno
                    onClick={() => {
                      setEditando(s);
                      setModo('form');
                    }}
                    ariaLabel={`Editar ${s.nome}`}
                  >
                    Editar
                  </Botao>
                </td>
              </tr>
            ))}
            {lista.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ip-muted">
                  Nenhum solicitante encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Pagina>
  );
}

/* ── G6 · Relatórios de uso ─────────────────────────────────────────────────── */

function GestorRelatorios() {
  const { estado } = useLoja();
  const mesAtual = hoje().slice(0, 7);
  const [filtro, setFiltro] = useState<FiltroRelatorio>({ de: mesAtual, ate: mesAtual, espacoId: 'todos' });
  const rotuloMes = (mes: string) => (BASE_RELATORIOS.meses.find((m) => m.mes === mes)?.rotulo ?? mes).replace('*', '');
  const opcoesMes = BASE_RELATORIOS.meses.map((m) => ({ valor: m.mes, rotulo: m.rotulo.replace('*', '') }));

  const rel = useMemo(() => calcularRelatorio(estado, filtro), [estado.reservas, estado.visitas, estado.chamados, estado.espacos, filtro]);
  const todos = useMemo(() => calcularRelatorio(estado, { de: '0000-00', ate: '9999-99', espacoId: 'todos' }), [estado.reservas, estado.visitas, estado.chamados, estado.espacos]);
  const maximo = Math.max(1, ...rel.ranking.map((x) => x.total));
  const periodo = filtro.de === filtro.ate ? rotuloMes(filtro.de) : `${rotuloMes(filtro.de)} a ${rotuloMes(filtro.ate)}`;

  const mudarDe = (v: string) => setFiltro((f) => ({ ...f, de: v, ate: f.ate < v ? v : f.ate }));
  const mudarAte = (v: string) => setFiltro((f) => ({ ...f, ate: v, de: f.de > v ? v : f.de }));

  return (
    <Pagina titulo="Relatórios de uso" subtitulo="Uso dos espaços e volume de reservas, visitas e chamados para embasar decisões. O histórico fica disponível por no mínimo 12 meses.">
      <section className="ip-card p-4 sm:p-5" aria-label="Filtros">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <CampoSelect id="rel-de" rotulo="Mês inicial" valor={filtro.de} onMudar={mudarDe} opcoes={opcoesMes} />
          <CampoSelect id="rel-ate" rotulo="Mês final" valor={filtro.ate} onMudar={mudarAte} opcoes={opcoesMes} />
          <CampoSelect id="rel-espaco" rotulo="Espaço" valor={filtro.espacoId} onMudar={(v) => setFiltro((f) => ({ ...f, espacoId: v }))} opcoes={[{ valor: 'todos', rotulo: 'Todos os espaços' }, ...estado.espacos.map((x) => ({ valor: x.id, rotulo: x.nome }))]} />
        </div>
      </section>

      <section className="mt-6" aria-labelledby="h-indicadores">
        <h2 id="h-indicadores" className="sr-only">
          Indicadores de {periodo}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Indicador rotulo="Reservas confirmadas" valor={rel.reservas} detalhe={periodo} />
          <Indicador rotulo="Visitas técnicas" valor={rel.visitas} detalhe={periodo} />
          <Indicador rotulo="Chamados abertos" valor={rel.chamados} detalhe={periodo} />
          <Indicador rotulo="Horas reservadas" valor={fmtHoras(rel.horas)} detalhe={periodo} />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ip-card p-4 sm:p-5" aria-labelledby="h-ranking">
          <h2 id="h-ranking" className="ip-h2">
            Espaços mais usados
          </h2>
          <p className="ip-t13 mt-1 text-ip-muted">Reservas confirmadas no período ({periodo})</p>
          <ul className="mt-4 flex flex-col gap-3">
            {rel.ranking.map((x) => (
              <li key={x.id} className="flex items-center gap-3" title={`${x.nome}: ${plural(x.total, 'reserva confirmada', 'reservas confirmadas')}`}>
                <span className="w-32 shrink-0 text-sm sm:w-40">{x.nome}</span>
                <span className="ip-bar-trilho" aria-hidden="true">
                  <span className="ip-bar block" style={{ width: `${(x.total / maximo) * 100}%` }} />
                </span>
                <span className="w-8 shrink-0 text-right text-sm font-semibold">{x.total}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ip-card p-4 sm:p-5" aria-labelledby="h-volume">
          <h2 id="h-volume" className="ip-h2">
            Volume mensal
          </h2>
          <p className="ip-t13 mt-1 text-ip-muted">Solicitações por tipo</p>
          {/* Região rolável com foco: sem isso, quem usa só o teclado não consegue rolar a tabela em telas estreitas. */}
          <div className="relative mt-3 overflow-x-auto" role="region" aria-labelledby="cap-volume" tabIndex={0}>
            <table className="w-full border-collapse text-left text-sm">
              <caption id="cap-volume" className="sr-only">Solicitações por mês e tipo</caption>
              <thead>
                <tr className="border-b border-ip-line text-xs text-ip-muted">
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Mês
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">
                    Reservas
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">
                    Visitas
                  </th>
                  <th scope="col" className="py-2 pl-3 text-right font-semibold">
                    Chamados
                  </th>
                </tr>
              </thead>
              <tbody>
                {todos.meses.map((m) => (
                  <tr key={m.mes} className={`border-b border-ip-line last:border-b-0 ${m.mes >= filtro.de && m.mes <= filtro.ate ? 'bg-ip-soft' : ''}`}>
                    <th scope="row" className="py-2.5 pr-3 pl-2 font-semibold">
                      {m.rotulo}
                    </th>
                    <td className="px-3 py-2.5 text-right">{m.reservas}</td>
                    <td className="px-3 py-2.5 text-right">{m.visitas}</td>
                    <td className="py-2.5 pl-3 pr-2 text-right">{m.chamados}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ip-t13 mt-3 text-ip-muted">* até {fmtData(hoje())}. Linhas em destaque estão no período filtrado.</p>
        </section>
      </div>

      <p className="ip-t13 mt-6 text-ip-muted">
        Dados fictícios para demonstração, somados ao que acontece nesta sessão. No sistema, os números vêm das views vw_uso_espacos e vw_volume_mensal do banco.
      </p>
    </Pagina>
  );
}

/* ── Central de chamados (pedido no briefing; não existe no Figma) ──────────── */

function GestorChamados() {
  const { estado, despachar } = useLoja();
  const [filtro, setFiltro] = useState<'todos' | StatusChamado>('todos');
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();
  const [detalhe, setDetalhe] = useState<number | null>(null);
  const [alterando, setAlterando] = useState<number | null>(null);

  const lista = useMemo(
    () => [...estado.chamados].filter((c) => filtro === 'todos' || c.status === filtro).sort((a, b) => b.numero - a.numero),
    [estado.chamados, filtro],
  );
  const contagem = (s: StatusChamado) => estado.chamados.filter((c) => c.status === s).length;
  const doDetalhe = estado.chamados.find((c) => c.numero === detalhe) ?? null;
  const doStatus = estado.chamados.find((c) => c.numero === alterando) ?? null;

  const encaminhar = (c: Chamado, prestadorId: string) => {
    if (!prestadorId || prestadorId === c.prestadorId) return;
    despachar({ tipo: 'chamado/encaminhar', numero: c.numero, prestadorId });
    mostrar({ tom: 'ok', titulo: 'Chamado encaminhado', texto: `O chamado #${c.numero} foi encaminhado a ${nomeDoPrestador(prestadorId)}. Ele aparece em "Meus chamados" do prestador.` });
  };

  return (
    <Pagina titulo="Chamados" subtitulo="Central de chamados abertos pelos visitantes: filtre por status, encaminhe a um prestador, altere o status e consulte o histórico.">
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
        <Chip ativo={filtro === 'todos'} onClick={() => setFiltro('todos')}>
          Todos ({estado.chamados.length})
        </Chip>
        {STATUS_CHAMADO.map((s) => (
          <Chip key={s} ativo={filtro === s} onClick={() => setFiltro(s)}>
            {s} ({contagem(s)})
          </Chip>
        ))}
      </div>
      {lista.length === 0 ? (
        <EstadoVazio titulo="Nenhum chamado neste filtro" />
      ) : (
        <ul className="flex flex-col gap-3">
          {lista.map((c) => (
            <li key={c.numero}>
              <article className="ip-card p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-base font-bold">
                        #{c.numero} · {c.assunto}
                      </h2>
                      <TagStatus status={c.status} />
                    </div>
                    <p className="ip-t13 mt-1 text-ip-muted">
                      {c.nome}
                      {c.empresa ? ` · ${c.empresa}` : ''} · {c.categoria} · {nomeDoEspaco(estado, c.espacoId)} · aberto em {fmtData(c.abertoEm)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                    <select
                      aria-label={`Encaminhar chamado ${c.numero} a um prestador`}
                      className="ip-input"
                      style={{ width: 'auto', minWidth: 220 }}
                      value={c.prestadorId ?? ''}
                      disabled={c.status === 'Fechado'}
                      onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => encaminhar(c, ev.target.value)}
                    >
                      <option value="" disabled>
                        Encaminhar para…
                      </option>
                      {PRESTADORES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nome} · {p.area}
                        </option>
                      ))}
                    </select>
                    <Botao variante="secundario" onClick={() => setDetalhe(c.numero)} ariaLabel={`Detalhes do chamado ${c.numero}`}>
                      Detalhes
                    </Botao>
                    <Botao variante="secundario" onClick={() => setAlterando(c.numero)} ariaLabel={`Alterar status do chamado ${c.numero}`}>
                      Alterar status
                    </Botao>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
      <ModalStatus
        chamado={doStatus}
        onFechar={() => setAlterando(null)}
        onConfirmar={(status, nota) => {
          if (!doStatus) return;
          despachar({ tipo: 'chamado/status', numero: doStatus.numero, status, nota, autor: 'Gestor' });
          mostrar({ tom: 'ok', titulo: 'Status atualizado', texto: `O chamado #${doStatus.numero} agora está "${status}". O solicitante foi avisado por e-mail.` });
          setAlterando(null);
        }}
      />
      <ModalChamado chamado={doDetalhe} onFechar={() => setDetalhe(null)} />
    </Pagina>
  );
}

/* ── Roteador do Gestor ─────────────────────────────────────────────────────── */

export function AreaGestor({ aba }: { aba: AbaGestor }) {
  switch (aba) {
    case 'espacos':
      return <GestorEspacos />;
    case 'visitas':
      return <GestorVisitas />;
    case 'solicitantes':
      return <GestorSolicitantes />;
    case 'relatorios':
      return <GestorRelatorios />;
    case 'chamados':
      return <GestorChamados />;
    default:
      return <GestorFila />;
  }
}
