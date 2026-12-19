import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { STATUS_LABELS, type MaintenanceStatus } from '../types';

interface StatusLabelProps {
  status: MaintenanceStatus;
  text?: string;
}

export function StatusLabel({ status, text }: StatusLabelProps) {
  const label = text ?? STATUS_LABELS[status];

  if (status === 'overdue') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-rose-700">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'soon') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-amber-700">
        <Clock className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-emerald-700">
      <CheckCircle2 className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
