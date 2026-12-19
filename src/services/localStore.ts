import type {
  AccountData,
  Car,
  CustomPartType,
  MaintenanceLog,
  Part,
} from '../types';

const ACCOUNTS_KEY = 'car_maint_accounts_v1';
const SESSION_KEY = 'car_maint_session_v1';
const DATA_PREFIX = 'car_maint_data_v1::';

interface StoredAccount {
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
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

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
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
  return safeReadJson<Record<string, StoredAccount>>(ACCOUNTS_KEY, {});
}

export function getActiveSessionEmail(): string | null {
  const session = safeReadJson<{ email?: string } | null>(SESSION_KEY, null);
  if (!session || typeof session.email !== 'string') return null;
  const email = normalizeEmail(session.email);
  if (!email) return null;
  const accounts = readAccounts();
  return accounts[email] ? email : null;
}

export function clearActiveSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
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
  const raw = safeReadJson<Partial<AccountData> | null>(dataKey(normalized), null);
  if (!raw || typeof raw !== 'object') {
    return createEmptyAccountData(normalized);
  }
  return {
    version: 1,
    email: normalized,
    cars: Array.isArray(raw.cars) ? raw.cars : [],
    carPhotos: raw.carPhotos && typeof raw.carPhotos === 'object' ? raw.carPhotos : {},
    parts: Array.isArray(raw.parts) ? raw.parts : [],
    customPartTypes: Array.isArray(raw.customPartTypes) ? raw.customPartTypes : [],
    customBrands: Array.isArray(raw.customBrands) ? raw.customBrands : [],
    customModels:
      raw.customModels && typeof raw.customModels === 'object' && !Array.isArray(raw.customModels)
        ? raw.customModels
        : {},
    logs: Array.isArray(raw.logs) ? raw.logs : [],
  };
}

export function saveAccountData(email: string, data: AccountData): void {
  const normalized = normalizeEmail(email);
  safeWriteJson(dataKey(normalized), {
    version: 1,
    email: normalized,
    cars: data.cars,
    carPhotos: data.carPhotos,
    parts: data.parts,
    customPartTypes: data.customPartTypes,
    customBrands: data.customBrands ?? [],
    customModels: data.customModels ?? {},
    logs: data.logs,
  });
}

export function getAccountStorageUsageKb(email: string): number {
  try {
    const raw = window.localStorage.getItem(dataKey(email));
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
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

  const incomingCars = Array.isArray(parsed.cars) ? (parsed.cars as Car[]) : [];
  const incomingParts = Array.isArray(parsed.parts) ? (parsed.parts as Part[]) : [];
  const incomingLogs = Array.isArray(parsed.logs) ? (parsed.logs as MaintenanceLog[]) : [];
  const incomingTypes = Array.isArray(parsed.customPartTypes)
    ? (parsed.customPartTypes as CustomPartType[])
    : [];
  const incomingPhotos = isRecord(parsed.carPhotos)
    ? (parsed.carPhotos as Record<string, string>)
    : {};

  if (
    !Array.isArray(parsed.cars) &&
    !Array.isArray(parsed.parts) &&
    !Array.isArray(parsed.logs)
  ) {
    throw new Error('هذا الملف لا يحتوي على بيانات صيانة سيارات صالحة.');
  }

  const normalized = normalizeEmail(email);
  const current = loadAccountData(normalized);

  // Merge Cars (keep newer updatedAt, re-bind ownerId to active account)
  const carsMap = new Map<string, Car>(current.cars.map((c) => [c.id, c]));
  let carsAdded = 0;
  for (const car of incomingCars) {
    if (!car || typeof car.id !== 'string' || typeof car.name !== 'string') continue;
    const sanitized: Car = { ...car, ownerId: normalized };
    const existing = carsMap.get(car.id);
    if (!existing) {
      carsMap.set(car.id, sanitized);
      carsAdded += 1;
    } else if (newerIso(sanitized.updatedAt, existing.updatedAt)) {
      carsMap.set(car.id, sanitized);
    }
  }

  // Merge Photos
  const mergedPhotos: Record<string, string> = { ...current.carPhotos };
  for (const [carId, dataUrl] of Object.entries(incomingPhotos)) {
    if (
      typeof dataUrl === 'string' &&
      dataUrl.startsWith('data:image/') &&
      dataUrl.length <= 260000
    ) {
      if (!mergedPhotos[carId]) {
        mergedPhotos[carId] = dataUrl;
      }
    }
  }

  // Merge Parts
  const partsMap = new Map<string, Part>(current.parts.map((p) => [p.id, p]));
  let partsAdded = 0;
  for (const part of incomingParts) {
    if (!part || typeof part.id !== 'string' || typeof part.partTypeName !== 'string') continue;
    const sanitized: Part = { ...part, ownerId: normalized };
    const existing = partsMap.get(part.id);
    if (!existing) {
      partsMap.set(part.id, sanitized);
      partsAdded += 1;
    } else if (newerIso(sanitized.updatedAt, existing.updatedAt)) {
      partsMap.set(part.id, sanitized);
    }
  }

  // Merge Custom Part Types (dedupe by name)
  const typeNames = new Set(current.customPartTypes.map((t) => t.name));
  const mergedTypes = [...current.customPartTypes];
  let typesAdded = 0;
  for (const ct of incomingTypes) {
    if (!ct || typeof ct.name !== 'string' || !ct.name.trim()) continue;
    if (!typeNames.has(ct.name)) {
      typeNames.add(ct.name);
      mergedTypes.push({ ...ct, ownerId: normalized });
      typesAdded += 1;
    }
  }

  // Merge Immutable Logs (append-only, dedupe by id)
  const logsMap = new Map<string, MaintenanceLog>(current.logs.map((l) => [l.id, l]));
  let logsAdded = 0;
  for (const log of incomingLogs) {
    if (!log || typeof log.id !== 'string' || typeof log.partTypeName !== 'string') continue;
    if (!logsMap.has(log.id)) {
      logsMap.set(log.id, { ...log, ownerId: normalized });
      logsAdded += 1;
    }
  }

  // Merge Custom Brands & Models (non-destructive)
  const mergedBrandsSet = new Set<string>(current.customBrands ?? []);
  if (Array.isArray(parsed.customBrands)) {
    for (const b of parsed.customBrands) {
      if (typeof b === 'string' && b.trim()) mergedBrandsSet.add(b.trim());
    }
  }
  const mergedModels: Record<string, string[]> = { ...(current.customModels ?? {}) };
  if (isRecord(parsed.customModels)) {
    for (const [brandKey, list] of Object.entries(parsed.customModels)) {
      if (!Array.isArray(list)) continue;
      const set = new Set<string>(mergedModels[brandKey] ?? []);
      for (const m of list) {
        if (typeof m === 'string' && m.trim()) set.add(m.trim());
      }
      mergedModels[brandKey] = Array.from(set);
    }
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
