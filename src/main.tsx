import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;

// The production build pre-renders the app into #root, so hydrate that markup.
// In dev (#root only contains the <!--app-html--> comment placeholder), fall back to client render.
if (container.firstElementChild) {
  hydrateRoot(container, <App />);
} else {
  createRoot(container).render(<App />);
}
