import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/m-plus-1/latin-400.css';
import '@fontsource/m-plus-1/latin-500.css';
import '@fontsource/m-plus-1/latin-700.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
