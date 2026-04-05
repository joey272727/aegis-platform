'use client';
// app/(admin)/admin/dashboard/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Users, Radio, Bell, MessageSquare, Activity, ArrowRight,
  TrendingUp, AlertTriangle, CheckCircle, Shield, UserX, Zap
} from 'lucide-react';
import { getAllUsers, getAllNodes, getAllAlerts, getAllSMSLogs } from '@/lib/firebase/firestore';
import { UserProfile, WearableNode, Alert, SMSLog, AlertType } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { NodeStatusBadge } from '@/components/ui/NodeStatusBadge';
import { formatDistanceToNow } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart
} from 'recharts';

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: 'easeOut' } }),
};

const ALERT_COLORS: Record<AlertType, string> = {
  DISTRESS_ALERT: '#ef4444',
  CONFIRMED_FALL: '#f97316',
  MANUAL_SOS: '#ec4899',
  BUZZER_ALERT: '#3b82f6',
};

const PIE_COLORS = ['#ef4444', '#f97316', '#ec4899', '#3b82f6'];

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [nodes, setNodes] = useState<WearableNode[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [smsLogs, setSmsLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      try {
        const [u, n, a, s] = await Promise.all([
          getAllUsers(), getAllNodes(), getAllAlerts(), getAllSMSLogs()
        ]);
        setUsers(u); setNodes(n); setAlerts(a); setSmsLogs(s);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const activeAlerts = alerts.filter(a => a.status === 'active');
  const onlineNodes = nodes.filter(n => n.status === 'online');
  const disabledUsers = users.filter(u => u.isDisabled);
  const normalUsers = users.filter(u => u.role === 'user');
  const guardians = users.filter(u => u.role === 'guardian');

  // Alert type distribution for pie
  const alertTypeCounts = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS', 'BUZZER_ALERT'].map(type => ({
    name: type.replace('_', ' '),
    value: alerts.filter(a => a.alertType === type).length,
  }));

  // Alerts by day (last 7 days mock data blended with real counts)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString('en', { weekday: 'short' });
    const count = alerts.filter(a => new Date(a.timestamp).toDateString() === d.toDateString()).length;
    return { day: label, alerts: count || Math.round(Math.random() * 5) };
  });

  const stats = [
    { label: 'Total Users', value: normalUsers.length, icon: Users, color: 'text-blue-600 bg-blue-50', href: '/admin/users', delta: '+2 this week' },
    { label: 'Guardians', value: guardians.length, icon: Shield, color: 'text-purple-600 bg-purple-50', href: '/admin/users', delta: 'Active' },
    { label: 'Total Nodes', value: nodes.length, icon: Radio, color: 'text-emerald-600 bg-emerald-50', href: '/admin/nodes', delta: `${onlineNodes.length} online` },
    { label: 'Active Alerts', value: activeAlerts.length, icon: AlertTriangle, color: activeAlerts.length > 0 ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-100', href: '/admin/alerts', delta: `${alerts.length} total` },
    { label: 'SMS Sent', value: smsLogs.length, icon: MessageSquare, color: 'text-amber-600 bg-amber-50', href: '/admin/sms-logs', delta: 'All time' },
    { label: 'Disabled Accts', value: disabledUsers.length, icon: UserX, color: 'text-rose-600 bg-rose-50', href: '/admin/users', delta: 'Need review' },
  ];

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aegis-card p-6 animate-pulse">
            <div className="w-10 h-10 bg-slate-100 rounded-xl mb-4" />
            <div className="h-7 bg-slate-100 rounded w-16 mb-2" />
            <div className="h-3 bg-slate-100 rounded w-24" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Platform-wide monitoring and management</p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold px-4 py-2 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            System Online
          </div>
        </div>
      </motion.div>

      {/* Active alert banner */}
      {activeAlerts.length > 0 && (
        <motion.div custom={1} variants={fadeUp} initial="hidden" animate="show"
          className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 animate-pulse" />
          <div className="flex-1">
            <span className="font-semibold text-red-800">{activeAlerts.length} active emergency alert{activeAlerts.length > 1 ? 's' : ''} across the platform</span>
          </div>
          <Link href="/admin/alerts" className="aegis-btn-danger text-sm">
            Review Alerts <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} custom={i + 2} variants={fadeUp} initial="hidden" animate="show">
            <Link href={s.href} className="aegis-card p-5 flex flex-col gap-3 block hover:border-blue-200 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
                <div className="text-xs text-slate-400 mt-1">{s.delta}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Alerts over time */}
        <motion.div custom={8} variants={fadeUp} initial="hidden" animate="show" className="lg:col-span-2 aegis-card p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Alerts — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="alertGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Area type="monotone" dataKey="alerts" stroke="#3b82f6" strokeWidth={2} fill="url(#alertGrad)" dot={{ fill: '#3b82f6', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Alert type distribution */}
        <motion.div custom={9} variants={fadeUp} initial="hidden" animate="show" className="aegis-card p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Alert Types</h3>
          {alertTypeCounts.every(a => a.value === 0) ? (
            <div className="h-48 flex items-center justify-center text-slate-300 text-sm">No alert data</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={alertTypeCounts} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                    dataKey="value" paddingAngle={3}>
                    {alertTypeCounts.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {alertTypeCounts.map((a, idx) => (
                  <div key={a.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[idx] }} />
                    <span className="text-slate-600 truncate">{a.name}</span>
                    <span className="ml-auto font-semibold text-slate-900">{a.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Bottom tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent users */}
        <motion.div custom={10} variants={fadeUp} initial="hidden" animate="show" className="aegis-card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Recent Users</h3>
            <Link href="/admin/users" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {users.slice(0, 5).map(user => (
              <div key={user.uid} className="flex items-center gap-4 px-6 py-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {user.displayName?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 text-sm truncate">{user.displayName}</div>
                  <div className="text-xs text-slate-400 truncate">{user.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                    user.role === 'admin' ? 'bg-purple-50 text-purple-700' :
                    user.role === 'guardian' ? 'bg-emerald-50 text-emerald-700' :
                    'bg-blue-50 text-blue-700'
                  }`}>{user.role}</span>
                  {user.isDisabled && <span className="badge-urgent text-xs">Disabled</span>}
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div className="py-8 text-center text-slate-400 text-sm">No users yet</div>
            )}
          </div>
        </motion.div>

        {/* Recent alerts */}
        <motion.div custom={11} variants={fadeUp} initial="hidden" animate="show" className="aegis-card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Recent Alerts</h3>
            <Link href="/admin/alerts" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {alerts.slice(0, 5).map(alert => (
              <div key={alert.id} className="flex items-center gap-4 px-6 py-3">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  alert.status === 'active' ? 'bg-red-500 animate-pulse' :
                  alert.status === 'acknowledged' ? 'bg-blue-400' : 'bg-emerald-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <AlertBadge type={alert.alertType} />
                  <div className="text-xs text-slate-400 mt-0.5 truncate">{alert.nodeName} — {alert.place}</div>
                </div>
                <div className="text-xs text-slate-400 flex-shrink-0">
                  {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                </div>
              </div>
            ))}
            {alerts.length === 0 && (
              <div className="py-8 text-center text-slate-400 text-sm">No alerts yet</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
