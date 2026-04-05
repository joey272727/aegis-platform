'use client';
// components/modals/UserFeaturesModal.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Settings2, MapPin, MessageSquare, Radio, Users, Bell } from 'lucide-react';
import { UserProfile } from '@/types';

interface Props {
  user: UserProfile;
  onClose: () => void;
  onSave: (features: UserProfile['features']) => Promise<void>;
}

const FEATURE_CONFIG: { key: keyof UserProfile['features']; label: string; desc: string; icon: typeof MapPin }[] = [
  { key: 'canViewMap', label: 'View Alert Map', desc: 'Access the map modal for location viewing', icon: MapPin },
  { key: 'canViewSMSLogs', label: 'View SMS Logs', desc: 'Access SMS notification history', icon: MessageSquare },
  { key: 'canManageNodes', label: 'Manage Nodes', desc: 'Add, edit, and arm simulation devices', icon: Radio },
  { key: 'canManageBuddy', label: 'Manage Buddy', desc: 'Add and edit emergency contacts', icon: Users },
  { key: 'canViewNotifications', label: 'View Notifications', desc: 'Access the real-time alert feed', icon: Bell },
];

export function UserFeaturesModal({ user, onClose, onSave }: Props) {
  const [features, setFeatures] = useState<UserProfile['features']>({ ...user.features });
  const [saving, setSaving] = useState(false);

  function toggle(key: keyof UserProfile['features']) {
    setFeatures(f => ({ ...f, [key]: !f[key] }));
  }

  async function handleSave() {
    setSaving(true);
    await onSave(features);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <Settings2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Feature Access</h2>
              <p className="text-xs text-slate-400">{user.displayName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <p className="text-sm text-slate-500 mb-4">
            Control which features this user can access. Changes apply immediately after saving.
          </p>
          {FEATURE_CONFIG.map(fc => (
            <div key={fc.key}
              className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                <fc.icon className="w-4.5 h-4.5 w-[18px] h-[18px] text-slate-500" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-900 text-sm">{fc.label}</div>
                <div className="text-xs text-slate-400 mt-0.5">{fc.desc}</div>
              </div>
              {/* Toggle */}
              <button
                onClick={() => toggle(fc.key)}
                className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                  features[fc.key] ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  features[fc.key] ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="flex-1 aegis-btn-secondary justify-center">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 aegis-btn-primary justify-center">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
