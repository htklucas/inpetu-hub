/**
 * Constantes e parâmetros de negócio (antecedência da visita, motivos de recusa, contas de demonstração, base dos relatórios). Cada constante é um ponto de ajuste.
 * (Núcleo: só o que o pacote principal usa; o resto está em dadosAreas.)
 */
import { type Prestador } from './tipos';

/**
 * "Hoje" simulado, como no Figma (quarta, 14/10/2026).
 * Configurável pela variável de ambiente VITE_HOJE_SIMULADO (aaaa-mm-dd): sem a variável vale o padrão
 * abaixo; qualquer outro valor (por exemplo "real") usa o relógio do navegador.
 */
function lerDataSimulada(): string | null {
  const padrao = '2026-10-14';
  let bruto: string | undefined;
  try {
    bruto = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_HOJE_SIMULADO;
  } catch {
    bruto = undefined; // ambiente sem import.meta (ex.: bundle clássico)
  }
  if (bruto === undefined) return padrao;
  const v = bruto.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

export const HOJE_SIMULADO: string | null = lerDataSimulada();

export const DURACAO_VISITA_MIN = 90;

export const PRESTADORES: Prestador[] = [
  { id: 'pr-1', nome: 'Carlos Menezes', area: 'Manutenção e infraestrutura' },
  { id: 'pr-2', nome: 'Marta Quintino', area: 'Redes e Wi-Fi' },
];

/** Contas de demonstração (premissa 11): autenticar() não é segurança de verdade. */
export const CONTAS_DEMO = {
  gestor: [{ email: 'marina.costa@inpetuhub.ufsc.br', senha: 'gestor123', nome: 'Marina Costa' }],
  prestador: [
    { email: 'carlos.menezes@servicos.com.br', senha: 'prestador123', prestadorId: 'pr-1' },
    { email: 'marta.quintino@redesul.com.br', senha: 'prestador123', prestadorId: 'pr-2' },
  ],
};
