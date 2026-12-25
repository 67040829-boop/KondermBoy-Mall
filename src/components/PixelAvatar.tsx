import { CHARACTERS, CharacterId } from '../game/types';

interface PixelAvatarProps {
  charId: CharacterId;
  size?: number;
  className?: string;
}

export function PixelAvatar({ charId, size = 40, className = '' }: PixelAvatarProps) {
  const meta = CHARACTERS[charId];
  const ink = '#2a2129';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Shoulders / outfit */}
      <rect x="3" y="12" width="12" height="6" fill={ink} />
      <rect x="4" y="13" width="10" height="5" fill={meta.outfitMain} />
      <rect x="7" y="13" width="4" height="2" fill={meta.accentColor} />

      {/* Head */}
      <rect x="3" y="3" width="12" height="10" fill={ink} />
      <rect x="4" y="4" width="10" height="8" fill="#ffd9be" />

      {/* Hair / Cap */}
      {charId === 'mint' ? (
        <>
          <rect x="3" y="2" width="12" height="5" fill={ink} />
          <rect x="4" y="3" width="10" height="4" fill={meta.hairColor} />
          <rect x="3" y="5" width="2" height="6" fill={meta.hairColor} />
          <rect x="13" y="5" width="2" height="6" fill={meta.hairColor} />
          <rect x="10" y="4" width="3" height="2" fill="#5de0d0" />
        </>
      ) : (
        <>
          <rect x="3" y="1" width="12" height="6" fill={ink} />
          <rect x="4" y="2" width="10" height="4" fill="#e0634e" />
          <rect x="5" y="2" width="6" height="2" fill="#f59e8b" />
          <rect x="6" y="6" width="10" height="2" fill={ink} />
          <rect x="7" y="6" width="8" height="1" fill="#ffd166" />
          <rect x="4" y="7" width="2" height="3" fill={meta.hairColor} />
          <rect x="12" y="7" width="2" height="3" fill={meta.hairColor} />
        </>
      )}

      {/* Eyes & smile blush */}
      <rect x="6" y="8" width="2" height="2" fill={ink} />
      <rect x="10" y="8" width="2" height="2" fill={ink} />
      <rect x="5" y="10" width="2" height="1" fill="#f4a199" />
      <rect x="11" y="10" width="2" height="1" fill="#f4a199" />
      <rect x="8" y="10" width="2" height="1" fill="#b5655d" />
    </svg>
  );
}
