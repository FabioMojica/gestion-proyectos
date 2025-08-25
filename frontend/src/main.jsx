import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfirmProvider } from 'material-ui-confirm'; 
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfirmProvider> 
      <App />
    </ConfirmProvider>
  </StrictMode>
);
