/**
 * Configuração do site lida do ambiente (variáveis VITE_*, no .env local e em "Environment variables" no Netlify).
 * Nada aqui é segredo: tudo vira texto público no JavaScript. Valor ausente = null (a interface mostra [PREENCHER]
 * onde a lei exige a informação, ou simplesmente omite o recurso, como GA4 e WhatsApp).
 */
const env = import.meta.env as Record<string, string | undefined>;
const ler = (chave: string): string | null => {
  const v = env[chave]?.trim();
  return v ? v : null;
};

/**
 * Dados institucionais da mantenedora. O InPETU hub é uma unidade da UFSC e não tem CNPJ próprio: para contratos,
 * notas e convênios valem os dados da universidade. Fonte: https://propesquisador.ufsc.br/dados-institucionais-2/
 * As variáveis VITE_* abaixo, se definidas, sobrescrevem estes valores.
 */
const INSTITUCIONAL = {
  razaoSocial: 'Universidade Federal de Santa Catarina (UFSC)',
  cnpj: '83.899.526/0001-82',
  endereco: 'Av. Luiz Boiteux Piazza, 1380-1984 (Sapiens Parque), Canasvieiras, Florianópolis/SC, CEP 88054-700',
  telefone: '+55 (48) 3239-2030',
};

const whatsappDigitos = (ler('VITE_WHATSAPP_NUMERO') ?? '').replace(/\D/g, '');
const ga4 = ler('VITE_GA4_MEASUREMENT_ID');
// Google Tag Manager: já vem configurado; VITE_GTM_ID troca o contêiner e VITE_GTM_ID= (vazio) desliga.
const gtm = (env.VITE_GTM_ID === undefined ? 'GTM-TR7XMJJ2' : env.VITE_GTM_ID.trim()).toUpperCase();
const ga4Valido = ga4 && /^G-[A-Z0-9]{4,}$/.test(ga4) ? ga4 : null;
const gtmValido = /^GTM-[A-Z0-9]{4,}$/.test(gtm) ? gtm : null;

export const SITE = {
  /** Endereço público (sem barra final). Se vazio, o navegador usa o endereço em que está aberto. */
  url: ler('VITE_SITE_URL')?.replace(/\/+$/, '') ?? null,

  /** [EMAIL_DESTINO] — canal de atendimento e de requisições de titulares. */
  emailAtendimento: ler('VITE_EMAIL_DESTINO') ?? 'contato@inpetu.com.br',
  /** Telefone de atendimento, no formato que quiser exibir. */
  telefone: ler('VITE_TELEFONE') ?? INSTITUCIONAL.telefone,
  /** [WHATSAPP_NUMERO] — só dígitos com país e DDD (ex.: 5548999990000). Número fora desse padrão é ignorado. */
  whatsapp: /^\d{12,13}$/.test(whatsappDigitos) ? whatsappDigitos : null,

  /** Identificação da empresa (Decreto nº 7.962/2013, art. 2º, I e II). */
  razaoSocial: ler('VITE_RAZAO_SOCIAL') ?? INSTITUCIONAL.razaoSocial,
  cnpj: ler('VITE_CNPJ') ?? INSTITUCIONAL.cnpj,
  endereco: ler('VITE_ENDERECO_COMPLETO') ?? INSTITUCIONAL.endereco,

  /** [GA4_MEASUREMENT_ID] — só é aceito no formato G-XXXXXXXX. Sem ele, nenhum rastreador é carregado. */
  ga4: ga4Valido,
  /** [GTM_ID] — formato GTM-XXXXXXX. Só é carregado depois do aceite de "Analíticos". */
  gtm: gtmValido,
  /** Há alguma ferramenta analítica configurada (GA4 ou GTM)? Decide os textos de privacidade. */
  analitica: Boolean(ga4Valido || gtmValido),
} as const;

/** Foto do hero da Home (caminho em /public). null = sem foto (nenhuma requisição a arquivo inexistente). */
export const HERO_FOTO: string | null = null;

/** Link de conversa no WhatsApp (https://wa.me/...), ou null se o número não estiver configurado. */
export function linkWhatsapp(mensagem = 'Olá! Gostaria de falar com o InPETU hub.'): string | null {
  return SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mensagem)}` : null;
}

/** "5548999990000" → "+55 (48) 99999-0000" (exibição). */
export function formatarWhatsapp(digitos: string): string {
  const ddd = digitos.slice(2, 4);
  const resto = digitos.slice(4);
  const corte = resto.length === 9 ? 5 : 4;
  return `+${digitos.slice(0, 2)} (${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}
