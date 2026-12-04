/**
 * regras: partes usadas SÓ pelas telas carregadas sob demanda (fluxos do visitante, Gestor, Prestador).
 * Ficam à parte de regras.ts para não pesar no pacote principal.
 */
import { type Espaco } from '../config/espacos';
import { CONTAS_DEMO, PRESTADORES } from './dados';
import { ANTECEDENCIA_VISITA_DIAS_UTEIS, BASE_RELATORIOS, FERIADOS } from './dadosAreas';
import { type Estado, type Visita } from './tipos';
import { type Bloqueio, deMin, emMin, emailNorm, fmtData, horaAgora, hoje, isoDe, pad2, partesISO, soDigitos, somarDias, utcDe } from './regras';

export const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/** 0 = domingo … 6 = sábado */
export function diaSemana(iso: string): number {
  return new Date(utcDe(iso)).getUTCDay();
}

export function segundaDa(iso: string): string {
  const dow = diaSemana(iso);
  return somarDias(iso, dow === 0 ? -6 : 1 - dow);
}

export function fmtDataCurta(iso: string): string {
  const [, m, d] = partesISO(iso);
  return `${pad2(d)}/${pad2(m)}`;
}

export function fmtDataHora(iso: string): string {
  const [d, h] = iso.split('T');
  return `${fmtData(d)} ${h ?? ''}`.trim();
}

/** "12/11/2026" → "2026-11-12"; null se não for uma data real. */
function parseDataBR(texto: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!m) return null;
  const d = Number(m[1]);
  const mes = Number(m[2]);
  const a = Number(m[3]);
  if (a < 2000 || a > 2100 || mes < 1 || mes > 12 || d < 1) return null;
  if (d > new Date(Date.UTC(a, mes, 0)).getUTCDate()) return null;
  return isoDe(a, mes, d);
}

export function mascaraData(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

/** Lista de horários de 30 em 30 min para os seletores (24 h). */
export const HORARIOS: string[] = Array.from({ length: 31 }, (_, i) => deMin(7 * 60 + i * 30));

// ── antecedência mínima da visita ──────────────────────────────────────
function ehDiaUtil(iso: string): boolean {
  const d = diaSemana(iso);
  return d !== 0 && d !== 6 && !FERIADOS.includes(iso);
}

function somarDiasUteis(iso: string, n: number): string {
  let atual = iso;
  let restante = n;
  while (restante > 0) {
    atual = somarDias(atual, 1);
    if (ehDiaUtil(atual)) restante -= 1;
  }
  return atual;
}

/** Primeira data permitida: hoje + 3 dias úteis */
export function primeiraDataVisita(base: string = hoje()): string {
  return somarDiasUteis(base, ANTECEDENCIA_VISITA_DIAS_UTEIS);
}

export function antecedenciaOk(dataIso: string, base: string = hoje()): boolean {
  return dataIso >= primeiraDataVisita(base);
}

/** Texto digitado → texto limpo: sem caracteres de controle nem de direção invisível (usados em spoofing) e sem espaços nas pontas. */
export const limpar = (v: string) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').trim();

export function validarNome(v: string): string | null {
  const n = v.trim().length;
  return n >= 3 && n <= 100 ? null : 'Informe o nome completo (3 a 100 caracteres).';
}

export function validarTelefone(v: string): string | null {
  const n = soDigitos(v).length;
  return n === 10 || n === 11 ? null : 'Informe o telefone com DDD (10 ou 11 dígitos).';
}

/** Telefone é opcional (o retorno é por e-mail; princípio da necessidade, LGPD Art. 6º, III): vazio vale, preenchido precisa ser válido. */
export function validarTelefoneOpcional(v: string): string | null {
  return soDigitos(v).length === 0 ? null : validarTelefone(v);
}

export function validarInteiroMin1(v: string): string | null {
  return /^\d+$/.test(v.trim()) && Number(v) >= 1 ? null : 'Informe um número inteiro maior ou igual a 1.';
}

export function validarTexto10(v: string): string | null {
  return v.trim().length >= 10 ? null : 'Descreva em pelo menos 10 caracteres.';
}

export function validarObrigatorio(v: string, msg: string): string | null {
  return v.trim() ? null : msg;
}

export function validarDataBR(v: string): { erro: string | null; iso: string | null } {
  const iso = parseDataBR(v);
  return iso ? { erro: null, iso } : { erro: 'Informe uma data válida (dd/mm/aaaa).', iso: null };
}

export function validarDataReserva(v: string): { erro: string | null; iso: string | null } {
  const r = validarDataBR(v);
  if (r.erro) return r;
  if (r.iso! < hoje()) return { erro: 'A data não pode estar no passado.', iso: null };
  return r;
}

/** fim posterior ao início e duração de 30 min a 12 h. */
export function validarPeriodo(inicio: string, fim: string): string | null {
  const dur = emMin(fim) - emMin(inicio);
  if (dur <= 0) return 'O término deve ser posterior ao início.';
  if (dur < 30 || dur > 720) return 'A duração deve ficar entre 30 min e 12 h.';
  return null;
}

export function formatarTelefone(v: string): string {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : '';
  const meio = d.length > 10 ? 7 : 6;
  if (d.length <= meio) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}

/** "e-mail · telefone", omitindo o telefone quando não foi informado. */
export const contatoDe = (email: string, telefone: string) => [email, telefone ? formatarTelefone(telefone) : ''].filter(Boolean).join(' · ');

interface PeriodoEspaco {
  espacoId: string;
  data: string; // ISO
  inicio: string;
  fim: string;
}

/** [A1, A2) e [B1, B2) conflitam quando A1 < B2 e B1 < A2 (encostar não conflita). */
function sobrepoe(a1: string, a2: string, b1: string, b2: string): boolean {
  return emMin(a1) < emMin(b2) && emMin(b1) < emMin(a2);
}

function bloqueiosDoEspaco(e: Pick<Estado, 'reservas' | 'reunioes'>, espacoId: string, data: string): Bloqueio[] {
  const deReservas: Bloqueio[] = e.reservas
    .filter((r) => r.espacoId === espacoId && r.data === data && r.status !== 'Recusada')
    .map((r) => ({
      origem: 'reserva',
      id: r.id,
      inicio: r.inicio,
      fim: r.fim,
      rotulo: r.status === 'Pendente' ? 'reserva pendente' : 'reserva confirmada',
      confirmado: r.status === 'Confirmada',
    }));
  const deReunioes: Bloqueio[] = e.reunioes
    .filter((m) => m.espacoId === espacoId && m.data === data)
    .map((m) => ({ origem: 'reuniao', id: m.id, inicio: m.inicio, fim: m.fim, rotulo: m.titulo.toLowerCase(), confirmado: true }));
  return [...deReservas, ...deReunioes];
}

/** Pedido de reserva: conta Pendentes e Confirmadas. Na aprovação: só Confirmadas. */
export function temConflito(
  e: Pick<Estado, 'reservas' | 'reunioes'>,
  p: PeriodoEspaco,
  opc: { ignorarId?: string; somenteConfirmados?: boolean } = {},
): Bloqueio | null {
  return (
    bloqueiosDoEspaco(e, p.espacoId, p.data).find(
      (b) => b.id !== opc.ignorarId && (!opc.somenteConfirmados || b.confirmado) && sobrepoe(p.inicio, p.fim, b.inicio, b.fim),
    ) ?? null
  );
}

/** Etiqueta Disponível / Indisponível: espaço ativo e sem bloqueio confirmado na faixa. */
export function espacoDisponivel(e: Pick<Estado, 'reservas' | 'reunioes'>, esp: Espaco, p: Omit<PeriodoEspaco, 'espacoId'>): boolean {
  return esp.ativo && !temConflito(e, { espacoId: esp.id, ...p }, { somenteConfirmados: true });
}

export interface HorarioLivre {
  inicio: string;
  /** Términos possíveis para este início, até o próximo compromisso (máx. 12 h). */
  fins: string[];
}

/** O início já ficou para trás? Dia anterior a hoje, ou hoje num horário que já começou. */
export const jaPassou = (data: string, inicio: string): boolean => data < hoje() || (data === hoje() && inicio <= horaAgora());

/** Horários que ainda podem ser pedidos num espaço e dia: no futuro e sem reserva (Pendente ou Confirmada) nem reunião (RN01). */
export function horariosLivres(e: Pick<Estado, 'reservas' | 'reunioes'>, espacoId: string, data: string): HorarioLivre[] {
  const blocos = bloqueiosDoEspaco(e, espacoId, data);
  const saida: HorarioLivre[] = [];
  for (const inicio of HORARIOS) {
    if (jaPassou(data, inicio)) continue;
    const fins: string[] = [];
    for (const fim of HORARIOS) {
      const dur = emMin(fim) - emMin(inicio);
      if (dur <= 0) continue;
      if (dur > 720 || blocos.some((b) => sobrepoe(inicio, fim, b.inicio, b.fim))) break;
      fins.push(fim);
    }
    if (fins.length) saida.push({ inicio, fins });
  }
  return saida;
}

/** Faixas já tomadas no dia, em ordem (sem dizer por quem). */
export function faixasOcupadas(e: Pick<Estado, 'reservas' | 'reunioes'>, espacoId: string, data: string): { inicio: string; fim: string }[] {
  return bloqueiosDoEspaco(e, espacoId, data)
    .map(({ inicio, fim }) => ({ inicio, fim }))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

/** Primeiro dia depois de `data` com pelo menos um horário livre (procura até 90 dias). */
export function proximaDataLivre(e: Pick<Estado, 'reservas' | 'reunioes'>, espacoId: string, data: string): string | null {
  for (let n = 1; n <= 90; n++) {
    const dia = somarDias(data, n);
    if (horariosLivres(e, espacoId, dia).length) return dia;
  }
  return null;
}

/** a visita não pode sobrepor reunião interna nem visita já confirmada. */
export function conflitoAgenda(e: Pick<Estado, 'reunioes' | 'visitas' | 'espacos'>, v: Visita): { item: string; inicio: string; fim: string } | null {
  const reuniao = e.reunioes.find((m) => m.data === v.data && sobrepoe(v.inicio, v.fim, m.inicio, m.fim));
  if (reuniao) {
    const esp = e.espacos.find((x) => x.id === reuniao.espacoId);
    return { item: `${reuniao.titulo.toLowerCase()}${esp ? ` na ${esp.nome}` : ''}`, inicio: reuniao.inicio, fim: reuniao.fim };
  }
  const outra = e.visitas.find((o) => o.id !== v.id && o.status === 'Confirmada' && o.data === v.data && sobrepoe(v.inicio, v.fim, o.inicio, o.fim));
  if (outra) return { item: `a visita já confirmada de ${outra.instituicao}`, inicio: outra.inicio, fim: outra.fim };
  return null;
}

// ── Agenda da semana (G4) ────────────────────────────────────────────────────
interface ItemAgenda {
  id: string;
  data: string;
  inicio: string;
  fim: string;
  titulo: string;
  tipo: 'reuniao' | 'reserva' | 'visita';
  pendente: boolean;
}

export function itensDaSemana(e: Pick<Estado, 'reunioes' | 'reservas' | 'visitas' | 'espacos'>, segunda: string): ItemAgenda[] {
  const sexta = somarDias(segunda, 4);
  const dentro = (d: string) => d >= segunda && d <= sexta;
  const nomeEsp = (id: string | null) => e.espacos.find((x) => x.id === id)?.nome ?? 'Hub';
  const lista: ItemAgenda[] = [
    ...e.reunioes
      .filter((m) => dentro(m.data))
      .map((m): ItemAgenda => ({ id: m.id, data: m.data, inicio: m.inicio, fim: m.fim, titulo: `${m.titulo} · ${nomeEsp(m.espacoId)}`, tipo: 'reuniao', pendente: false })),
    ...e.reservas
      .filter((r) => r.status !== 'Recusada' && dentro(r.data))
      .map((r): ItemAgenda => ({ id: r.id, data: r.data, inicio: r.inicio, fim: r.fim, titulo: `${r.finalidade} · ${nomeEsp(r.espacoId)}`, tipo: 'reserva', pendente: r.status === 'Pendente' })),
    ...e.visitas
      .filter((v) => v.status !== 'Recusada' && dentro(v.data))
      .map((v): ItemAgenda => ({ id: v.id, data: v.data, inicio: v.inicio, fim: v.fim, titulo: `Visita: ${v.instituicao}`, tipo: 'visita', pendente: v.status === 'Pendente' })),
  ];
  return lista.sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
}

export function tituloSemana(segunda: string): string {
  const sexta = somarDias(segunda, 4);
  const [, m1, d1] = partesISO(segunda);
  const [, m2, d2] = partesISO(sexta);
  return m1 === m2 ? `${pad2(d1)} a ${pad2(d2)}/${pad2(m2)}` : `${pad2(d1)}/${pad2(m1)} a ${pad2(d2)}/${pad2(m2)}`;
}

// ── Relatórios (G6): base fictícia + sessão ──────────────────────────────────
export interface FiltroRelatorio {
  de: string; // aaaa-mm
  ate: string;
  espacoId: string; // 'todos' ou id
}

interface Relatorio {
  reservas: number;
  visitas: number;
  chamados: number;
  horas: number;
  ranking: { id: string; nome: string; total: number }[];
  meses: { mes: string; rotulo: string; reservas: number; visitas: number; chamados: number }[];
}

export function calcularRelatorio(e: Pick<Estado, 'reservas' | 'visitas' | 'chamados' | 'espacos'>, f: FiltroRelatorio): Relatorio {
  const mesAtual = hoje().slice(0, 7);
  const naSessao = {
    reservas: e.reservas.filter((r) => r.confirmadaNaSessao),
    visitas: e.visitas.filter((v) => v.confirmadaNaSessao),
    chamados: e.chamados.filter((c) => c.criadoNaSessao),
  };
  const todosEspacos = f.espacoId === 'todos';
  const meses = BASE_RELATORIOS.meses.filter((m) => m.mes >= f.de && m.mes <= f.ate);

  const porEspaco: Record<string, number> = {};
  e.espacos.forEach((x) => (porEspaco[x.id] = 0));
  let horas = 0;
  let reservas = 0;
  let visitas = 0;
  let chamados = 0;
  const linhas = meses.map((m) => {
    const somaEsp = Object.values(m.porEspaco).reduce((a, b) => a + b, 0) || 1;
    Object.entries(m.porEspaco).forEach(([id, n]) => {
      porEspaco[id] = (porEspaco[id] ?? 0) + n;
    });
    const nRes = todosEspacos ? m.reservas : m.porEspaco[f.espacoId] ?? 0;
    horas += todosEspacos ? m.horas : (m.horas * (m.porEspaco[f.espacoId] ?? 0)) / somaEsp;
    reservas += nRes;
    visitas += m.visitas;
    chamados += m.chamados;
    let extraRes = 0;
    let extraVis = 0;
    let extraCha = 0;
    if (m.mes === mesAtual) {
      naSessao.reservas.forEach((r) => {
        porEspaco[r.espacoId] = (porEspaco[r.espacoId] ?? 0) + 1;
        if (todosEspacos || r.espacoId === f.espacoId) {
          extraRes += 1;
          horas += (emMin(r.fim) - emMin(r.inicio)) / 60;
        }
      });
      extraVis = naSessao.visitas.length;
      extraCha = naSessao.chamados.length;
      reservas += extraRes;
      visitas += extraVis;
      chamados += extraCha;
    }
    return { mes: m.mes, rotulo: m.rotulo, reservas: nRes + extraRes, visitas: m.visitas + extraVis, chamados: m.chamados + extraCha };
  });

  const ranking = e.espacos
    .map((x) => ({ id: x.id, nome: x.nome, total: porEspaco[x.id] ?? 0 }))
    .filter((x) => todosEspacos || x.id === f.espacoId)
    .sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome));
  return { reservas, visitas, chamados, horas: Math.round(horas * 10) / 10, ranking, meses: linhas };
}

export const fmtHoras = (h: number) => (Number.isInteger(h) ? `${h} h` : `${String(h).replace('.', ',')} h`);

/** Indicadores da Fila (G2): "Confirmadas no mês" soma a base do Figma às aprovações da sessão. */
export function confirmadasNoMes(e: Pick<Estado, 'reservas'>): number {
  return BASE_RELATORIOS.confirmadasNoMesBase + e.reservas.filter((r) => r.confirmadaNaSessao).length;
}

export const empresaOuVisitante = (empresa: string) => empresa || 'Visitante';

/** autenticar(): troque por uma chamada de API real (premissa 11). */
export function autenticar(
  perfil: 'gestor' | 'prestador',
  email: string,
  senha: string,
): { ok: true; prestadorId: string | null; nome: string } | { ok: false } {
  const mail = emailNorm(email);
  if (perfil === 'gestor') {
    const c = CONTAS_DEMO.gestor.find((x) => x.email === mail && x.senha === senha);
    return c ? { ok: true, prestadorId: null, nome: c.nome } : { ok: false };
  }
  const c = CONTAS_DEMO.prestador.find((x) => x.email === mail && x.senha === senha);
  if (!c) return { ok: false };
  const p = PRESTADORES.find((x) => x.id === c.prestadorId);
  return { ok: true, prestadorId: c.prestadorId, nome: p ? p.nome : 'Prestador' };
}
