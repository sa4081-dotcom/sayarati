import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, Gauge, Loader2, Plus } from 'lucide-react';
import {
  FIELD_LIMITS,
  PRESET_PART_TYPES,
  type AccountData,
  type Car,
  type CustomPartType,
  type Part,
} from '../types';
import { savePart } from '../services/maintenanceService';
import {
  addMonthsToIsoDate,
  calculateNextDueOdometer,
  formatDateAr,
  formatKm,
  getTodayIso,
} from '../utils/maintenance';
import { ModalSheet } from './ModalSheet';

const CUSTOM_OPTION = '__custom__';

interface PartFormModalProps {
  open: boolean;
  ownerId: string;
  car: Car | null;
  mode: 'add' | 'replace' | 'edit';
  existingPart?: Part | null;
  customTypes: CustomPartType[];
  onClose: () => void;
  onDataChange: (nextData: AccountData) => void;
}

export function PartFormModal({
  open,
  ownerId,
  car,
  mode,
  existingPart,
  customTypes,
  onClose,
  onDataChange,
}: PartFormModalProps) {
  const [selectedType, setSelectedType] = useState(PRESET_PART_TYPES[0].name);
  const [customTypeName, setCustomTypeName] = useState('');
  const [saveCustomToList, setSaveCustomToList] = useState(true);
  const [lastChangedDate, setLastChangedDate] = useState(getTodayIso());
  const [lastChangedOdometer, setLastChangedOdometer] = useState('0');
  const [intervalKm, setIntervalKm] = useState('10000');
  const [intervalMonths, setIntervalMonths] = useState('6');
  const [cost, setCost] = useState('');
  const [workshopName, setWorkshopName] = useState('');
  const [notes, setNotes] = useState('');
  const [updateCarOdo, setUpdateCarOdo] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const allTypes = useMemo(() => {
    const map = new Map<
      string,
      { name: string; defaultIntervalKm: number; defaultIntervalMonths: number }
    >();
    for (const p of PRESET_PART_TYPES) map.set(p.name, p);
    for (const c of customTypes) {
      if (!map.has(c.name)) {
        map.set(c.name, {
          name: c.name,
          defaultIntervalKm: c.defaultIntervalKm,
          defaultIntervalMonths: c.defaultIntervalMonths,
        });
      }
    }
    return Array.from(map.values());
  }, [customTypes]);

  useEffect(() => {
    if (!open || !car) return;
    setError('');

    if (mode === 'edit' && existingPart) {
      const inList = allTypes.some((t) => t.name === existingPart.partTypeName);
      setSelectedType(inList ? existingPart.partTypeName : CUSTOM_OPTION);
      setCustomTypeName(inList ? '' : existingPart.partTypeName);
      setSaveCustomToList(false);
      setLastChangedDate(existingPart.lastChangedDate);
      setLastChangedOdometer(String(existingPart.lastChangedOdometer));
      setIntervalKm(String(existingPart.intervalKm));
      setIntervalMonths(String(existingPart.intervalMonths));
      setCost(existingPart.lastCost ? String(existingPart.lastCost) : '');
      setWorkshopName(existingPart.workshopName);
      setNotes(existingPart.notes);
      setUpdateCarOdo(false);
    } else if (mode === 'replace' && existingPart) {
      const inList = allTypes.some((t) => t.name === existingPart.partTypeName);
      setSelectedType(inList ? existingPart.partTypeName : CUSTOM_OPTION);
      setCustomTypeName(inList ? '' : existingPart.partTypeName);
      setSaveCustomToList(false);
      setLastChangedDate(getTodayIso());
      setLastChangedOdometer(String(car.currentOdometer));
      setIntervalKm(String(existingPart.intervalKm));
      setIntervalMonths(String(existingPart.intervalMonths));
      setCost('');
      setWorkshopName(existingPart.workshopName);
      setNotes('');
      setUpdateCarOdo(true);
    } else {
      const first = PRESET_PART_TYPES[0];
      setSelectedType(first.name);
      setCustomTypeName('');
      setSaveCustomToList(true);
      setLastChangedDate(getTodayIso());
      setLastChangedOdometer(String(car.currentOdometer));
      setIntervalKm(String(first.defaultIntervalKm));
      setIntervalMonths(String(first.defaultIntervalMonths));
      setCost('');
      setWorkshopName('');
      setNotes('');
      setUpdateCarOdo(true);
    }
  }, [open, car, mode, existingPart, allTypes]);

  const handleSelectType = (value: string) => {
    setSelectedType(value);
    if (value !== CUSTOM_OPTION) {
      const preset = allTypes.find((t) => t.name === value);
      if (preset && mode === 'add') {
        setIntervalKm(String(preset.defaultIntervalKm));
        setIntervalMonths(String(preset.defaultIntervalMonths));
      }
    }
  };

  const parsedOdo = Number(lastChangedOdometer || 0);
  const parsedIntervalKm = Number(intervalKm || 0);
  const parsedIntervalMonths = Number(intervalMonths || 0);

  const previewNextOdo = calculateNextDueOdometer(parsedOdo, parsedIntervalKm);
  const previewNextDate =
    parsedIntervalMonths > 0 ? addMonthsToIsoDate(lastChangedDate, parsedIntervalMonths) : '';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!car) return;
    setError('');

    const finalName = selectedType === CUSTOM_OPTION ? customTypeName.trim() : selectedType;
    if (!finalName) {
      setError('يرجى إدخال اسم القطعة الجديدة.');
      return;
    }

    if (parsedIntervalKm <= 0 && parsedIntervalMonths <= 0) {
      setError('يرجى تحديد مدة التغيير بالكيلومتر أو بالأشهر (أو كليهما).');
      return;
    }

    if (!Number.isFinite(parsedOdo) || parsedOdo < 0 || parsedOdo > FIELD_LIMITS.maxOdometer) {
      setError('يرجى إدخال قراءة عداد صحيحة وقت التغيير.');
      return;
    }

    const parsedCost = cost.trim() === '' ? 0 : Number(cost);
    if (!Number.isFinite(parsedCost) || parsedCost < 0 || parsedCost > FIELD_LIMITS.maxCost) {
      setError('يرجى إدخال تكلفة صحيحة.');
      return;
    }

    const alreadyExists = allTypes.some((t) => t.name === finalName);

    setSaving(true);
    try {
      const { data } = savePart({
        ownerId,
        car,
        partTypeName: finalName,
        lastChangedDate,
        lastChangedOdometer: parsedOdo,
        intervalKm: parsedIntervalKm,
        intervalMonths: parsedIntervalMonths,
        cost: parsedCost,
        workshopName,
        notes,
        mode,
        existingPart: existingPart ?? null,
        saveAsCustomType: selectedType === CUSTOM_OPTION && saveCustomToList && !alreadyExists,
        updateCarOdometerIfHigher: updateCarOdo,
      });
      onDataChange(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ بيانات القطعة.');
    } finally {
      setSaving(false);
    }
  };

  if (!car) return null;

  const title =
    mode === 'add'
      ? 'إضافة قطعة استهلاكية'
      : mode === 'replace'
        ? `تسجيل تغيير جديد: ${existingPart?.partTypeName ?? ''}`
        : `تعديل بيانات: ${existingPart?.partTypeName ?? ''}`;

  const subtitle =
    mode === 'replace'
      ? 'سيُحفظ التغيير السابق بالكامل في السجل الدائم ويبدأ موعد جديد'
      : `${car.name} · العداد الحالي ${formatKm(car.currentOdometer)}`;

  return (
    <ModalSheet open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode !== 'replace' && (
          <div>
            <label htmlFor="part-type" className="mb-1.5 block text-sm font-medium text-slate-700">
              نوع القطعة الاستهلاكية *
            </label>
            <select
              id="part-type"
              value={selectedType}
              onChange={(e) => handleSelectType(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            >
              {allTypes.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
              <option value={CUSTOM_OPTION}>+ إضافة نوع قطعة جديد...</option>
            </select>

            {selectedType === CUSTOM_OPTION && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <label
                  htmlFor="part-custom-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  اسم القطعة الجديدة *
                </label>
                <div className="relative">
                  <Plus className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-400" />
                  <input
                    id="part-custom-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.partTypeName}
                    value={customTypeName}
                    onChange={(e) => setCustomTypeName(e.target.value)}
                    placeholder="مثال: زيت الدفرنس / فلتر بنزين"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-slate-900 outline-none focus:border-slate-900"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={saveCustomToList}
                    onChange={(e) => setSaveCustomToList(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                  <span>حفظ هذا النوع في القائمة لاستخدامه مستقبلاً</span>
                </label>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="part-date" className="mb-1.5 block text-sm font-medium text-slate-700">
              تاريخ آخر تغيير *
            </label>
            <input
              id="part-date"
              type="date"
              required
              value={lastChangedDate}
              onChange={(e) => setLastChangedDate(e.target.value)}
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="part-odo" className="mb-1.5 block text-sm font-medium text-slate-700">
              العداد وقت التغيير (كم) *
            </label>
            <input
              id="part-odo"
              type="number"
              inputMode="numeric"
              required
              min={0}
              max={FIELD_LIMITS.maxOdometer}
              value={lastChangedOdometer}
              onChange={(e) => setLastChangedOdometer(e.target.value)}
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="part-interval-km"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              تُغيّر كل (كم)
            </label>
            <input
              id="part-interval-km"
              type="number"
              inputMode="numeric"
              min={0}
              max={FIELD_LIMITS.maxIntervalKm}
              value={intervalKm}
              onChange={(e) => setIntervalKm(e.target.value)}
              placeholder="0 إذا غير مرتبط بالعداد"
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="part-interval-months"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              تُغيّر كل (شهر)
            </label>
            <input
              id="part-interval-months"
              type="number"
              inputMode="numeric"
              min={0}
              max={FIELD_LIMITS.maxIntervalMonths}
              value={intervalMonths}
              onChange={(e) => setIntervalMonths(e.target.value)}
              placeholder="0 إذا غير مرتبط بالوقت"
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Gauge className="h-3.5 w-3.5" />
              <span>العداد القادم المتوقع</span>
            </p>
            <p className="tabular-nums mt-1 text-sm font-bold text-slate-900">
              {previewNextOdo > 0 ? formatKm(previewNextOdo) : 'غير محدد'}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <CalendarClock className="h-3.5 w-3.5" />
              <span>التاريخ القادم المتوقع</span>
            </p>
            <p className="tabular-nums mt-1 text-sm font-bold text-slate-900">
              {previewNextDate ? formatDateAr(previewNextDate) : 'غير محدد'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="part-cost" className="mb-1.5 block text-sm font-medium text-slate-700">
              التكلفة (ر.س)
            </label>
            <input
              id="part-cost"
              type="number"
              inputMode="decimal"
              min={0}
              max={FIELD_LIMITS.maxCost}
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="مثال: 250"
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="part-workshop"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              اسم الورشة
            </label>
            <input
              id="part-workshop"
              type="text"
              maxLength={FIELD_LIMITS.workshopName}
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              placeholder="مثال: مركز الخدمة السريعة"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="part-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
            ملاحظات (اختياري)
          </label>
          <textarea
            id="part-notes"
            rows={2}
            maxLength={FIELD_LIMITS.notes}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="نوع الزيت، رقم القطعة، مدة الضمان..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        {parsedOdo > car.currentOdometer && (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={updateCarOdo}
              onChange={(e) => setUpdateCarOdo(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-slate-900"
            />
            <span>
              تحديث عداد السيارة تلقائياً إلى{' '}
              <strong className="tabular-nums">{formatKm(parsedOdo)}</strong>
            </span>
          </label>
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
            <span>
              {mode === 'add'
                ? 'إضافة القطعة'
                : mode === 'replace'
                  ? 'حفظ التغيير في السجل'
                  : 'حفظ التعديلات'}
            </span>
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
