/**
 * Foto de um espaço, com ilustração própria quando a imagem não existe (premissa: os links do Figma expiram).
 * Decorativa para leitores de tela (alt vazio): o nome e os dados do espaço já estão no título do cartão ao lado.
 */
import { useState } from 'react';
import { type Espaco } from '../config/espacos';

// ── Foto do espaço: ilustração própria (os links do Figma expiram — premissa 9) ──
/** Extensões testadas, em ordem, quando a foto é informada sem extensão (ex.: '/espacos/coworking'). */
const EXTENSOES_FOTO = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];

export function FotoEspaco({ espaco }: { espaco: Espaco }) {
  const base = espaco.foto;
  const [falhas, setFalhas] = useState<{ base?: string; n: number }>({ n: 0 });
  const n = falhas.base === base ? falhas.n : 0;
  const temExtensao = !!base && /\.[a-z0-9]{3,4}$/i.test(base);
  const src = !base ? null : temExtensao ? (n === 0 ? base : null) : n < EXTENSOES_FOTO.length ? `${base}.${EXTENSOES_FOTO[n]}` : null;
  if (src) {
    return <img src={src} alt="" loading="lazy" decoding="async" width={640} height={360} onError={() => setFalhas({ base, n: n + 1 })} className="h-full w-full object-cover" />;
  }
  return (
    <svg viewBox="0 0 200 140" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="140" fill="#e6eef4" />
      <rect y="106" width="200" height="34" fill="#cce4f5" />
      {espaco.arte === 'auditorio' && (
        <g>
          <rect x="44" y="18" width="112" height="48" rx="3" fill="#ffffff" />
          <rect x="50" y="24" width="100" height="36" rx="2" fill="#0077cc" opacity="0.14" />
          <path d="M60 52 L82 40 L98 47 L118 33 L140 45" stroke="#0077cc" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28" y="70" width="144" height="8" rx="2" fill="#b3d5ee" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
              <rect key={`${r}-${c}`} x={22 + c * 17} y={88 + r * 14} width="12" height="9" rx="3" fill={r === 1 ? '#5a9fd0' : '#70b0dd'} />
            )),
          )}
        </g>
      )}
      {espaco.arte === 'sala' && (
        <g>
          <rect x="56" y="16" width="88" height="50" rx="3" fill="#181f37" />
          <rect x="62" y="22" width="76" height="38" rx="2" fill="#02569a" />
          <circle cx="100" cy="41" r="9" fill="#ffffff" opacity="0.85" />
          <rect x="46" y="86" width="108" height="12" rx="6" fill="#ffffff" />
          <rect x="62" y="98" width="6" height="16" fill="#b3d5ee" />
          <rect x="132" y="98" width="6" height="16" fill="#b3d5ee" />
          {[58, 84, 110, 136].map((x) => (
            <rect key={x} x={x} y="74" width="16" height="11" rx="5" fill="#70b0dd" />
          ))}
          <rect x="30" y="88" width="12" height="20" rx="5" fill="#70b0dd" />
          <rect x="158" y="88" width="12" height="20" rx="5" fill="#70b0dd" />
        </g>
      )}
      {espaco.arte === 'mentoria' && (
        <g>
          <rect x="42" y="16" width="116" height="58" rx="3" fill="#ffffff" stroke="#b3d5ee" strokeWidth="3" />
          <path d="M58 36 H104 M58 48 H136 M58 60 H92" stroke="#0077cc" opacity="0.55" strokeWidth="3" strokeLinecap="round" />
          <rect x="44" y="88" width="36" height="32" rx="11" fill="#70b0dd" />
          <rect x="120" y="88" width="36" height="32" rx="11" fill="#70b0dd" />
          <rect x="88" y="100" width="24" height="18" rx="5" fill="#ffffff" />
        </g>
      )}
      {espaco.arte === 'generico' && (
        <g>
          <rect x="62" y="26" width="76" height="86" rx="4" fill="#ffffff" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={72 + c * 22} y={36 + r * 17} width="14" height="10" rx="2" fill="#b3d5ee" />),
          )}
          <rect x="91" y="94" width="18" height="18" rx="2" fill="#0077cc" opacity="0.7" />
        </g>
      )}
    </svg>
  );
}
