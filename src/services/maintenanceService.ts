import {
  FIELD_LIMITS,
  type AccountData,
  type Car,
  type LogActionType,
  type MaintenanceLog,
  type Part,
} from '../types';
import {
  addMonthsToIsoDate,
  calculateNextDueOdometer,
  clampNumber,
  clampString,
  getTodayIso,
  isValidIsoDate,
  makeSafeId,
} from '../utils/maintenance';
import { loadAccountData, saveAccountData } from './localStore';

export interface SaveCarInput {
  ownerId: string;
  name: string;
  model: string;
  year: number;
  plateNumber: string;
  currentOdometer: number;
  notes: string;
  photoDataUrl?: string | null;
  existingCar?: Car | null;
}

export function saveCar(input: SaveCarInput): { carId: string; data: AccountData } {
  const isEdit = Boolean(input.existingCar);
  const carId = input.existingCar ? input.existingCar.id : makeSafeId('car');
  const logId = makeSafeId('log');
  const today = getTodayIso();
  const nowIso = new Date().toISOString();

  const name = clampString(input.name, FIELD_LIMITS.carName);
  const model = clampString(input.model, FIELD_LIMITS.carModel);
  const year = Math.round(clampNumber(input.year, FIELD_LIMITS.minYear, FIELD_LIMITS.maxYear));
  const plateNumber = clampString(input.plateNumber, FIELD_LIMITS.plateNumber);
  const currentOdometer = Math.round(clampNumber(input.currentOdometer, 0, FIELD_LIMITS.maxOdometer));
  const notes = clampString(input.notes, FIELD_LIMITS.notes);
  const hasNewPhoto = Boolean(
    input.photoDataUrl && input.photoDataUrl.length <= FIELD_LIMITS.maxPhotoDataUrlLength,
  );

  if (!name || !model) {
    throw new Error('يرجى إدخال اسم السيارة والموديل.');
  }

  const data = loadAccountData(input.ownerId);
  const hasPhoto = hasNewPhoto || Boolean(input.existingCar?.hasPhoto) || Boolean(data.carPhotos[carId]);

  const carRecord: Car = {
    id: carId,
    ownerId: input.ownerId,
    name,
    model,
    year,
    plateNumber,
    currentOdometer,
    hasPhoto,
    notes,
    createdAt: input.existingCar?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  const cars = isEdit
    ? data.cars.map((c) => (c.id === carId ? carRecord : c))
    : [carRecord, ...data.cars];

  const carPhotos = { ...data.carPhotos };
  if (hasNewPhoto && input.photoDataUrl) {
    carPhotos[carId] = input.photoDataUrl;
  }

  const actionType: LogActionType = isEdit ? 'car_updated' : 'car_added';
  const logEntry: MaintenanceLog = {
    id: logId,
    ownerId: input.ownerId,
    carId,
    carName: name,
    partId: '',
    partTypeName: isEdit ? 'تعديل بيانات السيارة' : 'إضافة سيارة جديدة',
    actionType,
    eventDate: today,
    odometer: currentOdometer,
    previousOdometer: input.existingCar ? input.existingCar.currentOdometer : currentOdometer,
    intervalKm: 0,
    intervalMonths: 0,
    nextDueDate: '',
    nextDueOdometer: 0,
    cost: 0,
    workshopName: '',
    notes: notes || (isEdit ? `تم تحديث بيانات ${name}` : `تمت إضافة السيارة ${name} (${year})`),
    createdAt: nowIso,
  };

  const nextData: AccountData = {
    ...data,
    cars,
    carPhotos,
    logs: [logEntry, ...data.logs],
  };

  saveAccountData(input.ownerId, nextData);
  return { carId, data: nextData };
}

export function updateCarOdometer(
  ownerId: string,
  car: Car,
  newOdometerRaw: number,
  noteRaw = '',
): AccountData {
  const newOdometer = Math.round(clampNumber(newOdometerRaw, 0, FIELD_LIMITS.maxOdometer));
  const notes = clampString(noteRaw, FIELD_LIMITS.notes);
  const logId = makeSafeId('log');
  const today = getTodayIso();
  const nowIso = new Date().toISOString();

  const data = loadAccountData(ownerId);
  const cars = data.cars.map((c) =>
    c.id === car.id ? { ...c, currentOdometer: newOdometer, updatedAt: nowIso } : c,
  );

  const logEntry: MaintenanceLog = {
    id: logId,
    ownerId,
    carId: car.id,
    carName: clampString(car.name, FIELD_LIMITS.carName),
    partId: '',
    partTypeName: 'تحديث العداد',
    actionType: 'odometer_updated',
    eventDate: today,
    odometer: newOdometer,
    previousOdometer: car.currentOdometer,
    intervalKm: 0,
    intervalMonths: 0,
    nextDueDate: '',
    nextDueOdometer: 0,
    cost: 0,
    workshopName: '',
    notes: notes || `تم تحديث العداد من ${car.currentOdometer} إلى ${newOdometer} كم`,
    createdAt: nowIso,
  };

  const nextData: AccountData = {
    ...data,
    cars,
    logs: [logEntry, ...data.logs],
  };

  saveAccountData(ownerId, nextData);
  return nextData;
}

export interface SavePartInput {
  ownerId: string;
  car: Car;
  partTypeName: string;
  lastChangedDate: string;
  lastChangedOdometer: number;
  intervalKm: number;
  intervalMonths: number;
  cost: number;
  workshopName: string;
  notes: string;
  mode: 'add' | 'replace' | 'edit';
  existingPart?: Part | null;
  saveAsCustomType?: boolean;
  updateCarOdometerIfHigher?: boolean;
}

export function savePart(input: SavePartInput): { partId: string; data: AccountData } {
  const partTypeName = clampString(input.partTypeName, FIELD_LIMITS.partTypeName);
  if (!partTypeName) {
    throw new Error('يرجى تحديد نوع القطعة.');
  }

  const lastChangedDate = isValidIsoDate(input.lastChangedDate)
    ? input.lastChangedDate
    : getTodayIso();
  const lastChangedOdometer = Math.round(
    clampNumber(input.lastChangedOdometer, 0, FIELD_LIMITS.maxOdometer),
  );
  const intervalKm = Math.round(clampNumber(input.intervalKm, 0, FIELD_LIMITS.maxIntervalKm));
  const intervalMonths = Math.round(
    clampNumber(input.intervalMonths, 0, FIELD_LIMITS.maxIntervalMonths),
  );
  const lastCost = clampNumber(input.cost, 0, FIELD_LIMITS.maxCost);
  const workshopName = clampString(input.workshopName, FIELD_LIMITS.workshopName);
  const notes = clampString(input.notes, FIELD_LIMITS.notes);

  const nextDueDate = intervalMonths > 0 ? addMonthsToIsoDate(lastChangedDate, intervalMonths) : '';
  const nextDueOdometer = calculateNextDueOdometer(lastChangedOdometer, intervalKm);

  const isExisting = Boolean(
    input.existingPart && (input.mode === 'replace' || input.mode === 'edit'),
  );
  const partId = isExisting && input.existingPart ? input.existingPart.id : makeSafeId('part');
  const logId = makeSafeId('log');
  const nowIso = new Date().toISOString();

  const data = loadAccountData(input.ownerId);

  const partRecord: Part = {
    id: partId,
    ownerId: input.ownerId,
    carId: input.car.id,
    partTypeName,
    lastChangedDate,
    lastChangedOdometer,
    intervalKm,
    intervalMonths,
    nextDueDate,
    nextDueOdometer,
    lastCost,
    workshopName,
    notes,
    createdAt: isExisting && input.existingPart ? input.existingPart.createdAt : nowIso,
    updatedAt: nowIso,
  };

  const parts = isExisting
    ? data.parts.map((p) => (p.id === partId ? partRecord : p))
    : [partRecord, ...data.parts];

  const customPartTypes = [...data.customPartTypes];
  if (input.saveAsCustomType && !customPartTypes.some((t) => t.name === partTypeName)) {
    customPartTypes.push({
      id: makeSafeId('type'),
      ownerId: input.ownerId,
      name: partTypeName,
      defaultIntervalKm: intervalKm,
      defaultIntervalMonths: intervalMonths,
      createdAt: nowIso,
    });
  }

  const cars =
    input.updateCarOdometerIfHigher && lastChangedOdometer > input.car.currentOdometer
      ? data.cars.map((c) =>
          c.id === input.car.id
            ? { ...c, currentOdometer: lastChangedOdometer, updatedAt: nowIso }
            : c,
        )
      : data.cars;

  const actionType: LogActionType =
    input.mode === 'add'
      ? 'part_added'
      : input.mode === 'replace'
        ? 'part_replaced'
        : 'part_updated';

  const logEntry: MaintenanceLog = {
    id: logId,
    ownerId: input.ownerId,
    carId: input.car.id,
    carName: clampString(input.car.name, FIELD_LIMITS.carName),
    partId,
    partTypeName,
    actionType,
    eventDate: lastChangedDate,
    odometer: lastChangedOdometer,
    previousOdometer: input.existingPart
      ? input.existingPart.lastChangedOdometer
      : input.car.currentOdometer,
    intervalKm,
    intervalMonths,
    nextDueDate,
    nextDueOdometer,
    cost: lastCost,
    workshopName,
    notes,
    createdAt: nowIso,
  };

  const nextData: AccountData = {
    ...data,
    cars,
    parts,
    customPartTypes,
    logs: [logEntry, ...data.logs],
  };

  saveAccountData(input.ownerId, nextData);
  return { partId, data: nextData };
}
