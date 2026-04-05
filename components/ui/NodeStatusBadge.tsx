// components/ui/NodeStatusBadge.tsx
import { NodeStatus } from '@/types';

export function NodeStatusBadge({ status }: { status: NodeStatus }) {
  const cfg = {
    online: { cls: 'badge-online', dot: 'bg-emerald-500', label: 'Online' },
    offline: { cls: 'badge-offline', dot: 'bg-slate-400', label: 'Offline' },
    warning: { cls: 'badge-warning', dot: 'bg-amber-500 animate-pulse', label: 'Warning' },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
