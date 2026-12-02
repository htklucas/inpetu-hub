import type { MouseEvent } from 'react';

/**
 * Rotas dos documentos legais, com URL de verdade (/privacidade, /termos, /cancelamento): podem ser indexadas,
 * compartilhadas e abertas em nova aba. O resto do app (telas do visitante, Gestor, Prestador) continua em
 * estado interno + hash (#gestor, #prestador). Links antigos como /#privacidade seguem funcionando.
 */
export type TelaLegal = 'privacidade' | 'termos' | 'cancelamento';

export const CAMINHO_LEGAL: Record<TelaLegal, string> = {
  privacidade: '/privacidade',
  termos: '/termos',
  cancelamento: '/cancelamento',
};

const EVENTO = 'inpetu:rota';

/** Qual documento legal a URL atual pede (caminho real ou hash antigo), ou null. */
export function telaLegalDaUrl(): TelaLegal | null {
  try {
    const caminho = window.location.pathname.replace(/\/+$/, '').replace(/\.html$/, '');
    for (const [tela, c] of Object.entries(CAMINHO_LEGAL)) if (caminho === c) return tela as TelaLegal;
    const h = window.location.hash.replace('#', '');
    if (h === 'privacidade' || h === 'encarregado') return 'privacidade';
    if (h === 'termos') return 'termos';
    if (h === 'cancelamento') return 'cancelamento';
  } catch {
    /* ambiente sem location */
  }
  return null;
}

/** Navega sem recarregar a página (e sem perder o que o visitante já digitou nos formulários). */
export function navegar(destino: string) {
  try {
    window.history.pushState(null, '', destino);
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    window.location.assign(destino);
  }
}

/** Volta a URL para a raiz sem empilhar histórico (ao sair de um documento legal pelo app). */
export function limparCaminho() {
  try {
    if (window.location.pathname !== '/' || window.location.hash) window.history.replaceState(null, '', `/${window.location.search}`);
  } catch {
    /* sem history API */
  }
}

/** Handler de clique para <a href="/privacidade">: SPA no clique normal, comportamento padrão com Ctrl/⌘/botão do meio. */
export function aoClicarLinkInterno(destino: string) {
  return (ev: MouseEvent<HTMLElement>) => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navegar(destino);
  };
}

/** Assina qualquer mudança de rota (voltar/avançar, hash ou navegar()). Devolve a função que cancela. */
export function assinarRota(f: () => void): () => void {
  window.addEventListener('popstate', f);
  window.addEventListener('hashchange', f);
  window.addEventListener(EVENTO, f);
  return () => {
    window.removeEventListener('popstate', f);
    window.removeEventListener('hashchange', f);
    window.removeEventListener(EVENTO, f);
  };
}
