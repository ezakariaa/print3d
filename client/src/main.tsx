import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/main.scss';
import { installAnalytics } from './utils/consent';
import { installImageFallback } from './utils/imageFallback';

installImageFallback();
installAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
