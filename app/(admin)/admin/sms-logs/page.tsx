'use client';
// app/(admin)/admin/sms-logs/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Search, CheckCircle, XCircle, Clock } from 'lucide-react';
import { getAllSMSLogs } from '@/lib/firebase/firestore';
import { SMSLog, DeliveryStatus } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { format, formatDistanceToNow } from 'date-fns';

const STATUS_CONFIG: Record<DeliveryStatus, { icon: typeof CheckCircle; label: string; cls: string }> = {
  delivered: { icon: CheckCircle, label: 'Delivered', cls: 'text-emerald-600 bg-emerald-50' },
  sent: { icon: CheckCircle, label: 'Sent', cls: 'text-blue-600 bg-blue-50' },
  pending: { icon: Clock, label: 'Pending', cls: 'text-amber-600 bg-amber-50' },
  failed: { icon: XCircle, label: 'Failed', cls: 'text-red-600 bg-red-50' },
};

export default function AdminSMSLogsPage() {
  const [logs, setLogs] = useState<SMSLog[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllSMSLogs().then(data => { setLogs(data); setLoading(false); });
  }, []);

  const filtered = logs.filter(l => {
    const matchSearch = !search || l.recipientName.toLowerCase().includes(search.toLowerCase()) || l.recipientNumber.includes(search);
    const matchStatus = statusFilter === 'all' || l.deliveryStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">SMS Logs</h1>
          <p className="text-slate-500 text-sm mt-1">Platform-wide SMS notification history</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total', value: logs.length, cls: 'text-blue-600 bg-blue-50' },
            { label: 'Delivered', value: logs.filter(l => l.deliveryStatus === 'delivered').length, cls: 'text-emerald-600 bg-emerald-50' },
            { label: 'Sent', value: logs.filter(l => l.deliveryStatus === 'sent').length, cls: 'text-blue-600 bg-blue-50' },
            { label: 'Failed', value: logs.filter(l => l.deliveryStatus === 'failed').length, cls: 'text-red-600 bg-red-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.cls}`}>
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="aegis-input pl-10" placeholder="Search by recipient..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="aegis-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="delivered">Delivered</option>
            <option value="sent">Sent</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="aegis-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['Recipient', 'Alert Type', 'Message', 'Status', 'Source', 'Time'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse" /></td>
                  ))}</tr>
                )) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="py-12 text-center text-slate-400 text-sm">No SMS logs found</td></tr>
                ) : filtered.map(log => {
                  const sc = STATUS_CONFIG[log.deliveryStatus];
                  const StatusIcon = sc.icon;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{log.recipientName}</div>
                        <div className="text-xs text-slate-400 font-mono">{log.recipientNumber}</div>
                      </td>
                      <td className="px-5 py-4"><AlertBadge type={log.alertType} /></td>
                      <td className="px-5 py-4 max-w-xs">
                        <p className="text-xs text-slate-500 truncate">{log.messagePreview}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${sc.cls}`}>
                          <StatusIcon className="w-3 h-3" />{sc.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">{log.source}</td>
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
