import { ROTAS_SEO, SEO_PADRAO } from './config/seo';
import { SITE } from './config/site';
import { CAMINHO_LEGAL, type TelaLegal } from './rotas';

/**
 * Atualiza título, descrição, canonical e Open Graph ao mudar de tela (útil a quem usa várias abas, ao histórico e
 * ao Google, que executa JavaScript). As páginas legais também têm HTML estático próprio gerado no build.
 */
const TITULO_TELA: Record<string, string> = {
  home: SEO_PADRAO.titulo,
  reserva1: 'Reservar espaço | InPETU hub',
  reserva2: 'Seus dados | Reserva de espaço | InPETU hub',
  reserva3: 'Solicitação de reserva registrada | InPETU hub',
  visita: 'Solicitar visita técnica | InPETU hub',
  visitaOk: 'Visita técnica registrada | InPETU hub',
  chamado: 'Abrir chamado | InPETU hub',
  chamadoOk: 'Chamado aberto | InPETU hub',
  gestor: 'Área do Gestor | InPETU hub',
  prestador: 'Área do Prestador | InPETU hub',
};

export interface MetaPagina {
  titulo: string;
  descricao: string;
  caminho: string;
}

export function metaDaTela(perfil: string, tela: string): MetaPagina {
  if (tela in CAMINHO_LEGAL) {
    const caminho = CAMINHO_LEGAL[tela as TelaLegal];
    const rota = ROTAS_SEO.find((r) => r.caminho === caminho);
    if (rota) return { titulo: rota.titulo, descricao: rota.descricao, caminho };
  }
  const chave = perfil === 'visitante' ? tela : perfil;
  return { titulo: TITULO_TELA[chave] ?? SEO_PADRAO.titulo, descricao: SEO_PADRAO.descricao, caminho: '/' };
}

function definirMeta(seletor: string, atributo: 'name' | 'property', nome: string, conteudo: string) {
  let el = document.head.querySelector<HTMLMetaElement>(seletor);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(atributo, nome);
    document.head.appendChild(el);
  }
  el.setAttribute('content', conteudo);
}

export function aplicarMeta({ titulo, descricao, caminho }: MetaPagina) {
  const base = SITE.url ?? window.location.origin;
  const url = `${base}${caminho === '/' ? '/' : caminho}`;
  document.title = titulo;
  definirMeta('meta[name="description"]', 'name', 'description', descricao);
  definirMeta('meta[property="og:title"]', 'property', 'og:title', titulo);
  definirMeta('meta[property="og:description"]', 'property', 'og:description', descricao);
  definirMeta('meta[property="og:url"]', 'property', 'og:url', url);
  definirMeta('meta[name="twitter:title"]', 'name', 'twitter:title', titulo);
  definirMeta('meta[name="twitter:description"]', 'name', 'twitter:description', descricao);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}
