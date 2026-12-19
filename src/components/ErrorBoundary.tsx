import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, LogOut, RefreshCw } from 'lucide-react';
import { clearActiveSession } from '../services/localStore';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  details: string;
}

async function hardReloadWithoutDeletingData(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((r) => r.unregister()));
    }
    if ('caches' in window) {
      const cacheKeys = await window.caches.keys();
      await Promise.all(cacheKeys.map((k) => window.caches.delete(k)));
    }
  } catch {
    // Ignore cache/SW cleanup errors
  }
  window.location.reload();
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
    details: '',
  };

  static getDerivedStateFromError(error: Error): State {
    const rawMsg = error instanceof Error ? error.message : String(error ?? '');
    return {
      hasError: true,
      message: 'حدث خطأ أثناء تشغيل التطبيق. بيانات سياراتك وصياناتك محفوظة ولم يُحذف منها شيء.',
      details: rawMsg || 'Unknown runtime error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
    const stack = [error?.message, info?.componentStack?.split('\n').slice(0, 4).join('\n')]
      .filter(Boolean)
      .join('\n');
    if (stack) {
      this.setState({ details: stack });
    }
  }

  private handleReturnToLogin = () => {
    clearActiveSession();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="flex min-h-dvh items-center justify-center bg-[#F6F7F9] p-6 text-slate-900"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">عذراً، حدث خطأ في العرض</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{this.state.message}</p>

            {this.state.details && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-left">
                <p className="mb-1 text-right text-xs font-bold text-rose-800">تفاصيل الخطأ:</p>
                <pre
                  dir="ltr"
                  className="max-h-32 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-rose-900"
                >
                  {this.state.details}
                </pre>
              </div>
            )}

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => void hardReloadWithoutDeletingData()}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <RefreshCw className="h-4 w-4" />
                <span>إعادة تحميل التطبيق</span>
              </button>
              <button
                type="button"
                onClick={this.handleReturnToLogin}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                <span>العودة لصفحة الدخول</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
