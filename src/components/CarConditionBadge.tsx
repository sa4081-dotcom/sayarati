import { CAR_CONDITIONS, CAR_CONDITION_LABELS, type Car, type CarCondition } from '../types';

export interface CarConditionStyle {
  dot: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  cardBorder: string;
  bannerBg: string;
  bannerBorder: string;
  bannerText: string;
  solidBg: string;
  solidText: string;
  activeBtn: string;
  inactiveBtn: string;
  overlayStrip: string;
}

export const CAR_CONDITION_STYLES: Record<CarCondition, CarConditionStyle> = {
  healthy: {
    dot: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50',
    badgeBorder: 'border-emerald-300',
    badgeText: 'text-emerald-800',
    cardBorder: 'border-emerald-300',
    bannerBg: 'bg-emerald-50',
    bannerBorder: 'border-emerald-300',
    bannerText: 'text-emerald-900',
    solidBg: 'bg-emerald-600',
    solidText: 'text-white',
    activeBtn: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
    inactiveBtn: 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50',
    overlayStrip: 'bg-emerald-600/95 text-white',
  },
  broken: {
    dot: 'bg-red-600',
    badgeBg: 'bg-red-50',
    badgeBorder: 'border-red-300',
    badgeText: 'text-red-800',
    cardBorder: 'border-red-400',
    bannerBg: 'bg-red-50',
    bannerBorder: 'border-red-300',
    bannerText: 'text-red-900',
    solidBg: 'bg-red-600',
    solidText: 'text-white',
    activeBtn: 'bg-red-600 text-white border-red-600 shadow-sm',
    inactiveBtn: 'bg-white text-red-800 border-red-200 hover:bg-red-50',
    overlayStrip: 'bg-red-600/95 text-white',
  },
  workshop: {
    dot: 'bg-orange-500',
    badgeBg: 'bg-orange-50',
    badgeBorder: 'border-orange-300',
    badgeText: 'text-orange-800',
    cardBorder: 'border-orange-300',
    bannerBg: 'bg-orange-50',
    bannerBorder: 'border-orange-300',
    bannerText: 'text-orange-900',
    solidBg: 'bg-orange-500',
    solidText: 'text-white',
    activeBtn: 'bg-orange-500 text-white border-orange-500 shadow-sm',
    inactiveBtn: 'bg-white text-orange-800 border-orange-200 hover:bg-orange-50',
    overlayStrip: 'bg-orange-500/95 text-white',
  },
  maintenance: {
    dot: 'bg-amber-400',
    badgeBg: 'bg-amber-50',
    badgeBorder: 'border-amber-300',
    badgeText: 'text-amber-900',
    cardBorder: 'border-amber-300',
    bannerBg: 'bg-amber-50',
    bannerBorder: 'border-amber-300',
    bannerText: 'text-amber-950',
    solidBg: 'bg-amber-400',
    solidText: 'text-amber-950',
    activeBtn: 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm',
    inactiveBtn: 'bg-white text-amber-900 border-amber-200 hover:bg-amber-50',
    overlayStrip: 'bg-amber-400/95 text-amber-950',
  },
};

export function getCarCondition(car: Pick<Car, 'condition'> | null | undefined): CarCondition {
  const c = car?.condition;
  if (c === 'healthy' || c === 'broken' || c === 'workshop' || c === 'maintenance') {
    return c;
  }
  return 'healthy';
}

export function formatDateTimeAr(isoString: string): string {
  const parsed = Date.parse(isoString);
  if (!Number.isFinite(parsed)) return isoString;
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(parsed));
  } catch {
    return isoString;
  }
}

interface CarConditionBadgeProps {
  condition: CarCondition;
  size?: 'sm' | 'md' | 'lg';
  solid?: boolean;
}

export function CarConditionBadge({
  condition,
  size = 'sm',
  solid = false,
}: CarConditionBadgeProps) {
  const safeCondition: CarCondition = CAR_CONDITION_STYLES[condition] ? condition : 'healthy';
  const style = CAR_CONDITION_STYLES[safeCondition];
  const label = CAR_CONDITION_LABELS[safeCondition];

  if (solid) {
    const sizeCls =
      size === 'lg'
        ? 'px-4 py-2 text-base gap-2.5'
        : size === 'md'
          ? 'px-3 py-1.5 text-sm gap-2'
          : 'px-2.5 py-1 text-xs gap-1.5';
    const dotSize = size === 'lg' ? 'h-3.5 w-3.5' : size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2';
    const dotColor = condition === 'maintenance' ? 'bg-amber-950' : 'bg-white';

    return (
      <span
        className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-bold shadow-sm ${style.solidBg} ${style.solidText} ${sizeCls}`}
      >
        <span className={`inline-block rounded-full ${dotSize} ${dotColor}`} aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }

  const sizeCls =
    size === 'lg'
      ? 'px-4 py-2 text-base gap-2.5'
      : size === 'md'
        ? 'px-3 py-1.5 text-sm gap-2'
        : 'px-2.5 py-1 text-xs gap-1.5';
  const dotSize = size === 'lg' ? 'h-3.5 w-3.5' : size === 'md' ? 'h-2.5 w-2.5' : 'h-2 w-2';

  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border font-bold ${style.badgeBg} ${style.badgeBorder} ${style.badgeText} ${sizeCls}`}
    >
      <span className={`inline-block rounded-full ${dotSize} ${style.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

interface CarConditionQuickPickerProps {
  value: CarCondition;
  onChange: (next: CarCondition) => void;
  compact?: boolean;
  ariaLabelPrefix?: string;
}

export function CarConditionQuickPicker({
  value,
  onChange,
  compact = false,
  ariaLabelPrefix = 'تغيير حالة السيارة إلى',
}: CarConditionQuickPickerProps) {
  const safeValue: CarCondition = CAR_CONDITION_STYLES[value] ? value : 'healthy';
  return (
    <div
      role="group"
      aria-label="حالة السيارة"
      className={compact ? 'grid grid-cols-4 gap-1.5' : 'grid grid-cols-2 gap-2 sm:grid-cols-4'}
    >
      {CAR_CONDITIONS.map((cond) => {
        const active = safeValue === cond;
        const style = CAR_CONDITION_STYLES[cond];
        const label = CAR_CONDITION_LABELS[cond];
        return (
          <button
            key={cond}
            type="button"
            aria-pressed={active}
            aria-label={`${ariaLabelPrefix} ${label}`}
            onClick={() => onChange(cond)}
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-xl border font-bold transition active:scale-[0.97] ${
              compact ? 'h-9 gap-1 px-1.5 text-[11px]' : 'h-11 gap-2 px-3 text-sm'
            } ${active ? style.activeBtn : style.inactiveBtn}`}
          >
            <span
              aria-hidden="true"
              className={`inline-block shrink-0 rounded-full ${
                compact ? 'h-2 w-2' : 'h-2.5 w-2.5'
              } ${
                active
                  ? cond === 'maintenance'
                    ? 'bg-amber-950'
                    : 'bg-white'
                  : style.dot
              }`}
            />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
