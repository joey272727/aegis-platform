'use client';
// app/(user)/sms-logs/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Search, CheckCircle, XCircle, Clock, Loader2, ChevronDown } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeSMSLogs } from '@/lib/firebase/firestore';
import { SMSLog, DeliveryStatus } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { format, formatDistanceToNow } from 'date-fns';

const STATUS_CONFIG: Record<DeliveryStatus, { icon: typeof CheckCircle; label: string; cls: string }> = {
  delivered: { icon: CheckCircle, label: 'Delivered', cls: 'text-emerald-600 bg-emerald-50' },
  sent: { icon: CheckCircle, label: 'Sent', cls: 'text-blue-600 bg-blue-50' },
  pending: { icon: Clock, label: 'Pending', cls: 'text-amber-600 bg-amber-50' },
  failed: { icon: XCircle, label: 'Failed', cls: 'text-red-600 bg-red-50' },
};

export default function SMSLogsPage() {
  const { profile } = useAuth();
  const [logs, setLogs] = useState<SMSLog[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    if (!profile) return;
    return subscribeSMSLogs(profile.uid, setLogs);
  }, [profile?.uid]);

  const filtered = logs.filter(l => {
    const matchSearch = !search ||
      l.recipientName.toLowerCase().includes(search.toLowerCase()) ||
      l.recipientNumber.includes(search) ||
      l.messagePreview.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || l.deliveryStatus === statusFilter;
    const matchType = typeFilter === 'all' || l.alertType === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const stats = {
    total: logs.length,
    delivered: logs.filter(l => l.deliveryStatus === 'delivered' || l.deliveryStatus === 'sent').length,
    failed: logs.filter(l => l.deliveryStatus === 'failed').length,
    pending: logs.filter(l => l.deliveryStatus === 'pending').length,
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">SMS Logs</h1>
          <p className="text-slate-500 text-sm mt-1">History of all SMS notifications sent to your emergency contacts</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Sent', value: stats.total, color: 'text-blue-600 bg-blue-50' },
            { label: 'Delivered', value: stats.delivered, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Failed', value: stats.failed, color: 'text-red-600 bg-red-50' },
            { label: 'Pending', value: stats.pending, color: 'text-amber-600 bg-amber-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <MessageSquare className="w-4.5 h-4.5 w-[18px] h-[18px]" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="aegis-input pl-10" placeholder="Search by recipient or message..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="aegis-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="delivered">Delivered</option>
            <option value="sent">Sent</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select className="aegis-input" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Alert Types</option>
            <option value="DISTRESS_ALERT">Distress Alert</option>
            <option value="CONFIRMED_FALL">Confirmed Fall</option>
            <option value="MANUAL_SOS">Manual SOS</option>
            <option value="BUZZER_ALERT">Buzzer Alert</option>
          </select>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="aegis-card p-16 text-center">
            <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No SMS logs found</p>
            <p className="text-slate-300 text-sm mt-1">
              {logs.length === 0 ? 'SMS logs will appear here when alerts fire' : 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
          <div className="aegis-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {['Recipient', 'Alert Type', 'Message', 'Status', 'Source', 'Time'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filtered.map((log, i) => {
                    const sc = STATUS_CONFIG[log.deliveryStatus];
                    const StatusIcon = sc.icon;
                    return (
                      <motion.tr key={log.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{log.recipientName}</div>
                          <div className="text-xs text-slate-400 font-mono">{log.recipientNumber}</div>
                        </td>
                        <td className="px-5 py-4">
                          <AlertBadge type={log.alertType} />
                        </td>
                        <td className="px-5 py-4 max-w-xs">
                          <p className="text-slate-600 text-xs truncate" title={log.messagePreview}>
                            {log.messagePreview}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${sc.cls}`}>
                            <StatusIcon className="w-3 h-3" />
                            {sc.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500">{log.source}</td>
                        <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                          <div>{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</div>
                          <div className="text-slate-300">{format(new Date(log.timestamp), 'MMM d, h:mm a')}</div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
