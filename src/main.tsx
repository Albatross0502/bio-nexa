import {createRoot} from 'react-dom/client';
import '@fontsource/plus-jakarta-sans/latin-300.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-400-italic.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import App from './App.tsx';
import './index.css';
import { initBioInexaServiceWorker } from './services/pwa/registerServiceWorker';
import { initBioInexaInstallManager } from './services/pwa/installPromptManager';

initBioInexaInstallManager();
createRoot(document.getElementById('root')!).render(<App />);
initBioInexaServiceWorker();
