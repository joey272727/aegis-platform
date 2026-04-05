'use client';
// app/(user)/settings/page.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Shield, Phone, Save, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { updateUserProfile } from '@/lib/firebase/firestore';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { profile } = useAuth();
  const [profileForm, setProfileForm] = useState({
    displayName: profile?.displayName || '',
    phone: profile?.phone || '',
  });
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    try {
      await updateUserProfile(profile.uid, profileForm);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
    finally { setSavingProfile(false); }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    if (!auth.currentUser || !profile) return;
    setSavingPw(true);
    try {
      const cred = EmailAuthProvider.credential(profile.email, pwForm.current);
      await reauthenticateWithCredential(auth.currentUser, cred);
      await updatePassword(auth.currentUser, pwForm.newPw);
      toast.success('Password changed successfully');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err: any) {
      toast.error(err.code === 'auth/wrong-password' ? 'Current password is incorrect' : 'Failed to change password');
    } finally { setSavingPw(false); }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>

        {/* Profile */}
        <div className="aegis-card p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Profile Information</h2>
              <p className="text-xs text-slate-400">Update your personal details</p>
            </div>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="aegis-label">Display Name</label>
              <input className="aegis-input" value={profileForm.displayName}
                onChange={e => setProfileForm(f => ({ ...f, displayName: e.target.value }))} />
            </div>
            <div>
              <label className="aegis-label">Email (read-only)</label>
              <input className="aegis-input bg-slate-50 text-slate-400" value={profile?.email || ''} disabled />
            </div>
            <div>
              <label className="aegis-label">Phone Number</label>
              <input className="aegis-input" placeholder="+63 917 123 4567" value={profileForm.phone}
                onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <button type="submit" disabled={savingProfile} className="aegis-btn-primary">
              {savingProfile ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Profile</>}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="aegis-card p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
              <Lock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Change Password</h2>
              <p className="text-xs text-slate-400">Keep your account secure</p>
            </div>
          </div>
          <form onSubmit={changePassword} className="space-y-4">
            {[
              { key: 'current', label: 'Current Password', ph: '••••••••' },
              { key: 'newPw', label: 'New Password', ph: 'At least 8 characters' },
              { key: 'confirm', label: 'Confirm New Password', ph: 'Repeat new password' },
            ].map(f => (
              <div key={f.key}>
                <label className="aegis-label">{f.label}</label>
                <input type="password" className="aegis-input" placeholder={f.ph}
                  value={(pwForm as any)[f.key]}
                  onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}
            <button type="submit" disabled={savingPw} className="aegis-btn-primary">
              {savingPw ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : <><Shield className="w-4 h-4" /> Change Password</>}
            </button>
          </form>
        </div>

        {/* Feature flags (read-only for user) */}
        {profile && (
          <div className="aegis-card p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Feature Access</h2>
                <p className="text-xs text-slate-400">Controlled by your administrator</p>
              </div>
            </div>
            <div className="space-y-3">
              {Object.entries(profile.features || {}).map(([key, enabled]) => (
                <div key={key} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <span className="text-sm text-slate-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^can/, '').trim()}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                  }`}>{enabled ? 'Enabled' : 'Disabled'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
