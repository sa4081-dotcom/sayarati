import defaultCarImg from '../assets/images/car_sedan_default_1797661053300.jpg';
import loginHeroImg from '../assets/images/login_garage_hero_1797661055654.jpg';
import { FIELD_LIMITS, type MaintenanceStatus, type Part } from '../types';

export const SOON_THRESHOLD_KM = 1000;
export const SOON_THRESHOLD_DAYS = 7;

export const DEFAULT_CAR_IMAGE = defaultCarImg;
export const LOGIN_HERO_IMAGE = loginHeroImg;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addMonthsToIsoDate(isoDate: string, months: number): string {
  if (!isoDate || months <= 0) return '';
  const [yStr, mStr, dStr] = isoDate.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!y || !m || !d) return '';
  const target = new Date(y, m - 1 + Math.round(months), d);
  const expectedMonth = (m - 1 + Math.round(months)) % 12;
  const normalizedExpected = expectedMonth < 0 ? expectedMonth + 12 : expectedMonth;
  if (target.getMonth() !== normalizedExpected) {
    target.setDate(0);
  }
  const ry = target.getFullYear();
  const rm = String(target.getMonth() + 1).padStart(2, '0');
  const rd = String(target.getDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

export function calculateNextDueOdometer(lastOdometer: number, intervalKm: number): number {
  if (intervalKm <= 0) return 0;
  return Math.max(0, Math.round(lastOdometer + intervalKm));
}

export function diffDaysFromToday(isoDate: string, todayIso = getTodayIso()): number | null {
  if (!isoDate) return null;
  const [y1, m1, d1] = todayIso.split('-').map(Number);
  const [y2, m2, d2] = isoDate.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return null;
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

export function toTimestampMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

export interface PartEvaluation {
  status: MaintenanceStatus;
  remainingKm: number | null;
  remainingDays: number | null;
  isKmOverdue: boolean;
  isDateOverdue: boolean;
  isKmSoon: boolean;
  isDateSoon: boolean;
  kmProgress: number | null;
  reasonText: string;
}

export function evaluatePartStatus(
  part: Pick<
    Part,
    'lastChangedOdometer' | 'intervalKm' | 'nextDueOdometer' | 'intervalMonths' | 'nextDueDate'
  >,
  currentOdometer: number,
  todayIso = getTodayIso(),
): PartEvaluation {
  const remainingKm =
    part.intervalKm > 0 && part.nextDueOdometer > 0
      ? Math.round(part.nextDueOdometer - currentOdometer)
      : null;

  const remainingDays =
    part.intervalMonths > 0 && part.nextDueDate
      ? diffDaysFromToday(part.nextDueDate, todayIso)
      : null;

  const isKmOverdue = remainingKm !== null && remainingKm < 0;
  const isDateOverdue = remainingDays !== null && remainingDays < 0;
  const isKmSoon = remainingKm !== null && remainingKm >= 0 && remainingKm <= SOON_THRESHOLD_KM;
  const isDateSoon = remainingDays !== null && remainingDays >= 0 && remainingDays <= SOON_THRESHOLD_DAYS;

  let status: MaintenanceStatus = 'healthy';
  if (isKmOverdue || isDateOverdue) {
    status = 'overdue';
  } else if (isKmSoon || isDateSoon) {
    status = 'soon';
  }

  let kmProgress: number | null = null;
  if (part.intervalKm > 0) {
    const used = currentOdometer - part.lastChangedOdometer;
    kmProgress = Math.max(0, Math.min(100, Math.round((used / part.intervalKm) * 100)));
  }

  let reasonText = 'في حالة ممتازة';
  if (isKmOverdue && remainingKm !== null) {
    reasonText = `متأخرة بمقدار ${formatNumber(Math.abs(remainingKm))} كم`;
  } else if (isDateOverdue && remainingDays !== null) {
    reasonText = `متأخرة منذ ${formatNumber(Math.abs(remainingDays))} ${formatDaysWord(Math.abs(remainingDays))}`;
  } else if (isKmSoon && remainingKm !== null) {
    reasonText = remainingKm === 0 ? 'موعد التغيير الآن' : `متبقي ${formatNumber(remainingKm)} كم`;
  } else if (isDateSoon && remainingDays !== null) {
    reasonText = remainingDays === 0 ? 'موعد التغيير اليوم' : `متبقي ${formatNumber(remainingDays)} ${formatDaysWord(remainingDays)}`;
  } else if (remainingKm !== null && remainingDays !== null) {
    reasonText = `متبقي ${formatNumber(remainingKm)} كم أو ${formatNumber(remainingDays)} ${formatDaysWord(remainingDays)}`;
  } else if (remainingKm !== null) {
    reasonText = `متبقي ${formatNumber(remainingKm)} كم`;
  } else if (remainingDays !== null) {
    reasonText = `متبقي ${formatNumber(remainingDays)} ${formatDaysWord(remainingDays)}`;
  }

  return {
    status,
    remainingKm,
    remainingDays,
    isKmOverdue,
    isDateOverdue,
    isKmSoon,
    isDateSoon,
    kmProgress,
    reasonText,
  };
}

export function evaluateCarStatus(parts: Part[], currentOdometer: number): MaintenanceStatus {
  let hasSoon = false;
  for (const part of parts) {
    const evalResult = evaluatePartStatus(part, currentOdometer);
    if (evalResult.status === 'overdue') return 'overdue';
    if (evalResult.status === 'soon') hasSoon = true;
  }
  return hasSoon ? 'soon' : 'healthy';
}

export function formatNumber(val: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(val));
}

export function formatKm(val: number): string {
  return `${formatNumber(val)} كم`;
}

export function formatCurrency(val: number): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: val % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(val);
  return `${formatted} ر.س`;
}

export function formatDateAr(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

export function formatDaysWord(days: number): string {
  if (days === 1) return 'يوم';
  if (days === 2) return 'يومين';
  if (days >= 3 && days <= 10) return 'أيام';
  return 'يوماً';
}

export function makeSafeId(prefix = 'id'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function isValidIsoDate(val: string): boolean {
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(val);
}

export async function compressCarImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('الرجاء اختيار ملف صورة صحيح.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('تعذر تحميل الصورة.'));
    element.src = dataUrl;
  });

  const maxWidth = 640;
  const maxHeight = 480;
  let { width, height } = img;
  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('تعذر معالجة الصورة.');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.72;
  let result = canvas.toDataURL('image/jpeg', quality);
  while (result.length > FIELD_LIMITS.maxPhotoDataUrlLength - 10000 && quality > 0.3) {
    quality -= 0.1;
    result = canvas.toDataURL('image/jpeg', quality);
  }

  if (result.length > FIELD_LIMITS.maxPhotoDataUrlLength) {
    throw new Error('حجم الصورة كبير جداً حتى بعد الضغط، جرب صورة أصغر.');
  }

  return result;
}
