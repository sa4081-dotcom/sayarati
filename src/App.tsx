import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CarFront,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Download,
  Gauge,
  History,
  LayoutDashboard,
  LogOut,
  Plus,
} from 'lucide-react';
import {
  CAR_CONDITIONS,
  CAR_CONDITION_LABELS,
  type AccountData,
  type Car,
  type CarCondition,
  type MaintenanceStatus,
  type Part,
} from './types';
import {
  clearActiveSession,
  createEmptyAccountData,
  getActiveSessionEmail,
  loadAccountData,
} from './services/localStore';
import { updateCarCondition } from './services/maintenanceService';
import {
  getFallbackImageForCar,
  resolveCarDisplayImage,
} from './data/carCatalog';
import {
  evaluateCarStatus,
  evaluatePartStatus,
  formatKm,
  toTimestampMs,
} from './utils/maintenance';
import {
  CAR_CONDITION_STYLES,
  CarConditionBadge,
  CarConditionQuickPicker,
  getCarCondition,
} from './components/CarConditionBadge';
import { AlertsView } from './components/AlertsView';
import { AuthScreen } from './components/AuthScreen';
import { BackupModal } from './components/BackupModal';
import { CarDetailView } from './components/CarDetailView';
import { CarFormModal } from './components/CarFormModal';
import { DeveloperFooter } from './components/DeveloperFooter';
import { HistoryView } from './components/HistoryView';
import { OdometerModal } from './components/OdometerModal';
import { PartFormModal } from './components/PartFormModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StatusLabel } from './components/StatusLabel';

type Tab = 'dashboard' | 'alerts' | 'history';

export default function App() {
  const [activeEmail, setActiveEmail] = useState<string | null>(() => getActiveSessionEmail());
  const [accountData, setAccountData] = useState<AccountData>(() => {
    const email = getActiveSessionEmail();
    return email ? loadAccountData(email) : createEmptyAccountData('');
  });

  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [conditionFilter, setConditionFilter] = useState<'all' | CarCondition>('all');
  const [statusNotice, setStatusNotice] = useState<{ text: string; condition: CarCondition } | null>(
    null,
  );

  const [carModalOpen, setCarModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [odoModalCar, setOdoModalCar] = useState<Car | null>(null);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const [partModal, setPartModal] = useState<{
    open: boolean;
    car: Car | null;
    mode: 'add' | 'replace' | 'edit';
    existingPart: Part | null;
  }>({ open: false, car: null, mode: 'add', existingPart: null });

  // Reload isolated account data whenever activeEmail changes
  useEffect(() => {
    if (activeEmail) {
      setAccountData(loadAccountData(activeEmail));
    } else {
      setAccountData(createEmptyAccountData(''));
    }
    setSelectedCarId(null);
    setActiveTab('dashboard');
  }, [activeEmail]);

  const cars = useMemo(() => {
    const list = Array.isArray(accountData?.cars) ? accountData.cars : [];
    return [...list].sort(
      (a, b) => toTimestampMs(b?.createdAt) - toTimestampMs(a?.createdAt),
    );
  }, [accountData?.cars]);

  const parts = Array.isArray(accountData?.parts) ? accountData.parts : [];
  const logs = Array.isArray(accountData?.logs) ? accountData.logs : [];
  const customTypes = Array.isArray(accountData?.customPartTypes) ? accountData.customPartTypes : [];
  const carPhotos =
    accountData?.carPhotos && typeof accountData.carPhotos === 'object'
      ? accountData.carPhotos
      : {};

  const partsByCar = useMemo(() => {
    const map: Record<string, Part[]> = {};
    for (const part of parts) {
      if (!map[part.carId]) map[part.carId] = [];
      map[part.carId].push(part);
    }
    return map;
  }, [parts]);

  const overallCounts = useMemo(() => {
    const carMap = new Map(cars.map((c) => [c.id, c]));
    let overdue = 0;
    let soon = 0;
    let healthy = 0;
    for (const part of parts) {
      const car = carMap.get(part.carId);
      if (!car) continue;
      const st = evaluatePartStatus(part, car.currentOdometer).status;
      if (st === 'overdue') overdue += 1;
      else if (st === 'soon') soon += 1;
      else healthy += 1;
    }
    return { overdue, soon, healthy };
  }, [cars, parts]);

  const alertCount = overallCounts.overdue + overallCounts.soon;

  const selectedCar = useMemo(
    () => (selectedCarId ? cars.find((c) => c.id === selectedCarId) ?? null : null),
    [cars, selectedCarId],
  );

  const conditionCounts = useMemo(() => {
    const counts: Record<CarCondition, number> = {
      healthy: 0,
      broken: 0,
      workshop: 0,
      maintenance: 0,
    };
    for (const car of cars) {
      counts[getCarCondition(car)] += 1;
    }
    return counts;
  }, [cars]);

  const filteredCars = useMemo(() => {
    if (conditionFilter === 'all') return cars;
    return cars.filter((car) => getCarCondition(car) === conditionFilter);
  }, [cars, conditionFilter]);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const handleQuickConditionChange = (car: Car, nextCondition: CarCondition) => {
    if (!activeEmail) return;
    const current = getCarCondition(car);
    if (current === nextCondition) return;
    const nextData = updateCarCondition(activeEmail, car, nextCondition);
    setAccountData(nextData);
    setStatusNotice({
      text: `تم تغيير حالة "${car.name}" إلى: ${CAR_CONDITION_LABELS[nextCondition]}`,
      condition: nextCondition,
    });
  };

  const openAddCar = () => {
    setEditingCar(null);
    setCarModalOpen(true);
  };

  const openEditCar = (car: Car) => {
    setEditingCar(car);
    setCarModalOpen(true);
  };

  const handleAuthenticated = (email: string) => {
    setActiveEmail(email);
    setAccountData(loadAccountData(email));
    setSelectedCarId(null);
    setActiveTab('dashboard');
  };

  const handleSignOut = () => {
    setLogoutConfirm(false);
    clearActiveSession();
    setActiveEmail(null);
  };

  const navigateTab = (tab: Tab) => {
    setActiveTab(tab);
    setSelectedCarId(null);
  };

  if (!activeEmail) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div dir="rtl" className="min-h-dvh bg-[#F6F7F9] pb-24 text-slate-900 md:pb-10">
      {/* Compact Sticky Top Bar */}
      <header className="pt-safe sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => navigateTab('dashboard')}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-slate-900"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <CarFront className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold sm:text-base">صيانة سيارتي</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-6 md:flex">
            <button
              type="button"
              onClick={() => navigateTab('dashboard')}
              className={`h-14 whitespace-nowrap border-b-2 px-1 text-sm font-semibold transition ${
                activeTab === 'dashboard' && !selectedCar
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateTab('alerts')}
              className={`flex h-14 items-center gap-1.5 whitespace-nowrap border-b-2 px-1 text-sm font-semibold transition ${
                activeTab === 'alerts' && !selectedCar
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>التنبيهات</span>
              {alertCount > 0 && (
                <span className="tabular-nums text-xs font-bold text-rose-700">({alertCount})</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigateTab('history')}
              className={`h-14 whitespace-nowrap border-b-2 px-1 text-sm font-semibold transition ${
                activeTab === 'history' && !selectedCar
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              السجل
            </button>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="النسخ الاحتياطي"
              onClick={() => setBackupModalOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">نسخ احتياطي</span>
            </button>
            <PWAInstallButton />
            <button
              type="button"
              aria-label="تسجيل الخروج"
              onClick={() => setLogoutConfirm(true)}
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {selectedCar ? (
          <CarDetailView
            car={selectedCar}
            photoUrl={carPhotos[selectedCar.id] ?? null}
            parts={partsByCar[selectedCar.id] ?? []}
            logs={logs}
            onBack={() => setSelectedCarId(null)}
            onEditCar={() => openEditCar(selectedCar)}
            onUpdateOdometer={() => setOdoModalCar(selectedCar)}
            onChangeCondition={(next) => handleQuickConditionChange(selectedCar, next)}
            onAddPart={() =>
              setPartModal({ open: true, car: selectedCar, mode: 'add', existingPart: null })
            }
            onReplacePart={(part) =>
              setPartModal({ open: true, car: selectedCar, mode: 'replace', existingPart: part })
            }
            onEditPart={(part) =>
              setPartModal({ open: true, car: selectedCar, mode: 'edit', existingPart: part })
            }
          />
        ) : activeTab === 'alerts' ? (
          <AlertsView
            cars={cars}
            parts={parts}
            onOpenCar={(id) => {
              setSelectedCarId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onReplacePart={(car, part) =>
              setPartModal({ open: true, car, mode: 'replace', existingPart: part })
            }
          />
        ) : activeTab === 'history' ? (
          <HistoryView cars={cars} logs={logs} />
        ) : (
          <div className="space-y-6">
            {/* Dashboard Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">لوحة التحكم</h1>
                <p className="mt-1 text-sm text-slate-600">
                  ملخص حالة سياراتك ومواعيد الصيانة القادمة
                </p>
              </div>
              <button
                type="button"
                onClick={openAddCar}
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة سيارة</span>
              </button>
            </div>

            {/* 3-Color Status Summary Cards */}
            <section className="grid grid-cols-3 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => navigateTab('alerts')}
                className="flex flex-col items-start rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-right transition hover:bg-rose-50 sm:p-5"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="tabular-nums text-2xl font-bold text-rose-700 sm:text-3xl">
                    {overallCounts.overdue}
                  </span>
                  <AlertCircle className="hidden h-5 w-5 text-rose-600 sm:block" />
                </div>
                <span className="mt-1.5 text-xs font-semibold text-rose-800 sm:text-sm">
                  متأخرة
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigateTab('alerts')}
                className="flex flex-col items-start rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-right transition hover:bg-amber-50 sm:p-5"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="tabular-nums text-2xl font-bold text-amber-700 sm:text-3xl">
                    {overallCounts.soon}
                  </span>
                  <Clock className="hidden h-5 w-5 text-amber-600 sm:block" />
                </div>
                <span className="mt-1.5 text-xs font-semibold text-amber-800 sm:text-sm">
                  قادمة قريباً
                </span>
              </button>

              <div className="flex flex-col items-start rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-right sm:p-5">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="tabular-nums text-2xl font-bold text-emerald-700 sm:text-3xl">
                    {overallCounts.healthy}
                  </span>
                  <CheckCircle2 className="hidden h-5 w-5 text-emerald-600 sm:block" />
                </div>
                <span className="mt-1.5 text-xs font-semibold text-emerald-800 sm:text-sm">
                  سليمة
                </span>
              </div>
            </section>

            {/* Cars Grid */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900">
                  سياراتي{' '}
                  <span className="tabular-nums text-slate-500">
                    ({conditionFilter === 'all' ? cars.length : `${filteredCars.length} / ${cars.length}`})
                  </span>
                </h2>
              </div>

              {/* Car Condition Filter Bar */}
              {cars.length > 0 && (
                <div
                  role="tablist"
                  aria-label="فلترة السيارات حسب الحالة"
                  className="flex items-center gap-2 overflow-x-auto pb-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={conditionFilter === 'all'}
                    onClick={() => setConditionFilter('all')}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition ${
                      conditionFilter === 'all'
                        ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>الكل</span>
                    <span
                      className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] ${
                        conditionFilter === 'all'
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {cars.length}
                    </span>
                  </button>

                  {CAR_CONDITIONS.map((cond) => {
                    const active = conditionFilter === cond;
                    const style = CAR_CONDITION_STYLES[cond];
                    const count = conditionCounts[cond];
                    return (
                      <button
                        key={cond}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setConditionFilter(cond)}
                        className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition ${
                          active ? style.activeBtn : style.inactiveBtn
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2.5 w-2.5 rounded-full ${
                            active
                              ? cond === 'maintenance'
                                ? 'bg-amber-950'
                                : 'bg-white'
                              : style.dot
                          }`}
                        />
                        <span>{CAR_CONDITION_LABELS[cond]}</span>
                        <span
                          className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] ${
                            active
                              ? cond === 'maintenance'
                                ? 'bg-amber-950/15 text-amber-950'
                                : 'bg-white/20 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {cars.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center sm:p-14">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <CarFront className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">أضف أول سيارة لك</h3>
                  <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-600">
                    ابدأ بإضافة بيانات سيارتك وعداد الكيلومترات، ثم أضف القطع الاستهلاكية لتصلك التنبيهات في وقتها.
                  </p>
                  <button
                    type="button"
                    onClick={openAddCar}
                    className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة سيارة جديدة</span>
                  </button>
                </div>
              ) : filteredCars.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="text-sm font-bold text-slate-800">
                    لا توجد سيارات بحالة "{conditionFilter === 'all' ? '' : CAR_CONDITION_LABELS[conditionFilter]}" حالياً.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConditionFilter('all')}
                    className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    عرض كل السيارات
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredCars.map((car) => {
                    const carParts = partsByCar[car.id] ?? [];
                    const overallStatus: MaintenanceStatus =
                      carParts.length > 0
                        ? evaluateCarStatus(carParts, car.currentOdometer)
                        : 'healthy';
                    const condition = getCarCondition(car);
                    const condStyle = CAR_CONDITION_STYLES[condition];

                    let cOverdue = 0;
                    let cSoon = 0;
                    let cHealthy = 0;
                    for (const p of carParts) {
                      const st = evaluatePartStatus(p, car.currentOdometer).status;
                      if (st === 'overdue') cOverdue += 1;
                      else if (st === 'soon') cSoon += 1;
                      else cHealthy += 1;
                    }

                    const borderClass =
                      condition !== 'healthy'
                        ? condStyle.cardBorder
                        : overallStatus === 'overdue'
                          ? 'border-rose-200'
                          : overallStatus === 'soon'
                            ? 'border-amber-200'
                            : 'border-slate-200';

                    return (
                      <article
                        key={car.id}
                        className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition hover:shadow-md ${borderClass}`}
                      >
                        {/* Colored Top Status Strip */}
                        <div
                          className={`flex items-center justify-between gap-2 px-3.5 py-1.5 text-xs font-bold ${condStyle.overlayStrip}`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className={`inline-block h-2.5 w-2.5 rounded-full ${
                                condition === 'maintenance' ? 'bg-amber-950' : 'bg-white'
                              }`}
                            />
                            <span>حالة السيارة: {CAR_CONDITION_LABELS[condition]}</span>
                          </span>
                          <span className="text-[11px] font-medium opacity-90">
                            تغيير سريع بالأسفل
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCarId(car.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="group relative h-40 w-full overflow-hidden bg-slate-100 text-right"
                        >
                          <img
                            key={resolveCarDisplayImage(car, carPhotos[car.id])}
                            src={resolveCarDisplayImage(car, carPhotos[car.id])}
                            alt={car.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (img.dataset.fallbackApplied) return;
                              img.dataset.fallbackApplied = '1';
                              img.src = getFallbackImageForCar(car);
                            }}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                            <h3 className="truncate text-lg font-bold">{car.name}</h3>
                            <p className="mt-0.5 truncate text-xs text-slate-200">
                              {car.model} · <span className="tabular-nums">{car.year}</span>
                              {car.plateNumber ? ` · ${car.plateNumber}` : ''}
                            </p>
                          </div>
                        </button>

                        <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
                          {/* One-tap Car Condition Switcher */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-slate-500">
                                الحالة (تغيير بضغطة واحدة)
                              </span>
                              <CarConditionBadge condition={condition} size="sm" />
                            </div>
                            <CarConditionQuickPicker
                              compact
                              value={condition}
                              onChange={(next) => handleQuickConditionChange(car, next)}
                            />
                          </div>

                          <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-3">
                            <div>
                              <p className="text-xs text-slate-500">العداد الحالي</p>
                              <p className="tabular-nums mt-0.5 text-lg font-bold text-slate-900">
                                {formatKm(car.currentOdometer)}
                              </p>
                            </div>
                            <StatusLabel status={overallStatus} />
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-slate-100 pt-3 text-xs font-medium">
                            {carParts.length === 0 ? (
                              <span className="text-slate-500">لم تُضف قطع صيانة بعد</span>
                            ) : (
                              <>
                                <span
                                  className={
                                    cOverdue > 0 ? 'font-bold text-rose-700' : 'text-slate-500'
                                  }
                                >
                                  <span className="tabular-nums">{cOverdue}</span> متأخرة
                                </span>
                                <span className="text-slate-300">·</span>
                                <span
                                  className={
                                    cSoon > 0 ? 'font-bold text-amber-700' : 'text-slate-500'
                                  }
                                >
                                  <span className="tabular-nums">{cSoon}</span> قريبة
                                </span>
                                <span className="text-slate-300">·</span>
                                <span
                                  className={
                                    cHealthy > 0 ? 'font-bold text-emerald-700' : 'text-slate-500'
                                  }
                                >
                                  <span className="tabular-nums">{cHealthy}</span> سليمة
                                </span>
                              </>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setOdoModalCar(car)}
                              className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.98]"
                            >
                              <Gauge className="h-4 w-4" />
                              <span>تحديث العداد</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCarId(car.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex h-11 items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-slate-900 px-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
                            >
                              <span>التفاصيل</span>
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <DeveloperFooter />

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        aria-label="التنقل الرئيسي"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => navigateTab('dashboard')}
            className={`flex h-full flex-col items-center justify-center gap-1 transition ${
              activeTab === 'dashboard' && !selectedCar ? 'text-slate-900' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-[11px] font-semibold">الرئيسية</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('alerts')}
            className={`relative flex h-full flex-col items-center justify-center gap-1 transition ${
              activeTab === 'alerts' && !selectedCar ? 'text-slate-900' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              <Bell className="h-5 w-5" />
              {alertCount > 0 && (
                <span className="tabular-nums absolute -top-1.5 -left-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {alertCount > 99 ? '99+' : alertCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold">التنبيهات</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTab('history')}
            className={`flex h-full flex-col items-center justify-center gap-1 transition ${
              activeTab === 'history' && !selectedCar ? 'text-slate-900' : 'text-slate-500'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-[11px] font-semibold">السجل</span>
          </button>

          <button
            type="button"
            onClick={openAddCar}
            className="flex h-full flex-col items-center justify-center gap-1 text-slate-700 transition active:scale-95"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Plus className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-semibold">إضافة سيارة</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <CarFormModal
        open={carModalOpen}
        ownerId={activeEmail}
        editingCar={editingCar}
        existingPhotoUrl={editingCar ? carPhotos[editingCar.id] ?? null : null}
        customBrands={accountData.customBrands ?? []}
        customModels={accountData.customModels ?? {}}
        onClose={() => setCarModalOpen(false)}
        onDataChange={setAccountData}
      />

      <OdometerModal
        open={Boolean(odoModalCar)}
        ownerId={activeEmail}
        car={odoModalCar}
        parts={odoModalCar ? partsByCar[odoModalCar.id] ?? [] : []}
        onClose={() => setOdoModalCar(null)}
        onDataChange={setAccountData}
      />

      <PartFormModal
        open={partModal.open}
        ownerId={activeEmail}
        car={partModal.car}
        mode={partModal.mode}
        existingPart={partModal.existingPart}
        customTypes={customTypes}
        onClose={() =>
          setPartModal((prev) => ({ ...prev, open: false, existingPart: null }))
        }
        onDataChange={setAccountData}
      />

      <BackupModal
        open={backupModalOpen}
        email={activeEmail}
        data={accountData}
        onClose={() => setBackupModalOpen(false)}
        onImported={setAccountData}
      />

      {/* Sign Out Confirmation */}
      {logoutConfirm && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLogoutConfirm(false)}
        >
          <div
            className="animate-sheet-up pb-safe w-full max-w-sm rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-slate-900">تسجيل الخروج</h2>
            <p className="mt-1.5 text-sm text-slate-600">
              هل تريد الخروج من حساب{' '}
              <span dir="ltr" className="font-medium text-slate-800">
                {activeEmail}
              </span>
              ؟ ستبقى جميع بيانات هذا الحساب محفوظة داخل جهازك ومفصولة عن أي بريد آخر.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="h-12 flex-1 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                تأكيد الخروج
              </button>
              <button
                type="button"
                onClick={() => setLogoutConfirm(false)}
                className="h-12 flex-1 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
      {/* One-tap status change toast */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6"
        >
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold shadow-lg sm:text-sm ${
              CAR_CONDITION_STYLES[statusNotice.condition].overlayStrip
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                statusNotice.condition === 'maintenance' ? 'bg-amber-950' : 'bg-white'
              }`}
            />
            <span>{statusNotice.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
