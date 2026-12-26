import { useState } from 'react';

/**
 * Fond illustré plein écran opaque avec voile de contraste intégré
 * et repli CSS automatique si l'image ne charge pas.
 */
export function ScreenBackdrop({ src, variant = 'menu' }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`screen-bg screen-bg-${variant}`} aria-hidden="true">
      {!failed && src ? (
        <img
          src={src}
          alt=""
          className="screen-bg-img"
          referrerPolicy="no-referrer"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : null}
      <div className="screen-bg-scrim" />
    </div>
  );
}
