'use client';
// app/(user)/nodes/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Edit2, Trash2, Radio, Zap, ZapOff,
  Heart, Activity, Thermometer, MapPin, ChevronDown
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeNodes, addNode, updateNode, deleteNode } from '@/lib/firebase/firestore';
import { WearableNode, NodeStatus, CrowdAssistStatus, ProtocolGroup } from '@/types';
import { NodeStatusBadge } from '@/components/ui/NodeStatusBadge';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

const PROTOCOL_GROUPS: ProtocolGroup[] = ['Family', 'Friend', 'Close Friend', 'Guardian'];

const EMPTY_FORM = {
  nodeName: '', hardwareId: '', thermalThreshold: 38.5, targetGroups: ['Family'] as ProtocolGroup[],
  status: 'online' as NodeStatus, isArmed: false,
  latitude: 14.5995, longitude: 120.9842,
  bpm: 72, bpSystolic: 120, bpDiastolic: 80, temperature: 36.6,
  crowdAssistStatus: 'inactive' as CrowdAssistStatus,
};

export default function ManageNodesPage() {
  const { profile } = useAuth();
  const [nodes, setNodes] = useState<WearableNode[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WearableNode | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    return subscribeNodes(profile.uid, setNodes);
  }, [profile?.uid]);

  const filtered = nodes.filter(n => {
    const matchSearch = !search || n.nodeName.toLowerCase().includes(search.toLowerCase()) || n.hardwareId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || n.status === statusFilter;
    return matchSearch && matchStatus;
  });

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(n: WearableNode) {
    setEditing(n);
    setForm({
      nodeName: n.nodeName, hardwareId: n.hardwareId,
      thermalThreshold: n.thermalThreshold, targetGroups: n.targetGroups,
      status: n.status, isArmed: n.isArmed,
      latitude: n.latitude, longitude: n.longitude,
      bpm: n.bpm, bpSystolic: n.bpSystolic, bpDiastolic: n.bpDiastolic,
      temperature: n.temperature, crowdAssistStatus: n.crowdAssistStatus,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      if (editing) {
        await updateNode(profile.uid, editing.id, form);
        toast.success('Node updated');
      } else {
        await addNode(profile.uid, form);
        toast.success('Node added successfully');
      }
      setModalOpen(false);
    } catch {
      toast.error('Failed to save node');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(node: WearableNode) {
    if (!profile || !confirm(`Remove node "${node.nodeName}"?`)) return;
    try {
      await deleteNode(profile.uid, node.id);
      toast.success('Node removed');
    } catch { toast.error('Failed to remove node'); }
  }

  async function toggleArmed(node: WearableNode) {
    if (!profile) return;
    try {
      await updateNode(profile.uid, node.id, { isArmed: !node.isArmed });
      toast.success(node.isArmed ? 'Node disarmed' : '⚡ Node armed');
    } catch { toast.error('Failed to update node'); }
  }

  function toggleGroup(g: ProtocolGroup) {
    setForm(f => ({
      ...f,
      targetGroups: f.targetGroups.includes(g)
        ? f.targetGroups.filter(x => x !== g)
        : [...f.targetGroups, g],
    }));
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Nodes</h1>
            <p className="text-slate-500 text-sm mt-1">Add and arm simulation wearable devices</p>
          </div>
          <button onClick={openAdd} className="aegis-btn-primary">
            <Plus className="w-4 h-4" /> Add Node
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Nodes', value: nodes.length, color: 'text-blue-600 bg-blue-50' },
            { label: 'Online', value: nodes.filter(n => n.status === 'online').length, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Armed', value: nodes.filter(n => n.isArmed).length, color: 'text-amber-600 bg-amber-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input className="aegis-input pl-10" placeholder="Search nodes..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="relative">
            <select className="aegis-input pr-8 appearance-none" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="warning">Warning</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Node cards */}
        {filtered.length === 0 ? (
          <div className="aegis-card p-16 text-center">
            <Radio className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No nodes yet</p>
            <p className="text-slate-300 text-sm mt-1">Add your first simulation wearable node</p>
            <button onClick={openAdd} className="aegis-btn-primary mt-6 mx-auto">
              <Plus className="w-4 h-4" /> Add Node
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((node, i) => (
              <motion.div key={node.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="aegis-card p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-bold text-slate-900">{node.nodeName}</div>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{node.hardwareId}</div>
                  </div>
                  <NodeStatusBadge status={node.status} />
                </div>

                {/* Vitals */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { icon: Heart, value: node.bpm, unit: 'BPM', color: 'text-red-500' },
                    { icon: Activity, value: `${node.bpSystolic}/${node.bpDiastolic}`, unit: 'BP', color: 'text-blue-500' },
                    { icon: Thermometer, value: `${node.temperature}°`, unit: 'Temp', color: 'text-amber-500' },
                  ].map((m) => (
                    <div key={m.unit} className="bg-slate-50 rounded-xl p-3 text-center">
                      <m.icon className={`w-3.5 h-3.5 mx-auto mb-1 ${m.color}`} />
                      <div className="text-xs font-bold text-slate-900">{m.value}</div>
                      <div className="text-[10px] text-slate-400">{m.unit}</div>
                    </div>
                  ))}
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{node.latitude.toFixed(4)}, {node.longitude.toFixed(4)}</span>
                </div>

                {/* Groups */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {node.targetGroups.map(g => (
                    <span key={g} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">{g}</span>
                  ))}
                </div>

                {/* Armed status */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-slate-500">
                    Updated {formatDistanceToNow(new Date(node.updatedAt), { addSuffix: true })}
                  </span>
                  {node.crowdAssistStatus === 'active' && (
                    <span className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-semibold">Crowd Assist</span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button onClick={() => toggleArmed(node)}
                    className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg transition-colors ${
                      node.isArmed
                        ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}>
                    {node.isArmed ? <><ZapOff className="w-3.5 h-3.5" /> Disarm</> : <><Zap className="w-3.5 h-3.5" /> Arm</>}
                  </button>
                  <button onClick={() => openEdit(node)}
                    className="flex items-center gap-1 text-xs font-semibold py-2 px-3 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(node)}
                    className="flex items-center gap-1 text-xs font-semibold py-2 px-3 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900 mb-5">{editing ? 'Edit Node' : 'Add Simulation Node'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="aegis-label">Node Name</label>
                  <input className="aegis-input" placeholder="Node-Alpha" value={form.nodeName}
                    onChange={e => setForm(f => ({ ...f, nodeName: e.target.value }))} required />
                </div>
                <div>
                  <label className="aegis-label">Hardware ID</label>
                  <input className="aegis-input" placeholder="HW-001" value={form.hardwareId}
                    onChange={e => setForm(f => ({ ...f, hardwareId: e.target.value }))} required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="aegis-label">Status</label>
                  <select className="aegis-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as NodeStatus }))}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="warning">Warning</option>
                  </select>
                </div>
                <div>
                  <label className="aegis-label">Thermal Threshold (°C)</label>
                  <input type="number" step="0.1" className="aegis-input" value={form.thermalThreshold}
                    onChange={e => setForm(f => ({ ...f, thermalThreshold: parseFloat(e.target.value) }))} />
                </div>
              </div>

              <div>
                <label className="aegis-label">Vitals</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: 'bpm', label: 'BPM', step: '1' },
                    { key: 'bpSystolic', label: 'Systolic', step: '1' },
                    { key: 'bpDiastolic', label: 'Diastolic', step: '1' },
                    { key: 'temperature', label: 'Temp °C', step: '0.1' },
                  ].map(f => (
                    <div key={f.key}>
                      <div className="text-xs text-slate-500 mb-1">{f.label}</div>
                      <input type="number" step={f.step} className="aegis-input text-center"
                        value={(form as any)[f.key]}
                        onChange={e => setForm(prev => ({ ...prev, [f.key]: parseFloat(e.target.value) }))} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="aegis-label">Latitude</label>
                  <input type="number" step="0.0001" className="aegis-input" value={form.latitude}
                    onChange={e => setForm(f => ({ ...f, latitude: parseFloat(e.target.value) }))} />
                </div>
                <div>
                  <label className="aegis-label">Longitude</label>
                  <input type="number" step="0.0001" className="aegis-input" value={form.longitude}
                    onChange={e => setForm(f => ({ ...f, longitude: parseFloat(e.target.value) }))} />
                </div>
              </div>

              <div>
                <label className="aegis-label">Target Protocol Groups</label>
                <div className="flex flex-wrap gap-2">
                  {PROTOCOL_GROUPS.map(g => (
                    <button key={g} type="button" onClick={() => toggleGroup(g)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
                        form.targetGroups.includes(g)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                      }`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setForm(f => ({ ...f, isArmed: !f.isArmed }))}
                  className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-colors ${
                    form.isArmed ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-700'
                  }`}>
                  <Zap className="w-4 h-4" />
                  {form.isArmed ? 'Armed' : 'Disarmed'}
                </button>
                <select className="aegis-input flex-1" value={form.crowdAssistStatus}
                  onChange={e => setForm(f => ({ ...f, crowdAssistStatus: e.target.value as CrowdAssistStatus }))}>
                  <option value="inactive">Crowd Assist: Inactive</option>
                  <option value="active">Crowd Assist: Active</option>
                  <option value="requested">Crowd Assist: Requested</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 aegis-btn-secondary justify-center">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 aegis-btn-primary justify-center">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Node'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
