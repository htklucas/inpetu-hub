/**
 * Espaços do InPETU hub — fonte única de verdade.
 * ─────────────────────────────────────────────────────────────────────────────
 * Origem dos dados: documento "Informações das salas" (salasInPETULucas.html, pasta "salas InPETU").
 * Nomes, quantidades de cadeiras/sofás/arquibancada e fotos vêm de lá. Para mudar uma sala,
 * edite SOMENTE este arquivo: o App, a tela do Gestor e o formulário de reserva leem daqui.
 *
 * Fotos: public/espacos/<arquivo>.webp (640 px, ~20 KB cada). O documento traz até 3 fotos por sala;
 * a capa (1ª foto do documento) é a usada. As demais estão listadas em `FOTOS_EXTRAS_DO_DOCUMENTO`.
 */

export type Arte = 'auditorio' | 'sala' | 'mentoria' | 'generico';

export interface Espaco {
  id: string;
  nome: string;
  tipo: string;
  /** Capacidade de pessoas. Hoje = número de cadeiras do documento (ver as pendências no fim deste arquivo). */
  capacidade: number;
  descricao: string;
  recursos: string[];
  /** Mobiliário informado no documento (cadeiras, sofás, arquibancada…). */
  mobiliario?: string[];
  ativo: boolean;
  arte: Arte;
  /** Caminho da foto de capa (em /public); sem ela o protótipo desenha uma ilustração própria. */
  foto?: string;
  /** Nomes dos arquivos "enviados" no cadastro (simulado). */
  fotos: string[];
}

const foto = (arquivo: string) => `/espacos/${arquivo}.webp`;

/** Salas na ordem do documento. Os ids são usados em reservas, chamados e relatórios: não os renomeie. */
export function criarEspacosIniciais(): Espaco[] {
  return [
    {
      id: 'esp-aud', nome: 'Auditório', tipo: 'Auditório', capacidade: 114,
      descricao: 'Palco, projeção e som para palestras, eventos e workshops abertos.',
      recursos: ['Projetor', 'Som', 'Videoconferência'], mobiliario: ['114 cadeiras'],
      ativo: true, arte: 'auditorio', foto: foto('auditorio'), fotos: [],
    },
    {
      id: 'esp-reu', nome: 'Sala de Reunião', tipo: 'Sala de reuniões', capacidade: 16,
      descricao: 'Sala para workshops e reuniões de equipe, com TV e videoconferência.',
      recursos: ['TV 55"', 'Quadro branco', 'Videoconferência'], mobiliario: ['16 cadeiras'],
      ativo: true, arte: 'sala', foto: foto('sala-de-reuniao'), fotos: [],
    },
    {
      id: 'esp-cow', nome: 'Coworking', tipo: 'Coworking', capacidade: 35,
      descricao: 'Área compartilhada de trabalho para empreendedores e equipes residentes.',
      recursos: ['Wi-Fi dedicado', 'Ar-condicionado'], mobiliario: ['35 cadeiras'],
      ativo: true, arte: 'generico', foto: foto('coworking'), fotos: [],
    },
    {
      id: 'esp-re1', nome: 'Sala de Reunião 1 (Coworking)', tipo: 'Sala de reuniões', capacidade: 6,
      descricao: 'Sala pequena dentro do coworking, para reuniões rápidas e mentorias.',
      recursos: [], mobiliario: ['6 cadeiras'],
      ativo: true, arte: 'sala', foto: foto('reuniao-1-coworking'), fotos: [],
    },
    {
      id: 'esp-re2', nome: 'Sala de Reunião 2 (Coworking)', tipo: 'Sala de reuniões', capacidade: 6,
      descricao: 'Sala pequena dentro do coworking, para reuniões rápidas e mentorias.',
      recursos: [], mobiliario: ['6 cadeiras'],
      ativo: true, arte: 'sala', foto: foto('reuniao-2-coworking'), fotos: [],
    },
    {
      id: 'esp-pre', nome: 'Sala Pré-incubação', tipo: 'Sala de reuniões', capacidade: 34,
      descricao: 'Ambiente de apoio às equipes em fase de pré-incubação.',
      recursos: ['Quadro branco', 'Wi-Fi dedicado'], mobiliario: ['34 cadeiras'],
      ativo: true, arte: 'sala', foto: foto('pre-incubacao'), fotos: [],
    },
    {
      id: 'esp-mak', nome: 'Sala Maker VIA', tipo: 'Laboratório', capacidade: 32,
      descricao: 'Espaço de prototipagem e experimentação para projetos de inovação.',
      recursos: ['Quadro branco', 'Wi-Fi dedicado'], mobiliario: ['32 cadeiras', '6 sofás'],
      ativo: true, arte: 'generico', foto: foto('maker-via'), fotos: [],
    },
    {
      id: 'esp-via', nome: 'Sala VIA hub', tipo: 'Coworking', capacidade: 15,
      descricao: 'Sala de trabalho do VIA hub, com mesas, área de convivência e arquibancada.',
      recursos: ['TV 55"', 'Quadro branco', 'Ar-condicionado'], mobiliario: ['15 cadeiras', '7 sofás', '1 arquibancada'],
      ativo: true, arte: 'generico', foto: foto('via-hub'), fotos: [],
    },
    {
      id: 'esp-dis', nome: 'Sala Distrito de Inovação', tipo: 'Sala de reuniões', capacidade: 42,
      descricao: 'Sala ampla para workshops, encontros e atividades do Distrito de Inovação.',
      recursos: [], mobiliario: ['42 cadeiras'],
      ativo: true, arte: 'sala', foto: foto('distrito-de-inovacao'), fotos: [],
    },
    // Sala diária: 14 cadeiras + 4 cadeiras brancas na mesa redonda (observação do documento). Sem foto nem recursos.
    {
      id: 'esp-dia', nome: 'Sala Diária de Trabalho', tipo: 'Coworking', capacidade: 18,
      descricao: '',
      recursos: [], mobiliario: ['14 cadeiras', '4 cadeiras brancas na mesa redonda'],
      ativo: true, arte: 'generico', fotos: [],
    },
  ];
}

/* ─────────────────────────────────────────────────────────────────────────────
   PENDÊNCIAS (o documento das salas não informa; confirmar com o hub). Nenhum código lê isto.
   ─────────────────────────────────────────────────────────────────────────────
   • Recursos (projetor, som, TV…) de todas as salas: os atuais são suposições; as Reuniões 1 e 2, a Distrito de Inovação
     e a Sala Diária estão sem recursos por falta de dado.
   • Tipo e descrição de: Pré-incubação, VIA hub, Distrito de Inovação e Sala Diária.
   • Capacidade = nº de cadeiras do documento. Falta saber se os sofás (Maker VIA: 6; VIA hub: 7) e a arquibancada (VIA hub: 1) contam.
   • Sala Diária de Trabalho: sem foto.
   • Fotos extras do documento (só a capa é usada): Auditório image10; Pré-incubação image11, image5; Maker VIA image13, image12;
     VIA hub image14, image2; Distrito de Inovação image7, image3.
*/
