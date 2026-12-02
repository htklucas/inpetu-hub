import { canalTitulares, CONTROLADOR } from '../config/privacidade';
import { formatarWhatsapp, linkWhatsapp, SITE } from '../config/site';
import { LinkInterno } from '../components/LinkInterno';
import { CabecalhoDocumento, ouPendente, Secao } from './comum';

/**
 * Política de Reservas, Cancelamento e Reembolso (CDC, Lei nº 8.078/1990, art. 49, e Decreto nº 7.962/2013).
 * O que depende de decisão comercial do hub fica como [PREENCHER]; nada é inventado aqui.
 */
export default function PoliticaReservas() {
  const wa = linkWhatsapp('Olá! Preciso de ajuda com uma reserva no InPETU hub.');
  return (
    <article className="ip-prose">
      <CabecalhoDocumento />

      <Secao id="como-funciona" titulo="1. Como funciona a reserva">
        <ol>
          <li>Você escolhe o espaço, a data e o horário e envia a <strong>solicitação</strong>. Não é preciso criar conta.</li>
          <li>O Gestor do hub analisa o pedido (disponibilidade, capacidade e finalidade). Até lá, a reserva fica <strong>pendente</strong>.</li>
          <li>Você recebe a resposta por e-mail: <strong>confirmada</strong> ou <strong>recusada</strong>, com justificativa. A reserva só vale a partir da confirmação.</li>
          <li>Visitas técnicas duram 1h30 e devem ser pedidas com pelo menos 3 dias úteis de antecedência.</li>
        </ol>
        <p>
          Esta versão do site é um <strong>protótipo de demonstração</strong>: nenhuma reserva produz efeito real e <strong>nenhum pagamento é processado</strong>. As regras abaixo valem para a operação
          real e serão aplicadas quando o hub passar a confirmar reservas pelo site.
        </p>
      </Secao>

      <Secao id="valores" titulo="2. Valores e formas de pagamento">
        <ul>
          <li>Valores de cada espaço: {ouPendente(null)}</li>
          <li>Formas de pagamento aceitas (Pix, boleto, cartão, transferência etc.): {ouPendente(null)}</li>
          <li>Prazo para pagamento após a confirmação: {ouPendente(null)}</li>
          <li>Emissão de nota fiscal ou recibo: {ouPendente(null)}</li>
        </ul>
        <p>O preço final, com todas as taxas, será informado antes da confirmação da reserva (Decreto nº 7.962/2013, art. 2º, III e IV).</p>
      </Secao>

      <Secao id="arrependimento" titulo="3. Direito de arrependimento (7 dias)">
        <p>
          Quando a reserva for <strong>contratada pela internet</strong> (fora de um estabelecimento comercial), você pode <strong>desistir em até 7 dias corridos</strong>, contados da confirmação da
          contratação ou do pagamento, o que ocorrer por último, <strong>sem precisar justificar</strong>. É o direito de arrependimento do <strong>art. 49 do Código de Defesa do Consumidor</strong>.
        </p>
        <ul>
          <li>
            <strong>Como exercer:</strong> escreva para <a className="ip-link" href={`mailto:${canalTitulares()}?subject=${encodeURIComponent('Arrependimento de reserva')}`}>{canalTitulares()}</a>
            {wa && <> ou chame no <a className="ip-link" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></>} informando o nome, o e-mail usado e a data da reserva. Resposta em até {ouPendente(null)}.
          </li>
          <li>
            <strong>Reembolso:</strong> se houve pagamento, os valores são devolvidos <strong>integralmente e atualizados</strong>, pelo mesmo meio de pagamento, em até {ouPendente(null)}.
            Reservas sem cobrança não geram reembolso e podem ser desfeitas sem custo.
          </li>
          <li>
            Se o evento estiver marcado para menos de 7 dias da contratação, o direito de arrependimento continua valendo; a data da reserva não o reduz. {ouPendente(null)}
          </li>
        </ul>
      </Secao>

      <Secao id="cancelamento" titulo="4. Cancelamento pelo cliente (após os 7 dias)">
        <p>Depois do prazo de arrependimento, o cancelamento segue estas regras, que não podem ser abusivas (CDC, art. 51):</p>
        <ul>
          <li>Prazo mínimo de antecedência para cancelar sem custo: {ouPendente(null)}</li>
          <li>Taxa ou retenção em cancelamentos fora do prazo, se houver: {ouPendente(null)}</li>
          <li>Não comparecimento (no-show): {ouPendente(null)}</li>
        </ul>
        <p>Peça o cancelamento pelo canal da seção 7. Você recebe a confirmação por e-mail.</p>
      </Secao>

      <Secao id="reagendamento" titulo="5. Reagendamento">
        <ul>
          <li>O reagendamento depende de disponibilidade e é tratado como novo pedido: passa pela análise do Gestor e só vale depois de confirmado.</li>
          <li>Prazo para pedir o reagendamento e quantas vezes é permitido: {ouPendente(null)}</li>
          <li>Cobrança de diferença de valor, se houver: {ouPendente(null)}</li>
        </ul>
      </Secao>

      <Secao id="pelo-hub" titulo="6. Quando o hub recusa ou cancela">
        <p>
          Se o hub recusar a solicitação ou precisar cancelar uma reserva confirmada (por exemplo, por indisponibilidade do espaço), você será avisado por e-mail com a justificativa, poderá escolher
          novo horário ou espaço, e receberá <strong>reembolso integral</strong> de qualquer valor pago.
        </p>
      </Secao>

      <Secao id="contato" titulo="7. Canais de atendimento">
        <dl className="ip-dl">
          <dt>Empresa</dt><dd>{ouPendente(CONTROLADOR.razaoSocial)} · CNPJ {ouPendente(CONTROLADOR.cnpj)}</dd>
          <dt>E-mail</dt><dd><a className="ip-link" href={`mailto:${SITE.emailAtendimento}`}>{SITE.emailAtendimento}</a></dd>
          <dt>Telefone</dt><dd>{ouPendente(SITE.telefone)}</dd>
          <dt>WhatsApp</dt><dd>{SITE.whatsapp && wa ? <a className="ip-link" href={wa} target="_blank" rel="noopener noreferrer">{formatarWhatsapp(SITE.whatsapp)}</a> : ouPendente(null)}</dd>
        </dl>
        <p>
          Não resolvido? Você pode procurar o Procon do seu estado ou o consumidor.gov.br. Dados pessoais usados no atendimento são tratados conforme a{' '}
          <LinkInterno para="/privacidade">Política de Privacidade</LinkInterno>, e o uso do site segue os <LinkInterno para="/termos">Termos de Uso</LinkInterno>.
        </p>
      </Secao>
    </article>
  );
}
