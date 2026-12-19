import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Edit3,
  Gauge,
  History,
  Plus,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import {
  ACTION_TYPE_LABELS,
  type Car,
  type CarCondition,
  type MaintenanceLog,
  type MaintenanceStatus,
  type Part,
} from '../types';
import {
  getFallbackImageForCar,
  resolveCarDisplayImage,
} from '../data/carCatalog';
import {
  evaluatePartStatus,
  formatCurrency,
  formatDateAr,
  formatKm,
  toTimestampMs,
} from '../utils/maintenance';
import {
  CAR_CONDITION_STYLES,
  CarConditionBadge,
  CarConditionQuickPicker,
  formatDateTimeAr,
  getCarCondition,
} from './CarConditionBadge';
import { ModalSheet } from './ModalSheet';
import { StatusLabel } from './StatusLabel';

interface CarDetailViewProps {
  car: Car;
  photoUrl: string | null;
  parts: Part[];
  logs: MaintenanceLog[];
  onBack: () => void;
  onEditCar: () => void;
  onUpdateOdometer: () => void;
  onChangeCondition: (next: CarCondition) => void;
  onAddPart: () => void;
  onReplacePart: (part: Part) => void;
  onEditPart: (part: Part) => void;
}

export function CarDetailView({
  car,
  photoUrl,
  parts,
  logs,
  onBack,
  onEditCar,
  onUpdateOdometer,
  onChangeCondition,
  onAddPart,
  onReplacePart,
  onEditPart,
}: CarDetailViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | MaintenanceStatus>('all');
  const [historyPart, setHistoryPart] = useState<Part | null>(null);
  const [showStatusLogs, setShowStatusLogs] = useState(false);

  const carCondition = getCarCondition(car);
  const condStyle = CAR_CONDITION_STYLES[carCondition];

  const statusLogs = useMemo(() => {
    return logs
      .filter((l) => l.carId === car.id && l.actionType === 'car_status_changed')
      .sort((a, b) => toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt));
  }, [logs, car.id]);

  const latestStatusLog = statusLogs[0] ?? null;

  const evaluatedParts = useMemo(() => {
    const rank: Record<MaintenanceStatus, number> = { overdue: 0, soon: 1, healthy: 2 };
    return parts
      .map((part) => ({
        part,
        evalResult: evaluatePartStatus(part, car.currentOdometer),
      }))
      .sort((a, b) => rank[a.evalResult.status] - rank[b.evalResult.status]);
  }, [parts, car.currentOdometer]);

  const counts = useMemo(() => {
    return evaluatedParts.reduce(
      (acc, item) => {
        acc[item.evalResult.status] += 1;
        return acc;
      },
      { overdue: 0, soon: 0, healthy: 0 },
    );
  }, [evaluatedParts]);

  const filteredParts = useMemo(() => {
    if (statusFilter === 'all') return evaluatedParts;
    return evaluatedParts.filter((item) => item.evalResult.status === statusFilter);
  }, [evaluatedParts, statusFilter]);

  const partLogs = useMemo(() => {
    if (!historyPart) return [];
    return logs
      .filter((l) => l.carId === car.id && l.partId === historyPart.id)
      .sort((a, b) => {
        if (b.eventDate !== a.eventDate) return b.eventDate.localeCompare(a.eventDate);
        return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
      });
  }, [logs, car.id, historyPart]);

  return (
    <div className="space-y-6">
      {/* Back bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة للسيارات</span>
        </button>

        <button
          type="button"
          onClick={onEditCar}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          <Edit3 className="h-4 w-4" />
          <span>تعديل البيانات</span>
        </button>
      </div>

      {/* Large Prominent Car Condition Banner at Top */}
      <section className={`overflow-hidden rounded-2xl border-2 p-4 sm:p-5 ${condStyle.bannerBg} ${condStyle.bannerBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-sm font-bold ${condStyle.bannerText}`}>حالة السيارة الآن:</span>
            <CarConditionBadge condition={carCondition} size="lg" solid />
          </div>
          <button
            type="button"
            onClick={() => setShowStatusLogs(true)}
            className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/80 bg-white/90 px-3 text-xs font-bold text-slate-800 transition hover:bg-white"
          >
            <History className="h-4 w-4" />
            <span>سجل الحالات ({statusLogs.length})</span>
          </button>
        </div>

        {latestStatusLog && (
          <div className={`mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium ${condStyle.bannerText}`}>
            <span>آخر تغيير:</span>
            {latestStatusLog.previousCondition && latestStatusLog.newCondition ? (
              <span className="inline-flex items-center gap-1.5">
                <CarConditionBadge condition={latestStatusLog.previousCondition} size="sm" />
                <span aria-hidden="true">←</span>
                <CarConditionBadge condition={latestStatusLog.newCondition} size="sm" />
              </span>
            ) : (
              <span>{latestStatusLog.notes}</span>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums opacity-85">
              {formatDateTimeAr(latestStatusLog.createdAt)}
            </span>
          </div>
        )}

        <div className="mt-4">
          <p className={`mb-2 text-xs font-semibold ${condStyle.bannerText}`}>
            تغيير حالة السيارة بضغطة واحدة:
          </p>
          <CarConditionQuickPicker value={carCondition} onChange={onChangeCondition} />
        </div>
      </section>

      {/* Car Header Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="relative h-48 bg-slate-100 lg:col-span-5 lg:h-full lg:min-h-[220px]">
            <img
              key={resolveCarDisplayImage(car, photoUrl)}
              src={resolveCarDisplayImage(car, photoUrl)}
              alt={car.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.fallbackApplied) return;
                img.dataset.fallbackApplied = '1';
                img.src = getFallbackImageForCar(car);
              }}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-7">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{car.name}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
                <span>{car.model}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{car.year}</span>
                {car.plateNumber && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>لوحة {car.plateNumber}</span>
                  </>
                )}
              </div>
              {car.notes && <p className="mt-2.5 text-sm text-slate-600">{car.notes}</p>}
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">العداد الحالي</p>
                <p className="tabular-nums mt-0.5 text-2xl font-bold text-slate-900">
                  {formatKm(car.currentOdometer)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:flex">
                <button
                  type="button"
                  onClick={onUpdateOdometer}
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 active:scale-[0.98]"
                >
                  <Gauge className="h-4 w-4" />
                  <span>تحديث العداد</span>
                </button>
                <button
                  type="button"
                  onClick={onAddPart}
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة قطعة</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Summary Status Strip */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'overdue' ? 'all' : 'overdue')}
          className={`rounded-2xl border p-4 text-right transition ${
            statusFilter === 'overdue'
              ? 'border-rose-400 bg-rose-50'
              : 'border-rose-200/80 bg-rose-50/50 hover:bg-rose-50'
          }`}
        >
          <p className="tabular-nums text-2xl font-bold text-rose-700">{counts.overdue}</p>
          <p className="mt-1 text-xs font-semibold text-rose-800">صيانات متأخرة</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'soon' ? 'all' : 'soon')}
          className={`rounded-2xl border p-4 text-right transition ${
            statusFilter === 'soon'
              ? 'border-amber-400 bg-amber-50'
              : 'border-amber-200/80 bg-amber-50/50 hover:bg-amber-50'
          }`}
        >
          <p className="tabular-nums text-2xl font-bold text-amber-700">{counts.soon}</p>
          <p className="mt-1 text-xs font-semibold text-amber-800">قادمة قريباً</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'healthy' ? 'all' : 'healthy')}
          className={`rounded-2xl border p-4 text-right transition ${
            statusFilter === 'healthy'
              ? 'border-emerald-400 bg-emerald-50'
              : 'border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-50'
          }`}
        >
          <p className="tabular-nums text-2xl font-bold text-emerald-700">{counts.healthy}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-800">صيانات سليمة</p>
        </button>
      </div>

      {/* Parts Header + Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          القطع الاستهلاكية <span className="tabular-nums text-slate-500">({parts.length})</span>
        </h2>

        {parts.length > 0 && (
          <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1">
            {(
              [
                ['all', 'الكل'],
                ['overdue', 'متأخرة'],
                ['soon', 'قريبة'],
                ['healthy', 'سليمة'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`h-9 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition ${
                  statusFilter === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Parts Cards */}
      {parts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Wrench className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">لا توجد قطع مضافة لهذه السيارة</h3>
          <p className="mt-1 text-sm text-slate-500">
            أضف زيت المكينة أو الفرامل أو أي قطعة استهلاكية لمتابعة مواعيد تغييرها تلقائياً.
          </p>
          <button
            type="button"
            onClick={onAddPart}
            className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة أول قطعة</span>
          </button>
        </div>
      ) : filteredParts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-600">لا توجد قطع ضمن هذه الحالة حالياً.</p>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="mt-3 text-sm font-semibold text-slate-900 underline underline-offset-4"
          >
            عرض كل القطع
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredParts.map(({ part, evalResult }) => {
            const cardTint =
              evalResult.status === 'overdue'
                ? 'border-rose-200 bg-white'
                : evalResult.status === 'soon'
                  ? 'border-amber-200 bg-white'
                  : 'border-slate-200 bg-white';
            const barColor =
              evalResult.status === 'overdue'
                ? 'bg-rose-600'
                : evalResult.status === 'soon'
                  ? 'bg-amber-500'
                  : 'bg-emerald-600';

            return (
              <article key={part.id} className={`flex flex-col rounded-2xl border p-5 ${cardTint}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-slate-900">{part.partTypeName}</h3>
                    <p className="mt-1 text-xs font-medium text-slate-500">{evalResult.reasonText}</p>
                  </div>
                  <StatusLabel status={evalResult.status} />
                </div>

                {/* Progress Bar for KM */}
                {evalResult.kmProgress !== null && (
                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.min(100, evalResult.kmProgress)}%` }}
                      />
                    </div>
                  </div>
                )}

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <dt className="text-slate-500">آخر تغيير</dt>
                    <dd className="tabular-nums mt-0.5 font-semibold text-slate-900">
                      {formatDateAr(part.lastChangedDate)} · {formatKm(part.lastChangedOdometer)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">مدة التغيير</dt>
                    <dd className="tabular-nums mt-0.5 font-semibold text-slate-900">
                      {[
                        part.intervalKm > 0 ? `كل ${formatKm(part.intervalKm)}` : '',
                        part.intervalMonths > 0 ? `كل ${part.intervalMonths} شهر` : '',
                      ]
                        .filter(Boolean)
                        .join(' أو ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">التغيير القادم المتوقع</dt>
                    <dd className="tabular-nums mt-0.5 font-semibold text-slate-900">
                      {[
                        part.nextDueOdometer > 0 ? formatKm(part.nextDueOdometer) : '',
                        part.nextDueDate ? formatDateAr(part.nextDueDate) : '',
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">آخر تكلفة / الورشة</dt>
                    <dd className="mt-0.5 truncate font-semibold text-slate-900">
                      <span className="tabular-nums">{formatCurrency(part.lastCost)}</span>
                      {part.workshopName ? ` · ${part.workshopName}` : ''}
                    </dd>
                  </div>
                </dl>

                {part.notes && (
                  <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                    {part.notes}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onReplacePart(part)}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>تسجيل تغيير جديد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryPart(part)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    <History className="h-4 w-4" />
                    <span>السجل</span>
                  </button>
                  <button
                    type="button"
                    aria-label="تعديل إعدادات القطعة"
                    onClick={() => onEditPart(part)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Per-Part Immutable History Sheet */}
      <ModalSheet
        open={Boolean(historyPart)}
        onClose={() => setHistoryPart(null)}
        title={`تاريخ القطعة: ${historyPart?.partTypeName ?? ''}`}
        subtitle={`${car.name} · سجل دائم لا يمكن حذفه`}
      >
        {partLogs.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">لا توجد سجلات لهذه القطعة بعد.</p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {partLogs.map((log) => (
              <li key={log.id} className="py-3.5 first:pt-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {ACTION_TYPE_LABELS[log.actionType] ?? 'تحديث'}
                  </span>
                  <span className="tabular-nums text-xs text-slate-500">
                    {formatDateAr(log.eventDate)}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                  <span className="tabular-nums font-medium">العداد: {formatKm(log.odometer)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums font-medium">التكلفة: {formatCurrency(log.cost)}</span>
                  {log.workshopName && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{log.workshopName}</span>
                    </>
                  )}
                </div>
                {(log.nextDueOdometer > 0 || log.nextDueDate) && (
                  <p className="tabular-nums mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>
                      الموعد القادم:{' '}
                      {[
                        log.nextDueOdometer > 0 ? formatKm(log.nextDueOdometer) : '',
                        log.nextDueDate ? formatDateAr(log.nextDueDate) : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </p>
                )}
                {log.notes && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{log.notes}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </ModalSheet>
      {/* Per-Car Status History Sheet */}
      <ModalSheet
        open={showStatusLogs}
        onClose={() => setShowStatusLogs(false)}
        title={`سجل حالة السيارة: ${car.name}`}
        subtitle="كل تغييرات حالة السيارة بالتاريخ والوقت، محفوظة للأبد"
      >
        {statusLogs.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            لم يتم تغيير حالة هذه السيارة بعد. عند الضغط على أي حالة بالأعلى سيتم تسجيلها هنا مع الوقت والتاريخ.
          </p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {statusLogs.map((log) => (
              <li key={log.id} className="py-3.5 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {log.previousCondition && log.newCondition ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
                      <span>من</span>
                      <CarConditionBadge condition={log.previousCondition} size="sm" />
                      <span aria-hidden="true">←</span>
                      <span>إلى</span>
                      <CarConditionBadge condition={log.newCondition} size="sm" solid />
                    </div>
                  ) : (
                    <span className="text-sm font-bold text-slate-900">{log.partTypeName}</span>
                  )}
                  <span className="tabular-nums text-xs text-slate-500">
                    {formatDateTimeAr(log.createdAt)}
                  </span>
                </div>
                {log.notes && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{log.notes}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </ModalSheet>
    </div>
  );
}
