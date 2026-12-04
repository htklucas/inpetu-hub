/**
 * Tipos e rascunho do fluxo do visitante (telas e dados da reserva em andamento). Fica no pacote principal: o App guarda o rascunho.
 */
import { type TelaLegal } from '../../rotas';
import { type Bloqueio } from '../../domain/regras';

export type TelaVisitante = 'home' | 'reserva1' | 'reserva2' | 'reserva3' | 'visita' | 'visitaOk' | 'chamado' | 'chamadoOk' | TelaLegal;

export interface DadosReserva {
  nome: string;
  email: string;
  telefone: string;
  empresa: string;
  tipo: string;
  participantes: string;
  finalidade: string;
}

export interface RascunhoReserva {
  espacoId: string | null;
  filtros: { data: string; inicio: string; fim: string }; // o que está nos campos ('' = ainda não escolhido)
  consulta: { data: string; inicio: string; fim: string } | null; // o que foi confirmado no passo 1 (data ISO)
  conflito: Bloqueio | null; // o horário foi ocupado enquanto os dados eram preenchidos
  dados: DadosReserva;
}

const DADOS_VAZIOS: DadosReserva = { nome: '', email: '', telefone: '', empresa: '', tipo: '', participantes: '', finalidade: '' };

/** Reserva em branco: a pessoa escolhe primeiro o espaço, depois a data e o horário. */
export function novoRascunho(): RascunhoReserva {
  return { espacoId: null, filtros: { data: '', inicio: '', fim: '' }, consulta: null, conflito: null, dados: DADOS_VAZIOS };
}
