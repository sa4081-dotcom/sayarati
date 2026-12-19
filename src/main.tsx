import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

function renderFatalErrorScreen(detailText: string): void {
  try {
    const root = document.getElementById('root');
    if (!root) return;
    // Build DOM safely without innerHTML to prevent XSS
    root.textContent = '';

    const wrapper = document.createElement('div');
    wrapper.setAttribute('dir', 'rtl');
    wrapper.style.cssText =
      'min-height:100dvh;display:flex;align-items:center;justify-content:center;background:#F6F7F9;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#0f172a;';

    const card = document.createElement('div');
    card.style.cssText =
      'width:100%;max-width:420px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,0.08);';

    const title = document.createElement('h1');
    title.textContent = 'تعذر تشغيل التطبيق';
    title.style.cssText = 'margin:0 0 8px;font-size:18px;font-weight:700;';

    const desc = document.createElement('p');
    desc.textContent =
      'حدث خطأ غير متوقع. بيانات سياراتك وصياناتك محفوظة في جهازك ولم تُحذف. جرب إعادة التحميل.';
    desc.style.cssText = 'margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;';

    const pre = document.createElement('pre');
    pre.setAttribute('dir', 'ltr');
    pre.textContent = detailText || 'Unknown error';
    pre.style.cssText =
      'margin:0 0 16px;padding:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;font-size:11px;text-align:left;white-space:pre-wrap;word-break:break-word;max-height:140px;overflow:auto;color:#7f1d1d;';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'إعادة تحميل الصفحة';
    btn.style.cssText =
      'width:100%;height:46px;border:none;border-radius:12px;background:#0f172a;color:#fff;font-size:14px;font-weight:600;cursor:pointer;';
    btn.addEventListener('click', () => window.location.reload());

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(pre);
    card.appendChild(btn);
    wrapper.appendChild(card);
    root.appendChild(wrapper);
  } catch {
    // Last-resort no-op
  }
}

window.addEventListener('error', (event) => {
  const msg = String(event.message || '');
  // Ignore harmless HMR/WebSocket or opaque cross-origin noise
  if (!msg || msg === 'Script error.' || msg.toLowerCase().includes('websocket')) return;
  const root = document.getElementById('root');
  if (root && root.childElementCount === 0) {
    renderFatalErrorScreen(msg);
  }
});

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const msg = reason instanceof Error ? reason.message : String(reason || '');
  if (!msg || msg.toLowerCase().includes('websocket') || msg.toLowerCase().includes('abort')) {
    return;
  }
  const root = document.getElementById('root');
  if (root && root.childElementCount === 0) {
    renderFatalErrorScreen(msg);
  }
});

try {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element #root not found in index.html');
  }
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
} catch (err) {
  renderFatalErrorScreen(err instanceof Error ? err.message : String(err));
}
