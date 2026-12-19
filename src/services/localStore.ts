import type {
  AccountData,
  Car,
  CarCondition,
  CustomPartType,
  LogActionType,
  MaintenanceLog,
  Part,
} from '../types';

const ACCOUNTS_KEY = 'car_maint_accounts_v1';
const SESSION_KEY = 'car_maint_session_v1';
const DATA_PREFIX = 'car_maint_data_v1::';

const VALID_CONDITIONS = new Set<CarCondition>(['healthy', 'broken', 'workshop', 'maintenance']);
const VALID_ACTION_TYPES = new Set<LogActionType>([
  'part_added',
  'part_replaced',
  'part_updated',
  'odometer_updated',
  'car_added',
  'car_updated',
  'car_status_changed',
]);

interface StoredAccount {
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function normalizeCarCondition(value: unknown): CarCondition {
  if (typeof value === 'string' && VALID_CONDITIONS.has(value as CarCondition)) {
    return value as CarCondition;
  }
  return 'healthy';
}

function normalizeOptionalCondition(value: unknown): CarCondition | undefined {
  if (typeof value === 'string' && VALID_CONDITIONS.has(value as CarCondition)) {
    return value as CarCondition;
  }
  return undefined;
}

function normalizeActionType(value: unknown): LogActionType {
  if (typeof value === 'string' && VALID_ACTION_TYPES.has(value as LogActionType)) {
    return value as LogActionType;
  }
  return 'car_updated';
}

function normalizeCar(raw: unknown, fallbackOwnerId: string): Car | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const name = asString(raw.name).trim();
  if (!id || !name) return null;

  const modelName = typeof raw.modelName === 'string' ? raw.modelName : undefined;
  const brand = typeof raw.brand === 'string' ? raw.brand : undefined;
  const model = asString(raw.model, [brand, modelName].filter(Boolean).join(' ') || name);
  const yearNum = Math.round(asNumber(raw.year, new Date().getFullYear()));
  const safeYear = yearNum >= 1950 && yearNum <= 2100 ? yearNum : new Date().getFullYear();
  const odometer = Math.max(0, Math.round(asNumber(raw.currentOdometer, 0)));
  const nowIso = new Date().toISOString();

  return {
    id,
    ownerId: asString(raw.ownerId, fallbackOwnerId) || fallbackOwnerId,
    name,
    brand,
    modelName,
    model,
    year: safeYear,
    plateNumber: asString(raw.plateNumber),
    currentOdometer: odometer,
    condition: normalizeCarCondition(raw.condition),
    hasPhoto: Boolean(raw.hasPhoto),
    autoPhotoUrl: typeof raw.autoPhotoUrl === 'string' ? raw.autoPhotoUrl : undefined,
    notes: asString(raw.notes),
    createdAt: asString(raw.createdAt, nowIso),
    updatedAt: asString(raw.updatedAt, nowIso),
  };
}

function normalizePart(raw: unknown, fallbackOwnerId: string): Part | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  const partTypeName = asString(raw.partTypeName).trim();
  if (!id || !partTypeName) return null;
  const nowIso = new Date().toISOString();

  return {
    id,
    ownerId: asString(raw.ownerId, fallbackOwnerId) || fallbackOwnerId,
    carId: asString(raw.carId),
    partTypeName,
    lastChangedDate: asString(raw.lastChangedDate),
    lastChangedOdometer: Math.max(0, Math.round(asNumber(raw.lastChangedOdometer, 0))),
    intervalKm: Math.max(0, Math.round(asNumber(raw.intervalKm, 0))),
    intervalMonths: Math.max(0, Math.round(asNumber(raw.intervalMonths, 0))),
    nextDueDate: asString(raw.nextDueDate),
    nextDueOdometer: Math.max(0, Math.round(asNumber(raw.nextDueOdometer, 0))),
    lastCost: Math.max(0, asNumber(raw.lastCost, 0)),
    workshopName: asString(raw.workshopName),
    notes: asString(raw.notes),
    createdAt: asString(raw.createdAt, nowIso),
    updatedAt: asString(raw.updatedAt, nowIso),
  };
}

function normalizeLog(raw: unknown, fallbackOwnerId: string): MaintenanceLog | null {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id).trim();
  if (!id) return null;
  const nowIso = new Date().toISOString();
  const previousCondition = normalizeOptionalCondition(raw.previousCondition);
  const newCondition = normalizeOptionalCondition(raw.newCondition);

  return {
    id,
    ownerId: asString(raw.ownerId, fallbackOwnerId) || fallbackOwnerId,
    carId: asString(raw.carId),
    carName: asString(raw.carName),
    partId: asString(raw.partId),
    partTypeName: asString(raw.partTypeName, 'تحديث'),
    actionType: normalizeActionType(raw.actionType),
    eventDate: asString(raw.eventDate, nowIso.slice(0, 10)),
    odometer: Math.max(0, Math.round(asNumber(raw.odometer, 0))),
    previousOdometer: Math.max(0, Math.round(asNumber(raw.previousOdometer, 0))),
    intervalKm: Math.max(0, Math.round(asNumber(raw.intervalKm, 0))),
    intervalMonths: Math.max(0, Math.round(asNumber(raw.intervalMonths, 0))),
    nextDueDate: asString(raw.nextDueDate),
    nextDueOdometer: Math.max(0, Math.round(asNumber(raw.nextDueOdometer, 0))),
    cost: Math.max(0, asNumber(raw.cost, 0)),
    workshopName: asString(raw.workshopName),
    notes: asString(raw.notes),
    ...(previousCondition ? { previousCondition } : {}),
    ...(newCondition ? { newCondition } : {}),
    createdAt: asString(raw.createdAt, nowIso),
  };
}

function normalizeCustomPartType(raw: unknown, fallbackOwnerId: string): CustomPartType | null {
  if (!isRecord(raw)) return null;
  const name = asString(raw.name).trim();
  if (!name) return null;
  const nowIso = new Date().toISOString();
  return {
    id: asString(raw.id, `type_${name}`),
    ownerId: asString(raw.ownerId, fallbackOwnerId) || fallbackOwnerId,
    name,
    defaultIntervalKm: Math.max(0, Math.round(asNumber(raw.defaultIntervalKm, 0))),
    defaultIntervalMonths: Math.max(0, Math.round(asNumber(raw.defaultIntervalMonths, 0))),
    createdAt: asString(raw.createdAt, nowIso),
  };
}

function normalizePhotosMap(raw: unknown): Record<string, string> {
  if (!isRecord(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val === 'string' && val.length > 0) {
      result[key] = val;
    }
  }
  return result;
}

function normalizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const clean = item.trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
  }
  return out;
}

function normalizeCustomModels(raw: unknown): Record<string, string[]> {
  if (!isRecord(raw)) return {};
  const out: Record<string, string[]> = {};
  for (const [brand, list] of Object.entries(raw)) {
    const cleanList = normalizeStringArray(list);
    if (cleanList.length > 0) {
      out[brand] = cleanList;
    }
  }
  return out;
}

export function normalizeEmail(email: string): string {
  return String(email ?? '').trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

// Hash password using Web Crypto SHA-256 when available (HTTPS / localhost),
// with a deterministic pure-JS fallback for plain HTTP contexts.
export async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback multi-round FNV-style 64-bit mixing hash (purely local)
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i) ^ round;
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function safeGetItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = safeGetItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      throw new Error('التخزين المحلي غير متاح في هذا المتصفح.');
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error(
        'مساحة التخزين في المتصفح ممتلئة. صدّر نسخة احتياطية أو استخدم صوراً أصغر.',
      );
    }
    throw new Error('تعذر حفظ البيانات على الجهاز.');
  }
}

function readAccounts(): Record<string, StoredAccount> {
  const raw = safeReadJson<unknown>(ACCOUNTS_KEY, {});
  if (!isRecord(raw)) return {};
  const accounts: Record<string, StoredAccount> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    const email = normalizeEmail(asString(value.email, key));
    const salt = asString(value.salt);
    const passwordHash = asString(value.passwordHash);
    if (!email || !salt || !passwordHash) continue;
    accounts[email] = {
      email,
      salt,
      passwordHash,
      createdAt: asString(value.createdAt, new Date().toISOString()),
    };
  }
  return accounts;
}

export function getActiveSessionEmail(): string | null {
  try {
    const session = safeReadJson<unknown>(SESSION_KEY, null);
    if (!isRecord(session) || typeof session.email !== 'string') return null;
    const email = normalizeEmail(session.email);
    if (!email) return null;
    const accounts = readAccounts();
    return accounts[email] ? email : null;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage removal errors
  }
}

export async function registerLocalAccount(emailRaw: string, password: string): Promise<string> {
  const email = normalizeEmail(emailRaw);
  if (!isValidEmail(email)) {
    throw new Error('البريد الإلكتروني غير صحيح.');
  }
  if (password.length < 6) {
    throw new Error('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
  }

  const accounts = readAccounts();
  if (accounts[email]) {
    throw new Error('هذا البريد الإلكتروني مسجل مسبقاً على هذا الجهاز، جرب تسجيل الدخول.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  accounts[email] = {
    email,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  safeWriteJson(ACCOUNTS_KEY, accounts);
  // Create empty isolated data bucket for this new account
  const emptyData = createEmptyAccountData(email);
  saveAccountData(email, emptyData);
  safeWriteJson(SESSION_KEY, { email });
  return email;
}

export async function loginLocalAccount(emailRaw: string, password: string): Promise<string> {
  const email = normalizeEmail(emailRaw);
  if (!isValidEmail(email)) {
    throw new Error('البريد الإلكتروني غير صحيح.');
  }

  const accounts = readAccounts();
  const account = accounts[email];
  if (!account) {
    throw new Error('لا يوجد حساب بهذا البريد الإلكتروني على هذا الجهاز. أنشئ حساباً جديداً.');
  }

  const candidateHash = await hashPassword(password, account.salt);
  if (candidateHash !== account.passwordHash) {
    throw new Error('كلمة المرور غير صحيحة.');
  }

  safeWriteJson(SESSION_KEY, { email });
  return email;
}

export function getRegisteredAccountsCount(): number {
  return Object.keys(readAccounts()).length;
}

export function createEmptyAccountData(email: string): AccountData {
  return {
    version: 1,
    email: normalizeEmail(email),
    cars: [],
    carPhotos: {},
    parts: [],
    customPartTypes: [],
    customBrands: [],
    customModels: {},
    logs: [],
  };
}

function dataKey(email: string): string {
  return `${DATA_PREFIX}${normalizeEmail(email)}`;
}

export function loadAccountData(email: string): AccountData {
  const normalized = normalizeEmail(email);
  if (!normalized) return createEmptyAccountData('');

  const raw = safeReadJson<unknown>(dataKey(normalized), null);
  if (!isRecord(raw)) {
    return createEmptyAccountData(normalized);
  }

  const cars: Car[] = [];
  if (Array.isArray(raw.cars)) {
    for (const entry of raw.cars) {
      const car = normalizeCar(entry, normalized);
      if (car) cars.push(car);
    }
  }

  const parts: Part[] = [];
  if (Array.isArray(raw.parts)) {
    for (const entry of raw.parts) {
      const part = normalizePart(entry, normalized);
      if (part) parts.push(part);
    }
  }

  const customPartTypes: CustomPartType[] = [];
  if (Array.isArray(raw.customPartTypes)) {
    for (const entry of raw.customPartTypes) {
      const ct = normalizeCustomPartType(entry, normalized);
      if (ct) customPartTypes.push(ct);
    }
  }

  const logs: MaintenanceLog[] = [];
  if (Array.isArray(raw.logs)) {
    for (const entry of raw.logs) {
      const log = normalizeLog(entry, normalized);
      if (log) logs.push(log);
    }
  }

  return {
    version: 1,
    email: normalized,
    cars,
    carPhotos: normalizePhotosMap(raw.carPhotos),
    parts,
    customPartTypes,
    customBrands: normalizeStringArray(raw.customBrands),
    customModels: normalizeCustomModels(raw.customModels),
    logs,
  };
}

export function saveAccountData(email: string, data: AccountData): void {
  const normalized = normalizeEmail(email);
  safeWriteJson(dataKey(normalized), {
    version: 1,
    email: normalized,
    cars: Array.isArray(data.cars) ? data.cars : [],
    carPhotos: isRecord(data.carPhotos) ? data.carPhotos : {},
    parts: Array.isArray(data.parts) ? data.parts : [],
    customPartTypes: Array.isArray(data.customPartTypes) ? data.customPartTypes : [],
    customBrands: Array.isArray(data.customBrands) ? data.customBrands : [],
    customModels: isRecord(data.customModels) ? data.customModels : {},
    logs: Array.isArray(data.logs) ? data.logs : [],
  });
}

export function getAccountStorageUsageKb(email: string): number {
  try {
    const raw = safeGetItem(dataKey(email));
    if (!raw) return 0;
    return Math.max(1, Math.round((raw.length * 2) / 1024));
  } catch {
    return 0;
  }
}

export function buildBackupFilename(email: string): string {
  const date = new Date().toISOString().slice(0, 10);
  const prefix = normalizeEmail(email).split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '') || 'account';
  return `car-maintenance-backup-${prefix}-${date}.json`;
}

export function exportAccountBackup(email: string): { filename: string; data: AccountData } {
  const data = loadAccountData(email);
  const payload: AccountData = {
    ...data,
    version: 1,
    email: normalizeEmail(email),
    exportedAt: new Date().toISOString(),
  };
  const filename = buildBackupFilename(email);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { filename, data: payload };
}

export interface ImportSummary {
  carsAdded: number;
  partsAdded: number;
  logsAdded: number;
  typesAdded: number;
  mergedData: AccountData;
}

function newerIso(a?: string, b?: string): boolean {
  const ta = a ? Date.parse(a) : 0;
  const tb = b ? Date.parse(b) : 0;
  return (Number.isFinite(ta) ? ta : 0) > (Number.isFinite(tb) ? tb : 0);
}

// Non-destructive merge: never deletes existing cars, parts, custom types, or logs.
export function importAccountBackupFromText(email: string, jsonText: string): ImportSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف.');
  }

  if (!isRecord(parsed)) {
    throw new Error('تنسيق ملف النسخة الاحتياطية غير مدعوم.');
  }

  if (
    !Array.isArray(parsed.cars) &&
    !Array.isArray(parsed.parts) &&
    !Array.isArray(parsed.logs)
  ) {
    throw new Error('هذا الملف لا يحتوي على بيانات صيانة سيارات صالحة.');
  }

  const normalized = normalizeEmail(email);
  const current = loadAccountData(normalized);

  // Merge Cars (keep newer updatedAt, re-bind ownerId to active account, default missing condition to healthy)
  const carsMap = new Map<string, Car>(current.cars.map((c) => [c.id, c]));
  let carsAdded = 0;
  if (Array.isArray(parsed.cars)) {
    for (const rawCar of parsed.cars) {
      const sanitized = normalizeCar(rawCar, normalized);
      if (!sanitized) continue;
      const existing = carsMap.get(sanitized.id);
      if (!existing) {
        carsMap.set(sanitized.id, sanitized);
        carsAdded += 1;
      } else if (newerIso(sanitized.updatedAt, existing.updatedAt)) {
        carsMap.set(sanitized.id, sanitized);
      }
    }
  }

  // Merge Photos
  const incomingPhotos = normalizePhotosMap(parsed.carPhotos);
  const mergedPhotos: Record<string, string> = { ...current.carPhotos };
  for (const [carId, dataUrl] of Object.entries(incomingPhotos)) {
    if (dataUrl.startsWith('data:image/') && dataUrl.length <= 260000) {
      if (!mergedPhotos[carId]) {
        mergedPhotos[carId] = dataUrl;
      }
    }
  }

  // Merge Parts
  const partsMap = new Map<string, Part>(current.parts.map((p) => [p.id, p]));
  let partsAdded = 0;
  if (Array.isArray(parsed.parts)) {
    for (const rawPart of parsed.parts) {
      const sanitized = normalizePart(rawPart, normalized);
      if (!sanitized) continue;
      const existing = partsMap.get(sanitized.id);
      if (!existing) {
        partsMap.set(sanitized.id, sanitized);
        partsAdded += 1;
      } else if (newerIso(sanitized.updatedAt, existing.updatedAt)) {
        partsMap.set(sanitized.id, sanitized);
      }
    }
  }

  // Merge Custom Part Types (dedupe by name)
  const typeNames = new Set(current.customPartTypes.map((t) => t.name));
  const mergedTypes = [...current.customPartTypes];
  let typesAdded = 0;
  if (Array.isArray(parsed.customPartTypes)) {
    for (const rawCt of parsed.customPartTypes) {
      const sanitized = normalizeCustomPartType(rawCt, normalized);
      if (!sanitized) continue;
      if (!typeNames.has(sanitized.name)) {
        typeNames.add(sanitized.name);
        mergedTypes.push(sanitized);
        typesAdded += 1;
      }
    }
  }

  // Merge Immutable Logs (append-only, dedupe by id)
  const logsMap = new Map<string, MaintenanceLog>(current.logs.map((l) => [l.id, l]));
  let logsAdded = 0;
  if (Array.isArray(parsed.logs)) {
    for (const rawLog of parsed.logs) {
      const sanitized = normalizeLog(rawLog, normalized);
      if (!sanitized) continue;
      if (!logsMap.has(sanitized.id)) {
        logsMap.set(sanitized.id, sanitized);
        logsAdded += 1;
      }
    }
  }

  // Merge Custom Brands & Models (non-destructive)
  const mergedBrandsSet = new Set<string>(current.customBrands ?? []);
  for (const b of normalizeStringArray(parsed.customBrands)) {
    mergedBrandsSet.add(b);
  }
  const mergedModels: Record<string, string[]> = { ...(current.customModels ?? {}) };
  for (const [brandKey, list] of Object.entries(normalizeCustomModels(parsed.customModels))) {
    const set = new Set<string>(mergedModels[brandKey] ?? []);
    for (const m of list) set.add(m);
    mergedModels[brandKey] = Array.from(set);
  }

  const mergedData: AccountData = {
    version: 1,
    email: normalized,
    cars: Array.from(carsMap.values()),
    carPhotos: mergedPhotos,
    parts: Array.from(partsMap.values()),
    customPartTypes: mergedTypes,
    customBrands: Array.from(mergedBrandsSet),
    customModels: mergedModels,
    logs: Array.from(logsMap.values()),
  };

  saveAccountData(normalized, mergedData);

  return {
    carsAdded,
    partsAdded,
    logsAdded,
    typesAdded,
    mergedData,
  };
}
