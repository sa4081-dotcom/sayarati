import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, Loader2, Plus, Upload } from 'lucide-react';
import {
  CAR_BRANDS,
  CAR_YEARS,
  findBrandEntry,
  getFallbackImageForCar,
} from '../data/carCatalog';
import { lookupAutoCarPhoto } from '../services/carPhotoLookup';
import { saveCar } from '../services/maintenanceService';
import { FIELD_LIMITS, type AccountData, type Car, type CarCondition } from '../types';
import { compressCarImage } from '../utils/maintenance';
import { CarConditionQuickPicker, getCarCondition } from './CarConditionBadge';
import { DeveloperFooter } from './DeveloperFooter';
import { ModalSheet } from './ModalSheet';

const CUSTOM_VALUE = '__custom__';

interface CarFormModalProps {
  open: boolean;
  ownerId: string;
  editingCar?: Car | null;
  existingPhotoUrl?: string | null;
  customBrands?: string[];
  customModels?: Record<string, string[]>;
  onClose: () => void;
  onDataChange: (nextData: AccountData) => void;
}

export function CarFormModal({
  open,
  ownerId,
  editingCar,
  existingPhotoUrl,
  customBrands = [],
  customModels = {},
  onClose,
  onDataChange,
}: CarFormModalProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>(CAR_BRANDS[0].ar);
  const [customBrandText, setCustomBrandText] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>(CAR_BRANDS[0].models[0].ar);
  const [customModelText, setCustomModelText] = useState('');
  const [year, setYear] = useState<string>('2024');
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [plateNumber, setPlateNumber] = useState('');
  const [odometer, setOdometer] = useState('');
  const [condition, setCondition] = useState<CarCondition>('healthy');
  const [notes, setNotes] = useState('');

  const [autoPhotoUrl, setAutoPhotoUrl] = useState<string>('');
  const [autoPhotoSource, setAutoPhotoSource] = useState<'model' | 'brand' | 'fallback'>('fallback');
  const [fetchingPhoto, setFetchingPhoto] = useState(false);
  const [newPhotoDataUrl, setNewPhotoDataUrl] = useState<string | null>(null);
  const [customPreview, setCustomPreview] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allBrands = useMemo(() => {
    const map = new Map<string, { value: string; label: string; isCustom: boolean }>();
    for (const b of CAR_BRANDS) {
      map.set(b.ar, { value: b.ar, label: `${b.ar} ${b.en}`, isCustom: false });
    }
    for (const cb of customBrands) {
      const clean = cb.trim();
      if (clean && !map.has(clean)) {
        map.set(clean, { value: clean, label: clean, isCustom: true });
      }
    }
    return Array.from(map.values());
  }, [customBrands]);

  const activeBrandName =
    selectedBrand === CUSTOM_VALUE ? customBrandText.trim() : selectedBrand;

  const availableModels = useMemo(() => {
    const list: { value: string; label: string }[] = [];
    const seen = new Set<string>();
    const entry = findBrandEntry(activeBrandName);
    if (entry) {
      for (const m of entry.models) {
        if (!seen.has(m.ar)) {
          seen.add(m.ar);
          list.push({
            value: m.ar,
            label: m.ar === m.en ? m.ar : `${m.ar} ${m.en}`,
          });
        }
      }
    }
    const savedCustom = customModels[activeBrandName] ?? [];
    for (const cm of savedCustom) {
      const clean = cm.trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        list.push({ value: clean, label: clean });
      }
    }
    return list;
  }, [activeBrandName, customModels]);

  const activeModelName =
    selectedModel === CUSTOM_VALUE ? customModelText.trim() : selectedModel;

  // Initialize form when opened
  useEffect(() => {
    if (!open) return;
    setError('');
    setNewPhotoDataUrl(null);
    setCustomPreview(existingPhotoUrl ?? null);

    if (editingCar) {
      const safeModelText = editingCar.model || '';
      const savedBrand = editingCar.brand || findBrandEntry(safeModelText.split(' ')[0])?.ar || '';
      const brandExists = savedBrand && allBrands.some((b) => b.value === savedBrand);
      if (brandExists) {
        setSelectedBrand(savedBrand);
        setCustomBrandText('');
        const entry = findBrandEntry(savedBrand);
        const savedModel = editingCar.modelName || '';
        const modelMatches =
          savedModel &&
          (entry?.models.some((m) => m.ar === savedModel) ||
            (customModels[savedBrand] ?? []).includes(savedModel));
        if (modelMatches) {
          setSelectedModel(savedModel);
          setCustomModelText('');
        } else if (savedModel) {
          setSelectedModel(CUSTOM_VALUE);
          setCustomModelText(savedModel);
        } else {
          setSelectedModel(CUSTOM_VALUE);
          setCustomModelText(safeModelText);
        }
      } else {
        setSelectedBrand(CUSTOM_VALUE);
        setCustomBrandText(savedBrand || safeModelText.split(' ')[0] || '');
        setSelectedModel(CUSTOM_VALUE);
        setCustomModelText(editingCar.modelName || safeModelText);
      }
      setYear(String(Math.min(2026, Math.max(1990, editingCar.year))));
      setName(editingCar.name);
      setNameTouched(true);
      setPlateNumber(editingCar.plateNumber);
      setOdometer(String(editingCar.currentOdometer));
      setCondition(getCarCondition(editingCar));
      setNotes(editingCar.notes);
      setAutoPhotoUrl(editingCar.autoPhotoUrl ?? '');
      setAutoPhotoSource(editingCar.autoPhotoUrl ? 'model' : 'fallback');
    } else {
      const firstBrand = CAR_BRANDS[0];
      const firstModel = firstBrand.models[0];
      setSelectedBrand(firstBrand.ar);
      setCustomBrandText('');
      setSelectedModel(firstModel.ar);
      setCustomModelText('');
      setYear('2024');
      setName(`${firstBrand.ar} ${firstModel.ar}`);
      setNameTouched(false);
      setPlateNumber('');
      setOdometer('');
      setCondition('healthy');
      setNotes('');
      setAutoPhotoUrl('');
      setAutoPhotoSource('fallback');
    }
  }, [open, editingCar, existingPhotoUrl]);

  // Keep nickname synced automatically while user hasn't customized it
  useEffect(() => {
    if (!open || nameTouched) return;
    const label = [activeBrandName, activeModelName].filter(Boolean).join(' ');
    if (label) setName(label);
  }, [open, nameTouched, activeBrandName, activeModelName]);

  // Auto-fetch matching car photo when brand/model/year changes (only if no uploaded custom photo)
  useEffect(() => {
    if (!open) return;
    if (customPreview) return;
    if (!activeBrandName || !activeModelName) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setFetchingPhoto(true);
      try {
        const result = await lookupAutoCarPhoto(
          activeBrandName,
          activeModelName,
          Number(year) || 2024,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setAutoPhotoUrl(result.source === 'fallback' ? '' : result.url);
          setAutoPhotoSource(result.source);
        }
      } finally {
        if (!controller.signal.aborted) {
          setFetchingPhoto(false);
        }
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, activeBrandName, activeModelName, year, customPreview]);

  const handleBrandChange = (value: string) => {
    setSelectedBrand(value);
    if (value === CUSTOM_VALUE) {
      setCustomBrandText('');
      setSelectedModel(CUSTOM_VALUE);
      setCustomModelText('');
      return;
    }
    const entry = findBrandEntry(value);
    if (entry && entry.models.length > 0) {
      setSelectedModel(entry.models[0].ar);
      setCustomModelText('');
    } else if ((customModels[value] ?? []).length > 0) {
      setSelectedModel(customModels[value][0]);
      setCustomModelText('');
    } else {
      setSelectedModel(CUSTOM_VALUE);
      setCustomModelText('');
    }
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const compressed = await compressCarImage(file);
      setNewPhotoDataUrl(compressed);
      setCustomPreview(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل الصورة.');
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const fallbackImg = getFallbackImageForCar({
    brand: activeBrandName,
    modelName: activeModelName,
    model: activeModelName,
    name: `${activeBrandName} ${activeModelName}`,
  });

  const displayedPhoto = customPreview || autoPhotoUrl || fallbackImg;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!activeBrandName) {
      setError('يرجى اختيار أو كتابة ماركة السيارة.');
      return;
    }
    if (!activeModelName) {
      setError('يرجى اختيار أو كتابة موديل السيارة.');
      return;
    }

    const parsedYear = Number(year);
    if (!Number.isFinite(parsedYear) || parsedYear < 1990 || parsedYear > 2026) {
      setError('يرجى اختيار سنة الصنع بين 1990 و 2026.');
      return;
    }

    const parsedOdo = Number(odometer || 0);
    if (!Number.isFinite(parsedOdo) || parsedOdo < 0 || parsedOdo > FIELD_LIMITS.maxOdometer) {
      setError('يرجى إدخال قراءة عداد صحيحة.');
      return;
    }

    const finalDisplayName = name.trim() || `${activeBrandName} ${activeModelName}`;
    const fullModelText = `${activeBrandName} ${activeModelName}`;
    const isCustomBrand = selectedBrand === CUSTOM_VALUE;
    const isCustomModel = selectedModel === CUSTOM_VALUE;

    setSaving(true);
    try {
      const { data } = saveCar({
        ownerId,
        name: finalDisplayName,
        brand: activeBrandName,
        modelName: activeModelName,
        model: fullModelText,
        year: parsedYear,
        plateNumber,
        currentOdometer: parsedOdo,
        condition,
        notes,
        photoDataUrl: newPhotoDataUrl,
        autoPhotoUrl: customPreview ? editingCar?.autoPhotoUrl : autoPhotoUrl,
        saveCustomBrand: isCustomBrand,
        saveCustomModel: isCustomModel,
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
          : 'اختر الماركة والموديل والسنة ليتم جلب صورة السيارة تلقائياً'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Auto / Custom Car Photo Preview */}
        <div className="flex items-center gap-4">
          <div className="relative h-22 w-32 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img
              src={displayedPhoto}
              alt="صورة السيارة"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src !== fallbackImg) img.src = fallbackImg;
              }}
              className="h-full w-full object-cover"
            />
            {fetchingPhoto && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                <Loader2 className="h-5 w-5 animate-spin text-slate-800" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-800">
              {customPreview
                ? 'صورتك المرفوعة'
                : autoPhotoSource === 'model'
                  ? 'صورة تلقائية مطابقة للموديل'
                  : autoPhotoSource === 'brand'
                    ? 'صورة عامة للماركة'
                    : 'صورة تلقائية حسب فئة السيارة'}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              يمكنك استخدام الصورة التلقائية أو رفع صورة سيارتك الخاصة من الجوال
            </p>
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
              ) : customPreview ? (
                <Camera className="h-4 w-4" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{customPreview ? 'تغيير الصورة' : 'رفع صورة من الجوال'}</span>
            </button>
          </div>
        </div>

        {/* Brand & Model Dependent Dropdowns */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="car-brand" className="mb-1.5 block text-sm font-medium text-slate-700">
              الماركة *
            </label>
            <select
              id="car-brand"
              value={selectedBrand}
              onChange={(e) => handleBrandChange(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            >
              {allBrands.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
              <option value={CUSTOM_VALUE}>+ إضافة ماركة جديدة...</option>
            </select>
            {selectedBrand === CUSTOM_VALUE && (
              <div className="relative mt-2">
                <Plus className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={customBrandText}
                  onChange={(e) => setCustomBrandText(e.target.value)}
                  placeholder="اكتب اسم الماركة الجديدة"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="car-model-select" className="mb-1.5 block text-sm font-medium text-slate-700">
              الموديل *
            </label>
            <select
              id="car-model-select"
              value={selectedModel}
              onChange={(e) => {
                setSelectedModel(e.target.value);
                if (e.target.value !== CUSTOM_VALUE) setCustomModelText('');
              }}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            >
              {availableModels.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
              <option value={CUSTOM_VALUE}>+ إضافة موديل جديد...</option>
            </select>
            {selectedModel === CUSTOM_VALUE && (
              <div className="relative mt-2">
                <Plus className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={customModelText}
                  onChange={(e) => setCustomModelText(e.target.value)}
                  placeholder="اكتب اسم الموديل الجديد"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="car-year" className="mb-1.5 block text-sm font-medium text-slate-700">
              سنة الصنع *
            </label>
            <select
              id="car-year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="tabular-nums h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            >
              {CAR_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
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

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="car-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              اسم مميز للسيارة (اختياري)
            </label>
            <input
              id="car-name"
              type="text"
              maxLength={FIELD_LIMITS.carName}
              value={name}
              onChange={(e) => {
                setNameTouched(true);
                setName(e.target.value);
              }}
              placeholder="مثال: سيارتي اليومية"
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
            />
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
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            حالة السيارة
          </span>
          <CarConditionQuickPicker value={condition} onChange={setCondition} />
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
      <div className="mt-4">
        <DeveloperFooter />
      </div>
    </ModalSheet>
  );
}
