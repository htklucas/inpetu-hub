/**
 * Calendário de um mês, sem dependências (padrão WAI-ARIA "grid"):
 * setas andam um dia ou uma semana, Home/End vão ao começo e fim da semana, PageUp/PageDown trocam de mês,
 * Enter ou Espaço escolhem. Só o dia em foco entra na ordem do Tab.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isoDe, partesISO, somarDias } from '../domain/regras';
import { diaSemana, DIAS_CURTOS } from '../domain/regrasAreas';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS_INTEIROS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

const diasNoMes = (ano: number, mes: number) => new Date(Date.UTC(ano, mes, 0)).getUTCDate();

/** Mesmo dia em outro mês; 31/01 + 1 mês = 28 ou 29/02. */
function somarMeses(iso: string, n: number): string {
  const [a, m, d] = partesISO(iso);
  const total = a * 12 + (m - 1) + n;
  const ano = Math.floor(total / 12);
  const mes = (total % 12) + 1;
  return isoDe(ano, mes, Math.min(d, diasNoMes(ano, mes)));
}

export function Calendario({
  valor,
  minimo,
  onEscolher,
  semVaga,
}: {
  /** Data escolhida (aaaa-mm-dd) ou null. */
  valor: string | null;
  /** Primeira data que pode ser escolhida (hoje). */
  minimo: string;
  onEscolher: (iso: string) => void;
  /** Dias sem nenhum horário livre: aparecem riscados (continuam clicáveis, para explicar o motivo). */
  semVaga?: (iso: string) => boolean;
}) {
  const idTitulo = useId();
  const [foco, setFoco] = useState(valor && valor >= minimo ? valor : minimo);
  const grade = useRef<HTMLTableElement>(null);
  const moverFoco = useRef(false);

  // Data digitada no campo: o calendário acompanha.
  useEffect(() => {
    if (valor && valor >= minimo) setFoco(valor);
  }, [valor, minimo]);

  useEffect(() => {
    if (!moverFoco.current) return;
    moverFoco.current = false;
    grade.current?.querySelector<HTMLButtonElement>(`[data-dia="${foco}"]`)?.focus();
  }, [foco]);

  const [ano, mes] = partesISO(foco);
  const primeiro = isoDe(ano, mes, 1);
  const vazios = diaSemana(primeiro);
  const celulas: (string | null)[] = [
    ...Array.from({ length: vazios }, () => null),
    ...Array.from({ length: diasNoMes(ano, mes) }, (_, i) => isoDe(ano, mes, i + 1)),
  ];
  while (celulas.length % 7 !== 0) celulas.push(null);
  const semanas = Array.from({ length: celulas.length / 7 }, (_, i) => celulas.slice(i * 7, i * 7 + 7));
  const noPrimeiroMes = foco.slice(0, 7) <= minimo.slice(0, 7);
  const irMes = (n: number) => setFoco((f) => (somarMeses(f, n) < minimo ? minimo : somarMeses(f, n)));

  const aoTeclar = (ev: React.KeyboardEvent) => {
    const passos: Record<string, () => string> = {
      ArrowLeft: () => somarDias(foco, -1),
      ArrowRight: () => somarDias(foco, 1),
      ArrowUp: () => somarDias(foco, -7),
      ArrowDown: () => somarDias(foco, 7),
      Home: () => somarDias(foco, -diaSemana(foco)),
      End: () => somarDias(foco, 6 - diaSemana(foco)),
      PageUp: () => somarMeses(foco, -1),
      PageDown: () => somarMeses(foco, 1),
    };
    const passo = passos[ev.key];
    if (!passo) return;
    ev.preventDefault();
    const destino = passo();
    moverFoco.current = true;
    setFoco(destino < minimo ? minimo : destino);
  };

  return (
    <div className="ip-cal">
      <div className="flex items-center justify-between gap-2">
        <button type="button" className="ip-iconbtn" aria-label="Mês anterior" disabled={noPrimeiroMes} onClick={() => irMes(-1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <p id={idTitulo} className="text-sm font-bold" aria-live="polite">
          {MESES[mes - 1][0].toUpperCase() + MESES[mes - 1].slice(1)} de {ano}
        </p>
        <button type="button" className="ip-iconbtn" aria-label="Próximo mês" onClick={() => irMes(1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <table ref={grade} role="grid" aria-labelledby={idTitulo} className="ip-cal-grade" onKeyDown={aoTeclar}>
        <thead>
          <tr>
            {DIAS_CURTOS.map((d, i) => (
              <th key={d} scope="col" abbr={DIAS_INTEIROS[i]}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanas.map((semana, i) => (
            <tr key={i}>
              {semana.map((iso, j) => {
                if (!iso) return <td key={`v${j}`} />;
                const passado = iso < minimo;
                const lotado = !passado && !!semVaga?.(iso);
                const [, , dia] = partesISO(iso);
                return (
                  <td key={iso} aria-selected={iso === valor}>
                    <button
                      type="button"
                      data-dia={iso}
                      className={`ip-dia ${lotado ? 'ip-dia-lotado' : ''}`}
                      tabIndex={iso === foco ? 0 : -1}
                      disabled={passado}
                      aria-current={iso === minimo ? 'date' : undefined}
                      aria-pressed={iso === valor}
                      aria-label={`${dia} de ${MESES[mes - 1]} de ${ano}, ${DIAS_INTEIROS[j]}${lotado ? ', sem horários livres' : ''}`}
                      onClick={() => {
                        setFoco(iso);
                        onEscolher(iso);
                      }}
                    >
                      {dia}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
