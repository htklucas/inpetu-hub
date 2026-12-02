import { useSyncExternalStore } from 'react';
import { SITE } from '../config/site';

/**
 * Gestão de consentimento (LGPD Arts. 7º I, 8º e 9º).
 *  - Opt-in ativo: nada opcional é ligado antes de um "sim" explícito; todas as opções começam desmarcadas.
 *  - Granular por categoria (analíticos, marketing); "necessários" são sempre ligados e não dependem de consentimento.
 *  - Revogável a qualquer momento, de forma gratuita e facilitada (Art. 8º §5º): rodapé → "Preferências de cookies".
 *  - O registro guarda a data e a versão da decisão: cabe ao controlador provar o consentimento (Art. 8º §2º).
 *
 * COMO ADICIONAR UMA FERRAMENTA (analytics, pixel, chat…): inclua-a em FERRAMENTAS_OPCIONAIS abaixo. O código dela
 * só roda depois do aceite da categoria e é desfeito (se `descarregar` existir) quando o consentimento é retirado.
 * NÃO coloque <script> de terceiros no index.html: isso dispararia antes do aceite.
 */
export type CategoriaOpcional = 'analiticos' | 'marketing';
export type Escolha = Record<CategoriaOpcional, boolean>;

export interface Registro {
  /** Versão do texto/categorias aceitos; se mudar, o aviso volta a aparecer (Art. 8º §6º). */
  versao: number;
  decididoEm: string; // ISO
  escolha: Escolha;
}

export interface FerramentaOpcional {
  id: string;
  categoria: CategoriaOpcional;
  nome: string;
  fornecedor: string;
  finalidade: string;
  /** Carrega a ferramenta (injeta script etc.). Pode devolver uma função que a desfaz. */
  carregar: () => void | (() => void);
}

/** Google Analytics 4: só carrega com o aceite de "Analíticos" e é desligado quando o consentimento é retirado. */
function carregarGA4(): () => void {
  const id = SITE.ga4 as string;
  const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  // O gtag.js exige o objeto `arguments` (não um array) na fila.
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    (w.dataLayer as unknown[]).push(arguments);
  };
  w[`ga-disable-${id}`] = false;
  const gtag = w.gtag as (...args: unknown[]) => void;
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.inpetu = 'ga4';
  document.head.appendChild(script);
  return () => {
    w[`ga-disable-${id}`] = true; // interrompe novos envios do que já está em memória
    script.remove();
    apagarCookiesGA();
  };
}

/**
 * Google Tag Manager: só carrega com o aceite de "Analíticos". O que o contêiner já executou numa visita só some ao
 * recarregar a página; ao retirar o consentimento removemos o script e os cookies _ga*.
 */
function carregarGTM(): () => void {
  const id = SITE.gtm as string;
  const w = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  if (typeof w.gtag !== 'function') {
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer as unknown[]).push(arguments);
    };
  }
  (w.gtag as (...args: unknown[]) => void)('js', new Date());
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  script.dataset.inpetu = 'gtm';
  document.head.appendChild(script);
  return () => {
    script.remove();
    apagarCookiesGA();
  };
}

/** Apaga os cookies _ga* no domínio atual e nos domínios-pai (melhor esforço: o navegador só remove o que o escopo permitir). */
function apagarCookiesGA() {
  const partes = window.location.hostname.split('.');
  const dominios = ['', ...partes.map((_, i) => `.${partes.slice(i).join('.')}`)];
  document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((nome) => nome.startsWith('_ga'))
    .forEach((nome) => dominios.forEach((d) => (document.cookie = `${nome}=; Max-Age=0; path=/${d ? `; domain=${d}` : ''}`)));
}

/** Só entram as ferramentas configuradas (GA4 e/ou GTM); sem nenhuma, o site não usa ferramenta opcional. */
export const FERRAMENTAS_OPCIONAIS: FerramentaOpcional[] = [
  ...(SITE.ga4
    ? [
        {
          id: 'ga4',
          categoria: 'analiticos' as const,
          nome: 'Google Analytics 4',
          fornecedor: 'Google',
          finalidade: 'mede o uso do site de forma agregada (páginas visitadas, desempenho, dispositivo).',
          carregar: carregarGA4,
        },
      ]
    : []),
  ...(SITE.gtm
    ? [
        {
          id: 'gtm',
          categoria: 'analiticos' as const,
          nome: 'Google Tag Manager',
          fornecedor: 'Google',
          finalidade: 'carrega as ferramentas de medição de uso do site configuradas no contêiner.',
          carregar: carregarGTM,
        },
      ]
    : []),
];

const VERSAO_CONSENTIMENTO = 1;
const CHAVE = 'inpetu-consentimento';
const NADA: Escolha = { analiticos: false, marketing: false };

function ler(): Registro | null {
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const r = JSON.parse(bruto) as Partial<Registro>;
    if (r.versao !== VERSAO_CONSENTIMENTO || typeof r.decididoEm !== 'string' || !r.escolha) return null;
    return { versao: r.versao, decididoEm: r.decididoEm, escolha: { analiticos: r.escolha.analiticos === true, marketing: r.escolha.marketing === true } };
  } catch {
    return null; // armazenamento bloqueado ou conteúdo inválido: trata como "ainda não decidiu"
  }
}

interface Estado {
  registro: Registro | null;
  painelAberto: boolean;
}

let estado: Estado | null = null;
const ouvintes = new Set<() => void>();
const atual = (): Estado => (estado ??= { registro: ler(), painelAberto: false });
function mudar(parcial: Partial<Estado>) {
  estado = { ...atual(), ...parcial };
  sincronizarFerramentas();
  ouvintes.forEach((f) => f());
}

// ── ferramentas opcionais: só rodam com consentimento ─────────────────────────
const ativas = new Map<string, () => void>();
function sincronizarFerramentas() {
  const escolha = atual().registro?.escolha ?? NADA;
  for (const f of FERRAMENTAS_OPCIONAIS) {
    const deve = escolha[f.categoria] === true;
    const roda = ativas.has(f.id);
    if (deve && !roda) {
      const desfazer = f.carregar();
      ativas.set(f.id, typeof desfazer === 'function' ? desfazer : () => undefined);
    } else if (!deve && roda) {
      ativas.get(f.id)?.();
      ativas.delete(f.id);
    }
  }
}

/** Chame uma vez ao iniciar o app: religa o que o titular já havia aceitado. */
export function iniciarConsentimento() {
  sincronizarFerramentas();
}

export function salvarEscolha(escolha: Escolha) {
  const registro: Registro = { versao: VERSAO_CONSENTIMENTO, decididoEm: new Date().toISOString(), escolha };
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(registro));
  } catch {
    /* sem armazenamento: a escolha vale até recarregar */
  }
  mudar({ registro, painelAberto: false });
}
export const aceitarTodos = () => salvarEscolha({ analiticos: true, marketing: true });
/** Recusar e revogar são a mesma ação: nada opcional fica ligado. */
export const recusarOpcionais = () => salvarEscolha(NADA);

export const abrirPreferencias = () => mudar({ painelAberto: true });
export const fecharPreferencias = () => mudar({ painelAberto: false });

const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};
const SERVIDOR: Estado = { registro: null, painelAberto: false };

export function useConsentimento(): Estado {
  return useSyncExternalStore(assinar, atual, () => SERVIDOR);
}
