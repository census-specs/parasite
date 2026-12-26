import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './styles/global.css';
import './styles/game.css';
import './styles/menus.css';
import './styles/controls.css';
import './styles/responsive.css';
import './styles/narrative.css';
import App from './App.jsx';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Silencieux dans les environnements sandbox ou navigation privée restreinte
    }
  });
}

createRoot(document.getElementById('root')).render(<App />);
