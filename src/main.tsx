import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/document.css';
import './styles/print.css';

if (import.meta.env.VITE_TURNSTILE_SITE_KEY) {
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async = true;
  script.defer = true;
  document.head.append(script);
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
