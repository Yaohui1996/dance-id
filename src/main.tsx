import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anton/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/zcool-qingke-huangyou/400.css';
import App from './App';
import './styles/base.css';
import './styles/landing.css';
import './styles/quiz.css';
import './styles/result.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
