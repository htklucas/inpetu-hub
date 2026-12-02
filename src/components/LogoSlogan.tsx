import { SLOGAN } from './logo-slogan';

/** Caminho do slogan, dentro do <svg> da versão completa do Logo (carregado sob demanda). */
export default function LogoSlogan() {
  return <path className="ip-logo-s" fillRule="evenodd" d={SLOGAN} />;
}
