/**
 * Estado inicial de demonstração (reservas, visitas, chamados, solicitantes e histórico). Substitua por dados de uma API real.
 */
import { criarEspacosIniciais } from '../config/espacos';
import { PRESTADORES } from './dados';
import { hoje, somarDias, utcDe } from './regras';
import { type Autor, type Chamado, type Estado, type Historico, type RefHistorico, type Reserva, type Reuniao, type Solicitante, type Visita } from './tipos';

/** Os exemplos foram escritos como se hoje fosse 14/10/2026; aqui são deslocados, em semanas inteiras, para o dia atual. */
const DATA_DOS_EXEMPLOS = '2026-10-14';
function trazerParaHoje<T>(lista: T[]): T[] {
  const dias = Math.floor((utcDe(hoje()) - utcDe(DATA_DOS_EXEMPLOS)) / 604800000) * 7;
  const campos = ['data', 'criadoEm', 'abertoEm', 'quando'];
  return lista.map((item) => {
    const copia = { ...item } as Record<string, unknown>;
    for (const c of campos) {
      const v = copia[c];
      if (typeof v === 'string') copia[c] = somarDias(v, dias) + v.slice(10);
    }
    return copia as T;
  });
}

/** Estado de partida: reproduz os exemplos do Figma (fila do Gestor, agenda, chamados). */
export function criarEstadoInicial(): Estado {
  // Salas vêm de src/config/espacos.ts (fonte única, baseada no documento de salas do InPETU hub).
  const espacos = criarEspacosIniciais();

  const solicitantes: Solicitante[] = [
    { id: 'sol-1', nome: 'Nilda Crisantemo Germach', tipo: 'Empreendedor', empresa: 'Tech Solutions', email: 'nilda@empresa.com.br', telefone: '48999990000' },
    { id: 'sol-2', nome: 'Rafael Souza', tipo: 'Residente', empresa: 'StartUp Beta', email: 'rafael@startupbeta.com', telefone: '48988881111' },
    { id: 'sol-3', nome: 'Instituição Parceira', tipo: 'Instituição', empresa: '', email: 'contato@parceira.org', telefone: '4833332222' },
    { id: 'sol-4', nome: 'Ana Lima', tipo: 'Visitante', empresa: '', email: 'ana.lima@email.com', telefone: '48977773333' },
  ];

  const reservas: Reserva[] = [
    {
      id: 'R-001', espacoId: 'esp-reu', data: '2026-11-12', inicio: '14:00', fim: '15:00',
      nome: 'Nilda Crisantemo Germach', email: 'nilda@empresa.com.br', telefone: '48999990000', empresa: 'Tech Solutions',
      tipo: 'Empreendedor', participantes: 20, finalidade: 'Palestra para os funcionários da empresa',
      status: 'Pendente', criadoEm: '2026-10-13T09:40',
    },
    {
      id: 'R-002', espacoId: 'esp-aud', data: '2026-11-18', inicio: '09:00', fim: '12:00',
      nome: 'Instituição Parceira', email: 'contato@parceira.org', telefone: '4833332222', empresa: '',
      tipo: 'Instituição', participantes: 80, finalidade: 'Workshop de inovação aberta',
      status: 'Pendente', criadoEm: '2026-10-13T15:05',
    },
    {
      id: 'R-003', espacoId: 'esp-re1', data: '2026-11-20', inicio: '15:00', fim: '16:00',
      nome: 'Rafael Souza', email: 'rafael@startupbeta.com', telefone: '48988881111', empresa: 'StartUp Beta',
      tipo: 'Residente', participantes: 6, finalidade: 'Reunião com investidores',
      status: 'Pendente', criadoEm: '2026-10-14T08:20',
    },
    {
      id: 'R-004', espacoId: 'esp-reu', data: '2026-10-21', inicio: '09:00', fim: '10:00',
      nome: 'Ana Lima', email: 'ana.lima@email.com', telefone: '48977773333', empresa: '',
      tipo: 'Visitante', participantes: 5, finalidade: 'Mentoria sobre propriedade intelectual',
      status: 'Confirmada', criadoEm: '2026-10-09T10:15',
    },
  ];

  const visitas: Visita[] = [
    {
      id: 'V-001', instituicao: 'UFSC · Engenharia de Produção', email: 'engproducao@ufsc.br', telefone: '4837210000',
      data: '2026-11-16', inicio: '10:00', fim: '11:30', visitantes: 25,
      objetivo: 'Conhecer a estrutura do hub e as startups residentes', status: 'Pendente', criadoEm: '2026-10-12T11:30',
    },
    {
      id: 'V-002', instituicao: 'Escola Técnica SENAI', email: 'visitas@escola.edu.br', telefone: '4833334444',
      data: '2026-11-19', inicio: '14:00', fim: '15:30', visitantes: 15,
      objetivo: 'Visita técnica de turma de ADS', status: 'Pendente', criadoEm: '2026-10-12T16:45',
    },
    {
      id: 'V-003', instituicao: 'Prefeitura de Florianópolis', email: 'gabinete@pmf.sc.gov.br', telefone: '4832510000',
      data: '2026-11-24', inicio: '09:00', fim: '10:00', visitantes: 6,
      objetivo: 'Alinhamento sobre ações de inovação', status: 'Pendente', criadoEm: '2026-10-13T13:10',
    },
  ];

  // Reuniões internas ocupam o espaço e entram na agenda de visitas.
  const reunioes: Reuniao[] = [
    { id: 'RI-1', data: '2026-11-12', inicio: '14:00', fim: '15:00', titulo: 'Reunião interna', espacoId: 'esp-re1' },
    { id: 'RI-2', data: '2026-11-17', inicio: '14:00', fim: '15:00', titulo: 'Reunião interna', espacoId: 'esp-re1' },
  ];

  const chamados: Chamado[] = [
    {
      numero: 99, nome: 'Rafael Souza', email: 'rafael@startupbeta.com', telefone: '48988881111', empresa: 'StartUp Beta',
      categoria: 'Infraestrutura / equipamentos', espacoId: 'esp-re1', assunto: 'Cadeira quebrada na Sala de Reunião 1',
      descricao: 'Uma das cadeiras perdeu o encosto durante a reunião de ontem.', status: 'Fechado', prestadorId: 'pr-1', abertoEm: '2026-09-28',
    },
    {
      numero: 100, nome: 'Instituição Parceira', email: 'contato@parceira.org', telefone: '4833332222', empresa: '',
      categoria: 'Internet e Wi-Fi', espacoId: 'esp-aud', assunto: 'Wi-Fi sem sinal no Auditório',
      descricao: 'Sem sinal de Wi-Fi na área do palco durante o evento de lançamento.', status: 'Resolvido', prestadorId: 'pr-2', abertoEm: '2026-10-01',
    },
    {
      numero: 101, nome: 'Nilda Crisantemo Germach', email: 'nilda@empresa.com.br', telefone: '48999990000', empresa: 'Tech Solutions',
      categoria: 'Infraestrutura / equipamentos', espacoId: 'esp-reu', assunto: 'Projetor da Sala de Reunião não liga',
      descricao: 'O projetor não liga nem pelo controle nem pelo botão do aparelho.', status: 'Em andamento', prestadorId: 'pr-1', abertoEm: '2026-10-08',
    },
    {
      numero: 102, nome: 'Instituição Parceira', email: 'contato@parceira.org', telefone: '4833332222', empresa: '',
      categoria: 'Infraestrutura / equipamentos', espacoId: 'esp-aud', assunto: 'Ar-condicionado do Auditório com ruído',
      descricao: 'O aparelho do lado esquerdo faz um ruído alto e atrapalha as palestras.', status: 'Aberto', prestadorId: 'pr-1', abertoEm: '2026-10-09',
    },
    {
      numero: 103, nome: 'Rafael Souza', email: 'rafael@startupbeta.com', telefone: '48988881111', empresa: 'StartUp Beta',
      categoria: 'Acesso e segurança', espacoId: 'esp-re1', assunto: 'Fechadura da Sala de Reunião 1 travando',
      descricao: 'A chave gira, mas a porta só abre depois de várias tentativas.', status: 'Aberto', prestadorId: 'pr-1', abertoEm: '2026-10-12',
    },
  ];

  const h = (ref: RefHistorico, refId: string, quando: string, autor: Autor, de: string | null, para: string, nota?: string) => ({
    ref, refId, quando, autor, de, para, nota,
  });
  const rascunho: Omit<Historico, 'id'>[] = [
    ...reservas.flatMap((r) => [
      h('reserva', r.id, r.criadoEm, 'Sistema', null, 'Pendente', 'Solicitação registrada pelo solicitante.'),
      ...(r.status === 'Confirmada'
        ? [h('reserva', r.id, '2026-10-09T14:02', 'Gestor', 'Pendente', 'Confirmada', 'Reserva aprovada.')]
        : []),
    ]),
    ...visitas.map((v) => h('visita', v.id, v.criadoEm, 'Sistema', null, 'Pendente', 'Solicitação registrada pelo solicitante.')),
    ...chamados.flatMap((c) => {
      const lista = [h('chamado', String(c.numero), `${c.abertoEm}T09:10`, 'Sistema', null, 'Aberto', 'Chamado registrado pelo solicitante.')];
      if (c.prestadorId) {
        const p = PRESTADORES.find((x) => x.id === c.prestadorId);
        lista.push(h('chamado', String(c.numero), `${c.abertoEm}T10:00`, 'Gestor', 'Aberto', 'Aberto', `Encaminhado a ${p ? p.nome : 'prestador'}.`));
      }
      if (c.status !== 'Aberto') {
        lista.push(h('chamado', String(c.numero), `${somarDias(c.abertoEm, 1)}T11:20`, 'Prestador', 'Aberto', 'Em andamento', 'Atendimento iniciado.'));
      }
      if (c.status === 'Resolvido' || c.status === 'Fechado') {
        lista.push(h('chamado', String(c.numero), `${somarDias(c.abertoEm, 2)}T16:30`, 'Prestador', 'Em andamento', 'Resolvido', 'Problema resolvido no local.'));
      }
      if (c.status === 'Fechado') {
        lista.push(h('chamado', String(c.numero), `${somarDias(c.abertoEm, 3)}T09:00`, 'Gestor', 'Resolvido', 'Fechado', 'Confirmado com o solicitante.'));
      }
      return lista;
    }),
  ];
  const historico: Historico[] = rascunho.map((x, i) => ({ ...x, id: `H-${i + 1}` }));

  return {
    espacos,
    reservas: trazerParaHoje(reservas),
    visitas: trazerParaHoje(visitas),
    reunioes: trazerParaHoje(reunioes),
    chamados: trazerParaHoje(chamados),
    solicitantes,
    historico: trazerParaHoje(historico),
    sessao: { gestor: false, prestadorId: null },
    toasts: [],
    seq: historico.length + 100,
    proxChamado: 104,
    ultimoEmail: 'nilda@empresa.com.br',
    ultimo: { reservaId: null, visitaId: null, chamado: null },
  };
}
