/**
 * Regras de negócio: funções puras, sem JSX (datas, validações, conflitos de horário, sugestões, agenda, relatórios).
 * (Núcleo: só o que o pacote principal usa; o resto está em regrasAreas.)
 */
import { type Espaco } from '../config/espacos';
import { HOJE_SIMULADO, PRESTADORES } from './dados';
import { type Estado, type Tom } from './tipos';

// ── Datas e horas ────────────────────────────────────────────────────────────
export const pad2 = (n: number) => String(n).padStart(2, '0');

export function partesISO(iso: string): [number, number, number] {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return [a, m, d];
}

export function isoDe(ano: number, mes: number, dia: number): string {
  return `${ano}-${pad2(mes)}-${pad2(dia)}`;
}

export function utcDe(iso: string): number {
  const [a, m, d] = partesISO(iso);
  return Date.UTC(a, m - 1, d);
}

export function somarDias(iso: string, n: number): string {
  const dt = new Date(utcDe(iso) + n * 86400000);
  return isoDe(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function fmtData(iso: string): string {
  const [a, m, d] = partesISO(iso);
  return `${pad2(d)}/${pad2(m)}/${a}`;
}

export function hoje(): string {
  if (HOJE_SIMULADO) return HOJE_SIMULADO;
  const n = new Date();
  return isoDe(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

/** Hora atual, "hh:mm", no relógio de quem acessa. */
export function horaAgora(): string {
  const n = new Date();
  return `${pad2(n.getHours())}:${pad2(n.getMinutes())}`;
}

export function agoraISO(): string {
  const n = new Date();
  return `${hoje()}T${pad2(n.getHours())}:${pad2(n.getMinutes())}`;
}

export const emMin = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const deMin = (min: number): string => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;

export const somarMin = (hhmm: string, min: number): string => deMin(emMin(hhmm) + min);

export const faixa = (inicio: string, fim: string) => `${inicio} – ${fim}`;

// ── validações de campo (devolvem a mensagem ou null) ───────────
export const soDigitos = (v: string) => v.replace(/\D/g, '');

export function validarEmail(v: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : 'Informe um e-mail válido, como nome@empresa.com.br.';
}

export const emailNorm = (v: string) => v.trim().toLowerCase();

// ── conflitos, disponibilidade e capacidade ─────────────
export interface Bloqueio {
  origem: 'reserva' | 'reuniao';
  id: string;
  inicio: string;
  fim: string;
  rotulo: string;
  confirmado: boolean;
}

/** participantes acima da capacidade do espaço. */
export function acimaDaCapacidade(esp: Espaco | undefined, participantes: number): boolean {
  return !!esp && participantes > esp.capacidade;
}

// ── Seletores e utilitários de apresentação ─────────────────────────────────
export const nomeDoEspaco = (e: Pick<Estado, 'espacos'>, id: string | null): string => e.espacos.find((x) => x.id === id)?.nome ?? '—';

export const nomeDoPrestador = (id: string | null): string => PRESTADORES.find((p) => p.id === id)?.nome ?? 'Sem prestador';

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export function tomDoStatus(status: string): Tom {
  switch (status) {
    case 'Confirmada':
    case 'Resolvido':
    case 'Disponível':
      return 'ok';
    case 'Pendente':
    case 'Aberto':
      return 'aviso';
    case 'Recusada':
    case 'Indisponível':
      return 'erro';
    case 'Em andamento':
      return 'info';
    default:
      return 'neutro';
  }
}
