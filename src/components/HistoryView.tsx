import { useMemo, useState } from 'react';
import { History, RotateCcw, Search } from 'lucide-react';
import { ACTION_TYPE_LABELS, type Car, type MaintenanceLog } from '../types';
import { formatCurrency, formatDateAr, formatKm, toTimestampMs } from '../utils/maintenance';
import { CarConditionBadge, formatDateTimeAr } from './CarConditionBadge';

interface HistoryViewProps {
  cars: Car[];
  logs: MaintenanceLog[];
}

export function HistoryView({ cars, logs }: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [carFilter, setCarFilter] = useState('all');
  const [partFilter, setPartFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const uniquePartNames = useMemo(() => {
    const names = new Set<string>();
    for (const log of logs) {
      if (log.partTypeName) names.add(log.partTypeName);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b, 'ar'));
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs
      .filter((log) => {
        if (carFilter !== 'all' && log.carId !== carFilter) return false;
        if (partFilter !== 'all' && log.partTypeName !== partFilter) return false;
        if (fromDate && log.eventDate < fromDate) return false;
        if (toDate && log.eventDate > toDate) return false;
        if (q) {
          const hay = [
            log.carName,
            log.partTypeName,
            log.workshopName,
            log.notes,
            ACTION_TYPE_LABELS[log.actionType],
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (b.eventDate !== a.eventDate) return b.eventDate.localeCompare(a.eventDate);
        return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt);
      });
  }, [logs, carFilter, partFilter, fromDate, toDate, searchTerm]);

  const totalCost = useMemo(() => {
    return filteredLogs.reduce((sum, item) => sum + (item.cost || 0), 0);
  }, [filteredLogs]);

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    carFilter !== 'all' ||
    partFilter !== 'all' ||
    fromDate !== '' ||
    toDate !== '';

  const resetFilters = () => {
    setSearchTerm('');
    setCarFilter('all');
    setPartFilter('all');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">سجل الصيانة الدائم</h1>
          <p className="mt-1 text-sm text-slate-600">
            كل تغيير قطعة أو تحديث عداد محفوظ هنا للأبد ولا يُحذف مطلقاً.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-left">
          <p className="text-xs text-slate-500">إجمالي التكلفة المعروضة</p>
          <p className="tabular-nums text-lg font-bold text-slate-900">{formatCurrency(totalCost)}</p>
        </div>
      </div>

      {/* Filters Card */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute inset-y-0 right-3.5 my-auto h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث باسم السيارة، القطعة، الورشة، أو الملاحظات..."
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-10 pl-3.5 text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="فلترة حسب السيارة"
            value={carFilter}
            onChange={(e) => setCarFilter(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 outline-none focus:border-slate-900 focus:bg-white"
          >
            <option value="all">كل السيارات</option>
            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.name}
              </option>
            ))}
          </select>

          <select
            aria-label="فلترة حسب نوع القطعة"
            value={partFilter}
            onChange={(e) => setPartFilter(e.target.value)}
            className="h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 outline-none focus:border-slate-900 focus:bg-white"
          >
            <option value="all">كل الأنواع</option>
            {uniquePartNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="من تاريخ"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="tabular-nums h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 outline-none focus:border-slate-900 focus:bg-white"
          />

          <input
            type="date"
            aria-label="إلى تاريخ"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="tabular-nums h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 outline-none focus:border-slate-900 focus:bg-white"
          />
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <span className="tabular-nums text-slate-600">
              النتائج: <strong>{filteredLogs.length}</strong> سجل
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-slate-950"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>مسح الفلاتر</span>
            </button>
          </div>
        )}
      </section>

      {/* Logs List */}
      {filteredLogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <History className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">لا توجد سجلات مطابقة</h2>
          <p className="mt-1 text-sm text-slate-500">
            {logs.length === 0
              ? 'ستظهر هنا كل التغييرات بمجرد إضافة سيارة أو تسجيل صيانة.'
              : 'جرب تغيير كلمات البحث أو إزالة الفلاتر.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ol className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <li key={log.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                      {log.partTypeName}
                    </h3>
                    {log.actionType === 'car_status_changed' &&
                      log.previousCondition &&
                      log.newCondition && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
                          <span>من</span>
                          <CarConditionBadge condition={log.previousCondition} size="sm" />
                          <span aria-hidden="true">←</span>
                          <span>إلى</span>
                          <CarConditionBadge condition={log.newCondition} size="sm" solid />
                        </div>
                      )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                      <span className="font-medium">{log.carName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ACTION_TYPE_LABELS[log.actionType] ?? 'تحديث'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {log.actionType === 'car_status_changed'
                          ? formatDateTimeAr(log.createdAt)
                          : formatDateAr(log.eventDate)}
                      </span>
                    </div>
                  </div>
                  <div className="text-left">
                    {log.cost > 0 && (
                      <p className="tabular-nums text-sm font-bold text-slate-900">
                        {formatCurrency(log.cost)}
                      </p>
                    )}
                    <p className="tabular-nums text-xs text-slate-500">
                      {log.actionType === 'odometer_updated' && log.previousOdometer !== log.odometer
                        ? `${formatKm(log.previousOdometer)} ← ${formatKm(log.odometer)}`
                        : formatKm(log.odometer)}
                    </p>
                  </div>
                </div>

                {(log.workshopName || log.notes) && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {log.workshopName ? `الورشة: ${log.workshopName}` : ''}
                    {log.workshopName && log.notes ? ' · ' : ''}
                    {log.notes}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
