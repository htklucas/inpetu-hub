/**
 * Tipos e rascunho do fluxo do visitante (telas e dados da reserva em andamento). Fica no pacote principal: o App guarda o rascunho.
 */
import { type TelaLegal } from '../../rotas';
import { type Bloqueio, fmtData, hoje, somarDias } from '../../domain/regras';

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

interface ConflitoReserva {
  espacoId: string;
  bloco: Bloqueio;
  sugestoes: { inicio: string; fim: string }[];
}

export interface RascunhoReserva {
  filtros: { data: string; inicio: string; fim: string }; // o que está nos campos
  consulta: { data: string; inicio: string; fim: string } | null; // o que foi consultado (data ISO)
  espacoId: string | null;
  conflito: ConflitoReserva | null;
  dados: DadosReserva;
}

const DADOS_VAZIOS: DadosReserva = { nome: '', email: '', telefone: '', empresa: '', tipo: '', participantes: '', finalidade: '' };

/** Valores iniciais do Figma: 12/11/2026, 14:00 – 15:00 (29 dias depois do "hoje" simulado). */
export function novoRascunho(): RascunhoReserva {
  const dataIso = somarDias(hoje(), 29);
  return {
    filtros: { data: fmtData(dataIso), inicio: '14:00', fim: '15:00' },
    consulta: { data: dataIso, inicio: '14:00', fim: '15:00' },
    espacoId: null,
    conflito: null,
    dados: DADOS_VAZIOS,
  };
}
