import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ToastProvider } from './components/notifications/ToastProvider';
import { DropdownProvider } from './contexts/DropdownContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <DropdownProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </DropdownProvider>
);
