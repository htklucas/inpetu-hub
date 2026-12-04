/**
 * Fluxos do visitante: reserva (3 passos), visita técnica e chamado. Carregado sob demanda (React.lazy) quando o visitante abre um deles.
 */
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { type Espaco } from '../../config/espacos';
import { CONTROLADOR, TRATAMENTOS, VERSAO_POLITICA, type IdTratamento } from '../../config/privacidade';
import { DURACAO_VISITA_MIN } from '../../domain/dados';
import { BLOQUEAR_CAPACIDADE, CATEGORIAS_CHAMADO, TIPOS_SOLICITANTE } from '../../domain/dadosAreas';
import { Calendario } from '../../ui/Calendario';
import { FotoEspaco } from '../../ui/FotoEspaco';
import { useLoja } from '../../state/loja';
import { emailNorm, emMin, faixa, fmtData, hoje, nomeDoEspaco, somarDias, somarMin, validarEmail } from '../../domain/regras';
import { antecedenciaOk, faixasOcupadas, formatarTelefone, HORARIOS, horariosLivres, jaPassou, limpar, mascaraData, primeiraDataVisita, proximaDataLivre, temConflito, validarDataBR, validarDataReserva, validarInteiroMin1, validarNome, validarObrigatorio, validarTelefoneOpcional, validarTexto10 } from '../../domain/regrasAreas';
import { type AceiteLegal, type TipoSolicitante } from '../../domain/tipos';
import { Alerta, Botao, CampoTexto, Pagina, TagStatus } from '../../ui/componentes';
import { CampoSelect, CampoTextarea, type Erros, focarPrimeiroErro, soComMensagem } from '../../ui/componentesAreas';
import { type DadosReserva, type RascunhoReserva, type TelaVisitante } from './tipos';

// ── Passos (Stepper) ─────────────────────────────────────────────────────────
function Passos({ atual, itens }: { atual: number; itens: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="Etapas da reserva">
      {itens.map((rotulo, i) => (
        <li key={rotulo} className="flex items-center gap-3" aria-current={i === atual ? 'step' : undefined}>
          <span className={`ip-step ${i <= atual ? 'ip-step-on' : ''}`}>{i < atual ? <Check size={14} aria-hidden="true" /> : i + 1}</span>
          <span className={`text-sm ${i === atual ? 'font-semibold text-ip-ink' : 'font-medium text-ip-muted'}`}>{rotulo}</span>
          {i < itens.length - 1 && <span className="ip-step-line" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

// ── Cartão de espaço (escolha no passo 1) ────────────────────────────────────
function OpcaoEspaco({ espaco, escolhido, onEscolher }: { espaco: Espaco; escolhido: boolean; onEscolher: () => void }) {
  return (
    <button type="button" className="ip-opcao" aria-pressed={escolhido} disabled={!espaco.ativo} data-espaco={espaco.id} onClick={onEscolher}>
      <span className="ip-miniatura">
        <FotoEspaco espaco={espaco} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{espaco.nome}</span>
        <span className="ip-t13 block text-ip-muted">
          {espaco.capacidade} pessoas · {espaco.tipo}
        </span>
        {!espaco.ativo && <span className="ip-t13 block font-semibold text-ip-bad">Indisponível</span>}
      </span>
    </button>
  );
}

// ── Painel Resumo (coluna de 360 px) ─────────────────────────────────────────
function PainelResumo({ titulo = 'Resumo da solicitação', linhas, aviso }: { titulo?: string; linhas: { rotulo: string; valor: string }[]; aviso?: string }) {
  return (
    <aside className="ip-card ip-aside p-5" aria-label={titulo}>
      <h2 className="ip-h2">{titulo}</h2>
      <dl className="mt-4 flex flex-col gap-3">
        {linhas.map((l) => (
          <div key={l.rotulo} className="flex items-baseline justify-between gap-4">
            <dt className="text-xs font-medium text-ip-muted">{l.rotulo}</dt>
            <dd className="text-right text-sm font-semibold">{l.valor}</dd>
          </div>
        ))}
      </dl>
      {aviso && <p className="ip-t13 mt-4 rounded-lg bg-ip-bg p-3 text-ip-muted">{aviso}</p>}
    </aside>
  );
}

const PASSOS_RESERVA = ['Espaço e horário', 'Seus dados', 'Confirmação'];

const MSG_CIENCIA = 'Confirme que leu o aviso de privacidade para enviar.';

const MSG_ACEITE_TERMOS = 'Você precisa concordar com os Termos de Uso e a Política de Privacidade para prosseguir.';

const DICA_TEXTO_LIVRE = 'Não inclua dados sensíveis (saúde, religião, opinião política…) nem dados de outras pessoas.';

/** Aviso de finalidade + ciência (LGPD Arts. 6º I/III/VI e 9º). Caixa DESMARCADA; não é consentimento: o tratamento tem base legal própria. */
function CienciaPrivacidade({ tratamento, marcado, onMudar, erro, comTermos = false }: { tratamento: IdTratamento; marcado: boolean; onMudar: (v: boolean) => void; erro?: string | null; comTermos?: boolean }) {
  const t = TRATAMENTOS[tratamento];
  return (
    <div className="ip-ciencia">
      <p className="text-sm font-semibold">Como usaremos seus dados</p>
      <p className="ip-t13 mt-1 text-ip-muted">
        O {CONTROLADOR.nome} trata {t.dados.join(', ')}
        {t.opcionais.length > 0 ? ` (e, se você informar, ${t.opcionais.join(', ')})` : ''}. Finalidade: {t.finalidade} Base legal: {t.baseLegal} Esses dados são necessários para atender o pedido. Seus
        direitos (acesso, correção, eliminação etc.) e o contato do Encarregado estão na{' '}
        <a className="ip-link" href="/privacidade" target="_blank" rel="noopener noreferrer">
          Política de Privacidade
        </a>
        .
      </p>
      <label className="ip-ciencia-linha" htmlFor="ciencia">
        <input
          id="ciencia"
          type="checkbox"
          className="ip-check-input"
          checked={marcado}
          aria-required="true"
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? 'ciencia-erro' : undefined}
          onChange={(ev: React.ChangeEvent<HTMLInputElement>) => onMudar(ev.target.checked)}
        />
        {comTermos ? (
          <span>
            Li e concordo com os{' '}
            <a className="ip-link" href="/termos" target="_blank" rel="noopener noreferrer">
              Termos de Uso
            </a>{' '}
            e estou ciente da{' '}
            <a className="ip-link" href="/privacidade" target="_blank" rel="noopener noreferrer">
              Política de Privacidade
            </a>{' '}
            do Inpetu Hub.
          </span>
        ) : (
          <span>Li o aviso acima e a Política de Privacidade.</span>
        )}
      </label>
      {erro && (
        <p id="ciencia-erro" role="alert" className="ip-t13 mt-1.5 text-ip-bad">
          {erro}
        </p>
      )}
    </div>
  );
}

/** Campo-isca anti-spam: invisível e fora da ordem de tabulação. Gente nunca o preenche; robôs de formulário costumam preencher. */
function CampoIsca({ valor, onMudar }: { valor: string; onMudar: (v: string) => void }) {
  return (
    <div className="ip-hp" aria-hidden="true">
      <label>
        Não preencha este campo
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={valor} onChange={(ev: React.ChangeEvent<HTMLInputElement>) => onMudar(ev.target.value)} />
      </label>
    </div>
  );
}

function Confirmacao({
  titulo,
  tag,
  linhas,
  texto,
  acoes,
}: {
  titulo: string;
  tag: React.ReactNode;
  linhas: { rotulo: string; valor: string }[];
  texto: string;
  acoes: React.ReactNode;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.focus({ preventScroll: true });
  }, []);
  return (
    <div className="ip-gutter">
      <div className="ip-wrap py-8 sm:py-14">
        <div className="ip-card ip-card-lg mx-auto flex max-w-xl flex-col items-center gap-4 p-6 text-center sm:p-10">
          <span className="ip-check" aria-hidden="true">
            <Check size={28} strokeWidth={3} />
          </span>
          <h1 ref={ref} tabIndex={-1} className="ip-h2-lg">
            {titulo}
          </h1>
          {tag}
          {linhas.length > 0 && (
            <dl className="ip-caixa flex w-full flex-col gap-2 text-left">
              {linhas.map((l) => (
                <div key={l.rotulo} className="flex items-baseline justify-between gap-4">
                  <dt className="text-xs font-medium text-ip-muted">{l.rotulo}</dt>
                  <dd className="text-right text-sm font-semibold">{l.valor}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="text-sm text-ip-muted">{texto}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">{acoes}</div>
        </div>
      </div>
    </div>
  );
}

/* ── 1 · Espaço e horário: primeiro o espaço, depois a data e os horários livres dele ── */

const rotuloDuracao = (min: number) => `${min >= 60 ? `${Math.floor(min / 60)} h` : ''}${min % 60 ? `${min >= 60 ? ' ' : ''}${min % 60} min` : ''}`;

export function ReservaPasso1({
  rascunho,
  setRascunho,
  irPara,
}: {
  rascunho: RascunhoReserva;
  setRascunho: (f: (r: RascunhoReserva) => RascunhoReserva) => void;
  irPara: (t: TelaVisitante) => void;
}) {
  const { estado } = useLoja();
  const { filtros, conflito, espacoId } = rascunho;
  const esp = estado.espacos.find((x) => x.id === espacoId && x.ativo);
  const [escolhendo, setEscolhendo] = useState(!esp);
  const [tentou, setTentou] = useState(false);
  const [aviso, setAviso] = useState('');
  const tituloData = useRef<HTMLHeadingElement>(null);
  const focarData = useRef(false);
  const focarEspaco = useRef(false);

  const validacao = validarDataReserva(filtros.data);
  const data = validacao.erro ? null : validacao.iso;
  const livres = esp && data ? horariosLivres(estado, esp.id, data) : [];
  const ocupadas = esp && data ? faixasOcupadas(estado, esp.id, data) : [];
  const escolhido = livres.find((h) => h.inicio === filtros.inicio);
  const fim = escolhido?.fins.includes(filtros.fim) ? filtros.fim : '';
  const seguinte = esp && data && !livres.length ? proximaDataLivre(estado, esp.id, data) : null;
  // O erro da data aparece quando o texto está completo ou quando a pessoa tenta continuar.
  const erroData = validacao.erro && (tentou || filtros.data.length === 10) ? validacao.erro : undefined;

  useEffect(() => {
    if (focarData.current && !escolhendo) {
      focarData.current = false;
      tituloData.current?.focus();
    }
    if (focarEspaco.current && escolhendo) {
      focarEspaco.current = false;
      document.querySelector<HTMLElement>('[data-espaco][aria-pressed="true"]')?.focus();
    }
  }, [escolhendo]);

  /** Troca espaço ou data e mantém o horário só se ele continuar livre. */
  const aplicar = (novoEspaco: string | null, textoData: string) => {
    const v = validarDataReserva(textoData);
    let { inicio, fim: termino } = filtros;
    let mensagem = '';
    if (novoEspaco && !v.erro && inicio) {
      const h = horariosLivres(estado, novoEspaco, v.iso as string).find((x) => x.inicio === inicio);
      if (!h || (termino && !h.fins.includes(termino))) {
        mensagem = `O horário ${termino ? faixa(inicio, termino) : inicio} não está livre nesta combinação. Escolha outro.`;
        inicio = '';
        termino = '';
      }
    }
    setAviso(mensagem);
    setRascunho((r) => ({ ...r, espacoId: novoEspaco, filtros: { data: textoData, inicio, fim: termino }, consulta: null, conflito: null }));
  };

  const escolherEspaco = (id: string) => {
    focarData.current = true;
    setEscolhendo(false);
    aplicar(id, filtros.data);
  };

  const escolherHora = (inicio: string, termino: string) => {
    setAviso('');
    setRascunho((r) => ({ ...r, filtros: { ...r.filtros, inicio, fim: termino }, consulta: null, conflito: null }));
  };

  const continuar = () => {
    setTentou(true);
    const alvo = !esp ? '[data-espaco]:not(:disabled)' : !data ? '#f-data' : !escolhido ? '[data-inicio]' : !fim ? '[data-fim]' : null;
    if (alvo) {
      setAviso(!esp ? 'Escolha um espaço.' : !data ? '' : !escolhido ? 'Escolha o horário de início.' : 'Escolha o horário de término.');
      window.setTimeout(() => (document.querySelector<HTMLElement>(alvo) ?? document.getElementById('f-data'))?.focus(), 0);
      return;
    }
    setRascunho((r) => ({ ...r, consulta: { data: data as string, inicio: filtros.inicio, fim }, conflito: null }));
    irPara('reserva2');
  };

  return (
    <Pagina titulo="Reservar espaço" subtitulo="Escolha o espaço, a data e um horário livre. Toda reserva passa por aprovação do Gestor.">
      <div className="ip-cols">
        <form
          noValidate
          className="ip-main flex flex-col gap-6"
          onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
            ev.preventDefault();
            continuar();
          }}
        >
          <Passos atual={0} itens={PASSOS_RESERVA} />

          {conflito && (
            <Alerta tom="erro" titulo="Esse horário acabou de ser ocupado">
              A faixa {faixa(conflito.inicio, conflito.fim)} já tem {conflito.origem === 'reuniao' ? 'uma reunião interna' : 'outra reserva'}. Escolha um dos horários livres abaixo.
            </Alerta>
          )}

          <section aria-labelledby="h-espaco" className="ip-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="h-espaco" className="ip-h2">
                Espaço
              </h2>
              {esp && !escolhendo && (
                <Botao
                  variante="fantasma"
                  pequeno
                  onClick={() => {
                    focarEspaco.current = true;
                    setEscolhendo(true);
                  }}
                >
                  Trocar espaço
                </Botao>
              )}
            </div>
            {esp && !escolhendo ? (
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="ip-foto">
                  <FotoEspaco espaco={esp} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold">{esp.nome}</p>
                  <p className="ip-t13 mt-1 font-medium text-ip-muted">
                    Capacidade: {esp.capacidade} pessoas · {esp.tipo}
                  </p>
                  {esp.mobiliario && esp.mobiliario.length > 0 && <p className="ip-t13 mt-1 text-ip-muted">{esp.mobiliario.join(' · ')}</p>}
                  <p className="ip-t13 mt-1 text-ip-muted">{esp.recursos.length ? esp.recursos.join(' · ') : 'Sem recursos cadastrados'}</p>
                </div>
              </div>
            ) : (
              <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {estado.espacos.map((x) => (
                  <li key={x.id} className="flex">
                    <OpcaoEspaco espaco={x} escolhido={x.id === espacoId} onEscolher={() => escolherEspaco(x.id)} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="h-data" className="ip-card p-4 sm:p-5">
            <h2 id="h-data" ref={tituloData} tabIndex={-1} className="ip-h2">
              Data
            </h2>
            {esp ? (
              <div className="mt-3 flex flex-col gap-4">
                <CampoTexto id="f-data" rotulo="Data da reserva" obrigatorio valor={filtros.data} onMudar={(v) => aplicar(esp.id, v)} mascara={mascaraData} placeholder="dd/mm/aaaa" inputMode="numeric" maxLength={10} erro={erroData} dica="Digite ou escolha no calendário." className="max-w-sm" />
                <Calendario valor={data} minimo={hoje()} onEscolher={(iso) => aplicar(esp.id, fmtData(iso))} semVaga={(iso) => !horariosLivres(estado, esp.id, iso).length} />
              </div>
            ) : (
              <p className="mt-2 text-sm text-ip-muted">Escolha um espaço para ver o calendário.</p>
            )}
          </section>

          <section aria-labelledby="h-horario" className="ip-card p-4 sm:p-5">
            <h2 id="h-horario" className="ip-h2">
              Horários livres
            </h2>
            <p role="status" className={aviso ? 'ip-t13 mt-2 font-semibold text-ip-warn' : 'sr-only'}>
              {aviso}
            </p>
            {!esp || !data ? (
              <p className="mt-2 text-sm text-ip-muted">{!esp ? 'Escolha um espaço e uma data.' : 'Escolha uma data para ver os horários.'}</p>
            ) : (
              <>
                <p className="ip-t13 mt-1 text-ip-muted" aria-live="polite">
                  {esp.nome} · {fmtData(data)}
                  {ocupadas.length > 0 && ` · ocupado: ${ocupadas.map((o) => faixa(o.inicio, o.fim)).join(', ')}`}
                </p>
                {livres.length === 0 ? (
                  <div className="ip-caixa mt-3">
                    <p className="text-sm font-semibold">Não há horários livres neste dia</p>
                    <p className="ip-t13 mt-1 text-ip-muted">Os horários já passaram ou estão reservados. Escolha outra data no calendário ou troque de espaço.</p>
                    {seguinte && (
                      <div className="mt-3">
                        <Botao variante="secundario" pequeno onClick={() => aplicar(esp.id, fmtData(seguinte))}>
                          Ir para {fmtData(seguinte)}
                        </Botao>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <p className="mt-4 text-xs font-medium text-ip-muted" id="rot-inicio">
                      Início
                    </p>
                    <div className="ip-horas mt-2" role="group" aria-labelledby="rot-inicio">
                      {livres.map((h) => (
                        <button key={h.inicio} type="button" data-inicio className="ip-chip justify-center" aria-pressed={h.inicio === filtros.inicio} onClick={() => escolherHora(h.inicio, h.fins.includes(filtros.fim) ? filtros.fim : '')}>
                          {h.inicio}
                        </button>
                      ))}
                    </div>
                    {escolhido && (
                      <>
                        <p className="mt-4 text-xs font-medium text-ip-muted" id="rot-fim">
                          Término (início às {escolhido.inicio})
                        </p>
                        <div className="ip-horas mt-2" role="group" aria-labelledby="rot-fim">
                          {escolhido.fins.map((f) => (
                            <button key={f} type="button" data-fim className="ip-chip flex-col justify-center !gap-0" aria-pressed={f === fim} onClick={() => escolherHora(escolhido.inicio, f)}>
                              <span>{f}</span>
                              <span className="text-xs font-normal">{rotuloDuracao(emMin(f) - emMin(escolhido.inicio))}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </section>

          <div className="flex flex-wrap justify-end gap-3">
            <Botao tipo="submit">Continuar</Botao>
          </div>
        </form>
        <PainelResumo
          linhas={[
            { rotulo: 'Espaço', valor: esp ? esp.nome : 'Escolha um espaço' },
            { rotulo: 'Data', valor: data ? fmtData(data) : '—' },
            { rotulo: 'Horário', valor: escolhido && fim ? faixa(escolhido.inicio, fim) : '—' },
            { rotulo: 'Status', valor: 'Pendente de aprovação' },
          ]}
          aviso="Toda solicitação passa por aprovação do Gestor."
        />
      </div>
    </Pagina>
  );
}

/* ── 2 · Seus dados ─────────────────────────────────────────────────────────── */

export function ReservaPasso2({
  rascunho,
  setRascunho,
  irPara,
}: {
  rascunho: RascunhoReserva;
  setRascunho: (f: (r: RascunhoReserva) => RascunhoReserva) => void;
  irPara: (t: TelaVisitante) => void;
}) {
  const { estado, despachar } = useLoja();
  const esp = estado.espacos.find((x) => x.id === rascunho.espacoId);
  const { consulta, dados } = rascunho;
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [ciente, setCiente] = useState(false);
  const [isca, setIsca] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (!esp || !consulta) irPara('reserva1');
  }, []);
  if (!esp || !consulta) return null;

  const mudar = (campo: keyof DadosReserva, valor: string) => {
    setRascunho((r) => ({ ...r, dados: { ...r.dados, [campo]: valor } }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
  };
  const participantes = /^\d+$/.test(dados.participantes.trim()) ? Number(dados.participantes) : 0;
  const excede = participantes > esp.capacidade;

  const enviar = () => {
    if (isca) {
      setEnviando(true); // robô: finge que está enviando e não registra nada
      return;
    }
    const mapa: Record<string, string | null> = {
      nome: validarNome(dados.nome),
      email: validarEmail(dados.email),
      telefone: validarTelefoneOpcional(dados.telefone),
      ciencia: ciente ? null : MSG_ACEITE_TERMOS,
      tipo: validarObrigatorio(dados.tipo, 'Selecione o tipo de solicitante.'),
      participantes: validarInteiroMin1(dados.participantes),
      finalidade: validarTexto10(dados.finalidade),
    };
    if (!mapa.participantes && BLOQUEAR_CAPACIDADE && excede) {
      mapa.participantes = `O número de participantes excede a capacidade (${esp.capacidade}).`;
    }
    const e = soComMensagem(mapa);
    setErros(e);
    if (Object.keys(e).length) {
      focarPrimeiroErro(['nome', 'email', 'telefone', 'empresa', 'tipo', 'participantes', 'finalidade', 'ciencia'], e);
      return;
    }
    // O horário pode ter passado enquanto o formulário era preenchido.
    if (jaPassou(consulta.data, consulta.inicio)) {
      setRascunho((r) => ({ ...r, filtros: { ...r.filtros, inicio: '', fim: '' }, consulta: null }));
      irPara('reserva1');
      return;
    }
    // Revalida o conflito: outra solicitação pode ter ocupado a faixa enquanto o formulário era preenchido.
    const periodo = { espacoId: esp.id, ...consulta };
    const bloco = temConflito(estado, periodo);
    if (bloco) {
      setRascunho((r) => ({ ...r, filtros: { ...r.filtros, inicio: '', fim: '' }, consulta: null, conflito: bloco }));
      irPara('reserva1');
      return;
    }
    // Prova do aceite, registrada no instante em que o solicitante confirma (não depois do atraso simulado).
    const aceite: AceiteLegal = { termosDeUso: true, politicaDePrivacidade: true, aceitoEm: new Date().toISOString(), versaoDocumentos: VERSAO_POLITICA };
    setEnviando(true);
    timer.current = window.setTimeout(() => {
      despachar({
        tipo: 'reserva/criar',
        dados: {
          espacoId: esp.id,
          data: consulta.data,
          inicio: consulta.inicio,
          fim: consulta.fim,
          nome: limpar(dados.nome),
          email: limpar(dados.email),
          telefone: dados.telefone,
          empresa: limpar(dados.empresa),
          tipo: dados.tipo as TipoSolicitante,
          participantes,
          finalidade: limpar(dados.finalidade),
          aceite,
        },
      });
      irPara('reserva3');
    }, 600);
  };

  const preencherExemplo = () => {
    setErros({});
    setRascunho((r) => ({
      ...r,
      dados: {
        nome: 'Nilda Crisantemo Germach',
        email: 'nilda@empresa.com.br',
        telefone: '(48) 99999-0000',
        empresa: 'Tech Solutions',
        tipo: 'Empreendedor',
        participantes: '20',
        finalidade: 'Palestra para os funcionários da empresa',
      },
    }));
  };

  return (
    <Pagina titulo="Seus dados" subtitulo="Informe quem está pedindo o espaço. Não é preciso criar conta.">
      <div className="ip-cols">
        <div className="ip-main flex flex-col gap-6">
          <Passos atual={1} itens={PASSOS_RESERVA} />
          <form
            className="ip-card flex flex-col gap-5 p-4 sm:p-6"
            noValidate
            onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
              ev.preventDefault();
              enviar();
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="ip-h2">Dados do solicitante</h2>
              <Botao variante="fantasma" pequeno onClick={preencherExemplo}>
                Preencher com exemplo
              </Botao>
            </div>
            <CampoTexto id="nome" rotulo="Nome completo" obrigatorio valor={dados.nome} onMudar={(v) => mudar('nome', v)} erro={erros.nome} autoComplete="name" maxLength={100} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <CampoTexto id="email" rotulo="E-mail" tipo="email" obrigatorio valor={dados.email} onMudar={(v) => mudar('email', v)} erro={erros.email} placeholder="nome@empresa.com.br" autoComplete="email" maxLength={254} />
              <CampoTexto id="telefone" rotulo="Telefone" opcional valor={dados.telefone} onMudar={(v) => mudar('telefone', v)} mascara={formatarTelefone} erro={erros.telefone} placeholder="(48) 99999-0000" inputMode="tel" autoComplete="tel" />
              <CampoTexto id="empresa" rotulo="Empresa / Startup" opcional valor={dados.empresa} onMudar={(v) => mudar('empresa', v)} erro={erros.empresa} autoComplete="organization" maxLength={100} />
              <CampoSelect id="tipo" rotulo="Tipo de solicitante" obrigatorio valor={dados.tipo} onMudar={(v) => mudar('tipo', v)} opcoes={TIPOS_SOLICITANTE} vazio="Selecione" erro={erros.tipo} />
              <CampoTexto
                id="participantes"
                rotulo="Nº estimado de participantes"
                obrigatorio
                valor={dados.participantes}
                onMudar={(v) => mudar('participantes', v.replace(/\D/g, '').slice(0, 4))}
                inputMode="numeric"
                erro={erros.participantes}
                dica={`Capacidade da ${esp.nome}: ${esp.capacidade} pessoas.`}
              />
            </div>
            {excede && (
              <Alerta tom="aviso" titulo="Atenção à capacidade">
                A {esp.nome} comporta até {esp.capacidade} pessoas e você informou {participantes}.{' '}
                {BLOQUEAR_CAPACIDADE ? 'Reduza o número de participantes para enviar a solicitação.' : 'Você pode enviar a solicitação mesmo assim.'}
              </Alerta>
            )}
            <CampoTextarea id="finalidade" rotulo="Finalidade" obrigatorio valor={dados.finalidade} onMudar={(v) => mudar('finalidade', v)} erro={erros.finalidade} placeholder="Descreva a atividade que será realizada" linhas={3} maxLength={500} dica={DICA_TEXTO_LIVRE} />
            <CampoIsca valor={isca} onMudar={setIsca} />
            <CienciaPrivacidade tratamento="reserva" comTermos marcado={ciente} onMudar={(v) => {
            setCiente(v);
            if (v) setErros((e) => ({ ...e, ciencia: '' }));
          }} erro={erros.ciencia} />
            <div className="flex flex-wrap justify-end gap-3">
              <Botao variante="secundario" onClick={() => irPara('reserva1')} desabilitado={enviando}>
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar
              </Botao>
              <Botao tipo="submit" carregando={enviando}>
                Enviar solicitação
              </Botao>
            </div>
          </form>
        </div>
        <PainelResumo
          linhas={[
            { rotulo: 'Espaço', valor: esp.nome },
            { rotulo: 'Data', valor: fmtData(consulta.data) },
            { rotulo: 'Horário', valor: faixa(consulta.inicio, consulta.fim) },
            { rotulo: 'Participantes', valor: participantes ? String(participantes) : '—' },
            { rotulo: 'Status', valor: 'Pendente de aprovação' },
          ]}
          aviso="Você receberá a resposta do Gestor por e-mail."
        />
      </div>
    </Pagina>
  );
}

/* ── 3 · Confirmação ────────────────────────────────────────────────────────── */

export function ReservaConfirmacao({ irPara, novaReserva }: { irPara: (t: TelaVisitante) => void; novaReserva: () => void }) {
  const { estado } = useLoja();
  const r = estado.reservas.find((x) => x.id === estado.ultimo.reservaId);
  if (!r) return <Pagina titulo="Reserva">Nenhuma solicitação recente. <Botao onClick={() => irPara('home')}>Voltar ao início</Botao></Pagina>;
  return (
    <Confirmacao
      titulo="Solicitação registrada!"
      tag={<TagStatus status="Pendente" />}
      linhas={[
        { rotulo: 'Espaço', valor: nomeDoEspaco(estado, r.espacoId) },
        { rotulo: 'Data', valor: fmtData(r.data) },
        { rotulo: 'Horário', valor: faixa(r.inicio, r.fim) },
        { rotulo: 'Participantes', valor: String(r.participantes) },
      ]}
      texto={`O Gestor do Hub vai analisar o pedido e a resposta chega por e-mail (${r.email}). Toda solicitação passa por aprovação.`}
      acoes={
        <>
          <Botao onClick={() => irPara('home')}>Voltar ao início</Botao>
          <Botao variante="secundario" onClick={novaReserva}>
            Nova reserva
          </Botao>
        </>
      }
    />
  );
}

/* ── V4 · Solicitar visita técnica  (+ V4b · Erro de antecedência) ──────────── */

interface FormVisita {
  instituicao: string;
  email: string;
  telefone: string;
  data: string;
  inicio: string;
  visitantes: string;
  objetivo: string;
}

const VISITA_VAZIA: FormVisita = { instituicao: '', email: '', telefone: '', data: '', inicio: '10:00', visitantes: '', objetivo: '' };

export function VisitaForm({ irPara }: { irPara: (t: TelaVisitante) => void }) {
  const { despachar } = useLoja();
  const [f, setF] = useState<FormVisita>(VISITA_VAZIA);
  const [erros, setErros] = useState<Erros>({});
  const [rn03, setRn03] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [ciente, setCiente] = useState(false);
  const [isca, setIsca] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  const primeira = primeiraDataVisita();

  const mudar = (campo: keyof FormVisita, valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
    if (campo === 'data') setRn03(false);
  };

  const enviar = () => {
    if (isca) {
      setEnviando(true); // robô: finge que está enviando e não registra nada
      return;
    }
    const d = validarDataBR(f.data);
    const mapa: Record<string, string | null> = {
      instituicao: validarNome(f.instituicao) ? 'Informe a instituição ou o responsável (3 a 100 caracteres).' : null,
      email: validarEmail(f.email),
      telefone: validarTelefoneOpcional(f.telefone),
      ciencia: ciente ? null : MSG_CIENCIA,
      data: d.erro,
      visitantes: validarInteiroMin1(f.visitantes),
      objetivo: validarTexto10(f.objetivo),
    };
    let barrado = false;
    if (d.iso && !antecedenciaOk(d.iso)) {
      // bloqueia o envio e mostra a primeira data disponível
      mapa.data = `Escolha uma data a partir de ${fmtData(primeira)}.`;
      barrado = true;
    }
    setRn03(barrado);
    const e = soComMensagem(mapa);
    setErros(e);
    if (Object.keys(e).length) {
      focarPrimeiroErro(['instituicao', 'email', 'telefone', 'data', 'inicio', 'visitantes', 'objetivo', 'ciencia'], e);
      return;
    }
    setEnviando(true);
    timer.current = window.setTimeout(() => {
      despachar({
        tipo: 'visita/criar',
        dados: {
          instituicao: limpar(f.instituicao),
          email: limpar(f.email),
          telefone: f.telefone,
          data: d.iso as string,
          inicio: f.inicio,
          visitantes: Number(f.visitantes),
          objetivo: limpar(f.objetivo),
        },
      });
      irPara('visitaOk');
    }, 600);
  };

  const exemplo = () => {
    setErros({});
    setRn03(false);
    setF({
      instituicao: 'SENAI',
      email: 'visitas@escola.edu.br',
      telefone: '(48) 3333-4444',
      data: fmtData(somarDias(hoje(), 1)), // amanhã: mostra a regra de antecedência
      inicio: '10:00',
      visitantes: '20',
      objetivo: 'Conhecer a estrutura do hub e as startups residentes',
    });
  };

  return (
    <Pagina titulo="Solicitar visita técnica" subtitulo="Visitas guiadas duram 1h30 e precisam ser pedidas com antecedência. O Gestor confirma por e-mail.">
      <div className="mx-auto max-w-3xl">
        <form
          className="ip-card flex flex-col gap-5 p-4 sm:p-6"
          noValidate
          onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
            ev.preventDefault();
            enviar();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="ip-h2">Dados da visita</h2>
            <Botao variante="fantasma" pequeno onClick={exemplo}>
              Preencher com exemplo
            </Botao>
          </div>
          <CampoTexto id="instituicao" rotulo="Instituição / responsável" obrigatorio valor={f.instituicao} onMudar={(v) => mudar('instituicao', v)} erro={erros.instituicao} autoComplete="organization" maxLength={100} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <CampoTexto id="email" rotulo="E-mail" tipo="email" obrigatorio valor={f.email} onMudar={(v) => mudar('email', v)} erro={erros.email} placeholder="nome@instituicao.edu.br" autoComplete="email" maxLength={254} />
            <CampoTexto id="telefone" rotulo="Telefone" opcional valor={f.telefone} onMudar={(v) => mudar('telefone', v)} mascara={formatarTelefone} erro={erros.telefone} placeholder="(48) 3333-4444" inputMode="tel" autoComplete="tel" />
          </div>
          {rn03 ? (
            <Alerta tom="erro" titulo="Antecedência mínima não atendida">
              <p>
                A visita deve ser solicitada com pelo menos 3 dias úteis de antecedência. Hoje é {fmtData(hoje())}: a primeira data disponível é {fmtData(primeira)}.
              </p>
              <div className="mt-2">
                <Botao variante="secundario" pequeno onClick={() => mudar('data', fmtData(primeira))}>
                  Usar {fmtData(primeira)}
                </Botao>
              </div>
            </Alerta>
          ) : (
            <Alerta tom="info" titulo="Antecedência mínima de 3 dias úteis">
              Escolha uma data a partir de {fmtData(primeira)}.
            </Alerta>
          )}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <CampoTexto id="data" rotulo="Data da visita" obrigatorio valor={f.data} onMudar={(v) => mudar('data', v)} mascara={mascaraData} placeholder="dd/mm/aaaa" inputMode="numeric" maxLength={10} erro={erros.data} />
            <CampoSelect id="inicio" rotulo="Horário" obrigatorio valor={f.inicio} onMudar={(v) => mudar('inicio', v)} opcoes={HORARIOS} dica={`Termina às ${somarMin(f.inicio, DURACAO_VISITA_MIN)}.`} />
            <CampoTexto id="visitantes" rotulo="Nº de visitantes" obrigatorio valor={f.visitantes} onMudar={(v) => mudar('visitantes', v.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" erro={erros.visitantes} />
          </div>
          <CampoTextarea id="objetivo" rotulo="Objetivo da visita" obrigatorio valor={f.objetivo} onMudar={(v) => mudar('objetivo', v)} erro={erros.objetivo} placeholder="O que o grupo quer conhecer ou discutir" linhas={3} maxLength={500} dica={DICA_TEXTO_LIVRE} />
          <CampoIsca valor={isca} onMudar={setIsca} />
          <CienciaPrivacidade tratamento="visita" marcado={ciente} onMudar={(v) => {
            setCiente(v);
            if (v) setErros((e) => ({ ...e, ciencia: '' }));
          }} erro={erros.ciencia} />
          <div className="flex flex-wrap justify-end gap-3">
            <Botao variante="secundario" onClick={() => irPara('home')} desabilitado={enviando}>
              <ArrowLeft size={16} aria-hidden="true" />
              Voltar
            </Botao>
            <Botao tipo="submit" carregando={enviando}>
              Enviar solicitação
            </Botao>
          </div>
        </form>
      </div>
    </Pagina>
  );
}

/* ── V5 · Visita registrada ─────────────────────────────────────────────────── */

export function VisitaConfirmacao({ irPara }: { irPara: (t: TelaVisitante) => void }) {
  const { estado } = useLoja();
  const v = estado.visitas.find((x) => x.id === estado.ultimo.visitaId);
  if (!v) return <Pagina titulo="Visita técnica">Nenhuma visita recente. <Botao onClick={() => irPara('home')}>Voltar ao início</Botao></Pagina>;
  return (
    <Confirmacao
      titulo="Solicitação de visita registrada!"
      tag={<TagStatus status="Pendente" />}
      linhas={[
        { rotulo: 'Instituição', valor: v.instituicao },
        { rotulo: 'Data', valor: fmtData(v.data) },
        { rotulo: 'Horário', valor: faixa(v.inicio, v.fim) },
        { rotulo: 'Visitantes', valor: String(v.visitantes) },
      ]}
      texto={`A equipe do Hub responde por e-mail (${v.email}) depois que o Gestor analisar o pedido.`}
      acoes={<Botao onClick={() => irPara('home')}>Voltar ao início</Botao>}
    />
  );
}

/* ── V6 · Abrir chamado ─────────────────────────────────────────────────────── */

interface FormChamado {
  nome: string;
  email: string;
  telefone: string;
  categoria: string;
  espaco: string;
  assunto: string;
  descricao: string;
}

const CHAMADO_VAZIO: FormChamado = { nome: '', email: '', telefone: '', categoria: '', espaco: '', assunto: '', descricao: '' };

export function ChamadoForm({ irPara }: { irPara: (t: TelaVisitante) => void }) {
  const { estado, despachar } = useLoja();
  const [f, setF] = useState<FormChamado>(CHAMADO_VAZIO);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);
  const [ciente, setCiente] = useState(false);
  const [isca, setIsca] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  const mudar = (campo: keyof FormChamado, valor: string) => {
    setF((x) => ({ ...x, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: '' }));
  };

  const enviar = () => {
    if (isca) {
      setEnviando(true); // robô: finge que está enviando e não registra nada
      return;
    }
    const e = soComMensagem({
      nome: validarNome(f.nome),
      email: validarEmail(f.email),
      telefone: validarTelefoneOpcional(f.telefone),
      ciencia: ciente ? null : MSG_CIENCIA,
      categoria: validarObrigatorio(f.categoria, 'Selecione a categoria.'),
      assunto: limpar(f.assunto).length >= 5 ? null : 'Informe o assunto (mínimo 5 caracteres).',
      descricao: validarTexto10(f.descricao),
    });
    setErros(e);
    if (Object.keys(e).length) {
      focarPrimeiroErro(['nome', 'email', 'telefone', 'categoria', 'espaco', 'assunto', 'descricao', 'ciencia'], e);
      return;
    }
    setEnviando(true);
    timer.current = window.setTimeout(() => {
      const solicitante = estado.solicitantes.find((s) => s.email === emailNorm(f.email));
      despachar({
        tipo: 'chamado/criar',
        dados: {
          nome: limpar(f.nome),
          email: limpar(f.email),
          telefone: f.telefone,
          empresa: solicitante ? solicitante.empresa : '',
          categoria: f.categoria,
          espacoId: f.espaco && f.espaco !== 'outro' ? f.espaco : null,
          assunto: limpar(f.assunto),
          descricao: limpar(f.descricao),
        },
      });
      irPara('chamadoOk');
    }, 600);
  };

  const exemplo = () => {
    setErros({});
    setF({
      nome: 'Rafael Souza',
      email: 'rafael@startupbeta.com',
      telefone: '(48) 98888-1111',
      categoria: 'Infraestrutura / equipamentos',
      espaco: 'esp-re1',
      assunto: 'Wi-Fi instável na Sala de Reunião 1',
      descricao: 'A conexão cai a cada poucos minutos durante reuniões por vídeo.',
    });
  };

  return (
    <Pagina titulo="Abrir chamado" subtitulo="Conte o que aconteceu. O Gestor encaminha ao prestador certo e você acompanha o status por e-mail.">
      <div className="mx-auto max-w-3xl">
        <form
          className="ip-card flex flex-col gap-5 p-4 sm:p-6"
          noValidate
          onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
            ev.preventDefault();
            enviar();
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="ip-h2">Dados do chamado</h2>
            <Botao variante="fantasma" pequeno onClick={exemplo}>
              Preencher com exemplo
            </Botao>
          </div>
          <CampoTexto id="nome" rotulo="Nome completo" obrigatorio valor={f.nome} onMudar={(v) => mudar('nome', v)} erro={erros.nome} autoComplete="name" maxLength={100} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <CampoTexto id="email" rotulo="E-mail" tipo="email" obrigatorio valor={f.email} onMudar={(v) => mudar('email', v)} erro={erros.email} placeholder="nome@empresa.com.br" autoComplete="email" maxLength={254} />
            <CampoTexto id="telefone" rotulo="Telefone" opcional valor={f.telefone} onMudar={(v) => mudar('telefone', v)} mascara={formatarTelefone} erro={erros.telefone} placeholder="(48) 99999-0000" inputMode="tel" autoComplete="tel" />
            <CampoSelect id="categoria" rotulo="Categoria" obrigatorio valor={f.categoria} onMudar={(v) => mudar('categoria', v)} opcoes={CATEGORIAS_CHAMADO} vazio="Selecione" erro={erros.categoria} />
            <CampoSelect
              id="espaco"
              rotulo="Espaço relacionado"
              opcional
              valor={f.espaco}
              onMudar={(v) => mudar('espaco', v)}
              opcoes={[...estado.espacos.map((x) => ({ valor: x.id, rotulo: x.nome })), { valor: 'outro', rotulo: 'Outro / área comum' }]}
              vazio="Não se aplica"
            />
          </div>
          <CampoTexto id="assunto" rotulo="Assunto" obrigatorio valor={f.assunto} onMudar={(v) => mudar('assunto', v)} erro={erros.assunto} maxLength={120} />
          <CampoTextarea id="descricao" rotulo="Descrição" obrigatorio valor={f.descricao} onMudar={(v) => mudar('descricao', v)} erro={erros.descricao} placeholder="Descreva o problema com o máximo de detalhes" linhas={4} maxLength={1000} dica={DICA_TEXTO_LIVRE} />
          <CampoIsca valor={isca} onMudar={setIsca} />
          <CienciaPrivacidade tratamento="chamado" marcado={ciente} onMudar={(v) => {
            setCiente(v);
            if (v) setErros((e) => ({ ...e, ciencia: '' }));
          }} erro={erros.ciencia} />
          <div className="flex flex-wrap justify-end gap-3">
            <Botao variante="secundario" onClick={() => irPara('home')} desabilitado={enviando}>
              <ArrowLeft size={16} aria-hidden="true" />
              Voltar
            </Botao>
            <Botao tipo="submit" carregando={enviando}>
              Enviar chamado
            </Botao>
          </div>
        </form>
      </div>
    </Pagina>
  );
}

/* ── V7 · Chamado registrado ────────────────────────────────────────────────── */

export function ChamadoConfirmacao({ irPara }: { irPara: (t: TelaVisitante) => void }) {
  const { estado } = useLoja();
  const c = estado.chamados.find((x) => x.numero === estado.ultimo.chamado);
  if (!c) return <Pagina titulo="Chamado">Nenhum chamado recente. <Botao onClick={() => irPara('home')}>Voltar ao início</Botao></Pagina>;
  return (
    <Confirmacao
      titulo={`Chamado #${c.numero} aberto`}
      tag={<TagStatus status="Aberto" />}
      linhas={[]}
      texto={`Registramos seu chamado sobre «${c.assunto}». Você será avisado por e-mail (${c.email}) a cada mudança de status.`}
      acoes={<Botao onClick={() => irPara('home')}>Voltar ao início</Botao>}
    />
  );
}
