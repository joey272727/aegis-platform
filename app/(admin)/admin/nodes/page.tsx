'use client';
// app/(admin)/admin/nodes/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Radio, Search, Heart, Activity, Thermometer, MapPin,
  Zap, ChevronDown
} from 'lucide-react';
import { getAllNodes, getAllUsers } from '@/lib/firebase/firestore';
import { WearableNode, UserProfile } from '@/types';
import { NodeStatusBadge } from '@/components/ui/NodeStatusBadge';
import { MapModal } from '@/components/modals/MapModal';
import { Alert } from '@/types';
import { formatDistanceToNow } from 'date-fns';

export default function AdminNodesPage() {
  const [nodes, setNodes] = useState<WearableNode[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [previewNode, setPreviewNode] = useState<WearableNode | null>(null);

  useEffect(() => {
    Promise.all([getAllNodes(), getAllUsers()]).then(([n, u]) => {
      setNodes(n);
      setUsers(u);
      setLoading(false);
    });
  }, []);

  const filtered = nodes.filter(n => {
    const matchSearch = !search ||
      n.nodeName.toLowerCase().includes(search.toLowerCase()) ||
      n.hardwareId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || n.status === statusFilter;
    return matchSearch && matchStatus;
  });

  function getUserName(userId: string) {
    return users.find(u => u.uid === userId)?.displayName ?? 'Unknown';
  }

  // Fake map modal using node coords
  function nodeToAlert(node: WearableNode): Alert {
    return {
      id: node.id,
      userId: node.userId,
      nodeId: node.id,
      nodeName: node.nodeName,
      alertType: 'BUZZER_ALERT',
      status: 'active',
      triggerSource: 'Admin Preview',
      place: `Node Location (${node.hardwareId})`,
      latitude: node.latitude,
      longitude: node.longitude,
      bpm: node.bpm,
      bpSystolic: node.bpSystolic,
      bpDiastolic: node.bpDiastolic,
      temperature: node.temperature,
      crowdAssistStatus: node.crowdAssistStatus,
      timestamp: node.updatedAt,
      date: new Date(node.updatedAt).toLocaleDateString(),
      time: new Date(node.updatedAt).toLocaleTimeString(),
    };
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">All Nodes</h1>
            <p className="text-slate-500 text-sm mt-1">Platform-wide wearable simulation node registry</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Nodes', value: nodes.length, color: 'text-blue-600 bg-blue-50' },
            { label: 'Online', value: nodes.filter(n => n.status === 'online').length, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Armed', value: nodes.filter(n => n.isArmed).length, color: 'text-amber-600 bg-amber-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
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
            <input
              className="aegis-input pl-10"
              placeholder="Search by node name or hardware ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="aegis-input pr-8 appearance-none"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="warning">Warning</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Table */}
        <div className="aegis-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {['Node', 'Owner', 'Status', 'Vitals', 'Location', 'Armed', 'Groups', 'Updated', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 9 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-slate-100 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center">
                      <Radio className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                      <p className="text-slate-400 font-medium">No nodes found</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((node, i) => (
                    <motion.tr
                      key={node.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{node.nodeName}</div>
                        <div className="text-xs text-slate-400 font-mono">{node.hardwareId}</div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">{getUserName(node.userId)}</td>
                      <td className="px-5 py-4">
                        <NodeStatusBadge status={node.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-0.5 text-xs text-slate-600">
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-red-400" />{node.bpm} BPM
                          </span>
                          <span className="flex items-center gap-1">
                            <Activity className="w-3 h-3 text-blue-400" />{node.bpSystolic}/{node.bpDiastolic}
                          </span>
                          <span className="flex items-center gap-1">
                            <Thermometer className="w-3 h-3 text-amber-400" />{node.temperature}°C
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-xs text-slate-500 font-mono">
                          {node.latitude.toFixed(4)}, {node.longitude.toFixed(4)}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                          node.isArmed ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {node.isArmed ? <><Zap className="w-3 h-3" /> Armed</> : 'Disarmed'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1">
                          {node.targetGroups.map(g => (
                            <span key={g} className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-full font-medium">
                              {g}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {formatDistanceToNow(new Date(node.updatedAt), { addSuffix: true })}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setPreviewNode(node)}
                          className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" /> Map
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {previewNode && (
        <MapModal
          alert={nodeToAlert(previewNode)}
          onClose={() => setPreviewNode(null)}
        />
      )}
    </div>
  );
}
