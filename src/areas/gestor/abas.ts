/**
 * Abas do Gestor. Ficam à parte para o cabeçalho montar o menu sem carregar a área do Gestor.
 */


export type AbaGestor = 'fila' | 'espacos' | 'visitas' | 'solicitantes' | 'relatorios' | 'chamados';

export const ABAS_GESTOR: { id: AbaGestor; rotulo: string }[] = [
  { id: 'fila', rotulo: 'Fila de aprovação' },
  { id: 'espacos', rotulo: 'Espaços' },
  { id: 'visitas', rotulo: 'Visitas técnicas' },
  { id: 'solicitantes', rotulo: 'Solicitantes' },
  { id: 'relatorios', rotulo: 'Relatórios' },
  { id: 'chamados', rotulo: 'Chamados' },
];
