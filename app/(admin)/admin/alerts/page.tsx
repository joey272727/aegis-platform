'use client';
// app/(admin)/admin/alerts/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, Search, MapPin, Heart, Activity, Thermometer,
  CheckCircle, ChevronDown, AlertTriangle
} from 'lucide-react';
import { getAllAlerts } from '@/lib/firebase/firestore';
import { Alert, AlertType } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { AlertDetailModal } from '@/components/modals/AlertDetailModal';
import { MapModal } from '@/components/modals/MapModal';
import { format, formatDistanceToNow } from 'date-fns';

const URGENT_TYPES: AlertType[] = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'];

export default function AdminAlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [mapAlert, setMapAlert] = useState<Alert | null>(null);

  useEffect(() => {
    getAllAlerts().then(data => {
      setAlerts(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      setLoading(false);
    });
  }, []);

  const filtered = alerts.filter(a => {
    const matchSearch = !search ||
      a.nodeName.toLowerCase().includes(search.toLowerCase()) ||
      a.place.toLowerCase().includes(search.toLowerCase()) ||
      a.alertType.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || a.alertType === typeFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const activeCount = alerts.filter(a => a.status === 'active').length;
  const urgentCount = alerts.filter(a => URGENT_TYPES.includes(a.alertType) && a.status === 'active').length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">All Alerts</h1>
            <p className="text-slate-500 text-sm mt-1">Platform-wide emergency alert history</p>
          </div>
          {urgentCount > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold px-4 py-2 rounded-xl">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
              {urgentCount} Urgent Active
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Alerts', value: alerts.length, color: 'text-slate-600 bg-slate-100' },
            { label: 'Active', value: activeCount, color: activeCount > 0 ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-100' },
            { label: 'Acknowledged', value: alerts.filter(a => a.status === 'acknowledged').length, color: 'text-blue-600 bg-blue-50' },
            { label: 'Resolved', value: alerts.filter(a => a.status === 'resolved').length, color: 'text-emerald-600 bg-emerald-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-4 flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <Bell className="w-4 h-4" />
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
            <input
              className="aegis-input pl-10"
              placeholder="Search by node, location, or alert type..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="aegis-input pr-8 appearance-none"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="DISTRESS_ALERT">Distress Alert</option>
              <option value="CONFIRMED_FALL">Confirmed Fall</option>
              <option value="MANUAL_SOS">Manual SOS</option>
              <option value="BUZZER_ALERT">Buzzer Alert</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              className="aegis-input pr-8 appearance-none"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Alerts table */}
        <div className="aegis-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['Alert', 'Node', 'Location', 'Vitals', 'Crowd Assist', 'Status', 'Time', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 8 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-slate-100 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <Bell className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                      <p className="text-slate-400 font-medium">No alerts found</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((alert, i) => {
                    const urgent = URGENT_TYPES.includes(alert.alertType);
                    return (
                      <motion.tr
                        key={alert.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className={`hover:bg-slate-50 transition-colors ${urgent && alert.status === 'active' ? 'bg-red-50/30' : ''}`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                              alert.status === 'active' && urgent
                                ? 'bg-red-500 animate-pulse'
                                : alert.status === 'active'
                                ? 'bg-blue-400'
                                : alert.status === 'acknowledged'
                                ? 'bg-blue-300'
                                : 'bg-emerald-400'
                            }`} />
                            <AlertBadge type={alert.alertType} />
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900 text-sm">{alert.nodeName}</div>
                          <div className="text-xs text-slate-400">{alert.triggerSource}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-slate-600 text-sm">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                            <span className="max-w-[160px] truncate">{alert.place}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-0.5 text-xs text-slate-600">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3 text-red-400" />{alert.bpm} BPM
                            </span>
                            <span className="flex items-center gap-1">
                              <Activity className="w-3 h-3 text-blue-400" />{alert.bpSystolic}/{alert.bpDiastolic}
                            </span>
                            <span className="flex items-center gap-1">
                              <Thermometer className="w-3 h-3 text-amber-400" />{alert.temperature}°C
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            alert.crowdAssistStatus === 'active'
                              ? 'bg-purple-50 text-purple-700'
                              : alert.crowdAssistStatus === 'requested'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {alert.crowdAssistStatus.charAt(0).toUpperCase() + alert.crowdAssistStatus.slice(1)}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            alert.status === 'active'
                              ? 'bg-red-50 text-red-700'
                              : alert.status === 'acknowledged'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}>
                            {alert.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">
                          <div>{formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}</div>
                          <div className="text-slate-300">{format(new Date(alert.timestamp), 'MMM d, h:mm a')}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => setSelectedAlert(alert)}
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => setMapAlert(alert)}
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                            >
                              Map
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {selectedAlert && (
        <AlertDetailModal
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onViewMap={() => { setMapAlert(selectedAlert); setSelectedAlert(null); }}
        />
      )}
      {mapAlert && (
        <MapModal alert={mapAlert} onClose={() => setMapAlert(null)} />
      )}
    </div>
  );
}
