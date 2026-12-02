import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LOGO } from './logo-paths';

// O slogan é o caminho mais pesado (~32 KB): só baixa quando a versão completa está perto de aparecer na tela (rodapé).
const Slogan = lazy(() => import('./LogoSlogan'));

/**
 * Identidade visual OFICIAL do InPETU hub em SVG inline (geometria em ./logo-paths.ts, vinda dos arquivos oficiais).
 * As cores vêm do CSS (.ip-logo-* em src/styles/app.css): um único desenho serve aos temas claro e escuro,
 * sem arquivos por variante.
 *
 * layout
 *  - 'horizontal' : Versão Padrão, "InPETU hub" lado a lado (cabeçalho, listas);
 *  - 'vertical'   : Versão Compacta, "InP / ETU / hub" empilhado (login, espaços mais quadrados);
 *  - 'completa'   : Versão Institucional, marca + slogan (rodapé, materiais).
 * variante
 *  - 'cor'        : "InPETU" na tinta do tema + "hub" em azul;
 *  - 'mono'       : uma cor só, a do texto do tema.
 *
 * O tamanho é só `height` no CSS: a largura sai do viewBox, então nada distorce nem estica em contêineres flex.
 */
export type LayoutLogo = 'horizontal' | 'vertical' | 'completa';
export type VarianteLogo = 'cor' | 'mono';

interface LogoProps {
  layout?: LayoutLogo;
  variante?: VarianteLogo;
  className?: string;
  /** true quando a marca é só enfeite e o texto ao redor já diz "InPETU hub" (some para leitores de tela). */
  decorativo?: boolean;
}

const NOME_ACESSIVEL = 'InPETU hub';
const NOME_COMPLETO = 'InPETU hub — Centro de Inovação, Pesquisa, Empreendedorismo e Tecnologia da Universidade Federal de Santa Catarina';

export function Logo({ layout = 'horizontal', variante = 'cor', className = '', decorativo = false }: LogoProps) {
  const fonte = LOGO[layout];
  const ref = useRef<SVGSVGElement>(null);
  const [mostrarSlogan, setMostrarSlogan] = useState(false);
  // O viewBox já reserva o espaço do slogan (sem salto de layout); o desenho só é carregado quando o logo chega perto da tela.
  useEffect(() => {
    if (layout !== 'completa' || mostrarSlogan) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setMostrarSlogan(true);
      return undefined;
    }
    const obs = new IntersectionObserver((entradas) => {
      if (entradas.some((e) => e.isIntersecting)) setMostrarSlogan(true);
    }, { rootMargin: '400px 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [layout, mostrarSlogan]);
  return (
    <svg
      ref={ref}
      viewBox={fonte.viewBox}
      className={`ip-logo-img ip-logo-${layout} ip-logo-${variante} ${className}`}
      {...(decorativo ? { 'aria-hidden': true } : { role: 'img', 'aria-label': layout === 'completa' ? NOME_COMPLETO : NOME_ACESSIVEL })}
      focusable="false"
    >
      <path className="ip-logo-t" fillRule="evenodd" d={fonte.texto} />
      <path className="ip-logo-h" fillRule="evenodd" d={fonte.hub} />
      {layout === 'completa' && mostrarSlogan && (
        <Suspense fallback={null}>
          <Slogan />
        </Suspense>
      )}
    </svg>
  );
}
