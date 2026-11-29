import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {AppErrorBoundary} from './components/AppErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);

// Báo cho trang biết game đã khởi động xong (tắt bộ canh chừng trong index.html).
(window as unknown as {__ttmBooted?: boolean}).__ttmBooted = true;
document.getElementById('ttm-boot')?.remove();
