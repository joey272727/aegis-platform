'use client';
// app/(user)/dashboard/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity, Bell, Radio, Users, AlertTriangle, CheckCircle,
  ArrowRight, Plus, Zap, Heart, Thermometer, TrendingUp
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { subscribeAlerts, subscribeNodes, subscribeBuddies } from '@/lib/firebase/firestore';
import { Alert, WearableNode, Buddy, AlertType } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { NodeStatusBadge } from '@/components/ui/NodeStatusBadge';
import { AlertDetailModal } from '@/components/modals/AlertDetailModal';
import { formatDistanceToNow } from 'date-fns';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' } }),
};

const URGENT_TYPES: AlertType[] = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'];

function isUrgent(type: AlertType) {
  return URGENT_TYPES.includes(type);
}

export default function UserDashboard() {
  const { profile } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [nodes, setNodes] = useState<WearableNode[]>([]);
  const [buddies, setBuddies] = useState<Buddy[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  useEffect(() => {
    if (!profile) return;
    const u1 = subscribeAlerts(profile.uid, setAlerts);
    const u2 = subscribeNodes(profile.uid, setNodes);
    const u3 = subscribeBuddies(profile.uid, setBuddies);
    return () => { u1(); u2(); u3(); };
  }, [profile?.uid]);

  const urgentAlerts = alerts.filter(a => isUrgent(a.alertType) && a.status === 'active');
  const activeNodes = nodes.filter(n => n.status === 'online');
  const latestNode = nodes[0] ?? null;

  // Mock BPM chart data from latest node
  const bpmChartData = latestNode
    ? Array.from({ length: 12 }, (_, i) => ({
        time: `${i * 5}m`,
        bpm: Math.round(latestNode.bpm + (Math.random() - 0.5) * 10),
      }))
    : [];

  const stats = [
    {
      label: 'Total Buddies',
      value: buddies.length,
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
      href: '/buddy',
    },
    {
      label: 'Active Nodes',
      value: `${activeNodes.length}/${nodes.length}`,
      icon: Radio,
      color: 'text-emerald-600 bg-emerald-50',
      href: '/nodes',
    },
    {
      label: 'Urgent Alerts',
      value: urgentAlerts.length,
      icon: AlertTriangle,
      color: urgentAlerts.length > 0 ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-100',
      href: '/notifications',
    },
    {
      label: 'Total Alerts',
      value: alerts.length,
      icon: Bell,
      color: 'text-purple-600 bg-purple-50',
      href: '/notifications',
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page header */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Good {getGreeting()},{' '}
              <span className="text-blue-600">{profile?.displayName?.split(' ')[0]}</span> 👋
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {urgentAlerts.length > 0
                ? `⚠️ You have ${urgentAlerts.length} urgent alert${urgentAlerts.length > 1 ? 's' : ''} requiring attention`
                : 'All systems nominal. Monitoring is active.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/nodes" className="aegis-btn-secondary text-sm">
              <Plus className="w-4 h-4" /> Add Node
            </Link>
            <Link href="/notifications" className="aegis-btn-primary text-sm">
              <Bell className="w-4 h-4" /> Alerts
              {urgentAlerts.length > 0 && (
                <span className="bg-white text-red-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {urgentAlerts.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Urgent alert banner */}
      {urgentAlerts.length > 0 && (
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show"
          className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-red-800 text-sm">
              {urgentAlerts.length} Active Emergency Alert{urgentAlerts.length > 1 ? 's' : ''}
            </div>
            <div className="text-red-600 text-xs mt-0.5">
              {urgentAlerts[0]?.alertType} — {urgentAlerts[0]?.nodeName} — {urgentAlerts[0]?.place}
            </div>
          </div>
          <Link href="/notifications" className="aegis-btn-danger text-sm flex-shrink-0">
            View Alerts <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} custom={i + 2} variants={fadeUp} initial="hidden" animate="show">
            <Link href={s.href} className="aegis-card p-5 flex flex-col gap-3 block hover:border-blue-200 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent notifications */}
        <motion.div custom={6} variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-2">
          <div className="aegis-card">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Recent Alerts</h2>
              <Link href="/notifications" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-slate-50">
              {alerts.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                  <p className="text-slate-400 text-sm font-medium">No alerts yet</p>
                  <p className="text-slate-300 text-xs mt-1">Alerts from your nodes will appear here</p>
                </div>
              ) : (
                alerts.slice(0, 6).map((alert) => (
                  <button
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      isUrgent(alert.alertType) ? 'bg-red-500 animate-pulse' : 'bg-blue-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <AlertBadge type={alert.alertType} />
                        <span className="text-xs text-slate-400">{alert.nodeName}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 truncate">{alert.place}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-xs text-slate-400">
                        {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                      </div>
                      <div className={`text-xs font-medium mt-1 ${
                        alert.status === 'active' ? 'text-red-500' :
                        alert.status === 'acknowledged' ? 'text-blue-500' : 'text-emerald-500'
                      }`}>
                        {alert.status.toUpperCase()}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </motion.div>

        {/* Node overview */}
        <motion.div custom={7} variants={fadeUp} initial="hidden" animate="show" className="space-y-4">
          {/* Latest node card */}
          {latestNode ? (
            <div className="aegis-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 text-sm">Latest Node</h3>
                <NodeStatusBadge status={latestNode.status} />
              </div>
              <div className="font-bold text-slate-900 mb-1">{latestNode.nodeName}</div>
              <div className="text-xs text-slate-400 mb-4 font-mono">{latestNode.hardwareId}</div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { icon: Heart, label: 'BPM', value: latestNode.bpm, color: 'text-red-500' },
                  { icon: Activity, label: 'BP', value: `${latestNode.bpSystolic}/${latestNode.bpDiastolic}`, color: 'text-blue-500' },
                  { icon: Thermometer, label: '°C', value: latestNode.temperature, color: 'text-amber-500' },
                ].map((m) => (
                  <div key={m.label} className="bg-slate-50 rounded-xl p-3 text-center">
                    <m.icon className={`w-4 h-4 mx-auto mb-1 ${m.color}`} />
                    <div className="text-sm font-bold text-slate-900">{m.value}</div>
                    <div className="text-xs text-slate-400">{m.label}</div>
                  </div>
                ))}
              </div>

              {bpmChartData.length > 0 && (
                <div className="h-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={bpmChartData}>
                      <defs>
                        <linearGradient id="bpmGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="bpm" stroke="#3b82f6" strokeWidth={2}
                        fill="url(#bpmGrad)" dot={false} />
                      <Tooltip
                        contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
                        labelStyle={{ color: '#64748b' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            <div className="aegis-card p-6 text-center">
              <Radio className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-medium">No nodes yet</p>
              <Link href="/nodes" className="aegis-btn-primary text-xs mt-4 inline-flex">
                <Plus className="w-3.5 h-3.5" /> Add Node
              </Link>
            </div>
          )}

          {/* Quick actions */}
          <div className="aegis-card p-5">
            <h3 className="font-semibold text-slate-900 text-sm mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { href: '/buddy', label: 'Add Emergency Contact', icon: Users, color: 'text-blue-600' },
                { href: '/nodes', label: 'Arm a Node', icon: Zap, color: 'text-amber-600' },
                { href: '/notifications', label: 'View Map', icon: TrendingUp, color: 'text-emerald-600' },
              ].map((a) => (
                <Link key={a.href} href={a.href}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <a.icon className={`w-4 h-4 ${a.color}`} />
                  <span className="text-sm text-slate-700 font-medium">{a.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 ml-auto" />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* All nodes */}
      {nodes.length > 0 && (
        <motion.div custom={8} variants={fadeUp} initial="hidden" animate="show">
          <div className="aegis-card">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Node Overview</h2>
              <Link href="/nodes" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Node</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">BPM</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">BP</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Temp</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Armed</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {nodes.map((node) => (
                    <tr key={node.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3">
                        <div className="font-semibold text-slate-900">{node.nodeName}</div>
                        <div className="text-xs text-slate-400 font-mono">{node.hardwareId}</div>
                      </td>
                      <td className="px-6 py-3"><NodeStatusBadge status={node.status} /></td>
                      <td className="px-6 py-3 font-mono text-slate-700">{node.bpm}</td>
                      <td className="px-6 py-3 font-mono text-slate-700">{node.bpSystolic}/{node.bpDiastolic}</td>
                      <td className="px-6 py-3 font-mono text-slate-700">{node.temperature}°C</td>
                      <td className="px-6 py-3">
                        <span className={node.isArmed
                          ? 'badge-urgent' : 'badge-offline'}>
                          {node.isArmed ? '⚡ Armed' : 'Disarmed'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-400">
                        {formatDistanceToNow(new Date(node.updatedAt), { addSuffix: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {selectedAlert && (
        <AlertDetailModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
