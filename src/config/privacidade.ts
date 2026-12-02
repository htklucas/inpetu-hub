/**
 * Privacidade e LGPD (Lei nº 13.709/2018) — fonte única dos dados que aparecem na Política de Privacidade,
 * nos Termos de Uso, na central de preferências e nos avisos dos formulários.
 * Referência: texto compilado da lei em github.com/ctresb/leis (federal/leis-ordinarias/2018/lei-13709-2018-08-14.md).
 *
 * ▸ Itens marcados com `null` ou "A definir" dependem de decisão jurídica/negocial do InPETU hub e DEVEM ser
 *   preenchidos antes de o site operar com dados reais (ver README, seção "LGPD").
 * ▸ Se mudar algo aqui que altere finalidade, base legal, compartilhamento ou prazo, aumente VERSAO_POLITICA e
 *   avise os titulares (Art. 8º §6º e Art. 9º §2º).
 */

import { SITE } from './site';

/** Marcador visível de dado que a empresa ainda precisa informar (aparece em destaque nas páginas e no rodapé). */
export const A_DEFINIR = '[PREENCHER]';

export const VERSAO_POLITICA = '0.1 (minuta para revisão jurídica)';
export const ATUALIZADA_EM = '2026-12-01';

/** Controlador (Art. 5º VI; Art. 9º III e IV). */
export const CONTROLADOR = {
  nome: 'InPETU hub',
  descricao: 'Centro de Inovação, Pesquisa, Empreendedorismo e Tecnologia da UFSC',
  /** O hub é uma unidade da UFSC, sem CNPJ próprio: razão social, CNPJ e endereço abaixo são os da mantenedora. */
  dadosInstitucionais: { nome: 'Dados institucionais da UFSC', url: 'https://propesquisador.ufsc.br/dados-institucionais-2/' },
  /** Endereço completo (padrão: o da UFSC no Sapiens Parque; VITE_ENDERECO_COMPLETO sobrescreve). */
  endereco: SITE.endereco,
  enderecoParcial: 'Sapiens Parque, Florianópolis/SC',
  razaoSocial: SITE.razaoSocial, // VITE_RAZAO_SOCIAL
  cnpj: SITE.cnpj, // VITE_CNPJ
};

/** E-mail geral do InPETU hub. Enquanto não houver Encarregado formalmente indicado, é o canal para pedidos de titulares. */
const CONTATO_GERAL = SITE.emailAtendimento; // VITE_EMAIL_DESTINO (padrão: contato@inpetu.com.br)

/** Site institucional do hub (WordPress/UFSC): tem política própria (comentários, Gravatar, cookies de conta e mídia incorporada). */
export const SITE_INSTITUCIONAL = { nome: 'site institucional do InPETU hub', url: 'https://inpetuhub.sites.ufsc.br' };

/** Encarregado pelo tratamento de dados — DPO (Art. 5º VIII; Art. 41 §1º: identidade e contato públicos). */
export const ENCARREGADO = {
  nome: null as string | null, // PENDENTE: nome da pessoa/área indicada (Art. 41 exige divulgar a identidade)
  email: null as string | null, // PENDENTE: e-mail próprio do Encarregado; enquanto vazio vale CONTATO_GERAL
};

/** E-mail que a política exibe para requisições de titulares: o do Encarregado, quando existir; senão o geral. */
export const canalTitulares = () => ENCARREGADO.email ?? CONTATO_GERAL;

/** Autoridade Nacional de Proteção de Dados — onde peticionar (Art. 18 §1º). */
export const ANPD = { nome: 'Autoridade Nacional de Proteção de Dados (ANPD)', url: 'https://www.gov.br/anpd' };

export type IdTratamento = 'reserva' | 'visita' | 'chamado' | 'acesso' | 'cadastro';

export interface Tratamento {
  id: IdTratamento;
  titulo: string;
  /** Dados pessoais coletados (Art. 6º III: só o necessário). */
  dados: string[];
  /** Campos opcionais (o titular pode não informar). */
  opcionais: string[];
  finalidade: string;
  /** Base legal sugerida (Art. 7º). `confirmar` = precisa de validação do jurídico. */
  baseLegal: string;
  confirmar: boolean;
  compartilhamento: string;
  retencao: string;
}

const COMPARTILHAMENTO_PADRAO =
  'Não há venda nem cessão a terceiros. Os dados ficam com a equipe do hub (Gestor e, nos chamados, o Prestador de serviço encaminhado) e com o provedor de hospedagem (operador), na medida do necessário.';

export const TRATAMENTOS: Record<IdTratamento, Tratamento> = {
  reserva: {
    id: 'reserva',
    titulo: 'Reserva de espaço',
    dados: ['nome completo', 'e-mail', 'tipo de solicitante', 'número de participantes', 'finalidade da reserva'],
    opcionais: ['telefone', 'empresa/startup'],
    finalidade: 'Analisar o pedido, confirmar ou recusar a reserva, avisar sobre o resultado e manter o histórico de uso dos espaços.',
    baseLegal: 'Art. 7º, V — procedimento preliminar a contrato, a pedido do titular.',
    confirmar: true,
    compartilhamento: COMPARTILHAMENTO_PADRAO,
    retencao: 'Enquanto a solicitação estiver em análise e depois por prazo a definir pelo hub para relatórios de uso (Art. 15 e 16). Pode ser eliminada a pedido, salvo obrigação de guarda.',
  },
  visita: {
    id: 'visita',
    titulo: 'Visita técnica',
    dados: ['nome da instituição ou do responsável', 'e-mail', 'data e horário', 'número de visitantes', 'objetivo da visita'],
    opcionais: ['telefone'],
    finalidade: 'Agendar a visita guiada, verificar a agenda, confirmar ou recusar e avisar o solicitante.',
    baseLegal: 'Art. 7º, V — procedimento preliminar a contrato, a pedido do titular.',
    confirmar: true,
    compartilhamento: COMPARTILHAMENTO_PADRAO,
    retencao: 'Até a realização da visita e depois por prazo a definir pelo hub para relatórios (Art. 15 e 16).',
  },
  chamado: {
    id: 'chamado',
    titulo: 'Abertura de chamado',
    dados: ['nome completo', 'e-mail', 'categoria do problema', 'assunto', 'descrição do problema'],
    opcionais: ['telefone', 'espaço relacionado'],
    finalidade: 'Registrar o problema, encaminhá-lo ao prestador adequado, acompanhar o atendimento e avisar sobre mudanças de status.',
    baseLegal: 'Art. 7º, V — a pedido do titular; e Art. 7º, IX — interesse legítimo do hub na manutenção das instalações.',
    confirmar: true,
    compartilhamento: 'Com o Prestador de serviço a quem o Gestor encaminhar o chamado, somente os dados necessários ao atendimento. ' + COMPARTILHAMENTO_PADRAO,
    retencao: 'Enquanto o chamado estiver aberto e depois por prazo a definir pelo hub (Art. 15 e 16).',
  },
  acesso: {
    id: 'acesso',
    titulo: 'Acesso do Gestor e do Prestador',
    dados: ['e-mail de acesso', 'senha (armazenada somente de forma protegida no ambiente de produção)'],
    opcionais: [],
    finalidade: 'Autenticar a equipe autorizada e proteger o acesso aos dados dos solicitantes (Art. 46).',
    baseLegal: 'Art. 7º, IX — interesse legítimo (segurança); ou Art. 7º, V, conforme o vínculo.',
    confirmar: true,
    compartilhamento: 'Não há compartilhamento.',
    retencao: 'Enquanto o vínculo com o hub existir.',
  },
  cadastro: {
    id: 'cadastro',
    titulo: 'Cadastro de solicitantes (área do Gestor)',
    dados: ['nome', 'tipo', 'e-mail'],
    opcionais: ['telefone', 'empresa'],
    finalidade: 'Manter um cadastro de quem já usou os serviços para agilizar novos atendimentos.',
    baseLegal: 'Art. 7º, IX — interesse legítimo do hub, respeitadas as expectativas do titular.',
    confirmar: true,
    compartilhamento: 'Não há compartilhamento.',
    retencao: 'Enquanto houver relacionamento e por prazo a definir pelo hub (Art. 15 e 16).',
  },
};

/** Direitos do titular — Art. 18, incisos I a IX (texto resumido; o prazo vem do Art. 19). */
export const DIREITOS_TITULAR: { inciso: string; titulo: string; texto: string }[] = [
  { inciso: 'I', titulo: 'Confirmação do tratamento', texto: 'Saber se tratamos dados seus.' },
  { inciso: 'II', titulo: 'Acesso', texto: 'Receber uma cópia dos dados que temos sobre você.' },
  { inciso: 'III', titulo: 'Correção', texto: 'Corrigir dados incompletos, inexatos ou desatualizados.' },
  { inciso: 'IV', titulo: 'Anonimização, bloqueio ou eliminação', texto: 'Pedir a limitação ou a exclusão de dados desnecessários, excessivos ou tratados em desconformidade com a lei.' },
  { inciso: 'V', titulo: 'Portabilidade', texto: 'Pedir seus dados para levar a outro fornecedor, conforme regulamentação da ANPD.' },
  { inciso: 'VI', titulo: 'Eliminação dos dados tratados com consentimento', texto: 'Pedir a exclusão, salvo as hipóteses de guarda previstas no Art. 16.' },
  { inciso: 'VII', titulo: 'Informação sobre compartilhamento', texto: 'Saber com quais entidades públicas e privadas compartilhamos seus dados.' },
  { inciso: 'VIII', titulo: 'Informação sobre o consentimento', texto: 'Saber que pode não consentir e quais as consequências da recusa.' },
  { inciso: 'IX', titulo: 'Revogação do consentimento', texto: 'Retirar o consentimento a qualquer momento, de forma gratuita e facilitada (Art. 8º §5º). Use "Preferências de cookies" no rodapé.' },
];

/* ── Inventário de armazenamento no navegador (cookies e afins) ─────────────────────────────
   Hoje o site NÃO define cookies e NÃO carrega scripts de terceiros (fonte e imagens são locais). */

export type CategoriaConsentimento = 'necessarios' | 'analiticos' | 'marketing';

export interface ItemArmazenamento {
  id: string;
  nome: string;
  categoria: CategoriaConsentimento | 'funcional';
  tipo: 'localStorage' | 'cookie';
  finalidade: string;
  duracao: string;
  /** Quando é gravado. */
  quando: string;
}

export const ARMAZENAMENTO: ItemArmazenamento[] = [
  {
    id: 'inpetu-consentimento',
    nome: 'inpetu-consentimento',
    categoria: 'necessarios',
    tipo: 'localStorage',
    finalidade: 'Guardar a sua escolha de cookies e a data dela (prova do consentimento, Art. 8º §2º).',
    duracao: 'Até você limpar os dados do navegador ou revogar a escolha.',
    quando: 'Quando você escolhe uma opção no aviso de privacidade.',
  },
  {
    id: 'inpetu-tema',
    nome: 'inpetu-tema',
    categoria: 'funcional',
    tipo: 'localStorage',
    finalidade: 'Lembrar o tema claro/escuro que você escolheu no botão do cabeçalho.',
    duracao: 'Até você voltar ao modo "Sistema" ou limpar os dados do navegador.',
    quando: 'Somente quando você clica no botão de tema. Não contém dado pessoal.',
  },
  // Só existe quando há GA4 ou GTM configurado, e mesmo assim só é gravado após o aceite de "Analíticos".
  ...(SITE.analitica
    ? [
        {
          id: 'ga4',
          nome: '_ga, _ga_*',
          categoria: 'analiticos' as const,
          tipo: 'cookie' as const,
          finalidade: 'Google Analytics e Tag Manager: distinguir visitantes e medir, de forma agregada, as páginas visitadas e o desempenho do site. Outros cookies podem ser definidos pelas ferramentas do contêiner do Tag Manager.',
          duracao: 'Até 2 anos (ou até você revogar o consentimento).',
          quando: 'Somente depois que você aceitar a categoria "Analíticos".',
        },
      ]
    : []),
];

export const CATEGORIAS_CONSENTIMENTO: { id: CategoriaConsentimento; titulo: string; descricao: string; obrigatoria: boolean }[] = [
  {
    id: 'necessarios',
    titulo: 'Estritamente necessários',
    descricao: 'Fazem o site funcionar e guardam suas escolhas de privacidade e de tema. Não podem ser desativados e não identificam você.',
    obrigatoria: true,
  },
  {
    id: 'analiticos',
    titulo: 'Analíticos',
    descricao: SITE.analitica
      ? 'Medem o uso do site com o Google Tag Manager e o Google Analytics (páginas visitadas, desempenho), de forma agregada, para melhorá-lo. Só são ativados se você aceitar.'
      : 'Medem o uso do site (páginas visitadas, desempenho) para melhorá-lo. Hoje nenhuma ferramenta analítica está em uso.',
    obrigatoria: false,
  },
  {
    id: 'marketing',
    titulo: 'Marketing',
    descricao: 'Personalizam comunicação e anúncios. Hoje nenhuma ferramenta de marketing está em uso.',
    obrigatoria: false,
  },
];
