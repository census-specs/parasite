import { useOnlineStatus } from '../../hooks/useOnlineStatus.js';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      Mode hors ligne · jeu disponible
    </div>
  );
}
