import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Inbox, Mail, X } from 'lucide-react';
import { Logo as Marca } from '../components/Logo';
import { useLoja } from '../state/loja';
import { tomDoStatus } from '../domain/regras';
import { type Toast, type Tom } from '../domain/tipos';

// ── Ícones de estado desenhados à mão (independem da versão do lucide-react) ──
function Svg({ children, tamanho = 18, className = '' }: { children: React.ReactNode; tamanho?: number; className?: string }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

function IconeTom({ tom, tamanho = 20 }: { tom: Tom; tamanho?: number }) {
  if (tom === 'ok')
    return (
      <Svg tamanho={tamanho}>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </Svg>
    );
  if (tom === 'aviso')
    return (
      <Svg tamanho={tamanho}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </Svg>
    );
  if (tom === 'erro')
    return (
      <Svg tamanho={tamanho}>
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6" />
        <path d="m9 9 6 6" />
      </Svg>
    );
  return (
    <Svg tamanho={tamanho}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </Svg>
  );
}

// ── Botão (Primário / Secundário) ────────────────────────────────────────────
const VARIANTE_BOTAO = { primario: 'ip-btn-primary', secundario: 'ip-btn-secondary', perigo: 'ip-btn-danger', fantasma: 'ip-btn-ghost' };

interface BotaoProps {
  variante?: 'primario' | 'secundario' | 'perigo' | 'fantasma';
  carregando?: boolean;
  textoCarregando?: string;
  desabilitado?: boolean;
  pequeno?: boolean;
  bloco?: boolean;
  tipo?: 'button' | 'submit';
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
  titulo?: string;
  /** Chamado ao aproximar o ponteiro, tocar ou focar o botão: serve para aquecer o pacote da tela que ele abre. */
  aoAproximar?: () => void;
}

export function Botao(p: BotaoProps) {
  const { variante = 'primario', carregando = false, desabilitado = false, pequeno = false, bloco = false, tipo = 'button' } = p;
  return (
    <button
      type={tipo}
      id={p.id}
      title={p.titulo}
      aria-label={p.ariaLabel}
      aria-busy={carregando || undefined}
      disabled={desabilitado || carregando}
      onClick={p.onClick}
      onPointerEnter={p.aoAproximar}
      onFocus={p.aoAproximar}
      onTouchStart={p.aoAproximar}
      className={`ip-btn ${VARIANTE_BOTAO[variante]} ${pequeno ? 'ip-btn-sm' : ''} ${bloco ? 'w-full' : ''} ${p.className ?? ''}`}
    >
      {carregando && <span className="ip-spin" aria-hidden="true" />}
      {carregando ? p.textoCarregando ?? 'Enviando…' : p.children}
    </button>
  );
}

// ── Tag (Disponível, Pendente, Indisponível…) ────────────────────────────────
export function Tag({ tom, children }: { tom: Tom; children: React.ReactNode }) {
  return <span className={`ip-tag ip-tag-${tom}`}>{children}</span>;
}

export function TagStatus({ status }: { status: string }) {
  return <Tag tom={tomDoStatus(status)}>{status}</Tag>;
}

// ── Alerta ───────────────────────────────────────────────────────────────────
export function Alerta({
  tom,
  titulo,
  children,
  onFechar,
  className = '',
}: {
  tom: Tom;
  titulo?: string;
  children?: React.ReactNode;
  onFechar?: () => void;
  className?: string;
}) {
  const classe = tom === 'neutro' ? 'info' : tom;
  return (
    <div role={tom === 'erro' ? 'alert' : 'status'} className={`ip-alert ip-alert-${classe} ${className}`}>
      <span className="mt-0.5 shrink-0">
        <IconeTom tom={tom} />
      </span>
      <div className="min-w-0 flex-1">
        {titulo && <p className="text-sm font-semibold">{titulo}</p>}
        {children ? <div className={`ip-t13 ${titulo ? 'mt-1' : ''}`}>{children}</div> : null}
      </div>
      {onFechar && (
        <button type="button" className="ip-iconbtn -mr-2 -mt-2" onClick={onFechar} aria-label="Fechar aviso">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// ── Campo (rótulo acima, erro abaixo) ────────────────────────────────────────
export interface CampoBaseProps {
  id: string;
  rotulo: string;
  erro?: string | null;
  dica?: string;
  className?: string;
  /** Campo exigido pela validação: o controle recebe aria-required (o rótulo visível não muda). */
  obrigatorio?: boolean;
  /** Campo dispensável: acrescenta "(opcional)" ao rótulo visível. Quem não leva a marca é obrigatório. */
  opcional?: boolean;
}

export function descrito(id: string, erro?: string | null, dica?: string): string | undefined {
  return erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
}

export function CampoCaixa({ id, rotulo, erro, dica, opcional, className = '', children }: CampoBaseProps & { children: React.ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-xs font-medium text-ip-muted">
        {rotulo}
        {opcional && ' (opcional)'}
      </label>
      {children}
      {erro ? (
        <p id={`${id}-erro`} className="text-xs font-medium text-ip-bad">
          {erro}
        </p>
      ) : dica ? (
        <p id={`${id}-dica`} className="text-xs text-ip-muted">
          {dica}
        </p>
      ) : null}
    </div>
  );
}

interface CampoTextoProps extends CampoBaseProps {
  valor: string;
  onMudar: (v: string) => void;
  tipo?: string;
  placeholder?: string;
  mascara?: (v: string) => string;
  maxLength?: number;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'email' | 'decimal' | 'search' | 'url' | 'none';
  desabilitado?: boolean;
}

export function CampoTexto(p: CampoTextoProps) {
  return (
    <CampoCaixa id={p.id} rotulo={p.rotulo} erro={p.erro} dica={p.dica} opcional={p.opcional} className={p.className}>
      <input
        id={p.id}
        name={p.id}
        type={p.tipo ?? 'text'}
        value={p.valor}
        placeholder={p.placeholder}
        maxLength={p.maxLength}
        autoComplete={p.autoComplete ?? 'off'}
        inputMode={p.inputMode}
        disabled={p.desabilitado}
        aria-required={p.obrigatorio || undefined}
        aria-invalid={p.erro ? true : undefined}
        aria-describedby={descrito(p.id, p.erro, p.dica)}
        className="ip-input"
        onChange={(ev: React.ChangeEvent<HTMLInputElement>) => p.onMudar(p.mascara ? p.mascara(ev.target.value) : ev.target.value)}
      />
    </CampoCaixa>
  );
}

export function Chip({ ativo, onClick, children }: { ativo?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="ip-chip" aria-pressed={ativo} onClick={onClick}>
      {children}
    </button>
  );
}

export function EstadoVazio({ titulo, texto }: { titulo: string; texto?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ip-line bg-ip-surface p-8 text-center">
      <Inbox size={28} className="mx-auto text-ip-muted" aria-hidden="true" />
      <p className="mt-3 text-sm font-semibold">{titulo}</p>
      {texto && <p className="ip-t13 mt-1 text-ip-muted">{texto}</p>}
      <Marca variante="mono" decorativo className="ip-logo-vazio mx-auto mt-5" />
    </div>
  );
}

/** Contêiner de página: título 28 px, subtítulo e área de ação. */
export function Pagina({ titulo, subtitulo, acao, children }: { titulo: string; subtitulo?: string; acao?: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.focus({ preventScroll: true });
  }, [titulo]);
  return (
    <div className="ip-gutter">
      <div className="ip-wrap py-8 sm:py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 ref={ref} tabIndex={-1} className="ip-h1">
              {titulo}
            </h1>
            {subtitulo && <p className="mt-2 max-w-3xl text-base text-ip-muted">{subtitulo}</p>}
          </div>
          {acao}
        </div>
        {children}
      </div>
    </div>
  );
}

/** Fallback de <Suspense>: ocupa a altura de uma tela (sem salto de layout) e avisa leitores de tela. */
export function Carregando({ rotulo = 'Carregando…' }: { rotulo?: string }) {
  return (
    <div className="ip-carregando" role="status">
      <span className="ip-spin" aria-hidden="true" />
      <span>{rotulo}</span>
    </div>
  );
}

const TEMPO_AVISO_MS = 8000;

/**
 * Um aviso de e-mail simulado. Some sozinho em 8 s, mas o relógio PARA enquanto o ponteiro ou o foco estiverem sobre ele,
 * para dar tempo de ler (WCAG 2.2.1, limite de tempo ajustável). O temporizador é desfeito ao desmontar.
 */
function Aviso({ aviso, aoFechar }: { aviso: Toast; aoFechar: (id: number) => void }) {
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    if (pausado) return undefined;
    const t = window.setTimeout(() => aoFechar(aviso.id), TEMPO_AVISO_MS);
    return () => window.clearTimeout(t);
  }, [pausado, aviso.id, aoFechar]);
  return (
    <div className="ip-toast" onPointerEnter={() => setPausado(true)} onPointerLeave={() => setPausado(false)} onFocus={() => setPausado(true)} onBlur={() => setPausado(false)}>
      <Mail size={16} className="mt-1 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold">{aviso.titulo}</p>
        <p className="break-words text-xs opacity-90">{aviso.texto}</p>
      </div>
      <button type="button" className="ip-iconbtn" onClick={() => aoFechar(aviso.id)} aria-label="Fechar aviso de e-mail">
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Região de avisos. A região (role="status") fica SEMPRE no DOM, vazia, e os avisos entram nela: leitores de tela só
 * anunciam de forma confiável o conteúdo que entra numa região já existente. Só anuncia o que entra (aria-atomic="false").
 */
export const Toasts = memo(function Toasts() {
  const { estado, despachar } = useLoja();
  const fechar = useCallback((id: number) => despachar({ tipo: 'toast/fechar', id }), [despachar]);
  return (
    <div className="ip-toasts" role="status" aria-live="polite" aria-atomic="false" aria-relevant="additions">
      {estado.toasts.map((t) => (
        <Aviso key={t.id} aviso={t} aoFechar={fechar} />
      ))}
    </div>
  );
});
