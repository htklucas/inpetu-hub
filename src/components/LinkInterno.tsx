import type { ReactNode } from 'react';
import { aoClicarLinkInterno } from '../rotas';

/** Link para uma rota interna (ex.: "/privacidade"): href real (indexável, abre em nova aba) com navegação sem recarregar. */
export function LinkInterno({ para, className = 'ip-link', children }: { para: string; className?: string; children: ReactNode }) {
  return (
    <a href={para} className={className} onClick={aoClicarLinkInterno(para)}>
      {children}
    </a>
  );
}
