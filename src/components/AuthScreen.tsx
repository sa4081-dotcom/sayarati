import { useState, type FormEvent } from 'react';
import { CarFront, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { loginLocalAccount, registerLocalAccount } from '../services/localStore';
import { LOGIN_HERO_IMAGE } from '../utils/maintenance';
import { DeveloperFooter } from './DeveloperFooter';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthScreenProps {
  onAuthenticated: (email: string) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('يرجى إدخال البريد الإلكتروني.');
      return;
    }
    if (password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    setLoading(true);
    try {
      const signedInEmail =
        mode === 'login'
          ? await loginLocalAccount(cleanEmail, password)
          : await registerLocalAccount(cleanEmail, password);
      onAuthenticated(signedInEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء العملية، حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-dvh bg-[#F6F7F9] lg:grid lg:grid-cols-2 lg:items-stretch">
      {/* Form Column */}
      <div className="flex flex-col justify-between px-5 py-6 sm:px-10 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <CarFront className="h-5 w-5" />
            </div>
            <span className="text-base font-bold text-slate-900">صيانة سيارتي</span>
          </div>
          <PWAInstallButton />
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <h1
            className="text-2xl font-bold leading-snug text-slate-900 sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            تطبيق الصيانة الدورية للسيارة
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            تابع سياراتك، عداد الكيلومترات، مواعيد تغيير القطع الاستهلاكية، وسجل الصيانة الكامل مباشرة من جوالك.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`h-11 rounded-lg text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`h-11 rounded-lg text-sm font-semibold transition ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                حساب جديد
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  البريد الإلكتروني
                </label>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-left text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    dir="ltr"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-12 pr-3.5 text-left text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 left-0 flex w-12 items-center justify-center text-slate-500 hover:text-slate-800"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{mode === 'login' ? 'دخول إلى حسابي' : 'إنشاء حساب جديد'}</span>
              </button>
            </form>

            <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>كل البيانات وكلمة المرور محفوظة داخل جوالك فقط ومفصولة لكل بريد</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-center text-xs text-slate-500">
            يمكنك تصدير نسخة احتياطية واستيرادها في أي وقت لنقل بياناتك إلى جوال جديد.
          </p>
          <DeveloperFooter />
        </div>
      </div>

      {/* Desktop Visual Hero Column */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:block">
        <img
          src={LOGIN_HERO_IMAGE}
          alt="سيارة حديثة في مرآب نظيف ومضاء بضوء النهار"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="text-2xl font-bold leading-snug" style={{ textWrap: 'balance' }}>
            كل قطعة وكل كيلومتر موثق بسجل لا يُحذف أبداً.
          </p>
          <p className="mt-2 text-sm text-slate-200">
            تنبيهات ذكية قبل 1,000 كم أو 7 أيام · تحديث فوري للعداد · نسخ احتياطي واستيراد بملف واحد
          </p>
        </div>
      </div>
    </div>
  );
}
