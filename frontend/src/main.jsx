import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfirmProvider } from 'material-ui-confirm'; // Importa el ConfirmProvider
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfirmProvider>  {/* Envolvemos la aplicación con ConfirmProvider */}
      <App />
    </ConfirmProvider>
  </StrictMode>
);
