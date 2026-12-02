import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadConfig } from './config/loadConfig.js';
import App from './App.jsx';
import './App.css';

const rootElement = document.getElementById('root');

async function bootstrap() {
  try {
    await loadConfig();
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  } catch (err) {
    createRoot(rootElement).render(
      <div className="mx-auto max-w-screen-md px-4 py-12">
        <div className="space-y-3 rounded-xl border border-red-200 bg-[#F9FBFD] p-6 text-slate-900 shadow-lg dark:border-red-500/35 dark:bg-[#18243A] dark:text-slate-100">
          <h1 className="text-xl font-bold">Configuration Error</h1>
          <p className="text-sm font-medium text-red-600 dark:text-red-400">{err.message}</p>
          <p className="text-sm text-slate-600 dark:text-[#A8B4C7]">
            Ensure <code>public/config/config.json</code> is present and properly formatted.
          </p>
        </div>
      </div>,
    );
  }
}

bootstrap();
