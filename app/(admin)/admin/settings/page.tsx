'use client';
// app/(admin)/admin/settings/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, MessageSquare, Shield, ToggleLeft, Save, Loader2, Users } from 'lucide-react';
import { getSystemSettings, updateSystemSettings } from '@/lib/firebase/firestore';
import { SystemSettings } from '@/types';
import toast from 'react-hot-toast';

const DEFAULT_SETTINGS: SystemSettings = {
  platformName: 'AEGIS',
  smsEnabled: true,
  smsGateway: 'semaphore',
  defaultAlertCooldown: 60,
  maintenanceMode: false,
  allowRegistration: true,
  defaultFeatures: {
    canViewMap: true,
    canViewSMSLogs: true,
    canManageNodes: true,
    canManageBuddy: true,
    canViewNotifications: true,
  },
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSystemSettings().then(s => {
      if (s) setSettings(s);
      setLoading(false);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSystemSettings(settings);
      toast.success('Settings saved');
    } catch { toast.error('Failed to save settings'); }
    finally { setSaving(false); }
  }

  function toggleFeature(key: keyof SystemSettings['defaultFeatures']) {
    setSettings(s => ({ ...s, defaultFeatures: { ...s.defaultFeatures, [key]: !s.defaultFeatures[key] } }));
  }

  if (loading) {
    return <div className="p-6 flex items-center justify-center h-64"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">System Settings</h1>

        <form onSubmit={handleSave} className="space-y-6">
          {/* General */}
          <div className="aegis-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <Settings className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="font-semibold text-slate-900">General</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="aegis-label">Platform Name</label>
                <input className="aegis-input" value={settings.platformName}
                  onChange={e => setSettings(s => ({ ...s, platformName: e.target.value }))} />
              </div>
              <div>
                <label className="aegis-label">Alert Cooldown (seconds)</label>
                <input type="number" className="aegis-input" value={settings.defaultAlertCooldown}
                  onChange={e => setSettings(s => ({ ...s, defaultAlertCooldown: parseInt(e.target.value) }))} />
              </div>
              {[
                { key: 'maintenanceMode' as const, label: 'Maintenance Mode', desc: 'Restrict platform access for non-admins' },
                { key: 'allowRegistration' as const, label: 'Allow Registration', desc: 'Let new users sign up' },
              ].map(tog => (
                <div key={tog.key} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <div className="font-medium text-slate-900 text-sm">{tog.label}</div>
                    <div className="text-xs text-slate-400">{tog.desc}</div>
                  </div>
                  <button type="button" onClick={() => setSettings(s => ({ ...s, [tog.key]: !s[tog.key] }))}
                    className={`relative w-11 h-6 rounded-full transition-colors ${settings[tog.key] ? 'bg-blue-600' : 'bg-slate-200'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings[tog.key] ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* SMS */}
          <div className="aegis-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-emerald-600" />
              </div>
              <h2 className="font-semibold text-slate-900">SMS Integration</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium text-slate-900 text-sm">Enable SMS Notifications</div>
                  <div className="text-xs text-slate-400">Send SMS when urgent alerts fire</div>
                </div>
                <button type="button" onClick={() => setSettings(s => ({ ...s, smsEnabled: !s.smsEnabled }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${settings.smsEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}>
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.smsEnabled ? 'translate-x-5' : ''}`} />
                </button>
              </div>
              <div>
                <label className="aegis-label">SMS Gateway</label>
                <select className="aegis-input" value={settings.smsGateway}
                  onChange={e => setSettings(s => ({ ...s, smsGateway: e.target.value as any }))}>
                  <option value="semaphore">Semaphore (Philippines)</option>
                  <option value="vonage">Vonage / Nexmo</option>
                  <option value="twilio">Twilio</option>
                </select>
              </div>
            </div>
          </div>

          {/* Default features */}
          <div className="aegis-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Default User Features</h2>
                <p className="text-xs text-slate-400">Applied to newly registered users</p>
              </div>
            </div>
            <div className="space-y-2">
              {Object.entries(settings.defaultFeatures).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                  <span className="text-sm text-slate-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^can/, '').trim()}
                  </span>
                  <button type="button" onClick={() => toggleFeature(key as any)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${val ? 'bg-blue-600' : 'bg-slate-200'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${val ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving} className="aegis-btn-primary w-full justify-center py-3">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Settings</>}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
