// components/ui/AlertBadge.tsx
import { AlertType, NodeStatus } from '@/types';

const ALERT_CONFIG: Record<AlertType, { label: string; cls: string }> = {
  DISTRESS_ALERT: { label: 'DISTRESS', cls: 'bg-red-100 text-red-700 border border-red-200' },
  CONFIRMED_FALL: { label: 'FALL', cls: 'bg-orange-100 text-orange-700 border border-orange-200' },
  MANUAL_SOS: { label: 'SOS', cls: 'bg-rose-100 text-rose-700 border border-rose-200' },
  BUZZER_ALERT: { label: 'BUZZER', cls: 'bg-blue-100 text-blue-700 border border-blue-200' },
};

export function AlertBadge({ type }: { type: AlertType }) {
  const cfg = ALERT_CONFIG[type];
  return (
    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wide ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
