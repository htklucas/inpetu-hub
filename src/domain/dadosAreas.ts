/**
 * dados: partes usadas SÓ pelas telas carregadas sob demanda (fluxos do visitante, Gestor, Prestador).
 * Ficam à parte de dados.ts para não pesar no pacote principal.
 */
import { type StatusChamado, type TipoSolicitante } from './tipos';

/** Status de chamado do Figma. Equivalência com o briefing: Pendente = Aberto,
 *  Em Atendimento = Em andamento, Concluído = Resolvido. */
export const STATUS_CHAMADO: readonly StatusChamado[] = ['Aberto', 'Em andamento', 'Resolvido', 'Fechado'];

/** false = alerta e sinalização ao Gestor; true = impede o envio (regra R4 do Guia de Estudo). */
export const BLOQUEAR_CAPACIDADE = false;

/** Datas aaaa-mm-dd que não contam como dia útil na regra de antecedência da visita. Vazia = feriados ignorados. */
export const FERIADOS: string[] = [];

export const ANTECEDENCIA_VISITA_DIAS_UTEIS = 3;

/** grade de sugestões de horário. */
export const JANELA_SUGESTOES = { inicio: '08:00', fim: '18:00', passoMin: 60, maximo: 3 };

export const TIPOS_SOLICITANTE: readonly TipoSolicitante[] = ['Empreendedor', 'Residente', 'Visitante', 'Instituição'];

export const TIPOS_ESPACO = ['Auditório', 'Sala de reuniões', 'Sala de mentoria', 'Laboratório', 'Coworking'];

export const RECURSOS_ESPACO = ['TV 55"', 'Quadro branco', 'Videoconferência', 'Projetor', 'Som', 'Wi-Fi dedicado', 'Ar-condicionado'];

export const CATEGORIAS_CHAMADO = [
  'Infraestrutura / equipamentos',
  'Internet e Wi-Fi',
  'Limpeza e conservação',
  'Acesso e segurança',
  'Outro assunto',
];

export const MOTIVOS_RESERVA = [
  { rotulo: 'Capacidade insuficiente', texto: 'Capacidade insuficiente: o espaço não comporta o número de participantes informado.' },
  { rotulo: 'Horário indisponível', texto: 'Horário indisponível: já existe outra atividade programada nesta faixa.' },
  { rotulo: 'Fora do escopo', texto: 'Fora do escopo: a atividade não se enquadra nas finalidades do espaço.' },
];

export const MOTIVOS_VISITA = [
  { rotulo: 'Data indisponível', texto: 'Data indisponível: a equipe não consegue receber o grupo nesta data.' },
  { rotulo: 'Capacidade do grupo', texto: 'Capacidade do grupo: o tamanho do grupo excede o que o hub consegue receber.' },
  { rotulo: 'Fora do escopo', texto: 'Fora do escopo: o objetivo da visita não se enquadra nas visitas guiadas do hub.' },
];

/** Números fictícios do Figma (G6) por mês e por espaço; somam-se ao que acontece na sessão. */
export const BASE_RELATORIOS = {
  meses: [
    { mes: '2026-07', rotulo: 'Jul/2026', reservas: 10, visitas: 3, chamados: 6, horas: 41, porEspaco: { 'esp-aud': 5, 'esp-reu': 4, 'esp-re1': 1 } },
    { mes: '2026-08', rotulo: 'Ago/2026', reservas: 14, visitas: 4, chamados: 8, horas: 55, porEspaco: { 'esp-aud': 7, 'esp-reu': 5, 'esp-re1': 2 } },
    { mes: '2026-09', rotulo: 'Set/2026', reservas: 17, visitas: 5, chamados: 9, horas: 68, porEspaco: { 'esp-aud': 8, 'esp-reu': 7, 'esp-re1': 2 } },
    { mes: '2026-10', rotulo: 'Out/2026*', reservas: 18, visitas: 6, chamados: 11, horas: 74, porEspaco: { 'esp-aud': 9, 'esp-reu': 7, 'esp-re1': 2 } },
  ] as { mes: string; rotulo: string; reservas: number; visitas: number; chamados: number; horas: number; porEspaco: Record<string, number> }[],
  confirmadasNoMesBase: 18,
};
