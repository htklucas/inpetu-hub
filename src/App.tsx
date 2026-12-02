/**
 * InPETU Hub — CRM do hub de inovação (Visitante · Gestor · Prestador)
 * ─────────────────────────────────────────────────────────────────────────────
 * React + TypeScript + Tailwind CSS, ícones lucide-react. Sem backend: o estado vive em memória (useReducer) e
 * recarregar a página restaura os dados de exemplo.
 *
 * Organização (cada pasta é uma camada; as dependências só descem):
 *   src/domain/   tipos, constantes, dados de exemplo e regras de negócio (funções puras)
 *   src/state/    reducer, contexto e hooks do estado global
 *   src/ui/       componentes compartilhados (botão, campos, cabeçalho, rodapé…)
 *   src/areas/    telas: visitante (Home no pacote principal; fluxos sob demanda), gestor e prestador (sob demanda)
 *   src/App.tsx   este arquivo: sessão, rota (URL ↔ visão) e montagem da página
 *
 * Demonstração: Gestor  marina.costa@inpetuhub.ufsc.br  / gestor123
 *               Prestador carlos.menezes@servicos.com.br / prestador123
 * (já preenchidos nas telas de login). "Hoje" é simulado em 14/10/2026
 * (mude com VITE_HOJE_SIMULADO; um valor que não seja data, como "real", usa o relógio).
 */
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useTransition } from 'react';
import { type AbaGestor } from './areas/gestor/abas';
import { AreaGestor, GestorLogin, PrestadorChamados, PrestadorLogin, precarregarFluxosEmOciosidade } from './areas/carregamento';
import { AreaVisitante } from './areas/visitante/AreaVisitante';
import { novoRascunho, type RascunhoReserva, type TelaVisitante } from './areas/visitante/tipos';
import { CONTAS_DEMO, PRESTADORES } from './domain/dados';
import { criarEstadoInicial } from './domain/seed';
import { type Perfil } from './domain/tipos';
import { BannerPrivacidade } from './privacy/BannerPrivacidade';
import { assinarRota, limparCaminho, telaLegalDaUrl, type TelaLegal } from './rotas';
import { aplicarMeta, metaDaTela } from './seo';
import { LojaCtx, reducer } from './state/loja';
import { Cabecalho } from './ui/Cabecalho';
import { Carregando, Toasts } from './ui/componentes';
import { Rodape } from './ui/Rodape';

const ehTelaLegal = (t: TelaVisitante): t is TelaLegal => t === 'privacidade' || t === 'termos' || t === 'cancelamento';

function perfilDoHash(): Perfil | null {
  try {
    const h = window.location.hash.replace('#', '');
    return h === 'visitante' || h === 'gestor' || h === 'prestador' ? h : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [estado, despachar] = useReducer(reducer, null, criarEstadoInicial);
  const [perfil, setPerfil] = useState<Perfil>(() => perfilDoHash() ?? 'visitante');
  const [telaV, setTelaV] = useState<TelaVisitante>(() => telaLegalDaUrl() ?? 'home');
  const [rascunho, setRascunho] = useState<RascunhoReserva>(() => novoRascunho());
  const [abaG, setAbaG] = useState<AbaGestor>('fila');
  // Trocar de área/tela é uma transição: se o pacote da próxima tela ainda não chegou, a atual continua visível (sem piscar).
  const [pendente, iniciarTransicao] = useTransition();
  const principal = useRef<HTMLElement>(null);

  // Valores mais recentes em refs, para os callbacks abaixo serem ESTÁVEIS (o cabeçalho memoizado não renderiza
  // de novo a cada tecla digitada num formulário) sem fechar sobre estado velho.
  const perfilAtual = useRef(perfil);
  const telaAtual = useRef(telaV);
  useLayoutEffect(() => {
    perfilAtual.current = perfil;
    telaAtual.current = telaV;
  });
  // Tela em que o visitante estava antes de abrir um documento legal: o botão Voltar do navegador devolve a ela.
  const telaAnterior = useRef<TelaVisitante | null>(null);

  // Valor do contexto estável: trocar de tela ou digitar no rascunho não re-renderiza quem só lê a loja.
  const loja = useMemo(() => ({ estado, despachar }), [estado]);

  // URL ↔ visão. Documentos legais têm caminho próprio (/privacidade, /termos, /cancelamento); Gestor e Prestador
  // usam hash (#gestor, #prestador). Nenhum dado pessoal vai para a URL.
  useEffect(
    () =>
      assinarRota(() => {
        const legal = telaLegalDaUrl();
        if (legal) {
          if (!ehTelaLegal(telaAtual.current)) telaAnterior.current = telaAtual.current;
          setPerfil('visitante');
          setTelaV(legal);
          return;
        }
        const h = perfilDoHash();
        if (h) setPerfil(h);
        const volta = h ? null : telaAnterior.current; // lida antes de zerar: o atualizador de estado roda depois
        telaAnterior.current = null;
        setTelaV((t) => (ehTelaLegal(t) ? volta ?? 'home' : t));
      }),
    [],
  );

  // Logo após a Home pintar, aquece (em ociosidade) o pacote dos fluxos do visitante.
  useEffect(() => precarregarFluxosEmOciosidade(), []);

  const irPara = useCallback(
    (t: TelaVisitante) => {
      if (telaAtual.current === 'reserva3' && t !== 'reserva3') setRascunho(novoRascunho());
      iniciarTransicao(() => setTelaV(t));
      // Saiu do documento legal: volta a URL para a raiz, para que recarregar não o reabra.
      if (!ehTelaLegal(t) && telaLegalDaUrl()) limparCaminho();
    },
    [iniciarTransicao],
  );

  const mudarPerfil = useCallback(
    (novo: Perfil) => {
      iniciarTransicao(() => {
        setPerfil(novo);
        setTelaV((t) => (ehTelaLegal(t) ? 'home' : t));
      });
      limparCaminho(); // estando em /privacidade etc., volta a URL para a raiz antes de pôr o #gestor
      try {
        if (window.location.hash !== `#${novo}`) window.location.hash = novo;
      } catch {
        /* ambiente sem acesso ao hash: a troca de visão continua funcionando */
      }
    },
    [iniciarTransicao],
  );

  // Ao voltar para o Visitante, telas de confirmação já ficaram para trás: vai para a Home,
  // onde o resumo mostra o status atualizado pelo Gestor.
  useEffect(() => {
    if (perfil !== 'visitante') return;
    const t = telaAtual.current;
    if (t === 'reserva3' || t === 'visitaOk' || t === 'chamadoOk') irPara('home');
  }, [perfil, irPara]);

  // Título, descrição, canonical e Open Graph acompanham a tela.
  useEffect(() => {
    aplicarMeta(metaDaTela(perfil, telaV));
  }, [perfil, telaV]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [perfil, telaV, abaG]);

  const sair = useCallback(() => {
    if (perfilAtual.current === 'gestor') despachar({ tipo: 'sessao/sair', perfil: 'gestor' });
    if (perfilAtual.current === 'prestador') despachar({ tipo: 'sessao/sair', perfil: 'prestador' });
    setAbaG('fila');
    mudarPerfil('visitante');
  }, [mudarPerfil]);
  const reiniciarRascunho = useCallback(() => setRascunho(novoRascunho()), []);
  const irParaFila = useCallback(() => setAbaG('fila'), []);

  const prestador = PRESTADORES.find((x) => x.id === estado.sessao.prestadorId);
  const nomeLogado = perfil === 'gestor' && estado.sessao.gestor ? `${CONTAS_DEMO.gestor[0].nome} · Gestor` : perfil === 'prestador' && prestador ? `${prestador.nome} · Prestador` : null;

  const conteudo =
    perfil === 'visitante' ? (
      <AreaVisitante tela={telaV} irPara={irPara} rascunho={rascunho} setRascunho={setRascunho} reiniciarRascunho={reiniciarRascunho} />
    ) : perfil === 'gestor' ? (
      estado.sessao.gestor ? (
        <AreaGestor aba={abaG} />
      ) : (
        <GestorLogin onSucesso={irParaFila} />
      )
    ) : estado.sessao.prestadorId ? (
      <PrestadorChamados />
    ) : (
      <PrestadorLogin />
    );

  return (
    <LojaCtx.Provider value={loja}>
      <div className="ip-root">
        {/* Link de salto: âncora (semântica de link), sem mexer na URL, que guarda a visão no hash. */}
        <a
          href="#conteudo"
          className="ip-skip"
          onClick={(ev) => {
            ev.preventDefault();
            principal.current?.focus();
          }}
        >
          Pular para o conteúdo
        </a>
        {/* Logo depois do link de salto na ordem do DOM: quem navega por teclado chega ao aviso de privacidade primeiro. */}
        <BannerPrivacidade />
        <Cabecalho perfil={perfil} onPerfil={mudarPerfil} telaV={telaV} irPara={irPara} abaG={abaG} onAba={setAbaG} nomeLogado={nomeLogado} onSair={sair} />
        <main id="conteudo" ref={principal} tabIndex={-1} aria-busy={pendente || undefined}>
          <Suspense fallback={<Carregando />}>{conteudo}</Suspense>
        </main>
        <Rodape />
        <Toasts />
      </div>
    </LojaCtx.Provider>
  );
}
