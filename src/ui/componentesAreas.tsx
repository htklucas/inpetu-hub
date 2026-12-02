/**
 * componentes: partes usadas SÓ pelas telas carregadas sob demanda (fluxos do visitante, Gestor, Prestador).
 * Ficam à parte de componentes.tsx para não pesar no pacote principal.
 */
import React from 'react';
import { type CampoBaseProps, CampoCaixa, descrito } from './componentes';

type Opcao = string | { valor: string; rotulo: string };

interface CampoSelectProps extends CampoBaseProps {
  valor: string;
  onMudar: (v: string) => void;
  opcoes: readonly Opcao[];
  vazio?: string;
  desabilitado?: boolean;
}

export function CampoSelect(p: CampoSelectProps) {
  return (
    <CampoCaixa id={p.id} rotulo={p.rotulo} erro={p.erro} dica={p.dica} opcional={p.opcional} className={p.className}>
      <select
        id={p.id}
        name={p.id}
        value={p.valor}
        disabled={p.desabilitado}
        aria-required={p.obrigatorio || undefined}
        aria-invalid={p.erro ? true : undefined}
        aria-describedby={descrito(p.id, p.erro, p.dica)}
        className="ip-input"
        onChange={(ev: React.ChangeEvent<HTMLSelectElement>) => p.onMudar(ev.target.value)}
      >
        {p.vazio !== undefined && <option value="">{p.vazio}</option>}
        {p.opcoes.map((o) => {
          const valor = typeof o === 'string' ? o : o.valor;
          const rotulo = typeof o === 'string' ? o : o.rotulo;
          return (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          );
        })}
      </select>
    </CampoCaixa>
  );
}

export function CampoTextarea(p: CampoBaseProps & { valor: string; onMudar: (v: string) => void; placeholder?: string; linhas?: number; maxLength?: number }) {
  return (
    <CampoCaixa id={p.id} rotulo={p.rotulo} erro={p.erro} dica={p.dica} opcional={p.opcional} className={p.className}>
      <textarea
        id={p.id}
        name={p.id}
        value={p.valor}
        rows={p.linhas ?? 4}
        maxLength={p.maxLength}
        placeholder={p.placeholder}
        aria-required={p.obrigatorio || undefined}
        aria-invalid={p.erro ? true : undefined}
        aria-describedby={descrito(p.id, p.erro, p.dica)}
        className="ip-input"
        onChange={(ev: React.ChangeEvent<HTMLTextAreaElement>) => p.onMudar(ev.target.value)}
      />
    </CampoCaixa>
  );
}

export type Erros = Record<string, string>;

export function soComMensagem(mapa: Record<string, string | null>): Erros {
  const saida: Erros = {};
  Object.entries(mapa).forEach(([k, v]) => {
    if (v) saida[k] = v;
  });
  return saida;
}

/** Leva o foco ao primeiro campo com erro (acessibilidade). */
export function focarPrimeiroErro(ordem: string[], erros: Erros) {
  const alvo = ordem.find((id) => erros[id]);
  if (alvo) window.setTimeout(() => document.getElementById(alvo)?.focus(), 0);
}
