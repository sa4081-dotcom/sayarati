import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Gauge, Loader2 } from 'lucide-react';
import { FIELD_LIMITS, type AccountData, type Car, type Part } from '../types';
import { updateCarOdometer } from '../services/maintenanceService';
import { evaluatePartStatus, formatKm } from '../utils/maintenance';
import { ModalSheet } from './ModalSheet';
import { StatusLabel } from './StatusLabel';

interface OdometerModalProps {
  open: boolean;
  ownerId: string;
  car: Car | null;
  parts: Part[];
  onClose: () => void;
  onDataChange: (nextData: AccountData) => void;
}

export function OdometerModal({
  open,
  ownerId,
  car,
  parts,
  onClose,
  onDataChange,
}: OdometerModalProps) {
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !car) return;
    setValue(String(car.currentOdometer));
    setNote('');
    setError('');
  }, [open, car]);

  const parsedValue = Number(value);
  const isValidNumber =
    value.trim() !== '' &&
    Number.isFinite(parsedValue) &&
    parsedValue >= 0 &&
    parsedValue <= FIELD_LIMITS.maxOdometer;

  const isLower = car && isValidNumber && parsedValue < car.currentOdometer;

  const previewAlerts = useMemo(() => {
    if (!isValidNumber) return [];
    return parts
      .map((part) => ({
        part,
        evalResult: evaluatePartStatus(part, parsedValue),
      }))
      .filter((item) => item.evalResult.status !== 'healthy')
      .sort((a, b) =>
        a.evalResult.status === 'overdue' ? -1 : b.evalResult.status === 'overdue' ? 1 : 0,
      );
  }, [isValidNumber, parsedValue, parts]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!car) return;
    setError('');

    if (!isValidNumber) {
      setError('يرجى إدخال قراءة عداد صحيحة.');
      return;
    }

    setSaving(true);
    try {
      const nextData = updateCarOdometer(ownerId, car, parsedValue, note);
      onDataChange(nextData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث العداد.');
    } finally {
      setSaving(false);
    }
  };

  if (!car) return null;

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="تحديث عداد السيارة"
      subtitle={`${car.name} · العداد الحالي ${formatKm(car.currentOdometer)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="odo-new" className="mb-1.5 block text-sm font-medium text-slate-700">
            قراءة العداد الجديدة (كم)
          </label>
          <div className="relative">
            <Gauge className="pointer-events-none absolute inset-y-0 right-3.5 my-auto h-5 w-5 text-slate-400" />
            <input
              id="odo-new"
              type="number"
              inputMode="numeric"
              required
              min={0}
              max={FIELD_LIMITS.maxOdometer}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="tabular-nums h-14 w-full rounded-xl border border-slate-200 bg-slate-50/60 pr-11 pl-4 text-xl font-bold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          {isLower && (
            <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              ملاحظة: الرقم المدخل أقل من العداد السابق ({formatKm(car.currentOdometer)}). سيتم تسجيل التغيير في السجل.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {[500, 1000, 2500, 5000].map((step) => (
            <button
              key={step}
              type="button"
              onClick={() =>
                setValue(String(Math.min(FIELD_LIMITS.maxOdometer, (Number(value) || 0) + step)))
              }
              className="tabular-nums h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              +{step} كم
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="odo-note" className="mb-1.5 block text-sm font-medium text-slate-700">
            ملاحظة (اختياري)
          </label>
          <input
            id="odo-note"
            type="text"
            maxLength={FIELD_LIMITS.notes}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: بعد السفر أو بداية الشهر"
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        {parts.length > 0 && isValidNumber && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <p className="text-xs font-semibold text-slate-700">معاينة حالة الصيانات بعد التحديث</p>
            {previewAlerts.length === 0 ? (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                جميع القطع ({parts.length}) ستكون سليمة.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-200/70">
                {previewAlerts.slice(0, 5).map(({ part, evalResult }) => (
                  <li key={part.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                    <span className="font-semibold text-slate-800">{part.partTypeName}</span>
                    <StatusLabel status={evalResult.status} text={evalResult.reasonText} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>حفظ قراءة العداد</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            إلغاء
          </button>
        </div>
      </form>
    </ModalSheet>
  );
}
