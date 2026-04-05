'use client';
// app/(user)/notifications/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Filter, MapPin, Heart, Activity, Thermometer, CheckCircle, Search } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeAlerts, acknowledgeAlert } from '@/lib/firebase/firestore';
import { Alert, AlertType } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { AlertDetailModal } from '@/components/modals/AlertDetailModal';
import { MapModal } from '@/components/modals/MapModal';
import toast from 'react-hot-toast';
import { formatDistanceToNow, format } from 'date-fns';

const URGENT_TYPES: AlertType[] = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'];

export default function NotificationsPage() {
  const { profile } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [mapAlert, setMapAlert] = useState<Alert | null>(null);

  useEffect(() => {
    if (!profile) return;
    return subscribeAlerts(profile.uid, setAlerts);
  }, [profile?.uid]);

  const filtered = alerts.filter(a => {
    const matchSearch = !search || a.nodeName.toLowerCase().includes(search.toLowerCase()) || a.place.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || a.alertType === typeFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const urgentCount = alerts.filter(a => URGENT_TYPES.includes(a.alertType) && a.status === 'active').length;

  async function handleAcknowledge(alert: Alert) {
    if (!profile) return;
    try {
      await acknowledgeAlert(profile.uid, alert.id, profile.displayName);
      toast.success('Alert acknowledged');
    } catch { toast.error('Failed to acknowledge'); }
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
            <p className="text-slate-500 text-sm mt-1">
              {urgentCount > 0
                ? <span className="text-red-600 font-medium">{urgentCount} urgent alert{urgentCount > 1 ? 's' : ''} need attention</span>
                : 'Real-time alert feed from your nodes'}
            </p>
          </div>
          {urgentCount > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold px-4 py-2 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {urgentCount} Active
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="aegis-input pl-10" placeholder="Search by node or location..." value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="aegis-input" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="DISTRESS_ALERT">Distress Alert</option>
            <option value="CONFIRMED_FALL">Confirmed Fall</option>
            <option value="MANUAL_SOS">Manual SOS</option>
            <option value="BUZZER_ALERT">Buzzer Alert</option>
          </select>
          <select className="aegis-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {/* Alert list */}
        {filtered.length === 0 ? (
          <div className="aegis-card p-16 text-center">
            <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No alerts found</p>
            <p className="text-slate-300 text-sm mt-1">
              {alerts.length === 0 ? 'Alerts from your armed nodes will appear here' : 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((alert, i) => {
              const urgent = URGENT_TYPES.includes(alert.alertType);
              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`aegis-card p-5 ${urgent && alert.status === 'active' ? 'border-red-200 bg-red-50/30' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Pulse dot */}
                    <div className="mt-1 flex-shrink-0">
                      <span className={`block w-2.5 h-2.5 rounded-full ${
                        alert.status === 'active' && urgent ? 'bg-red-500 animate-pulse' :
                        alert.status === 'active' ? 'bg-blue-400' :
                        alert.status === 'acknowledged' ? 'bg-blue-300' : 'bg-emerald-400'
                      }`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Top row */}
                      <div className="flex items-center flex-wrap gap-2 mb-2">
                        <AlertBadge type={alert.alertType} />
                        <span className="text-sm font-semibold text-slate-700">{alert.nodeName}</span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          alert.status === 'active' ? 'bg-red-50 text-red-700' :
                          alert.status === 'acknowledged' ? 'bg-blue-50 text-blue-700' :
                          'bg-emerald-50 text-emerald-700'
                        }`}>{alert.status.toUpperCase()}</span>
                        <span className="text-xs text-slate-400 ml-auto">
                          {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-3">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {alert.place}
                        </span>
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3 text-red-400" /> {alert.bpm} BPM
                        </span>
                        <span className="flex items-center gap-1">
                          <Activity className="w-3 h-3 text-blue-400" /> {alert.bpSystolic}/{alert.bpDiastolic} mmHg
                        </span>
                        <span className="flex items-center gap-1">
                          <Thermometer className="w-3 h-3 text-amber-400" /> {alert.temperature}°C
                        </span>
                        {alert.guardianDistance != null && (
                          <span className="text-slate-400">
                            Guardian: {alert.guardianDistance}m away
                          </span>
                        )}
                      </div>

                      {/* Date/time */}
                      <div className="text-xs text-slate-400 mb-3">
                        {format(new Date(alert.timestamp), 'MMMM d, yyyy — h:mm:ss a')}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setSelectedAlert(alert)}
                          className="aegis-btn-secondary text-xs py-1.5 px-3">
                          View Details
                        </button>
                        <button onClick={() => setMapAlert(alert)}
                          className="aegis-btn-secondary text-xs py-1.5 px-3">
                          <MapPin className="w-3.5 h-3.5" /> View on Map
                        </button>
                        {alert.status === 'active' && (
                          <button onClick={() => handleAcknowledge(alert)}
                            className="aegis-btn-primary text-xs py-1.5 px-3">
                            <CheckCircle className="w-3.5 h-3.5" /> Acknowledge
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {selectedAlert && (
        <AlertDetailModal alert={selectedAlert} onClose={() => setSelectedAlert(null)}
          onViewMap={() => { setMapAlert(selectedAlert); setSelectedAlert(null); }} />
      )}
      {mapAlert && (
        <MapModal alert={mapAlert} onClose={() => setMapAlert(null)} />
      )}
    </div>
  );
}
