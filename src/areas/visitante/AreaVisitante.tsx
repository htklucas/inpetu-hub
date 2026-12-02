/**
 * Roteador do visitante: a Home está no pacote principal; os fluxos e os documentos legais são carregados sob demanda
 * (ver src/areas/carregamento.ts). O <Suspense> fica em quem renderiza este componente (App), sempre montado,
 * então uma troca de tela dentro de uma transição mantém a tela anterior até o pacote chegar.
 */
import { Suspense } from 'react';
import { Botao, Carregando, Pagina } from '../../ui/componentes';
import {
  ChamadoConfirmacao,
  ChamadoForm,
  PoliticaPrivacidade,
  PoliticaReservas,
  ReservaConfirmacao,
  ReservaPasso1,
  ReservaPasso2,
  TermosDeUso,
  VisitaConfirmacao,
  VisitaForm,
} from '../carregamento';
import { Home } from './Home';
import { type RascunhoReserva, type TelaVisitante } from './tipos';

/** Documentos legais: título e foco imediatos; o texto (mais pesado) chega em seguida. */
function PaginaLegal({ titulo, subtitulo, irPara, children }: { titulo: string; subtitulo: string; irPara: (t: TelaVisitante) => void; children: React.ReactNode }) {
  return (
    <Pagina
      titulo={titulo}
      subtitulo={subtitulo}
      acao={
        <Botao variante="secundario" onClick={() => irPara('home')}>
          Voltar ao início
        </Botao>
      }
    >
      <Suspense fallback={<Carregando />}>{children}</Suspense>
    </Pagina>
  );
}

export function AreaVisitante({
  tela,
  irPara,
  rascunho,
  setRascunho,
  reiniciarRascunho,
}: {
  tela: TelaVisitante;
  irPara: (t: TelaVisitante) => void;
  rascunho: RascunhoReserva;
  setRascunho: (f: (r: RascunhoReserva) => RascunhoReserva) => void;
  reiniciarRascunho: () => void;
}) {
  switch (tela) {
    case 'reserva1':
      return <ReservaPasso1 rascunho={rascunho} setRascunho={setRascunho} irPara={irPara} />;
    case 'reserva2':
      return <ReservaPasso2 rascunho={rascunho} setRascunho={setRascunho} irPara={irPara} />;
    case 'reserva3':
      return (
        <ReservaConfirmacao
          irPara={irPara}
          novaReserva={() => {
            reiniciarRascunho();
            irPara('reserva1');
          }}
        />
      );
    case 'visita':
      return <VisitaForm irPara={irPara} />;
    case 'visitaOk':
      return <VisitaConfirmacao irPara={irPara} />;
    case 'chamado':
      return <ChamadoForm irPara={irPara} />;
    case 'chamadoOk':
      return <ChamadoConfirmacao irPara={irPara} />;
    case 'privacidade':
      return (
        <PaginaLegal titulo="Política de Privacidade" subtitulo="Quais dados tratamos, para quê, por quanto tempo e como exercer seus direitos (LGPD)." irPara={irPara}>
          <PoliticaPrivacidade />
        </PaginaLegal>
      );
    case 'cancelamento':
      return (
        <PaginaLegal titulo="Reservas, Cancelamento e Reembolso" subtitulo="Como funcionam as reservas, o direito de arrependimento de 7 dias (CDC, art. 49), reagendamento e reembolso." irPara={irPara}>
          <PoliticaReservas />
        </PaginaLegal>
      );
    case 'termos':
      return (
        <PaginaLegal titulo="Termos de Uso" subtitulo="Regras para usar o InPETU hub." irPara={irPara}>
          <TermosDeUso />
        </PaginaLegal>
      );
    default:
      return <Home irPara={irPara} />;
  }
}
