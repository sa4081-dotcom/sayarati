import { useMemo } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, Clock, RotateCcw } from 'lucide-react';
import type { Car, Part } from '../types';
import {
  evaluatePartStatus,
  formatDateAr,
  formatKm,
} from '../utils/maintenance';
import { StatusLabel } from './StatusLabel';

interface AlertsViewProps {
  cars: Car[];
  parts: Part[];
  onOpenCar: (carId: string) => void;
  onReplacePart: (car: Car, part: Part) => void;
}

export function AlertsView({ cars, parts, onOpenCar, onReplacePart }: AlertsViewProps) {
  const { overdue, soon } = useMemo(() => {
    const carMap = new Map(cars.map((c) => [c.id, c]));
    const overdueList: { car: Car; part: Part; reason: string; remainingKm: number | null; remainingDays: number | null }[] = [];
    const soonList: { car: Car; part: Part; reason: string; remainingKm: number | null; remainingDays: number | null }[] = [];

    for (const part of parts) {
      const car = carMap.get(part.carId);
      if (!car) continue;
      const evalResult = evaluatePartStatus(part, car.currentOdometer);
      const item = {
        car,
        part,
        reason: evalResult.reasonText,
        remainingKm: evalResult.remainingKm,
        remainingDays: evalResult.remainingDays,
      };
      if (evalResult.status === 'overdue') overdueList.push(item);
      else if (evalResult.status === 'soon') soonList.push(item);
    }

    overdueList.sort((a, b) => (a.remainingKm ?? 999999) - (b.remainingKm ?? 999999));
    soonList.sort((a, b) => (a.remainingKm ?? 999999) - (b.remainingKm ?? 999999));

    return { overdue: overdueList, soon: soonList };
  }, [cars, parts]);

  const totalAlerts = overdue.length + soon.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">التنبيهات</h1>
        <p className="mt-1 text-sm text-slate-600">
          تظهر الصيانات تلقائياً قبل 1,000 كم أو قبل 7 أيام من موعدها، وبالأحمر عند التأخر.
        </p>
      </div>

      {totalAlerts === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-emerald-900">كل سياراتك في حالة سليمة</h2>
          <p className="mt-1 text-sm text-emerald-800/80">
            لا توجد صيانات متأخرة أو قريبة الموعد حالياً.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overdue Section */}
          {overdue.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertCircle className="h-5 w-5" />
                <h2 className="text-base font-bold">
                  صيانات متأخرة <span className="tabular-nums">({overdue.length})</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {overdue.map(({ car, part, reason }) => (
                  <article
                    key={part.id}
                    className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-slate-900">{part.partTypeName}</h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">{car.name}</p>
                      </div>
                      <StatusLabel status="overdue" text="متأخرة" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-rose-700">{reason}</p>
                    <div className="tabular-nums mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span>عداد السيارة: {formatKm(car.currentOdometer)}</span>
                      {part.nextDueOdometer > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>الموعد: {formatKm(part.nextDueOdometer)}</span>
                        </>
                      )}
                      {part.nextDueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>التاريخ: {formatDateAr(part.nextDueDate)}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onReplacePart(car, part)}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-700 px-3 text-xs font-semibold text-white transition hover:bg-rose-800"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>تسجيل التغيير الآن</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCar(car.id)}
                        className="inline-flex h-11 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                      >
                        <span>السيارة</span>
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Soon Section */}
          {soon.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-amber-700">
                <Clock className="h-5 w-5" />
                <h2 className="text-base font-bold">
                  صيانات قادمة قريباً <span className="tabular-nums">({soon.length})</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {soon.map(({ car, part, reason }) => (
                  <article
                    key={part.id}
                    className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-slate-900">{part.partTypeName}</h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">{car.name}</p>
                      </div>
                      <StatusLabel status="soon" text="قريبة" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-amber-800">{reason}</p>
                    <div className="tabular-nums mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span>عداد السيارة: {formatKm(car.currentOdometer)}</span>
                      {part.nextDueOdometer > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>الموعد: {formatKm(part.nextDueOdometer)}</span>
                        </>
                      )}
                      {part.nextDueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>التاريخ: {formatDateAr(part.nextDueDate)}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onReplacePart(car, part)}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>تسجيل تغيير جديد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenCar(car.id)}
                        className="inline-flex h-11 items-center justify-center gap-1 rounded-xl border border-amber-200 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                      >
                        <span>السيارة</span>
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
