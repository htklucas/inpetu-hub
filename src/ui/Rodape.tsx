/**
 * Rodapé (Decreto nº 7.962/2013): empresa, atendimento e links legais, sempre visíveis. Memoizado: não renderiza de novo a cada tecla digitada nos formulários.
 */
import React from 'react';
import { Logo as Marca } from '../components/Logo';
import { CONTROLADOR } from '../config/privacidade';
import { abrirPreferencias } from '../privacy/consentimento';
import { aoClicarLinkInterno } from '../rotas';
import { SITE } from '../config/site';
import { ouPendente } from '../legal/comum';

/**
 * Rodapé (Decreto nº 7.962/2013, art. 2º: identificação do fornecedor e canal de atendimento sempre visíveis).
 * Memoizado: não renderiza de novo a cada tecla digitada nos formulários. Dados em src/config (variáveis VITE_*).
 */
const ANO_COPYRIGHT = new Date().getFullYear() > 2025 ? `2025–${new Date().getFullYear()}` : '2025';

export const Rodape = React.memo(function Rodape() {
  const tel = SITE.telefone ? SITE.telefone.replace(/[^\d+]/g, '') : null;
  const link = (para: string, rotulo: string) => (
    <a href={para} onClick={aoClicarLinkInterno(para)}>
      {rotulo}
    </a>
  );
  return (
    <footer className="ip-footer ip-gutter">
      <div className="ip-wrap ip-t13 py-10 text-ip-muted">
        <Marca layout="completa" />
        <div className="ip-footer-grid">
          <section aria-labelledby="rod-empresa">
            <h2 id="rod-empresa">Empresa</h2>
            <dl className="ip-footer-dl">
              <dt>Razão social</dt>
              <dd>{ouPendente(CONTROLADOR.razaoSocial)}</dd>
              <dt>CNPJ</dt>
              <dd>{ouPendente(CONTROLADOR.cnpj)}</dd>
              <dt>Endereço</dt>
              <dd>
                {CONTROLADOR.endereco ?? (
                  <>
                    {CONTROLADOR.enderecoParcial} {ouPendente(null)}
                  </>
                )}
              </dd>
            </dl>
          </section>
          <section aria-labelledby="rod-atend">
            <h2 id="rod-atend">Atendimento</h2>
            <dl className="ip-footer-dl ip-footer-contato">
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${SITE.emailAtendimento}`}>{SITE.emailAtendimento}</a>
              </dd>
              <dt>Telefone</dt>
              <dd>{tel && SITE.telefone ? <a href={`tel:${tel}`}>{SITE.telefone}</a> : ouPendente(null)}</dd>
</dl>
          </section>
          <nav aria-labelledby="rod-legal">
            <h2 id="rod-legal">Informações legais</h2>
            <ul className="ip-footer-links">
              <li>{link('/privacidade', 'Política de Privacidade')}</li>
              <li>{link('/termos', 'Termos de Uso')}</li>
              <li>{link('/cancelamento', 'Reservas, cancelamento e reembolso')}</li>
              <li>{link('/privacidade#encarregado', 'Encarregado (DPO)')}</li>
              <li>
                <button type="button" onClick={abrirPreferencias}>
                  Preferências de cookies
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <p className="mt-6">
          O InPETU hub é uma unidade da UFSC e não possui CNPJ próprio: a razão social e o CNPJ informados correspondem à Universidade Federal de Santa Catarina (UFSC).
        </p>
        <p className="mt-2">© {ANO_COPYRIGHT} InPETU hub. Todos os direitos reservados.</p>
        <p className="mt-2">Protótipo de demonstração com dados fictícios, desenvolvido no Projeto Aplicado I da Faculdade de Tecnologia SENAI. Nada é enviado: e-mails e relatórios são simulados.</p>
      </div>
    </footer>
  );
});
