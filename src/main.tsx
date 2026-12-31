// Styles come first and in this order: base, page scenes, essay reader. Later files refine earlier ones.
import './index.css';
import './scenes.css';
import './essay.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';


import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
