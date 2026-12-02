import { lazy } from 'react';

/**
 * Carregamento sob demanda (code splitting) das telas fora da dobra.
 *  - Home do visitante e cabeçalho/rodapé: pacote principal (primeira pintura).
 *  - Fluxos do visitante (reserva, visita, chamado): um pacote, baixado em ociosidade logo após a Home.
 *  - Área do Gestor e do Prestador: um pacote cada, baixado só quando alguém se aproxima do botão de entrada.
 *  - Documentos legais: um pacote cada, ao abrir.
 * Os `carregar*` são os mesmos `import()` dos `lazy`: chamá-los antes aquece o cache e a tela abre sem espera.
 */
const carregarFluxos = () => import('./visitante/Fluxos');
export const carregarGestor = () => import('./gestor/Gestor');
export const carregarPrestador = () => import('./prestador/Prestador');

export const ReservaPasso1 = lazy(() => carregarFluxos().then((m) => ({ default: m.ReservaPasso1 })));
export const ReservaPasso2 = lazy(() => carregarFluxos().then((m) => ({ default: m.ReservaPasso2 })));
export const ReservaConfirmacao = lazy(() => carregarFluxos().then((m) => ({ default: m.ReservaConfirmacao })));
export const VisitaForm = lazy(() => carregarFluxos().then((m) => ({ default: m.VisitaForm })));
export const VisitaConfirmacao = lazy(() => carregarFluxos().then((m) => ({ default: m.VisitaConfirmacao })));
export const ChamadoForm = lazy(() => carregarFluxos().then((m) => ({ default: m.ChamadoForm })));
export const ChamadoConfirmacao = lazy(() => carregarFluxos().then((m) => ({ default: m.ChamadoConfirmacao })));

export const AreaGestor = lazy(() => carregarGestor().then((m) => ({ default: m.AreaGestor })));
export const GestorLogin = lazy(() => carregarGestor().then((m) => ({ default: m.GestorLogin })));
export const PrestadorChamados = lazy(() => carregarPrestador().then((m) => ({ default: m.PrestadorChamados })));
export const PrestadorLogin = lazy(() => carregarPrestador().then((m) => ({ default: m.PrestadorLogin })));

export const PoliticaPrivacidade = lazy(() => import('../legal/PoliticaPrivacidade'));
export const TermosDeUso = lazy(() => import('../legal/TermosDeUso'));
export const PoliticaReservas = lazy(() => import('../legal/PoliticaReservas'));

interface ConexaoRede {
  saveData?: boolean;
  effectiveType?: string;
}

/** Aquece o pacote dos fluxos do visitante quando o navegador está ocioso (respeita "economia de dados" e redes 2G). */
export function precarregarFluxosEmOciosidade(): () => void {
  const conexao = (navigator as Navigator & { connection?: ConexaoRede }).connection;
  if (conexao?.saveData || /(^|-)2g$/.test(conexao?.effectiveType ?? '')) return () => undefined;
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(() => void carregarFluxos(), { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(() => void carregarFluxos(), 2000);
  return () => window.clearTimeout(id);
}
