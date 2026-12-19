export type MaintenanceStatus = 'overdue' | 'soon' | 'healthy';

export type CarCondition = 'healthy' | 'broken' | 'workshop' | 'maintenance';

export type LogActionType =
  | 'part_added'
  | 'part_replaced'
  | 'part_updated'
  | 'odometer_updated'
  | 'car_added'
  | 'car_updated'
  | 'car_status_changed';

export interface Car {
  id: string;
  ownerId: string;
  name: string;
  brand?: string;
  modelName?: string;
  model: string;
  year: number;
  plateNumber: string;
  currentOdometer: number;
  condition?: CarCondition;
  hasPhoto: boolean;
  autoPhotoUrl?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Part {
  id: string;
  ownerId: string;
  carId: string;
  partTypeName: string;
  lastChangedDate: string;
  lastChangedOdometer: number;
  intervalKm: number;
  intervalMonths: number;
  nextDueDate: string;
  nextDueOdometer: number;
  lastCost: number;
  workshopName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceLog {
  id: string;
  ownerId: string;
  carId: string;
  carName: string;
  partId: string;
  partTypeName: string;
  actionType: LogActionType;
  eventDate: string;
  odometer: number;
  previousOdometer: number;
  intervalKm: number;
  intervalMonths: number;
  nextDueDate: string;
  nextDueOdometer: number;
  cost: number;
  workshopName: string;
  notes: string;
  previousCondition?: CarCondition;
  newCondition?: CarCondition;
  createdAt: string;
}

export interface CustomPartType {
  id: string;
  ownerId: string;
  name: string;
  defaultIntervalKm: number;
  defaultIntervalMonths: number;
  createdAt: string;
}

export interface AccountData {
  version: number;
  email: string;
  cars: Car[];
  carPhotos: Record<string, string>;
  parts: Part[];
  customPartTypes: CustomPartType[];
  customBrands?: string[];
  customModels?: Record<string, string[]>;
  logs: MaintenanceLog[];
  exportedAt?: string;
}

export interface PresetPartType {
  name: string;
  defaultIntervalKm: number;
  defaultIntervalMonths: number;
}

export const PRESET_PART_TYPES: PresetPartType[] = [
  { name: 'زيت المكينة', defaultIntervalKm: 10000, defaultIntervalMonths: 6 },
  { name: 'فلتر زيت', defaultIntervalKm: 10000, defaultIntervalMonths: 6 },
  { name: 'فلتر هواء', defaultIntervalKm: 20000, defaultIntervalMonths: 12 },
  { name: 'فلتر مكيف', defaultIntervalKm: 20000, defaultIntervalMonths: 12 },
  { name: 'أقمشة فرامل', defaultIntervalKm: 40000, defaultIntervalMonths: 24 },
  { name: 'كفرات', defaultIntervalKm: 60000, defaultIntervalMonths: 36 },
  { name: 'بطارية', defaultIntervalKm: 0, defaultIntervalMonths: 24 },
  { name: 'بواجي', defaultIntervalKm: 60000, defaultIntervalMonths: 36 },
  { name: 'سير المكينة', defaultIntervalKm: 80000, defaultIntervalMonths: 48 },
  { name: 'مساحات', defaultIntervalKm: 0, defaultIntervalMonths: 12 },
  { name: 'موية راديتر', defaultIntervalKm: 60000, defaultIntervalMonths: 36 },
  { name: 'زيت قير', defaultIntervalKm: 60000, defaultIntervalMonths: 36 },
  { name: 'زيت فرامل', defaultIntervalKm: 40000, defaultIntervalMonths: 24 },
];

export const ACTION_TYPE_LABELS: Record<LogActionType, string> = {
  part_added: 'إضافة قطعة',
  part_replaced: 'تغيير قطعة',
  part_updated: 'تعديل قطعة',
  odometer_updated: 'تحديث العداد',
  car_added: 'إضافة سيارة',
  car_updated: 'تعديل سيارة',
  car_status_changed: 'تغيير حالة السيارة',
};

export const STATUS_LABELS: Record<MaintenanceStatus, string> = {
  overdue: 'متأخرة',
  soon: 'قريبة',
  healthy: 'سليمة',
};

export const CAR_CONDITIONS: CarCondition[] = ['healthy', 'broken', 'workshop', 'maintenance'];

export const CAR_CONDITION_LABELS: Record<CarCondition, string> = {
  healthy: 'سليمة',
  broken: 'عطلان',
  workshop: 'في الورشة',
  maintenance: 'تحت الصيانة',
};

export const FIELD_LIMITS = {
  carName: 80,
  carModel: 80,
  plateNumber: 30,
  partTypeName: 80,
  workshopName: 100,
  notes: 500,
  maxPhotoDataUrlLength: 250000,
  maxOdometer: 5000000,
  maxIntervalKm: 1000000,
  maxIntervalMonths: 240,
  maxCost: 1000000,
  minYear: 1950,
  maxYear: 2100,
} as const;
