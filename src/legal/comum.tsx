import type { ReactNode } from 'react';
import { A_DEFINIR, ATUALIZADA_EM, VERSAO_POLITICA } from '../config/privacidade';

/** Valor que ainda depende de definição jurídica/negocial: aparece destacado, nunca inventado. */
export function ouPendente(valor: string | null | undefined): ReactNode {
  return valor ? valor : <span className="ip-pendente">{A_DEFINIR}</span>;
}

export function Secao({ id, titulo, children }: { id?: string; titulo: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-t` : undefined} className="ip-prose-secao">
      <h2 id={id ? `${id}-t` : undefined}>{titulo}</h2>
      {children}
    </section>
  );
}

/** Faixa no topo dos documentos: versão e aviso de que o texto ainda passa por revisão jurídica. */
export function CabecalhoDocumento() {
  return (
    <div className="ip-alert ip-alert-aviso" role="note">
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Versão {VERSAO_POLITICA}</p>
        <p>
          Atualizado em {new Date(`${ATUALIZADA_EM}T12:00:00`).toLocaleDateString('pt-BR')}. Este texto descreve o funcionamento real do protótipo e o
          previsto para a operação, e ainda precisa de revisão do jurídico do InPETU hub. Os campos marcados como [PREENCHER] dependem de dados da empresa
          e serão completados antes da publicação com dados reais.
        </p>
      </div>
    </div>
  );
}
