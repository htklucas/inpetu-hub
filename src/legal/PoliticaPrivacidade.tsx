import { useEffect } from 'react';
import { SITE } from '../config/site';
import { assinarRota } from '../rotas';
import { ANPD, ARMAZENAMENTO, canalTitulares, CONTROLADOR, DIREITOS_TITULAR, ENCARREGADO, SITE_INSTITUCIONAL, TRATAMENTOS } from '../config/privacidade';
import { abrirPreferencias } from '../privacy/consentimento';
import { CabecalhoDocumento, ouPendente, Secao } from './comum';

/** Política de Privacidade (LGPD Arts. 6º VI, 9º, 18, 19, 41 e 46–48). Os dados vêm de src/config/privacidade.ts. */
export default function PoliticaPrivacidade() {
  // Link "Encarregado" do rodapé (#encarregado): rola até a seção depois que o documento carrega.
  useEffect(() => {
    let t: number | undefined;
    const ir = () => {
      if (window.location.hash !== '#encarregado') return;
      window.clearTimeout(t);
      t = window.setTimeout(() => document.getElementById('encarregado')?.scrollIntoView({ block: 'start' }), 50);
    };
    ir();
    const parar = assinarRota(ir);
    return () => {
      parar();
      window.clearTimeout(t);
    };
  }, []);

  const assunto = encodeURIComponent('Requisição de titular de dados (LGPD)');

  return (
    <article className="ip-prose">
      <CabecalhoDocumento />

      <nav aria-label="Neste documento" className="ip-caixa mt-6">
        <p className="text-sm font-semibold">Neste documento</p>
        <ol className="mt-2 list-decimal pl-5 text-sm">
          {[
            ['quem-somos', 'Quem somos'],
            ['estado-atual', 'Como o site funciona hoje'],
            ['dados', 'Dados que tratamos, para quê e por quanto tempo'],
            ['cookies', 'Cookies e armazenamento no navegador'],
            ['compartilhamento', 'Compartilhamento e provedores'],
            ['seguranca', 'Segurança'],
            ['direitos', 'Seus direitos (Art. 18)'],
            ['encarregado', 'Encarregado (DPO)'],
            ['criancas', 'Crianças e adolescentes'],
            ['alteracoes', 'Alterações desta política'],
          ].map(([id, rotulo]) => (
            <li key={id}>
              <a className="ip-link" href={`#${id}`} onClick={(ev) => { ev.preventDefault(); document.getElementById(id)?.scrollIntoView({ block: 'start' }); }}>
                {rotulo}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <Secao id="quem-somos" titulo="1. Quem somos">
        <p>
          O <strong>{CONTROLADOR.nome}</strong> ({CONTROLADOR.descricao}) é uma unidade da UFSC e <strong>não tem CNPJ próprio</strong>. O <strong>controlador</strong> dos dados pessoais tratados
          neste site é a mantenedora, <strong>{CONTROLADOR.razaoSocial ?? ouPendente(null)}</strong>, que atua por meio do hub, ou seja, decide como e para que eles são usados (Art. 5º, VI, da
          Lei nº 13.709/2018, a LGPD). Dados institucionais:{' '}
          <a className="ip-link" href={CONTROLADOR.dadosInstitucionais.url} target="_blank" rel="noopener noreferrer">{CONTROLADOR.dadosInstitucionais.nome}</a>.
        </p>
        <dl className="ip-dl">
          <dt>Razão social</dt><dd>{ouPendente(CONTROLADOR.razaoSocial)}</dd>
          <dt>CNPJ</dt><dd>{ouPendente(CONTROLADOR.cnpj)}</dd>
          <dt>Endereço</dt><dd>{CONTROLADOR.endereco ?? <>{CONTROLADOR.enderecoParcial} {ouPendente(null)}</>}</dd>
          <dt>Contato sobre privacidade</dt><dd><a className="ip-link" href={`mailto:${canalTitulares()}`}>{canalTitulares()}</a></dd>
        </dl>
        <p>
          <strong>Esta política vale para o sistema de reservas, visitas técnicas e chamados.</strong> O{' '}
          <a className="ip-link" href={SITE_INSTITUCIONAL.url} target="_blank" rel="noopener noreferrer">{SITE_INSTITUCIONAL.nome}</a> ({SITE_INSTITUCIONAL.url.replace('https://', '')}) é outro serviço, com
          política própria, que trata comentários, o serviço Gravatar, cookies de conta e de exibição e conteúdo incorporado de outros sites. Nada disso acontece neste sistema, e o que está descrito aqui
          não se aplica àquele site.
        </p>
      </Secao>

      <Secao id="estado-atual" titulo="2. Como o site funciona hoje">
        <p>
          Este site é, no momento, um <strong>protótipo de demonstração</strong> (Projeto Aplicado I da Faculdade de Tecnologia SENAI) com dados fictícios. Nele:
        </p>
        <ul>
          <li>os formulários <strong>não enviam</strong> dados a nenhum servidor; o que você digita fica apenas na memória do seu navegador e <strong>desaparece ao recarregar a página</strong>;</li>
          <li>os e-mails e relatórios exibidos são <strong>simulados</strong>;</li>
          <li>{SITE.analitica ? 'não usamos cookies nem ferramentas de análise por padrão: o Google Tag Manager e o Google Analytics só são ativados se você aceitar a categoria "Analíticos"; ' : 'não usamos cookies, ferramentas de análise nem pixels de marketing; '}a fonte, as imagens e os scripts são servidos pelo próprio site;</li>
          <li>por favor, <strong>não informe dados reais</strong> enquanto esta versão estiver em demonstração.</li>
        </ul>
        <p>
          As seções seguintes descrevem o tratamento <strong>previsto para a operação real</strong>, para que você saiba, desde já, o que será feito com seus dados
          (Art. 9º). Antes de qualquer mudança que altere finalidades, avisaremos você (Art. 8º, §6º, e Art. 9º, §2º).
        </p>
      </Secao>

      <Secao id="dados" titulo="3. Dados que tratamos, para quê e por quanto tempo">
        <p>
          Coletamos apenas o necessário para cada serviço (princípio da necessidade, Art. 6º, III). Campos marcados como opcionais podem ficar em branco sem prejuízo ao
          atendimento. O fornecimento dos dados obrigatórios é <strong>condição para prestar o serviço pedido</strong> (Art. 9º, §3º): sem eles não conseguimos analisar a solicitação.
        </p>
        {Object.values(TRATAMENTOS).map((t) => (
          <div key={t.id} className="ip-prose-cartao">
            <h3>{t.titulo}</h3>
            <dl className="ip-dl">
              <dt>Dados obrigatórios</dt><dd>{t.dados.join(', ')}</dd>
              {t.opcionais.length > 0 && (<><dt>Dados opcionais</dt><dd>{t.opcionais.join(', ')}</dd></>)}
              <dt>Finalidade</dt><dd>{t.finalidade}</dd>
              <dt>Base legal</dt><dd>{t.baseLegal}{t.confirmar && <span className="ip-pendente ml-2">a confirmar pelo jurídico</span>}</dd>
              <dt>Compartilhamento</dt><dd>{t.compartilhamento}</dd>
              <dt>Retenção</dt><dd>{t.retencao}</dd>
            </dl>
          </div>
        ))}
        <p>
          <strong>Dados sensíveis</strong> (Art. 5º, II: saúde, origem racial, religião, opinião política, vida sexual, biometria etc.) <strong>não são necessários</strong> para nenhum serviço.
          Pedimos que você não os inclua nos campos de texto livre, nem dados de outras pessoas sem que elas saibam.
        </p>
        <p>Não tomamos decisões automatizadas que afetem seus interesses: toda solicitação é analisada por uma pessoa do hub.</p>
      </Secao>

      <Secao id="cookies" titulo="4. Cookies e armazenamento no navegador">
        <p>
          {SITE.analitica
            ? <>O site usa o armazenamento local do navegador (<code>localStorage</code>) para o essencial e, <strong>somente se você aceitar a categoria "Analíticos"</strong>, cookies do Google Tag Manager e do Google Analytics. Você pode retirar o aceite quando quiser (Art. 8º, §5º).</>
            : <>Hoje o site não define cookies. Usa apenas o armazenamento local do navegador (<code>localStorage</code>) nos itens abaixo. Ferramentas de análise ou marketing, se vierem a ser
              adotadas, <strong>só serão ativadas depois do seu aceite</strong> e poderão ser desativadas quando você quiser (Art. 8º, §5º).</>}
        </p>
        <div className="ip-tabela-rolagem" role="region" aria-labelledby="cap-armazenamento" tabIndex={0}>
          <table>
            <caption id="cap-armazenamento" className="sr-only">Itens guardados no navegador</caption>
            <thead><tr><th>Nome</th><th>Categoria</th><th>Para quê</th><th>Duração</th></tr></thead>
            <tbody>
              {ARMAZENAMENTO.map((a) => (
                <tr key={a.id}>
                  <td><code>{a.nome}</code><br /><span className="text-ip-muted">{a.tipo}</span></td>
                  <td>{a.categoria === 'necessarios' ? 'Necessário' : 'Funcional'}</td>
                  <td>{a.finalidade} <span className="text-ip-muted">{a.quando}</span></td>
                  <td>{a.duracao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <button type="button" className="ip-btn ip-btn-secondary ip-btn-sm" onClick={abrirPreferencias}>Abrir preferências de cookies</button>
        </p>
      </Secao>

      <Secao id="compartilhamento" titulo="5. Compartilhamento e provedores">
        <ul>
          <li>
            <strong>Equipe do hub:</strong> o Gestor analisa reservas e visitas; o Prestador de serviço vê somente os chamados que o Gestor encaminhar a ele.
          </li>
          <li>
            <strong>Provedor de hospedagem (operador, Art. 5º, VII):</strong> o site é hospedado na plataforma Netlify. O provedor pode registrar dados técnicos de acesso (endereço IP, navegador,
            data e hora) em logs de segurança. Se a hospedagem ou o armazenamento envolver servidores fora do Brasil, há transferência internacional de dados (Arts. 33 a 36), que deve ter
            salvaguardas contratuais. <span className="ip-pendente">a confirmar com o provedor e o jurídico</span>
          </li>
          {SITE.analitica && (
            <li>
              <strong>Google (somente com seu aceite de "Analíticos"):</strong> o Google Tag Manager e o Google Analytics recebem dados de navegação (páginas visitadas, tipo de dispositivo e navegador, endereço IP anonimizado)
              e pode envolver transferência internacional de dados (Arts. 33 a 36). <span className="ip-pendente">a confirmar com o jurídico</span>
            </li>
          )}
          <li>Não vendemos nem cedemos dados pessoais a terceiros para fins comerciais. Poderemos compartilhar dados com autoridades quando a lei exigir (Art. 7º, II).</li>
        </ul>
      </Secao>

      <Secao id="seguranca" titulo="6. Segurança">
        <p>Adotamos medidas técnicas e administrativas para proteger os dados contra acessos não autorizados e situações acidentais ou ilícitas (Arts. 6º, VII, e 46):</p>
        <ul>
          <li>comunicação por HTTPS e cabeçalhos de segurança (política de conteúdo, proteção contra incorporação em outros sites, restrição de recursos do navegador);</li>
          <li>sem recursos de terceiros e sem rastreadores, o que reduz a superfície de exposição;</li>
          <li>acesso à fila de aprovação, aos cadastros e aos chamados restrito a pessoas autorizadas, mediante login (Gestor e Prestador);</li>
          <li>dados pessoais não são colocados no endereço (URL) nem em registros do navegador, e os textos digitados são tratados como texto, nunca como código.</li>
        </ul>
        <p>
          Em caso de incidente que possa causar risco ou dano relevante, comunicaremos a ANPD e os titulares afetados, descrevendo os dados atingidos, os riscos e as medidas adotadas (Art. 48).
        </p>
      </Secao>

      <Secao id="direitos" titulo="7. Seus direitos (Art. 18)">
        <p>Você pode pedir ao controlador, a qualquer momento e <strong>sem custo</strong> (Art. 18, §5º):</p>
        <ul className="ip-direitos">
          {DIREITOS_TITULAR.map((d) => (
            <li key={d.inciso}>
              <strong>{d.titulo}</strong> <span className="text-ip-muted">(inciso {d.inciso})</span>: {d.texto}
            </li>
          ))}
        </ul>
        <p>
          <strong>Como pedir:</strong> envie a requisição para <a className="ip-link" href={`mailto:${canalTitulares()}?subject=${assunto}`}>{canalTitulares()}</a> (canal do Encarregado, seção 8), identificando-se e dizendo qual direito quer exercer. Para sua segurança, podemos pedir a confirmação da sua identidade.
          Confirmação de existência ou acesso em formato simplificado é imediata; a declaração completa, com origem dos dados, critérios e finalidade, é fornecida em até <strong>15 dias</strong> (Art. 19).
          Se não pudermos atender na hora, responderemos indicando as razões (Art. 18, §4º).
        </p>
        <p>
          Você também pode <strong>peticionar à {ANPD.nome}</strong> (Art. 18, §1º): <a className="ip-link" href={ANPD.url} target="_blank" rel="noopener noreferrer">{ANPD.url.replace('https://', '')}</a>.
        </p>
      </Secao>

      <Secao id="encarregado" titulo="8. Encarregado pelo tratamento de dados (DPO)">
        <p>
          O encarregado é o canal de comunicação entre o controlador, você e a ANPD (Art. 5º, VIII; Art. 41). Ele recebe reclamações e pedidos dos titulares, presta esclarecimentos e adota providências.
        </p>
        <dl className="ip-dl">
          <dt>Nome</dt><dd>{ouPendente(ENCARREGADO.nome)}</dd>
          <dt>E-mail</dt>
          <dd><a className="ip-link" href={`mailto:${canalTitulares()}?subject=${assunto}`}>{canalTitulares()}</a>
            {!ENCARREGADO.email && <span className="ml-2 text-ip-muted">(e-mail geral do InPETU hub, usado até a indicação formal do Encarregado)</span>}</dd>
        </dl>
      </Secao>

      <Secao id="criancas" titulo="9. Crianças e adolescentes">
        <p>
          Os serviços do hub não são dirigidos a menores de 18 anos. Se um grupo de estudantes menores participar de uma visita, o pedido deve ser feito pela instituição responsável, que informa
          apenas os dados do responsável e o número de visitantes. Dados de crianças e adolescentes só são tratados no melhor interesse deles e com o consentimento específico de um responsável (Art. 14).
        </p>
      </Secao>

      <Secao id="alteracoes" titulo="10. Alterações desta política">
        <p>
          Podemos atualizar este documento. Mudanças relevantes serão destacadas nesta página e, quando dependerem de consentimento, o aviso de privacidade voltará a ser exibido para uma nova decisão sua.
        </p>
      </Secao>
    </article>
  );
}
