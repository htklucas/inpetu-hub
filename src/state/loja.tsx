/**
 * Estado global: reducer, contexto (useLoja) e o histórico com e-mails simulados. registrar() só mostra um aviso na tela — troque por uma API real.
 */
import { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
import { type Espaco } from '../config/espacos';
import { DURACAO_VISITA_MIN } from '../domain/dados';
import { agoraISO, emailNorm, hoje, nomeDoPrestador, soDigitos, somarMin } from '../domain/regras';
import { type AceiteLegal, type Chamado, type Estado, type Historico, type Reserva, type Solicitante, type StatusChamado, type Visita } from '../domain/tipos';

type NovaReserva = Omit<Reserva, 'id' | 'status' | 'criadoEm' | 'confirmadaNaSessao' | 'motivoRecusa' | 'aceite'> & { aceite: AceiteLegal };

type NovaVisita = Omit<Visita, 'id' | 'fim' | 'status' | 'criadoEm' | 'confirmadaNaSessao' | 'motivoRecusa'>;

type NovoChamado = Omit<Chamado, 'numero' | 'status' | 'prestadorId' | 'abertoEm' | 'criadoNaSessao'>;

type EspacoForm = Omit<Espaco, 'id'> & { id?: string };

type SolicitanteForm = Omit<Solicitante, 'id'> & { id?: string };

type Acao =
  | { tipo: 'reserva/criar'; dados: NovaReserva }
  | { tipo: 'reserva/decidir'; id: string; decisao: 'Confirmada' | 'Recusada'; motivo?: string }
  | { tipo: 'visita/criar'; dados: NovaVisita }
  | { tipo: 'visita/decidir'; id: string; decisao: 'Confirmada' | 'Recusada'; motivo?: string }
  | { tipo: 'chamado/criar'; dados: NovoChamado }
  | { tipo: 'chamado/encaminhar'; numero: number; prestadorId: string }
  | { tipo: 'chamado/status'; numero: number; status: StatusChamado; nota: string; autor: 'Gestor' | 'Prestador' }
  | { tipo: 'espaco/salvar'; espaco: EspacoForm }
  | { tipo: 'espaco/ativo'; id: string; ativo: boolean }
  | { tipo: 'solicitante/salvar'; dados: SolicitanteForm }
  | { tipo: 'sessao/entrar'; perfil: 'gestor' | 'prestador'; prestadorId?: string | null }
  | { tipo: 'sessao/sair'; perfil: 'gestor' | 'prestador' }
  | { tipo: 'toast/fechar'; id: number }
  | { tipo: 'ultimoEmail'; email: string };

function proximoId(ids: string[], prefixo: string): string {
  const max = ids.reduce((m, id) => Math.max(m, Number(id.split('-')[1]) || 0), 0);
  return `${prefixo}-${String(max + 1).padStart(3, '0')}`;
}

/** Acrescenta uma linha ao histórico e, se houver destinatário, um aviso de e-mail simulado. */
function registrar(
  e: Estado,
  item: Omit<Historico, 'id' | 'quando'>,
  email?: { para: string; texto: string },
): Estado {
  const seq = e.seq + 1;
  const historico: Historico[] = [...e.historico, { ...item, id: `H-${seq}`, quando: agoraISO() }];
  const toasts = email
    ? [...e.toasts, { id: seq, titulo: 'E-mail enviado (simulado)', texto: `${email.texto} Destinatário: ${email.para}.` }].slice(-3)
    : e.toasts;
  return { ...e, seq, historico, toasts };
}

export function reducer(e: Estado, a: Acao): Estado {
  switch (a.tipo) {
    case 'reserva/criar': {
      const id = proximoId(e.reservas.map((r) => r.id), 'R');
      const reserva: Reserva = {
        ...a.dados,
        email: emailNorm(a.dados.email),
        telefone: soDigitos(a.dados.telefone),
        id,
        status: 'Pendente',
        criadoEm: agoraISO(),
      };
      const conhecido = e.solicitantes.some((s) => s.email === reserva.email);
      const solicitantes = conhecido
        ? e.solicitantes
        : [
            ...e.solicitantes,
            {
              id: proximoId(e.solicitantes.map((s) => s.id), 'sol'),
              nome: reserva.nome,
              tipo: reserva.tipo,
              empresa: reserva.empresa,
              email: reserva.email,
              telefone: reserva.telefone,
            },
          ];
      const base: Estado = {
        ...e,
        reservas: [...e.reservas, reserva],
        solicitantes,
        ultimoEmail: reserva.email,
        ultimo: { ...e.ultimo, reservaId: id },
      };
      return registrar(
        base,
        { ref: 'reserva', refId: id, autor: 'Sistema', de: null, para: 'Pendente', nota: `Solicitação registrada pelo solicitante. Aceite dos Termos de Uso e ciência da Política de Privacidade (v. ${reserva.aceite?.versaoDocumentos ?? '—'}) em ${reserva.aceite ? new Date(reserva.aceite.aceitoEm).toLocaleString('pt-BR') : '—'}.` },
        { para: reserva.email, texto: 'Confirmação de recebimento da solicitação.' },
      );
    }

    case 'reserva/decidir': {
      const r = e.reservas.find((x) => x.id === a.id);
      if (!r) return e;
      const atualizada: Reserva = {
        ...r,
        status: a.decisao,
        motivoRecusa: a.decisao === 'Recusada' ? a.motivo : undefined,
        confirmadaNaSessao: a.decisao === 'Confirmada' ? true : r.confirmadaNaSessao,
      };
      const base = { ...e, reservas: e.reservas.map((x) => (x.id === a.id ? atualizada : x)) };
      return registrar(
        base,
        { ref: 'reserva', refId: r.id, autor: 'Gestor', de: r.status, para: a.decisao, nota: a.decisao === 'Recusada' ? a.motivo : 'Reserva aprovada.' },
        { para: r.email, texto: a.decisao === 'Confirmada' ? 'Reserva confirmada.' : 'Reserva recusada, com a justificativa.' },
      );
    }

    case 'visita/criar': {
      const id = proximoId(e.visitas.map((v) => v.id), 'V');
      const visita: Visita = {
        ...a.dados,
        email: emailNorm(a.dados.email),
        telefone: soDigitos(a.dados.telefone),
        id,
        fim: somarMin(a.dados.inicio, DURACAO_VISITA_MIN),
        status: 'Pendente',
        criadoEm: agoraISO(),
      };
      const base: Estado = { ...e, visitas: [...e.visitas, visita], ultimoEmail: visita.email, ultimo: { ...e.ultimo, visitaId: id } };
      return registrar(
        base,
        { ref: 'visita', refId: id, autor: 'Sistema', de: null, para: 'Pendente', nota: 'Solicitação registrada pelo solicitante.' },
        { para: visita.email, texto: 'Confirmação de recebimento do pedido de visita.' },
      );
    }

    case 'visita/decidir': {
      const v = e.visitas.find((x) => x.id === a.id);
      if (!v) return e;
      const atualizada: Visita = {
        ...v,
        status: a.decisao,
        motivoRecusa: a.decisao === 'Recusada' ? a.motivo : undefined,
        confirmadaNaSessao: a.decisao === 'Confirmada' ? true : v.confirmadaNaSessao,
      };
      const base = { ...e, visitas: e.visitas.map((x) => (x.id === a.id ? atualizada : x)) };
      return registrar(
        base,
        { ref: 'visita', refId: v.id, autor: 'Gestor', de: v.status, para: a.decisao, nota: a.decisao === 'Recusada' ? a.motivo : 'Visita aprovada e adicionada à agenda.' },
        { para: v.email, texto: a.decisao === 'Confirmada' ? 'Visita aprovada.' : 'Visita recusada, com a justificativa.' },
      );
    }

    case 'chamado/criar': {
      const numero = e.proxChamado;
      const chamado: Chamado = {
        ...a.dados,
        email: emailNorm(a.dados.email),
        telefone: soDigitos(a.dados.telefone),
        numero,
        status: 'Aberto',
        prestadorId: null,
        abertoEm: hoje(),
        criadoNaSessao: true,
      };
      const base: Estado = {
        ...e,
        chamados: [...e.chamados, chamado],
        proxChamado: numero + 1,
        ultimoEmail: chamado.email,
        ultimo: { ...e.ultimo, chamado: numero },
      };
      return registrar(
        base,
        { ref: 'chamado', refId: String(numero), autor: 'Sistema', de: null, para: 'Aberto', nota: 'Chamado registrado pelo solicitante.' },
        { para: chamado.email, texto: `Número do chamado: #${numero}.` },
      );
    }

    case 'chamado/encaminhar': {
      const c = e.chamados.find((x) => x.numero === a.numero);
      if (!c) return e;
      const base = { ...e, chamados: e.chamados.map((x) => (x.numero === a.numero ? { ...x, prestadorId: a.prestadorId } : x)) };
      return registrar(base, {
        ref: 'chamado',
        refId: String(c.numero),
        autor: 'Gestor',
        de: c.status,
        para: c.status,
        nota: `Encaminhado a ${nomeDoPrestador(a.prestadorId)}.`,
      });
    }

    case 'chamado/status': {
      const c = e.chamados.find((x) => x.numero === a.numero);
      if (!c) return e;
      const base = { ...e, chamados: e.chamados.map((x) => (x.numero === a.numero ? { ...x, status: a.status } : x)) };
      return registrar(
        base,
        { ref: 'chamado', refId: String(c.numero), autor: a.autor, de: c.status, para: a.status, nota: a.nota || undefined },
        { para: c.email, texto: `Chamado #${c.numero} agora está "${a.status}".` },
      );
    }

    case 'espaco/salvar': {
      const { id, ...resto } = a.espaco;
      if (id) return { ...e, espacos: e.espacos.map((x) => (x.id === id ? { ...x, ...resto } : x)) };
      const novo: Espaco = { ...resto, id: proximoId(e.espacos.map((x) => x.id), 'esp') };
      return { ...e, espacos: [...e.espacos, novo] };
    }

    case 'espaco/ativo':
      return { ...e, espacos: e.espacos.map((x) => (x.id === a.id ? { ...x, ativo: a.ativo } : x)) };

    case 'solicitante/salvar': {
      const { id, ...resto } = a.dados;
      const limpo = { ...resto, email: emailNorm(resto.email), telefone: soDigitos(resto.telefone) };
      if (id) return { ...e, solicitantes: e.solicitantes.map((x) => (x.id === id ? { ...x, ...limpo } : x)) };
      return { ...e, solicitantes: [...e.solicitantes, { ...limpo, id: proximoId(e.solicitantes.map((x) => x.id), 'sol') }] };
    }

    case 'sessao/entrar':
      return a.perfil === 'gestor'
        ? { ...e, sessao: { ...e.sessao, gestor: true } }
        : { ...e, sessao: { ...e.sessao, prestadorId: a.prestadorId ?? null } };

    case 'sessao/sair':
      return a.perfil === 'gestor' ? { ...e, sessao: { ...e.sessao, gestor: false } } : { ...e, sessao: { ...e.sessao, prestadorId: null } };

    case 'toast/fechar':
      return { ...e, toasts: e.toasts.filter((t) => t.id !== a.id) };

    case 'ultimoEmail':
      return { ...e, ultimoEmail: emailNorm(a.email) };

    default:
      return e;
  }
}

interface Loja {
  estado: Estado;
  despachar: (a: Acao) => void;
}

export const LojaCtx = createContext<Loja | null>(null);

export function useLoja(): Loja {
  const l = useContext(LojaCtx);
  if (!l) throw new Error('LojaCtx ausente: envolva a árvore em <LojaCtx.Provider>.');
  return l;
}

/** Aviso temporário de 4 s para ações. */
export function useAvisoTemporario<T>(ms: number = 4000): [T | null, (v: T | null) => void] {
  const [valor, setValor] = useState<T | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const definir = useCallback(
    (v: T | null) => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      setValor(v);
      if (v !== null) timer.current = window.setTimeout(() => setValor(null), ms);
    },
    [ms],
  );
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  return [valor, definir];
}
