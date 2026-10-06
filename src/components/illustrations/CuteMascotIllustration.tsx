/**
 * Soft kawaii mascot — round animal shape, big eyes, bear ears.
 * `surface`: hero purple vs login card. `pose`: extra props per screen.
 */
type Surface = 'onPurple' | 'onCard';
type Pose = 'messages' | 'welcome';

const purple = {
  earOuter: '#7c3aed',
  earInner: '#c4b5fd',
  body: '#a78bfa',
  belly: '#ede9fe',
  blush: '#f9a8d4',
  eye: '#4c1d95',
  nose: '#a855f7',
};

export default function CuteMascotIllustration({
  surface = 'onPurple',
  pose = 'messages',
  className = '',
}: {
  surface?: Surface;
  pose?: Pose;
  className?: string;
}) {
  const soft = surface === 'onPurple';
  const bodyFill = soft ? '#c4b5fd' : '#a78bfa';
  const earFill = soft ? '#a78bfa' : '#8b5cf6';
  /** On purple hero, similar hues blend — light outline ties ears + head into one “character” read. */
  const silhouetteStroke = soft ? 'rgba(76,29,149,0.35)' : 'rgba(124,58,237,0.2)';
  const strokeBubble = soft ? 'rgba(255,255,255,0.55)' : 'rgba(124,58,237,0.35)';

  return (
    <svg
      className={className}
      viewBox="0 0 400 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-hidden
    >
      {/* Ground shadow */}
      <ellipse cx="200" cy="298" rx="100" ry="18" fill={soft ? 'rgba(0,0,0,0.12)' : 'rgba(124,58,237,0.12)'} />

      {pose === 'messages' && (
        <>
          <rect x="48" y="88" width="72" height="52" rx="18" fill="white" fillOpacity={soft ? 0.95 : 0.98} stroke={strokeBubble} strokeWidth="2" />
          <rect x="62" y="108" width="44" height="6" rx="3" fill="#94a3b8" opacity="0.45" />
          <rect x="62" y="120" width="32" height="6" rx="3" fill="#94a3b8" opacity="0.35" />
        </>
      )}

      {/* Ears */}
      <circle cx="128" cy="118" r="42" fill={earFill} stroke={silhouetteStroke} strokeWidth="2" />
      <circle cx="272" cy="118" r="42" fill={earFill} stroke={silhouetteStroke} strokeWidth="2" />
      <circle cx="128" cy="125" r="22" fill={purple.earInner} opacity="0.85" />
      <circle cx="272" cy="125" r="22" fill={purple.earInner} opacity="0.85" />

      {/* Body / head blob */}
      <ellipse cx="200" cy="210" rx="108" ry="100" fill={bodyFill} stroke={silhouetteStroke} strokeWidth="2" />
      <ellipse cx="200" cy="218" rx="78" ry="72" fill={purple.belly} opacity="0.95" />

      {/* Eyes */}
      <ellipse cx="165" cy="195" rx="22" ry="26" fill="white" />
      <ellipse cx="235" cy="195" rx="22" ry="26" fill="white" />
      <ellipse cx="168" cy="198" rx="12" ry="14" fill={purple.eye} />
      <ellipse cx="238" cy="198" rx="12" ry="14" fill={purple.eye} />
      <circle cx="172" cy="192" r="5" fill="white" opacity="0.95" />
      <circle cx="242" cy="192" r="5" fill="white" opacity="0.95" />

      {/* Blush */}
      <ellipse cx="138" cy="218" rx="16" ry="10" fill={purple.blush} opacity="0.55" />
      <ellipse cx="262" cy="218" rx="16" ry="10" fill={purple.blush} opacity="0.55" />

      {/* Nose */}
      <ellipse cx="200" cy="228" rx="10" ry="8" fill={purple.nose} opacity="0.9" />

      {/* Smile */}
      <path
        d="M175 248 Q200 268 225 248"
        stroke="#7c3aed"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />

      {/* Paws */}
      <ellipse cx="118" cy="268" rx="28" ry="22" fill={earFill} opacity="0.95" />
      {pose === 'welcome' ? (
        <ellipse cx="295" cy="155" rx="26" ry="34" fill={earFill} opacity="0.95" transform="rotate(18 295 155)" />
      ) : (
        <ellipse cx="282" cy="268" rx="28" ry="22" fill={earFill} opacity="0.95" />
      )}
    </svg>
  );
}
