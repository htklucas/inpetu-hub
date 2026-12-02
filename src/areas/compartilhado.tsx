/**
 * Peças compartilhadas pelas áreas do Gestor e do Prestador (login, avisos, modais). Só carrega junto com uma delas.
 */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Logo as Marca } from '../components/Logo';
import { STATUS_CHAMADO } from '../domain/dadosAreas';
import { useLoja } from '../state/loja';
import { fmtData, nomeDoEspaco, nomeDoPrestador } from '../domain/regras';
import { autenticar, contatoDe, fmtDataHora } from '../domain/regrasAreas';
import { type Chamado, type Historico, type StatusChamado, type Tom } from '../domain/tipos';
import { Alerta, Botao, CampoTexto, Chip, TagStatus } from '../ui/componentes';
import { CampoTextarea } from '../ui/componentesAreas';

/**
 * Torna inertes todos os irmãos dos ancestrais do modal até a raiz do app: sem foco, sem clique e fora da árvore de
 * acessibilidade (o atributo `inert` já faz as três coisas; aria-hidden seria redundante).
 */
function isolarModal(alvo: HTMLElement): () => void {
  const marcados: HTMLElement[] = [];
  const raiz = alvo.closest('.ip-root');
  let no: HTMLElement | null = alvo;
  while (no && raiz && no !== raiz) {
    const pai: HTMLElement | null = no.parentElement;
    if (!pai) break;
    Array.from(pai.children).forEach((irmao) => {
      if (irmao === no || !(irmao instanceof HTMLElement) || irmao.tagName === 'STYLE' || irmao.tagName === 'SCRIPT' || irmao.hasAttribute('inert')) return;
      irmao.setAttribute('inert', '');
      marcados.push(irmao);
    });
    no = pai;
  }
  return () => marcados.forEach((e) => e.removeAttribute('inert'));
}

/** Trava a rolagem da página sem "pular" o layout: a largura da barra de rolagem que some é reposta com padding. */
function travarRolagem(): () => void {
  const { body, documentElement } = document;
  const { overflow, paddingRight } = body.style;
  const barra = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (barra > 0) body.style.paddingRight = `${(parseFloat(getComputedStyle(body).paddingRight) || 0) + barra}px`;
  return () => {
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}

// ── Modal acessível (padrão WAI-ARIA "dialog modal"): nome pelo título, foco inicial, Tab preso, Esc fecha, foco volta a quem abriu ──
export function Modal({
  aberto,
  titulo,
  onFechar,
  children,
  largura = 600,
}: {
  aberto: boolean;
  titulo: string;
  onFechar: () => void;
  children: React.ReactNode;
  largura?: number;
}) {
  const idTitulo = useId();
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef(onFechar);
  useLayoutEffect(() => {
    fechar.current = onFechar;
  });

  useEffect(() => {
    if (!aberto) return undefined;
    const ativo = document.activeElement;
    const anterior = ativo instanceof HTMLElement && ativo !== document.body ? ativo : null;
    const destravar = travarRolagem();
    const liberarFundo = caixa.current ? isolarModal(caixa.current) : () => undefined;
    const foco = window.setTimeout(() => {
      const raiz = caixa.current;
      if (!raiz) return;
      const alvo =
        raiz.querySelector<HTMLElement>('[data-foco-inicial]') ??
        raiz.querySelector<HTMLElement>('textarea, input, select') ??
        raiz.querySelector<HTMLElement>('button:not([data-fechar])');
      (alvo ?? raiz).focus();
    }, 0);
    const aoTeclar = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        fechar.current();
        return;
      }
      if (ev.key !== 'Tab' || !caixa.current) return;
      const itens = Array.from(
        caixa.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), textarea, input, select, [tabindex]:not([tabindex="-1"])'),
      ).filter((x) => x.offsetParent !== null);
      if (!itens.length) return;
      const primeiro = itens[0];
      const ultimo = itens[itens.length - 1];
      if (ev.shiftKey && document.activeElement === primeiro) {
        ev.preventDefault();
        ultimo.focus();
      } else if (!ev.shiftKey && document.activeElement === ultimo) {
        ev.preventDefault();
        primeiro.focus();
      }
    };
    document.addEventListener('keydown', aoTeclar);
    return () => {
      window.clearTimeout(foco);
      document.removeEventListener('keydown', aoTeclar);
      destravar();
      liberarFundo();
      // O foco volta a quem abriu o modal; se esse elemento saiu da tela (ex.: o item foi decidido), vai para o conteúdo principal.
      if (anterior?.isConnected) anterior.focus();
      else document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
    };
  }, [aberto]);

  if (!aberto) return null;
  return (
    <div
      className="ip-overlay"
      onMouseDown={(ev: React.MouseEvent<HTMLDivElement>) => {
        if (ev.target === ev.currentTarget) onFechar();
      }}
    >
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby={idTitulo} tabIndex={-1} className="ip-modal ip-shadow" style={{ maxWidth: largura }}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={idTitulo} className="ip-h2-lg">
            {titulo}
          </h2>
          <button type="button" data-fechar="true" className="ip-iconbtn -mr-2 -mt-2 text-ip-muted" onClick={onFechar} aria-label="Fechar janela">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ListaHistorico({ itens }: { itens: Historico[] }) {
  if (!itens.length) return <p className="ip-t13 text-ip-muted">Sem registros.</p>;
  return (
    <ol className="flex flex-col gap-3">
      {itens.map((h) => (
        <li key={h.id} className="ip-hist">
          <p className="text-xs font-semibold">
            {h.autor}
            {h.de !== null && h.de !== h.para ? ` · ${h.de} → ${h.para}` : ` · ${h.para}`}
            <span className="ml-2 font-normal text-ip-muted">{fmtDataHora(h.quando)}</span>
          </p>
          {h.nota && <p className="ip-t13 mt-0.5 text-ip-muted">{h.nota}</p>}
        </li>
      ))}
    </ol>
  );
}

export interface AvisoAcao {
  tom: Tom;
  titulo: string;
  texto: string;
}

export function AvisoDaAcao({ aviso, fechar }: { aviso: AvisoAcao | null; fechar: () => void }) {
  if (!aviso) return null;
  return (
    <Alerta tom={aviso.tom} titulo={aviso.titulo} onFechar={fechar} className="mb-6">
      {aviso.texto}
    </Alerta>
  );
}

/* ── G1 / P0 · Login ────────────────────────────────────────────────────────── */

export function LoginCard({
  perfil,
  titulo,
  subtitulo,
  contas,
  onSucesso,
}: {
  perfil: 'gestor' | 'prestador';
  titulo: string;
  subtitulo: string;
  contas: { rotulo: string; email: string; senha: string }[];
  /** Chamado depois do login (ex.: voltar à primeira aba). Opcional: o Prestador não precisa de nada. */
  onSucesso?: () => void;
}) {
  const { despachar } = useLoja();
  const [email, setEmail] = useState(contas[0].email);
  const [senha, setSenha] = useState(contas[0].senha);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.focus({ preventScroll: true });
    return () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    };
  }, []);

  const entrar = () => {
    setErro(null);
    setEnviando(true);
    timer.current = window.setTimeout(() => {
      const r = autenticar(perfil, email, senha);
      setEnviando(false);
      if (!r.ok) {
        setErro('E-mail ou senha incorretos.');
        return;
      }
      despachar({ tipo: 'sessao/entrar', perfil, prestadorId: r.prestadorId });
      onSucesso?.();
    }, 450);
  };

  return (
    <div className="ip-gutter">
      <div className="ip-wrap py-8 sm:py-16">
        <form
          noValidate
          className="ip-card ip-card-lg mx-auto flex w-full max-w-md flex-col gap-4 p-6 sm:p-9"
          onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
            ev.preventDefault();
            entrar();
          }}
        >
          <div>
            <Marca layout="vertical" className="mb-5" />
            <h1 ref={ref} tabIndex={-1} className="ip-h1">
              {titulo}
            </h1>
            <p className="mt-1.5 text-sm text-ip-muted">{subtitulo}</p>
          </div>
          {erro && (
            <Alerta tom="erro" titulo="Não foi possível entrar">
              {erro}
            </Alerta>
          )}
          <CampoTexto id="login-email" rotulo="E-mail" tipo="email" obrigatorio valor={email} onMudar={setEmail} autoComplete="username" />
          <CampoTexto id="login-senha" rotulo="Senha" tipo="password" obrigatorio valor={senha} onMudar={setSenha} autoComplete="current-password" />
          <Botao tipo="submit" bloco carregando={enviando} textoCarregando="Entrando…">
            Entrar
          </Botao>
          <div className="ip-caixa">
            <p className="text-xs font-semibold">Demonstração</p>
            <p className="ip-t13 mt-1 text-ip-muted">As credenciais já vêm preenchidas; não há autenticação de verdade neste protótipo.</p>
            {contas.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {contas.map((c) => (
                  <Chip
                    key={c.email}
                    ativo={email === c.email}
                    onClick={() => {
                      setEmail(c.email);
                      setSenha(c.senha);
                      setErro(null);
                    }}
                  >
                    {c.rotulo}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/** P2: formulário de atendimento — novo status + observação. */
export function ModalStatus({
  chamado,
  onConfirmar,
  onFechar,
}: {
  chamado: Chamado | null;
  onConfirmar: (status: StatusChamado, nota: string) => void;
  onFechar: () => void;
}) {
  const proximo = (s: StatusChamado): StatusChamado => {
    const i = STATUS_CHAMADO.indexOf(s);
    return STATUS_CHAMADO[Math.min(i + 1, STATUS_CHAMADO.length - 1)];
  };
  const [status, setStatus] = useState<StatusChamado>('Em andamento');
  const [nota, setNota] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const numero = chamado ? chamado.numero : null;
  useEffect(() => {
    if (chamado) {
      setStatus(proximo(chamado.status));
      setNota('');
      setErro(null);
    }
  }, [numero]);

  const salvar = () => {
    if (!chamado) return;
    if (status === chamado.status) {
      setErro('Escolha um status diferente do atual.');
      return;
    }
    onConfirmar(status, nota.trim());
  };

  return (
    <Modal aberto={chamado !== null} titulo="Atualizar status do chamado" onFechar={onFechar}>
      {chamado && (
        <div>
          <div className="ip-caixa">
            <p className="text-sm font-semibold">
              #{chamado.numero} · {chamado.assunto}
            </p>
            <p className="ip-t13 mt-1 text-ip-muted">
              {chamado.nome}
              {chamado.empresa ? ` · ${chamado.empresa}` : ''} · status atual: {chamado.status}
            </p>
          </div>
          <p className="mt-5 text-xs font-medium text-ip-muted" id="novo-status-rotulo">
            Novo status
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="novo-status-rotulo">
            {STATUS_CHAMADO.map((s) => (
              <Chip
                key={s}
                ativo={status === s}
                onClick={() => {
                  setStatus(s);
                  setErro(null);
                }}
              >
                {s}
              </Chip>
            ))}
          </div>
          {erro && (
            <p role="alert" className="mt-2 text-xs font-medium text-ip-bad">
              {erro}
            </p>
          )}
          <CampoTextarea id="observacao" rotulo="Observação" opcional valor={nota} onMudar={setNota} linhas={3} placeholder="Descreva o atendimento" className="mt-5" />
          <p className="ip-t13 mt-3 text-ip-muted">A mudança de status fica registrada no histórico do chamado.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Botao variante="secundario" onClick={onFechar}>
              Cancelar
            </Botao>
            <Botao onClick={salvar}>Salvar status</Botao>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Detalhes + histórico de um chamado (Gestor e Prestador). */
export function ModalChamado({ chamado, onFechar }: { chamado: Chamado | null; onFechar: () => void }) {
  const { estado } = useLoja();
  const itens = chamado
    ? estado.historico.filter((h) => h.ref === 'chamado' && h.refId === String(chamado.numero)).sort((a, b) => a.quando.localeCompare(b.quando) || a.id.localeCompare(b.id))
    : [];
  return (
    <Modal aberto={chamado !== null} titulo={chamado ? `Chamado #${chamado.numero}` : 'Chamado'} onFechar={onFechar} largura={640}>
      {chamado && (
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-base font-bold">{chamado.assunto}</p>
              <TagStatus status={chamado.status} />
            </div>
            <p className="mt-2 text-sm text-ip-muted">{chamado.descricao}</p>
          </div>
          <dl className="ip-caixa grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {[
              ['Solicitante', `${chamado.nome}${chamado.empresa ? ` · ${chamado.empresa}` : ''}`],
              ['Contato', contatoDe(chamado.email, chamado.telefone)],
              ['Categoria', chamado.categoria],
              ['Espaço', nomeDoEspaco(estado, chamado.espacoId)],
              ['Aberto em', fmtData(chamado.abertoEm)],
              ['Prestador', nomeDoPrestador(chamado.prestadorId)],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-xs font-medium text-ip-muted">{k}</dt>
                <dd className="break-words text-sm font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="ip-h2 mb-3">Histórico</h3>
            <ListaHistorico itens={itens} />
          </div>
          <div className="flex justify-end">
            <Botao variante="secundario" onClick={onFechar}>
              Fechar
            </Botao>
          </div>
        </div>
      )}
    </Modal>
  );
}
