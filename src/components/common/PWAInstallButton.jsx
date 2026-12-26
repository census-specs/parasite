import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall.js';

export function PWAInstallButton({ compact = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        className={`ghost menuline pwa-install-btn${compact ? ' compact' : ''}`}
        onClick={install}
      >
        <Download size={16} aria-hidden="true" />
        <span>Installer l&apos;app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          className={`ghost menuline pwa-install-btn${compact ? ' compact' : ''}`}
          onClick={() => setShowIOSGuide(true)}
        >
          <Download size={16} aria-hidden="true" />
          <span>Installer sur iPhone</span>
        </button>

        {showIOSGuide ? (
          <div className="pwa-ios-overlay" role="dialog" aria-modal="true" aria-label="Installer sur iOS">
            <div className="pwa-ios-dialog">
              <h3>Installer PARASITE</h3>
              <p>
                1. Touche le bouton <strong>Partager</strong> dans Safari.<br />
                2. Fais défiler et choisis <strong>Sur l&apos;écran d&apos;accueil</strong>.
              </p>
              <button
                type="button"
                className="big pwa-ios-close"
                onClick={() => setShowIOSGuide(false)}
              >
                Fermer
              </button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}
