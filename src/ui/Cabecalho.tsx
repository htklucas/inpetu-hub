/**
 * Cabeçalho global: logo, navegação por perfil, tema e sessão.
 */
import { memo, useEffect, useRef } from 'react';
import { ArrowLeft, Briefcase, LogOut, Wrench } from 'lucide-react';
import { Logo as Marca } from '../components/Logo';
import { TemaToggle } from '../theme/tema';
import { type AbaGestor, ABAS_GESTOR } from '../areas/gestor/abas';
import { type Perfil } from '../domain/tipos';
import { carregarGestor, carregarPrestador } from '../areas/carregamento';
import { Botao } from './componentes';
import { type TelaVisitante } from '../areas/visitante/tipos';

function LogoInicio({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="ip-logo-link shrink-0 rounded-lg border-0 bg-transparent p-0 text-left" aria-label="InPETU hub — início">
      <Marca decorativo />
    </button>
  );
}

const NAV_VISITANTE: { tela: TelaVisitante; rotulo: string; ativoEm: TelaVisitante[] }[] = [
  { tela: 'reserva1', rotulo: 'Espaços', ativoEm: ['reserva1', 'reserva2', 'reserva3'] },
  { tela: 'visita', rotulo: 'Visita técnica', ativoEm: ['visita', 'visitaOk'] },
  { tela: 'chamado', rotulo: 'Abrir chamado', ativoEm: ['chamado', 'chamadoOk'] },
];

interface CabecalhoProps {
  perfil: Perfil;
  onPerfil: (p: Perfil) => void;
  telaV: TelaVisitante;
  irPara: (t: TelaVisitante) => void;
  abaG: AbaGestor;
  onAba: (a: AbaGestor) => void;
  nomeLogado: string | null;
  onSair: () => void;
}

/** Memoizado: com callbacks estáveis vindos do App, digitar num formulário não renderiza o cabeçalho de novo. */
export const Cabecalho = memo(function Cabecalho(p: CabecalhoProps) {
  const logado = p.nomeLogado !== null;
  const temMenu = p.perfil === 'visitante' || logado; // sem itens, nada de <nav> vazio para leitores de tela
  const nav = useRef<HTMLElement>(null);
  // Menu rolável no celular: mantém o item da página atual visível (e centralizado) ao trocar de aba.
  useEffect(() => {
    const atual = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    atual?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [p.abaG, p.telaV, p.perfil, logado]);
  return (
    <header className="ip-header">
      {/* Cabeçalho do produto (Figma: Header) */}
      <div className="ip-header-bar ip-gutter">
        <div className="ip-wrap ip-header-main flex flex-wrap items-center gap-x-3 gap-y-1 py-3 sm:gap-x-6">
          <LogoInicio onClick={() => (p.perfil === 'visitante' ? p.irPara('home') : p.onPerfil('visitante'))} />

          {temMenu && (
          <nav ref={nav} className="ip-nav order-last w-full min-w-0 md:order-none md:w-auto md:flex-1" aria-label="Navegação principal">
            {p.perfil === 'visitante' &&
              NAV_VISITANTE.map((i) => (
                <button key={i.tela} type="button" className="ip-nav-item" aria-current={i.ativoEm.includes(p.telaV) ? 'page' : undefined} onClick={() => p.irPara(i.tela)}>
                  {i.rotulo}
                </button>
              ))}
            {p.perfil === 'gestor' &&
              logado &&
              ABAS_GESTOR.map((a) => (
                <button key={a.id} type="button" className="ip-nav-item" aria-current={p.abaG === a.id ? 'page' : undefined} onClick={() => p.onAba(a.id)}>
                  {a.rotulo}
                </button>
              ))}
            {p.perfil === 'prestador' && logado && (
              <button type="button" className="ip-nav-item" aria-current="page">
                Meus chamados
              </button>
            )}
          </nav>
          )}

          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            {p.perfil === 'visitante' && (
              <>
                <Botao variante="fantasma" pequeno onClick={() => p.onPerfil('prestador')} aoAproximar={carregarPrestador} ariaLabel="Área do prestador">
                  <Wrench size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Área do prestador</span>
                </Botao>
                <Botao variante="secundario" pequeno onClick={() => p.onPerfil('gestor')} aoAproximar={carregarGestor} ariaLabel="Área do gestor">
                  <Briefcase size={16} aria-hidden="true" />
                  <span className="hidden sm:inline">Área do gestor</span>
                </Botao>
              </>
            )}
            {p.perfil !== 'visitante' && logado && (
              <>
                <span className="ip-t13 hidden text-ip-muted 2xl:inline">{p.nomeLogado}</span>
                <Botao variante="secundario" pequeno onClick={p.onSair}>
                  <LogOut size={16} aria-hidden="true" />
                  Sair
                </Botao>
              </>
            )}
            {p.perfil !== 'visitante' && !logado && (
              <Botao variante="fantasma" pequeno onClick={() => p.onPerfil('visitante')}>
                <ArrowLeft size={16} aria-hidden="true" />
                Voltar ao início
              </Botao>
            )}
            <TemaToggle />
          </div>
        </div>
      </div>
    </header>
  );
});
