import { CONTROLADOR } from '../config/privacidade';
import { LinkInterno } from '../components/LinkInterno';
import { CabecalhoDocumento, ouPendente, Secao } from './comum';

/** Termos de Uso. As regras de negócio citadas (aprovação, antecedência, duração) espelham as do App. */
export default function TermosDeUso() {
  return (
    <article className="ip-prose">
      <CabecalhoDocumento />

      <Secao titulo="1. O que é este serviço">
        <p>
          O <strong>{CONTROLADOR.nome}</strong> permite pedir a reserva de espaços, solicitar visitas técnicas guiadas e abrir chamados de manutenção. Esta versão é um <strong>protótipo de demonstração
          com dados fictícios</strong>: nenhuma reserva, visita ou chamado registrado aqui produz efeito real, e nenhum e-mail é enviado.
        </p>
      </Secao>

      <Secao titulo="2. Como funcionam os pedidos">
        <ul>
          <li>Não é preciso criar conta para pedir uma reserva, uma visita ou abrir um chamado.</li>
          <li>Todo pedido de reserva ou visita fica <strong>pendente</strong> até a análise do Gestor, que pode confirmar ou recusar (com justificativa). Enviar um pedido não garante o uso do espaço.</li>
          <li>Visitas técnicas duram 1h30 e devem ser pedidas com pelo menos 3 dias úteis de antecedência.</li>
          <li>Reservas acima da capacidade do espaço são sinalizadas ao Gestor, que decide se aprova.</li>
          <li>
            Regras de valores, <strong>direito de arrependimento (7 dias, CDC, art. 49)</strong>, reagendamento, cancelamento e reembolso estão na{' '}
            <LinkInterno para="/cancelamento">Política de Reservas, Cancelamento e Reembolso</LinkInterno>.
          </li>
        </ul>
      </Secao>

      <Secao titulo="3. Suas responsabilidades">
        <ul>
          <li>Informar dados verdadeiros e atualizados, em especial o e-mail, por onde respondemos.</li>
          <li>Não inserir nos campos de texto dados sensíveis nem dados de terceiros sem que eles saibam.</li>
          <li>Usar os espaços e o serviço de forma lícita, respeitando as regras de convivência do hub e a capacidade dos ambientes.</li>
          <li>Não tentar acessar áreas restritas (Gestor e Prestador) sem autorização, nem interferir no funcionamento do site.</li>
        </ul>
      </Secao>

      <Secao titulo="4. Áreas do Gestor e do Prestador">
        <p>
          O acesso é pessoal e restrito à equipe autorizada. As credenciais exibidas na demonstração existem <strong>só para avaliação do protótipo</strong> e serão removidas na operação real.
          Quem tem acesso deve usar os dados dos solicitantes apenas para atender aos pedidos, conforme a Política de Privacidade.
        </p>
      </Secao>

      <Secao titulo="5. Privacidade e dados pessoais">
        <p>
          O tratamento de dados pessoais segue a <LinkInterno para="/privacidade">Política de Privacidade</LinkInterno>, que explica quais dados são coletados, para quê, por quanto tempo e como exercer
          os direitos previstos na LGPD.
        </p>
      </Secao>

      <Secao titulo="6. Propriedade intelectual">
        <p>
          O nome, a marca e o logotipo InPETU hub, bem como o conteúdo e o código deste site, pertencem aos seus titulares e não podem ser copiados ou usados sem autorização, salvo para o uso normal do serviço.
        </p>
      </Secao>

      <Secao titulo="7. Disponibilidade e limitação de responsabilidade">
        <p>
          Empenhamo-nos para manter o site disponível, mas ele pode ficar indisponível por manutenção ou falhas. Por ser um protótipo, é oferecido no estado em que se encontra, sem garantia de continuidade.
        </p>
      </Secao>

      <Secao titulo="8. Alterações destes termos">
        <p>Estes termos podem ser atualizados; a versão vigente é sempre a publicada nesta página, com a data no topo.</p>
      </Secao>

      <Secao titulo="9. Lei aplicável e foro">
        <p>
          Estes termos são regidos pelas leis da República Federativa do Brasil. Foro: {ouPendente(null)}.
        </p>
      </Secao>
    </article>
  );
}
