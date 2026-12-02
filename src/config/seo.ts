/**
 * Metadados de SEO por rota. Dados puros (sem import.meta nem React), porque dois lugares leem este arquivo:
 *  - o app (src/seo.ts), que atualiza título/descrição/canonical ao navegar;
 *  - o build (vite.config.ts), que gera um HTML estático por rota legal com as metatags certas
 *    (rastreadores do WhatsApp e do Facebook não executam JavaScript).
 */
export const SEO_PADRAO = {
  titulo: 'InPETU hub | Reserva de espaços, visitas técnicas e chamados',
  descricao:
    'Reserve auditório, salas de reunião e coworking, agende visitas técnicas e abra chamados no InPETU hub, o Centro de Inovação, Pesquisa, Empreendedorismo e Tecnologia da UFSC.',
};

export interface RotaSeo {
  caminho: string;
  titulo: string;
  descricao: string;
}

/** Rotas com URL própria (indexáveis). A Home ("/") usa SEO_PADRAO. */
export const ROTAS_SEO: RotaSeo[] = [
  {
    caminho: '/privacidade',
    titulo: 'Política de Privacidade | InPETU hub',
    descricao: 'Quais dados pessoais o InPETU hub trata, para quê, por quanto tempo, com quem compartilha e como exercer seus direitos de titular (LGPD).',
  },
  {
    caminho: '/termos',
    titulo: 'Termos de Uso | InPETU hub',
    descricao: 'Regras de uso do site e do sistema de reservas, visitas técnicas e chamados do InPETU hub.',
  },
  {
    caminho: '/cancelamento',
    titulo: 'Reservas, Cancelamento e Reembolso | InPETU hub',
    descricao: 'Como funcionam as reservas, o direito de arrependimento de 7 dias (CDC, art. 49), reagendamento, cancelamento e reembolso no InPETU hub.',
  },
];
