import { ClothingColor, ClothingKind, COLORS } from '../game/types';

interface ItemIconProps {
  kind: ClothingKind;
  color: ClothingColor | null;
  size?: number;
  className?: string;
}

export function ItemIcon({ kind, color, size = 28, className = '' }: ItemIconProps) {
  const palette = color
    ? COLORS[color]
    : { hex: '#b8b0a4', dark: '#7a7268', light: '#dfd8cd' };
  const ink = '#2a2129';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {kind === 'tshirt' && (
        <>
          <rect x="4" y="2" width="8" height="12" fill={ink} />
          <rect x="1" y="3" width="4" height="5" fill={ink} />
          <rect x="11" y="3" width="4" height="5" fill={ink} />
          <rect x="5" y="3" width="6" height="10" fill={palette.hex} />
          <rect x="2" y="4" width="3" height="3" fill={palette.hex} />
          <rect x="11" y="4" width="3" height="3" fill={palette.hex} />
          <rect x="5" y="4" width="2" height="6" fill={palette.light} />
          <rect x="9" y="4" width="2" height="9" fill={palette.dark} />
          <rect x="6" y="3" width="4" height="1" fill="#fffaf0" />
        </>
      )}
      {kind === 'hoodie' && (
        <>
          <rect x="4" y="1" width="8" height="4" fill={ink} />
          <rect x="5" y="2" width="6" height="2" fill={palette.dark} />
          <rect x="3" y="4" width="10" height="11" fill={ink} />
          <rect x="1" y="5" width="3" height="7" fill={ink} />
          <rect x="12" y="5" width="3" height="7" fill={ink} />
          <rect x="4" y="5" width="8" height="9" fill={palette.hex} />
          <rect x="2" y="6" width="2" height="5" fill={palette.hex} />
          <rect x="12" y="6" width="2" height="5" fill={palette.hex} />
          <rect x="5" y="10" width="6" height="3" fill={palette.dark} />
          <rect x="6" y="10" width="4" height="2" fill={palette.light} />
          <rect x="6" y="5" width="1" height="3" fill="#fffaf0" />
          <rect x="9" y="5" width="1" height="3" fill="#fffaf0" />
        </>
      )}
      {kind === 'jacket' && (
        <>
          <rect x="3" y="2" width="10" height="12" fill={ink} />
          <rect x="1" y="3" width="3" height="9" fill={ink} />
          <rect x="12" y="3" width="3" height="9" fill={ink} />
          <rect x="4" y="3" width="8" height="10" fill={palette.hex} />
          <rect x="2" y="4" width="2" height="6" fill="#f6efe0" />
          <rect x="12" y="4" width="2" height="6" fill="#f6efe0" />
          <rect x="7" y="3" width="2" height="10" fill={ink} />
          <rect x="8" y="3" width="1" height="10" fill="#e5e7eb" />
          <rect x="5" y="3" width="2" height="2" fill={palette.light} />
        </>
      )}
      {kind === 'jeans' && (
        <>
          <rect x="3" y="2" width="10" height="13" fill={ink} />
          <rect x="4" y="3" width="8" height="3" fill={palette.hex} />
          <rect x="4" y="6" width="3" height="8" fill={palette.hex} />
          <rect x="9" y="6" width="3" height="8" fill={palette.hex} />
          <rect x="4" y="3" width="8" height="1" fill={palette.dark} />
          <rect x="7" y="3" width="2" height="1" fill="#f4cd74" />
          <rect x="7" y="7" width="2" height="8" fill="transparent" />
          <rect x="7" y="7" width="2" height="8" fill="#fffaf0" />
          <rect x="4" y="6" width="1" height="6" fill={palette.light} />
          <rect x="9" y="6" width="1" height="6" fill={palette.light} />
        </>
      )}
      {kind === 'shorts' && (
        <>
          <rect x="2" y="4" width="12" height="8" fill={ink} />
          <rect x="3" y="5" width="10" height="3" fill={palette.hex} />
          <rect x="3" y="8" width="4" height="3" fill={palette.hex} />
          <rect x="9" y="8" width="4" height="3" fill={palette.hex} />
          <rect x="3" y="5" width="10" height="1" fill={palette.dark} />
          <rect x="7" y="9" width="2" height="3" fill="#fffaf0" />
          <rect x="4" y="7" width="2" height="3" fill={palette.light} />
        </>
      )}
      {kind === 'skirt' && (
        <>
          <rect x="4" y="3" width="8" height="4" fill={ink} />
          <rect x="2" y="7" width="12" height="6" fill={ink} />
          <rect x="5" y="4" width="6" height="3" fill={palette.hex} />
          <rect x="3" y="7" width="10" height="5" fill={palette.hex} />
          <rect x="5" y="4" width="6" height="1" fill={palette.dark} />
          <rect x="5" y="7" width="1" height="5" fill={palette.dark} />
          <rect x="8" y="7" width="1" height="5" fill={palette.dark} />
          <rect x="11" y="7" width="1" height="5" fill={palette.dark} />
          <rect x="4" y="7" width="1" height="4" fill={palette.light} />
        </>
      )}
      {kind === 'sneakers' && (
        <>
          <rect x="1" y="7" width="14" height="6" fill={ink} />
          <rect x="4" y="4" width="7" height="4" fill={ink} />
          <rect x="2" y="8" width="12" height="3" fill={palette.hex} />
          <rect x="5" y="5" width="5" height="3" fill={palette.hex} />
          <rect x="2" y="11" width="12" height="1" fill="#fffaf0" />
          <rect x="11" y="9" width="3" height="2" fill="#fffaf0" />
          <rect x="6" y="5" width="3" height="1" fill="#fffaf0" />
          <rect x="7" y="7" width="2" height="1" fill="#fffaf0" />
        </>
      )}
      {kind === 'boots' && (
        <>
          <rect x="3" y="2" width="7" height="12" fill={ink} />
          <rect x="3" y="9" width="11" height="5" fill={ink} />
          <rect x="4" y="3" width="5" height="9" fill={palette.hex} />
          <rect x="4" y="10" width="9" height="2" fill={palette.hex} />
          <rect x="4" y="12" width="9" height="1" fill="#1d1f2b" />
          <rect x="4" y="4" width="2" height="6" fill={palette.light} />
          <rect x="6" y="8" width="2" height="1" fill="#f4cd74" />
        </>
      )}
      {kind === 'cap' && (
        <>
          <rect x="3" y="4" width="9" height="7" fill={ink} />
          <rect x="2" y="9" width="13" height="3" fill={ink} />
          <rect x="4" y="5" width="7" height="5" fill={palette.hex} />
          <rect x="3" y="10" width="11" height="1" fill={palette.dark} />
          <rect x="9" y="9" width="5" height="1" fill={palette.hex} />
          <rect x="5" y="5" width="3" height="2" fill={palette.light} />
          <rect x="7" y="3" width="2" height="1" fill={palette.dark} />
        </>
      )}
      {kind === 'glasses' && (
        <>
          <rect x="1" y="5" width="6" height="6" fill={ink} />
          <rect x="9" y="5" width="6" height="6" fill={ink} />
          <rect x="6" y="6" width="4" height="2" fill={ink} />
          <rect x="2" y="6" width="4" height="4" fill={palette.hex} />
          <rect x="10" y="6" width="4" height="4" fill={palette.hex} />
          <rect x="2" y="6" width="2" height="2" fill={palette.light} />
          <rect x="10" y="6" width="2" height="2" fill={palette.light} />
        </>
      )}
      {kind === 'bag' && (
        <>
          <rect x="5" y="2" width="6" height="3" fill={ink} />
          <rect x="6" y="3" width="4" height="2" fill="#fffaf0" />
          <rect x="2" y="5" width="12" height="9" fill={ink} />
          <rect x="3" y="6" width="10" height="7" fill={palette.hex} />
          <rect x="3" y="6" width="10" height="3" fill={palette.dark} />
          <rect x="7" y="8" width="2" height="2" fill="#f4cd74" />
          <rect x="4" y="10" width="3" height="2" fill={palette.light} />
        </>
      )}
    </svg>
  );
}
