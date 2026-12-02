import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

/**
 * Tema claro/escuro.
 *  - 'sistema' (padrão): segue prefers-color-scheme do navegador e acompanha mudanças em tempo real;
 *  - 'claro' | 'escuro': escolha manual, guardada no navegador; vence o sistema.
 * O CSS (src/styles/tokens.css) reage ao atributo <html data-theme>; sem atributo, vale o navegador.
 * O script inline do index.html aplica a escolha antes da primeira pintura (sem "piscar" de tema).
 */
export type Preferencia = 'sistema' | 'claro' | 'escuro';
export type TemaResolvido = 'claro' | 'escuro';

const CHAVE = 'inpetu-tema';
const CONSULTA_ESCURO = '(prefers-color-scheme: dark)';
const ORDEM: Preferencia[] = ['sistema', 'claro', 'escuro'];
const ATRIBUTO: Record<Exclude<Preferencia, 'sistema'>, 'light' | 'dark'> = { claro: 'light', escuro: 'dark' };

function lerPreferencia(): Preferencia {
  try {
    const v = window.localStorage.getItem(CHAVE);
    return v === 'claro' || v === 'escuro' ? v : 'sistema';
  } catch {
    return 'sistema'; // armazenamento bloqueado (modo privado, políticas): segue o sistema
  }
}

function aplicar(p: Preferencia) {
  const raiz = document.documentElement;
  if (p === 'sistema') raiz.removeAttribute('data-theme');
  else raiz.setAttribute('data-theme', ATRIBUTO[p]);
}

// ── Fontes externas de estado (useSyncExternalStore: sem efeito para sincronizar, sem render extra) ──
const ouvintes = new Set<() => void>();
let preferenciaAtual: Preferencia | null = null;
const preferencia = () => (preferenciaAtual ??= lerPreferencia());
function definir(p: Preferencia) {
  preferenciaAtual = p;
  aplicar(p);
  try {
    if (p === 'sistema') window.localStorage.removeItem(CHAVE);
    else window.localStorage.setItem(CHAVE, p);
  } catch {
    /* sem armazenamento: a escolha vale só até recarregar */
  }
  ouvintes.forEach((f) => f());
}
const assinarPreferencia = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};

function assinarSistema(f: () => void) {
  const mq = window.matchMedia(CONSULTA_ESCURO);
  mq.addEventListener('change', f);
  return () => mq.removeEventListener('change', f);
}
const sistemaEscuro = () => window.matchMedia(CONSULTA_ESCURO).matches;

interface ValorTema {
  preferencia: Preferencia;
  resolvido: TemaResolvido;
  alternar: () => void;
}
const TemaCtx = createContext<ValorTema | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const pref = useSyncExternalStore(assinarPreferencia, preferencia, () => 'sistema' as Preferencia);
  const escuroNoSistema = useSyncExternalStore(assinarSistema, sistemaEscuro, () => false);
  const resolvido: TemaResolvido = pref === 'sistema' ? (escuroNoSistema ? 'escuro' : 'claro') : pref;

  // Garante o atributo mesmo se o script do index.html não rodou (ex.: CSP restritiva).
  useEffect(() => aplicar(pref), [pref]);

  const alternar = useCallback(() => definir(ORDEM[(ORDEM.indexOf(preferencia()) + 1) % ORDEM.length]), []);
  const valor = useMemo(() => ({ preferencia: pref, resolvido, alternar }), [pref, resolvido, alternar]);
  return <TemaCtx.Provider value={valor}>{children}</TemaCtx.Provider>;
}

function useTema(): ValorTema {
  const v = useContext(TemaCtx);
  if (!v) throw new Error('useTema precisa estar dentro de <TemaProvider>.');
  return v;
}

const ROTULO: Record<Preferencia, string> = { sistema: 'automático (segue o navegador)', claro: 'claro', escuro: 'escuro' };

/** Botão discreto de tema: Sistema → Claro → Escuro → Sistema. */
export function TemaToggle({ className = '' }: { className?: string }) {
  const { preferencia: pref, alternar } = useTema();
  const proximo = ORDEM[(ORDEM.indexOf(pref) + 1) % ORDEM.length];
  const Icone = pref === 'sistema' ? Monitor : pref === 'claro' ? Sun : Moon;
  return (
    <button
      type="button"
      className={`ip-iconbtn ${className}`}
      onClick={alternar}
      aria-label={`Tema ${ROTULO[pref]}. Ativar tema ${ROTULO[proximo]}`}
      title={`Tema: ${ROTULO[pref]}`}
    >
      <Icone size={18} aria-hidden="true" />
    </button>
  );
}
