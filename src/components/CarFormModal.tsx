import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Loader2, Upload } from 'lucide-react';
import { FIELD_LIMITS, type AccountData, type Car } from '../types';
import { saveCar } from '../services/maintenanceService';
import { compressCarImage, DEFAULT_CAR_IMAGE } from '../utils/maintenance';
import { ModalSheet } from './ModalSheet';

interface CarFormModalProps {
  open: boolean;
  ownerId: string;
  editingCar?: Car | null;
  existingPhotoUrl?: string | null;
  onClose: () => void;
  onDataChange: (nextData: AccountData) => void;
}

export function CarFormModal({
  open,
  ownerId,
  editingCar,
  existingPhotoUrl,
  onClose,
  onDataChange,
}: CarFormModalProps) {
  const currentYear = new Date().getFullYear();
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(String(currentYear));
  const [plateNumber, setPlateNumber] = useState('');
  const [odometer, setOdometer] = useState('');
  const [notes, setNotes] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [newPhotoDataUrl, setNewPhotoDataUrl] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setNewPhotoDataUrl(null);
    if (editingCar) {
      setName(editingCar.name);
      setModel(editingCar.model);
      setYear(String(editingCar.year));
      setPlateNumber(editingCar.plateNumber);
      setOdometer(String(editingCar.currentOdometer));
      setNotes(editingCar.notes);
      setPhotoPreview(existingPhotoUrl ?? null);
    } else {
      setName('');
      setModel('');
      setYear(String(currentYear));
      setPlateNumber('');
      setOdometer('');
      setNotes('');
      setPhotoPreview(null);
    }
  }, [open, editingCar, existingPhotoUrl, currentYear]);

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const compressed = await compressCarImage(file);
      setNewPhotoDataUrl(compressed);
      setPhotoPreview(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل الصورة.');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !model.trim()) {
      setError('يرجى إدخال اسم السيارة والموديل.');
      return;
    }

    const parsedYear = Number(year);
    if (
      !Number.isFinite(parsedYear) ||
      parsedYear < FIELD_LIMITS.minYear ||
      parsedYear > FIELD_LIMITS.maxYear
    ) {
      setError('يرجى إدخال سنة صنع صحيحة.');
      return;
    }

    const parsedOdo = Number(odometer || 0);
    if (!Number.isFinite(parsedOdo) || parsedOdo < 0 || parsedOdo > FIELD_LIMITS.maxOdometer) {
      setError('يرجى إدخال قراءة عداد صحيحة.');
      return;
    }

    setSaving(true);
    try {
      const { data } = saveCar({
        ownerId,
        name,
        model,
        year: parsedYear,
        plateNumber,
        currentOdometer: parsedOdo,
        notes,
        photoDataUrl: newPhotoDataUrl,
        existingCar: editingCar ?? null,
      });
      onDataChange(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ بيانات السيارة.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={editingCar ? 'تعديل بيانات السيارة' : 'إضافة سيارة جديدة'}
      subtitle={
        editingCar
          ? 'سيتم تسجيل التعديل تلقائياً في السجل الدائم'
          : 'أضف سيارتك لبدء متابعة صيانتها الدورية'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
              src={photoPreview || DEFAULT_CAR_IMAGE}
              alt="معاينة صورة السيارة"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-800">صورة السيارة (اختيارية)</p>
            <p className="mt-0.5 text-xs text-slate-500">اختر صورة من الجوال أو التقطها بالكاميرا</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              {compressing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : photoPreview ? (
                <Camera className="h-4 w-4" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{photoPreview ? 'تغيير الصورة' : 'رفع صورة'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="car-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              اسم السيارة *
            </label>
            <input
              id="car-name"
              type="text"
              required
              maxLength={FIELD_LIMITS.carName}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سيارتي اليومية / كامري"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="car-model" className="mb-1.5 block text-sm font-medium text-slate-700">
              الموديل *
            </label>
            <input
              id="car-model"
              type="text"
              required
              maxLength={FIELD_LIMITS.carModel}
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="مثال: تويوتا كامري LE"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="car-year" className="mb-1.5 block text-sm font-medium text-slate-700">
              سنة الصنع *
            </label>
            <input
              id="car-year"
              type="number"
              inputMode="numeric"
              required
              min={FIELD_LIMITS.minYear}
              max={FIELD_LIMITS.maxYear}
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label htmlFor="car-plate" className="mb-1.5 block text-sm font-medium text-slate-700">
              رقم اللوحة
            </label>
            <input
              id="car-plate"
              type="text"
              maxLength={FIELD_LIMITS.plateNumber}
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value)}
              placeholder="مثال: أ ب ج 1234"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="car-odo" className="mb-1.5 block text-sm font-medium text-slate-700">
            العداد الحالي (بالكيلومتر) *
          </label>
          <input
            id="car-odo"
            type="number"
            inputMode="numeric"
            required
            min={0}
            max={FIELD_LIMITS.maxOdometer}
            value={odometer}
            onChange={(e) => setOdometer(e.target.value)}
            placeholder="مثال: 85000"
            className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <div>
          <label htmlFor="car-notes" className="mb-1.5 block text-sm font-medium text-slate-700">
            ملاحظات (اختياري)
          </label>
          <textarea
            id="car-notes"
            rows={2}
            maxLength={FIELD_LIMITS.notes}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="اللون، نوع البنزين، أو أي تفاصيل مهمة..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || compressing}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{editingCar ? 'حفظ التعديلات' : 'إضافة السيارة'}</span>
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
