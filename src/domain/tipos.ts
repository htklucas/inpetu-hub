/**
 * Tipos do domínio do InPETU hub (reservas, visitas, chamados, histórico e o estado global). Só tipos: nenhum código executa aqui.
 */
import { type Espaco } from '../config/espacos';

export type Perfil = 'visitante' | 'gestor' | 'prestador';

export type TipoSolicitante = 'Empreendedor' | 'Residente' | 'Visitante' | 'Instituição';

type StatusPedido = 'Pendente' | 'Confirmada' | 'Recusada';

export type StatusChamado = 'Aberto' | 'Em andamento' | 'Resolvido' | 'Fechado';

export type Tom = 'ok' | 'aviso' | 'erro' | 'info' | 'neutro';

export type Autor = 'Gestor' | 'Prestador' | 'Sistema';

export type RefHistorico = 'reserva' | 'visita' | 'chamado';

export interface Solicitante {
  id: string;
  nome: string;
  tipo: TipoSolicitante;
  empresa: string;
  email: string;
  telefone: string; // só dígitos
}

/** Prova do aceite legal (CDC + LGPD Art. 8º §2º: cabe ao controlador provar o consentimento/ciência). */
export interface AceiteLegal {
  /** "Li e concordo com os Termos de Uso" (checkbox marcado ativamente pelo solicitante). */
  termosDeUso: true;
  /** "Estou ciente da Política de Privacidade". */
  politicaDePrivacidade: true;
  /** Momento do aceite, ISO 8601 em UTC (relógio real, não o "hoje" simulado da demonstração). */
  aceitoEm: string;
  /** Versão dos documentos aceitos (VERSAO_POLITICA em src/config/privacidade.ts). */
  versaoDocumentos: string;
}

export interface Reserva {
  id: string;
  espacoId: string;
  data: string; // ISO aaaa-mm-dd
  inicio: string; // HH:MM
  fim: string;
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  tipo: TipoSolicitante;
  participantes: number;
  finalidade: string;
  status: StatusPedido;
  motivoRecusa?: string;
  confirmadaNaSessao?: boolean;
  criadoEm: string; // aaaa-mm-ddTHH:MM
  /** Aceite dos Termos de Uso e ciência da Política; ausente só nos dados de exemplo anteriores a este recurso. */
  aceite?: AceiteLegal;
}

export interface Visita {
  id: string;
  instituicao: string;
  email: string;
  telefone: string;
  data: string;
  inicio: string;
  fim: string;
  visitantes: number;
  objetivo: string;
  status: StatusPedido;
  motivoRecusa?: string;
  confirmadaNaSessao?: boolean;
  criadoEm: string;
}

export interface Reuniao {
  id: string;
  data: string;
  inicio: string;
  fim: string;
  titulo: string;
  espacoId: string | null;
}

export interface Prestador {
  id: string;
  nome: string;
  area: string;
}

export interface Chamado {
  numero: number;
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  categoria: string;
  espacoId: string | null;
  assunto: string;
  descricao: string;
  status: StatusChamado;
  prestadorId: string | null;
  abertoEm: string; // ISO aaaa-mm-dd
  criadoNaSessao?: boolean;
}

export interface Historico {
  id: string;
  ref: RefHistorico;
  refId: string;
  quando: string;
  autor: Autor;
  de: string | null;
  para: string;
  nota?: string;
}

export interface Toast {
  id: number;
  titulo: string;
  texto: string;
}

interface Sessao {
  gestor: boolean;
  prestadorId: string | null;
}

export interface Estado {
  espacos: Espaco[];
  reservas: Reserva[];
  visitas: Visita[];
  reunioes: Reuniao[];
  chamados: Chamado[];
  solicitantes: Solicitante[];
  historico: Historico[];
  sessao: Sessao;
  toasts: Toast[];
  seq: number;
  proxChamado: number;
  ultimoEmail: string;
  ultimo: { reservaId: string | null; visitaId: string | null; chamado: number | null };
}
