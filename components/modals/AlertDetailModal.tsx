'use client';
// components/modals/AlertDetailModal.tsx
import { motion } from 'framer-motion';
import { X, MapPin, Heart, Activity, Thermometer, Clock, Radio, Users, Zap } from 'lucide-react';
import { Alert } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { format } from 'date-fns';

interface Props {
  alert: Alert;
  onClose: () => void;
  onViewMap?: () => void;
}

export function AlertDetailModal({ alert, onClose, onViewMap }: Props) {
  const isUrgent = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'].includes(alert.alertType);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className={`px-6 py-5 flex items-start justify-between ${isUrgent ? 'bg-red-50 border-b border-red-100' : 'bg-blue-50 border-b border-blue-100'}`}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <AlertBadge type={alert.alertType} />
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                alert.status === 'active' ? 'bg-red-100 text-red-700' :
                alert.status === 'acknowledged' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
              }`}>{alert.status.toUpperCase()}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{alert.nodeName}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{alert.triggerSource}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/60 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Location */}
          <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl">
            <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="font-semibold text-slate-900">{alert.place}</div>
              <div className="text-xs text-slate-400 font-mono mt-0.5">
                {alert.latitude.toFixed(6)}, {alert.longitude.toFixed(6)}
              </div>
            </div>
          </div>

          {/* Vitals grid */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Vitals at Alert Time</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Heart, label: 'Heart Rate', value: `${alert.bpm} BPM`, color: 'text-red-500 bg-red-50' },
                { icon: Activity, label: 'Blood Pressure', value: `${alert.bpSystolic}/${alert.bpDiastolic}`, color: 'text-blue-500 bg-blue-50' },
                { icon: Thermometer, label: 'Temperature', value: `${alert.temperature}°C`, color: 'text-amber-500 bg-amber-50' },
              ].map(m => (
                <div key={m.label} className="bg-slate-50 rounded-2xl p-4 text-center">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center mx-auto mb-2 ${m.color}`}>
                    <m.icon className="w-4 h-4" />
                  </div>
                  <div className="font-bold text-slate-900 text-sm">{m.value}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Response info */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Clock, label: 'Date & Time', value: format(new Date(alert.timestamp), 'MMM d, yyyy — h:mm:ss a') },
              { icon: Radio, label: 'Trigger Source', value: alert.triggerSource },
              ...(alert.guardianDistance != null ? [{ icon: Users, label: 'Guardian Distance', value: `${alert.guardianDistance}m` }] : []),
              ...(alert.responseTime != null ? [{ icon: Clock, label: 'Response Time', value: `${alert.responseTime}s` }] : []),
              { icon: Zap, label: 'Crowd Assist', value: alert.crowdAssistStatus.charAt(0).toUpperCase() + alert.crowdAssistStatus.slice(1) },
            ].map(row => (
              <div key={row.label} className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <row.icon className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">{row.label}</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{row.value}</div>
                </div>
              </div>
            ))}
          </div>

          {alert.acknowledgedBy && (
            <div className="p-3 bg-blue-50 rounded-xl text-xs text-blue-700">
              Acknowledged by <span className="font-semibold">{alert.acknowledgedBy}</span>
              {alert.acknowledgedAt && ` at ${format(new Date(alert.acknowledgedAt), 'h:mm a')}`}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 aegis-btn-secondary justify-center">Close</button>
          {onViewMap && (
            <button onClick={onViewMap} className="flex-1 aegis-btn-primary justify-center">
              <MapPin className="w-4 h-4" /> View on Map
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
