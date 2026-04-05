'use client';
// app/(user)/buddy/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, UserCheck, Phone, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeBuddies, addBuddy, updateBuddy, deleteBuddy } from '@/lib/firebase/firestore';
import { Buddy, ProtocolGroup } from '@/types';
import toast from 'react-hot-toast';

const PROTOCOL_GROUPS: ProtocolGroup[] = ['Family', 'Friend', 'Close Friend', 'Guardian'];

const GROUP_COLORS: Record<string, string> = {
  Family: 'bg-blue-50 text-blue-700 border-blue-100',
  Friend: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Close Friend': 'bg-purple-50 text-purple-700 border-purple-100',
  Guardian: 'bg-amber-50 text-amber-700 border-amber-100',
};

const EMPTY_FORM = {
  fullName: '', phoneNumber: '', relationship: '', protocolGroup: 'Family' as ProtocolGroup,
};

export default function ManageBuddyPage() {
  const { profile } = useAuth();
  const [buddies, setBuddies] = useState<Buddy[]>([]);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Buddy | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    return subscribeBuddies(profile.uid, setBuddies);
  }, [profile?.uid]);

  const filtered = buddies.filter(b => {
    const matchSearch = !search || b.fullName.toLowerCase().includes(search.toLowerCase()) || b.phoneNumber.includes(search);
    const matchGroup = groupFilter === 'all' || b.protocolGroup === groupFilter;
    return matchSearch && matchGroup;
  });

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(b: Buddy) {
    setEditing(b);
    setForm({ fullName: b.fullName, phoneNumber: b.phoneNumber, relationship: b.relationship, protocolGroup: b.protocolGroup });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      if (editing) {
        await updateBuddy(profile.uid, editing.id, form);
        toast.success('Contact updated');
      } else {
        await addBuddy(profile.uid, { ...form, isActive: true });
        toast.success('Emergency contact added');
      }
      setModalOpen(false);
    } catch {
      toast.error('Failed to save contact');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(buddy: Buddy) {
    if (!profile || !confirm(`Remove ${buddy.fullName} from your contacts?`)) return;
    try {
      await deleteBuddy(profile.uid, buddy.id);
      toast.success('Contact removed');
    } catch {
      toast.error('Failed to remove contact');
    }
  }

  const groupCounts = PROTOCOL_GROUPS.reduce((acc, g) => {
    acc[g] = buddies.filter(b => b.protocolGroup === g).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Buddy</h1>
            <p className="text-slate-500 text-sm mt-1">Emergency contacts who'll be notified when alerts fire</p>
          </div>
          <button onClick={openAdd} className="aegis-btn-primary">
            <Plus className="w-4 h-4" /> Add Contact
          </button>
        </div>

        {/* Protocol group summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {PROTOCOL_GROUPS.map(g => (
            <button
              key={g}
              onClick={() => setGroupFilter(groupFilter === g ? 'all' : g)}
              className={`aegis-card p-4 text-left transition-all ${groupFilter === g ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
            >
              <div className={`inline-flex text-xs font-semibold px-2.5 py-1 rounded-full border mb-2 ${GROUP_COLORS[g]}`}>{g}</div>
              <div className="text-2xl font-bold text-slate-900">{groupCounts[g] || 0}</div>
              <div className="text-xs text-slate-400">contacts</div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="aegis-input pl-10" placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Contact list */}
        {filtered.length === 0 ? (
          <div className="aegis-card p-16 text-center">
            <Users className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No contacts yet</p>
            <p className="text-slate-300 text-sm mt-1">Add emergency contacts to receive alerts when nodes fire</p>
            <button onClick={openAdd} className="aegis-btn-primary mt-6 mx-auto">
              <Plus className="w-4 h-4" /> Add First Contact
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="aegis-card p-5"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                    {b.fullName.charAt(0).toUpperCase()}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${GROUP_COLORS[b.protocolGroup] || 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                    {b.protocolGroup}
                  </span>
                </div>
                <div className="font-semibold text-slate-900 mb-1">{b.fullName}</div>
                <div className="text-sm text-slate-500 mb-1">{b.relationship}</div>
                <div className="flex items-center gap-1.5 text-sm text-slate-600 mb-4">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {b.phoneNumber}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(b)}
                    className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(b)}
                    className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl"
          >
            <h2 className="text-xl font-bold text-slate-900 mb-5">
              {editing ? 'Edit Contact' : 'Add Emergency Contact'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="aegis-label">Full Name</label>
                <input className="aegis-input" placeholder="Juan Dela Cruz" value={form.fullName}
                  onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} required />
              </div>
              <div>
                <label className="aegis-label">Phone Number</label>
                <input className="aegis-input" placeholder="+63 917 123 4567" value={form.phoneNumber}
                  onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} required />
              </div>
              <div>
                <label className="aegis-label">Relationship</label>
                <input className="aegis-input" placeholder="e.g. Mother, Best Friend" value={form.relationship}
                  onChange={e => setForm(f => ({ ...f, relationship: e.target.value }))} required />
              </div>
              <div>
                <label className="aegis-label">Protocol Group</label>
                <select className="aegis-input" value={form.protocolGroup}
                  onChange={e => setForm(f => ({ ...f, protocolGroup: e.target.value as ProtocolGroup }))}>
                  {PROTOCOL_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 aegis-btn-secondary justify-center">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex-1 aegis-btn-primary justify-center">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Contact'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
