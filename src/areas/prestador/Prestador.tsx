/**
 * Área do Prestador (login restrito): chamados encaminhados. Carregada sob demanda (React.lazy).
 */
import { useState, useMemo } from 'react';
import { type AvisoAcao, AvisoDaAcao, LoginCard, ModalChamado, ModalStatus } from '../compartilhado';
import { CONTAS_DEMO, PRESTADORES } from '../../domain/dados';
import { STATUS_CHAMADO } from '../../domain/dadosAreas';
import { useAvisoTemporario, useLoja } from '../../state/loja';
import { fmtData, nomeDoEspaco, nomeDoPrestador } from '../../domain/regras';
import { type StatusChamado } from '../../domain/tipos';
import { Botao, Chip, EstadoVazio, Pagina, TagStatus } from '../../ui/componentes';

export function PrestadorLogin() {
  return (
    <LoginCard
      perfil="prestador"
      titulo="Acesso de prestadores"
      subtitulo="Entre para ver e atualizar os chamados encaminhados a você."
      contas={CONTAS_DEMO.prestador.map((c) => ({ rotulo: nomeDoPrestador(c.prestadorId), email: c.email, senha: c.senha }))}
    />
  );
}

/** Abertos primeiro; resolvidos e fechados no fim. */
const ORDEM_STATUS: Record<StatusChamado, number> = { Aberto: 0, 'Em andamento': 1, Resolvido: 2, Fechado: 3 };

/** P1 · lista "Meus chamados" + P2 (modal de atendimento) + P3 (aviso "Status atualizado"). */
export function PrestadorChamados() {
  const { estado, despachar } = useLoja();
  const [aviso, mostrar] = useAvisoTemporario<AvisoAcao>();
  const [filtro, setFiltro] = useState<'todos' | StatusChamado>('todos');
  const [alterando, setAlterando] = useState<number | null>(null);
  const [detalhe, setDetalhe] = useState<number | null>(null);

  const meuId = estado.sessao.prestadorId;
  const prestador = PRESTADORES.find((p) => p.id === meuId);
  const meus = useMemo(() => estado.chamados.filter((c) => c.prestadorId === meuId), [estado.chamados, meuId]);
  const lista = useMemo(
    () => meus.filter((c) => filtro === 'todos' || c.status === filtro).sort((a, b) => ORDEM_STATUS[a.status] - ORDEM_STATUS[b.status] || b.numero - a.numero),
    [meus, filtro],
  );
  const contagem = (s: StatusChamado) => meus.filter((c) => c.status === s).length;
  const doStatus = meus.find((c) => c.numero === alterando) ?? null;
  const doDetalhe = meus.find((c) => c.numero === detalhe) ?? null;

  return (
    <Pagina
      titulo="Meus chamados"
      subtitulo={`${prestador ? `${prestador.nome} · ${prestador.area}. ` : ''}Chamados encaminhados a você pelo Gestor do Hub. Atualize o status conforme o atendimento avança.`}
    >
      <AvisoDaAcao aviso={aviso} fechar={() => mostrar(null)} />

      {meus.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
          <Chip ativo={filtro === 'todos'} onClick={() => setFiltro('todos')}>
            Todos ({meus.length})
          </Chip>
          {STATUS_CHAMADO.map((s) => (
            <Chip key={s} ativo={filtro === s} onClick={() => setFiltro(s)}>
              {s} ({contagem(s)})
            </Chip>
          ))}
        </div>
      )}

      {meus.length === 0 ? (
        <EstadoVazio titulo="Nenhum chamado encaminhado a você" texto="Quando o Gestor encaminhar um chamado, ele aparece aqui." />
      ) : lista.length === 0 ? (
        <EstadoVazio titulo="Nenhum chamado com este status" texto="Escolha outro filtro para ver os demais chamados." />
      ) : (
        <ul className="flex flex-col gap-3">
          {lista.map((c) => (
            <li key={c.numero}>
              <article className="ip-card p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold">
                      #{c.numero} · {c.assunto}
                    </h2>
                    <p className="ip-t13 mt-0.5 text-ip-muted">
                      {c.nome} · {c.empresa || 'Sem empresa'}
                    </p>
                    <p className="ip-t13 mt-0.5 text-ip-muted">
                      Aberto em {fmtData(c.abertoEm)} · {nomeDoEspaco(estado, c.espacoId)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                    <TagStatus status={c.status} />
                    <Botao variante="fantasma" pequeno onClick={() => setDetalhe(c.numero)} ariaLabel={`Detalhes do chamado ${c.numero}`}>
                      Detalhes
                    </Botao>
                    <Botao variante="secundario" onClick={() => setAlterando(c.numero)} ariaLabel={`Atualizar status do chamado ${c.numero}`}>
                      Atualizar status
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
          despachar({ tipo: 'chamado/status', numero: doStatus.numero, status, nota, autor: 'Prestador' });
          mostrar({ tom: 'ok', titulo: 'Status atualizado', texto: `O chamado #${doStatus.numero} agora está "${status}". O solicitante foi avisado por e-mail.` });
          setAlterando(null);
        }}
      />
      <ModalChamado chamado={doDetalhe} onFechar={() => setDetalhe(null)} />
    </Pagina>
  );
}
