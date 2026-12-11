import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/rozha-one/latin-ext-400.css';
import '@fontsource/rozha-one/devanagari-400.css';
import '@fontsource-variable/hanken-grotesk';
import './index.css';
import App from './App';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { HomesProvider } from './context/HomesContext';
import { FavouritesProvider } from './context/FavouritesContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <HomesProvider>
            <FavouritesProvider>
              <App />
            </FavouritesProvider>
          </HomesProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
