export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor" />
    </svg>
  );
}

export function JoyArrowsIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 7l6 8H44zM50 93l-6-8h12zM7 50l8-6v12zM93 50l-8 6V44z" fill="currentColor" />
    </svg>
  );
}

export function AbsorbIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 12 19.8 6.6A9.5 9.5 0 1 0 19.8 17.4Z" fill="currentColor" />
      <circle cx="17.6" cy="12" r="1.5" fill="currentColor" />
      <circle cx="22" cy="12" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function FireIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <circle cx="12" cy="12" r="7.500" />
      <path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DuckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 6 7 7 7-7" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function JumpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 11 7-7 7 7M5 18l7-7 7 7" />
      <path d="M6 21.5h12" />
    </svg>
  );
}

export function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M4 7h16M4 17h16" />
      <circle cx="9" cy="7" r="2.6" fill="#2a0a1d" />
      <circle cx="15" cy="17" r="2.6" fill="#2a0a1d" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m14 5-7 7 7 7" />
    </svg>
  );
}

export function OrganIcon({ path }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
      <OrganPath path={path} />
    </svg>
  );
}

function OrganPath({ path }) {
  if (path.includes('stroke=')) {
    const dMatch = path.match(/d="([^"]+)"/);
    const swMatch = path.match(/stroke-width="([^"]+)"/);
    return (
      <path
        d={dMatch ? dMatch[1] : ''}
        fill="none"
        stroke="currentColor"
        strokeWidth={swMatch ? swMatch[1] : '3'}
        strokeLinecap="round"
      />
    );
  }
  const dMatch = path.match(/d="([^"]+)"/);
  return <path d={dMatch ? dMatch[1] : ''} />;
}

export function BodySilhouetteSvg() {
  return (
    <g opacity=".2" fill="#ff8fb4" stroke="#ff8fb4" strokeLinecap="round">
      <ellipse cx="600" cy="300" rx="235" ry="250" stroke="none" />
      <ellipse cx="362" cy="320" rx="45" ry="65" stroke="none" />
      <ellipse cx="838" cy="320" rx="45" ry="65" stroke="none" />
      <path d="M600 500v150" strokeWidth="150" fill="none" />
      <path d="M400 640h400q60 0 60 70l-30 620q-10 80-90 80H460q-80 0-90-80l-30-620q0-70 60-70Z" stroke="none" />
      <path d="M400 700Q230 800 170 1150M800 700Q970 800 1030 1150" strokeWidth="110" fill="none" />
      <path d="M490 1370L455 1800M710 1370L745 1800" strokeWidth="160" fill="none" />
    </g>
  );
}
