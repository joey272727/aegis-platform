'use client';
// app/(guardian)/guardian/dashboard/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Bell, Users, MapPin, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getAllAlerts, getAllUsers, acknowledgeAlert } from '@/lib/firebase/firestore';
import { Alert, UserProfile } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { MapModal } from '@/components/modals/MapModal';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const URGENT_TYPES = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'];

export default function GuardianDashboard() {
  const { profile } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [mapAlert, setMapAlert] = useState<Alert | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [a, u] = await Promise.all([getAllAlerts(), getAllUsers()]);
      setAlerts(a);
      setUsers(u.filter(u => u.role === 'user'));
      setLoading(false);
    }
    load();
  }, []);

  const activeAlerts = alerts.filter(a => a.status === 'active' && URGENT_TYPES.includes(a.alertType));

  async function handleAck(alert: Alert) {
    if (!profile) return;
    try {
      await acknowledgeAlert(alert.userId, alert.id, profile.displayName);
      toast.success('Alert acknowledged');
      setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, status: 'acknowledged' as const, acknowledgedBy: profile.displayName } : a));
    } catch { toast.error('Failed to acknowledge'); }
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Guardian Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Monitor linked users and respond to emergencies</p>
          </div>
          {activeAlerts.length > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold px-4 py-2 rounded-xl">
              <AlertTriangle className="w-4 h-4 animate-pulse" />
              {activeAlerts.length} Active Emergency
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Active Emergencies', value: activeAlerts.length, icon: Bell, color: activeAlerts.length > 0 ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-100' },
            { label: 'Linked Users', value: users.length, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Total Alerts Today', value: alerts.filter(a => new Date(a.timestamp).toDateString() === new Date().toDateString()).length, icon: Clock, color: 'text-purple-600 bg-purple-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Active emergencies */}
        {activeAlerts.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Active Emergencies
            </h2>
            <div className="space-y-3">
              {activeAlerts.map(alert => (
                <div key={alert.id} className="aegis-card p-5 border-red-200 bg-red-50/20">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertBadge type={alert.alertType} />
                        <span className="font-semibold text-slate-900">{alert.nodeName}</span>
                        <span className="text-xs text-slate-400">
                          {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 mb-1">
                        <MapPin className="inline w-3.5 h-3.5 mr-1 text-slate-400" />
                        {alert.place}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setMapAlert(alert)}
                        className="aegis-btn-secondary text-xs py-1.5 px-3">
                        <MapPin className="w-3.5 h-3.5" /> Map
                      </button>
                      <button onClick={() => handleAck(alert)}
                        className="aegis-btn-primary text-xs py-1.5 px-3">
                        <CheckCircle className="w-3.5 h-3.5" /> Acknowledge
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All recent alerts */}
        <div className="aegis-card">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Alert History</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-6 py-4 animate-pulse">
                  <div className="h-4 bg-slate-100 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              ))
            ) : alerts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">No alerts yet</div>
            ) : (
              alerts.slice(0, 10).map(alert => (
                <div key={alert.id} className="flex items-center gap-4 px-6 py-4">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    alert.status === 'active' ? 'bg-red-500 animate-pulse' :
                    alert.status === 'acknowledged' ? 'bg-blue-400' : 'bg-emerald-400'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <AlertBadge type={alert.alertType} />
                      <span className="text-sm text-slate-700">{alert.nodeName}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{alert.place}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setMapAlert(alert)} className="text-blue-600 hover:text-blue-700 text-xs font-medium">
                      View Map
                    </button>
                    <span className="text-xs text-slate-400">
                      {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {mapAlert && <MapModal alert={mapAlert} onClose={() => setMapAlert(null)} />}
    </div>
  );
}
