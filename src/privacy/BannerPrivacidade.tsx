import { memo, useEffect, useId, useRef, useState } from 'react';
import { ARMAZENAMENTO, CATEGORIAS_CONSENTIMENTO } from '../config/privacidade';
import { SITE } from '../config/site';
import {
  FERRAMENTAS_OPCIONAIS,
  aceitarTodos,
  fecharPreferencias,
  recusarOpcionais,
  salvarEscolha,
  useConsentimento,
  type CategoriaOpcional,
  type Escolha,
} from './consentimento';

/**
 * Aviso de privacidade e central de preferências (LGPD Arts. 8º e 9º).
 * - Aparece na primeira visita e quando o titular clica em "Preferências de cookies" no rodapé.
 * - "Aceitar" e "Recusar" têm o mesmo peso visual (sem induzir a escolha); categorias opcionais vêm DESMARCADAS.
 * - Não é um diálogo modal: o site continua navegável sem decidir (a recusa é o padrão enquanto não houver escolha).
 */
export const BannerPrivacidade = memo(function BannerPrivacidade() {
  const { registro, painelAberto } = useConsentimento();
  const [detalhes, setDetalhes] = useState(false);
  const [rascunho, setRascunho] = useState<Escolha>({ analiticos: false, marketing: false });
  const titulo = useRef<HTMLHeadingElement>(null);
  const idTitulo = useId();
  const visivel = registro === null || painelAberto;

  // Abrir pelo rodapé: já mostra os detalhes com a escolha vigente e leva o foco ao aviso.
  useEffect(() => {
    if (!painelAberto) return;
    setDetalhes(true);
    setRascunho(registro?.escolha ?? { analiticos: false, marketing: false });
    titulo.current?.focus();
  }, [painelAberto]);

  useEffect(() => {
    if (!visivel || registro === null) return; // sem decisão prévia, Esc não "decide" nada
    const aoTeclar = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') fecharPreferencias();
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [visivel, registro]);

  if (!visivel) return null;

  const marcar = (id: CategoriaOpcional, valor: boolean) => setRascunho((r) => ({ ...r, [id]: valor }));
  // O botão "Personalizar" some ao abrir os detalhes: o foco vai para o título do aviso (senão ele se perderia na página).
  const abrirDetalhes = () => {
    setDetalhes(true);
    titulo.current?.focus();
  };

  return (
    <section role="dialog" aria-labelledby={idTitulo} className="ip-consent">
      <div className="ip-consent-corpo">
        <h2 id={idTitulo} ref={titulo} tabIndex={-1} className="ip-h2">
          Sua privacidade
        </h2>
        <p className="ip-t13 mt-1.5 text-ip-muted">
          {SITE.analitica
            ? 'Usamos armazenamento essencial (sua escolha de tema e de privacidade) e, se você aceitar, o Google Tag Manager e o Google Analytics para medir o uso do site. Nada opcional é ativado antes do seu aceite, e você pode mudar de ideia quando quiser.'
            : 'Este site só guarda no seu navegador o que é essencial (sua escolha de tema e de privacidade). Hoje não há cookies analíticos nem de marketing. Se um dia forem adotados, só serão ativados com o seu aceite, e você pode mudar de ideia quando quiser.'}{' '}
          <a className="ip-link" href="/privacidade" target="_blank" rel="noopener noreferrer">
            Política de Privacidade
          </a>
          .
        </p>

        {detalhes && (
          <div className="mt-4 flex flex-col gap-3">
            {CATEGORIAS_CONSENTIMENTO.map((c) => {
              const ferramentas = FERRAMENTAS_OPCIONAIS.filter((f) => f.categoria === c.id);
              const itens = ARMAZENAMENTO.filter((a) => a.categoria === c.id || (c.id === 'necessarios' && a.categoria === 'funcional'));
              const id = `consent-${c.id}`;
              return (
                <div key={c.id} className="ip-consent-cat">
                  <label className="ip-consent-linha" htmlFor={id}>
                    <input
                      id={id}
                      type="checkbox"
                      className="ip-check-input"
                      checked={c.obrigatoria ? true : rascunho[c.id as CategoriaOpcional]}
                      disabled={c.obrigatoria}
                      onChange={(ev) => marcar(c.id as CategoriaOpcional, ev.target.checked)}
                    />
                    <span className="font-semibold">
                      {c.titulo}
                      {c.obrigatoria && <span className="ml-2 text-xs font-normal text-ip-muted">sempre ativos</span>}
                    </span>
                  </label>
                  <p className="ip-t13 mt-1 pl-8 text-ip-muted">{c.descricao}</p>
                  {(ferramentas.length > 0 || itens.length > 0) && (
                    <ul className="ip-t13 mt-1.5 list-disc pl-12 text-ip-muted">
                      {itens.map((a) => (
                        <li key={a.id}>
                          <code>{a.nome}</code> ({a.tipo}): {a.finalidade} {a.duracao}
                        </li>
                      ))}
                      {ferramentas.map((f) => (
                        <li key={f.id}>
                          {f.nome} ({f.fornecedor}): {f.finalidade}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {registro && (
              <p className="ip-t13 text-ip-muted">
                Sua última escolha foi registrada em {new Date(registro.decididoEm).toLocaleString('pt-BR')}. Para revogar tudo, use "Recusar opcionais".
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {/* Aceitar e Recusar com o mesmo estilo: nenhuma das duas é empurrada. */}
          <button type="button" className="ip-btn ip-btn-secondary ip-btn-sm" onClick={aceitarTodos}>
            Aceitar todos
          </button>
          <button type="button" className="ip-btn ip-btn-secondary ip-btn-sm" onClick={recusarOpcionais}>
            Recusar opcionais
          </button>
          {detalhes ? (
            <button type="button" className="ip-btn ip-btn-primary ip-btn-sm" onClick={() => salvarEscolha(rascunho)}>
              Salvar preferências
            </button>
          ) : (
            <button type="button" className="ip-btn ip-btn-ghost ip-btn-sm" onClick={abrirDetalhes}>
              Personalizar
            </button>
          )}
          {registro && (
            <button type="button" className="ip-btn ip-btn-ghost ip-btn-sm" onClick={fecharPreferencias}>
              Fechar
            </button>
          )}
        </div>
      </div>
    </section>
  );
});
