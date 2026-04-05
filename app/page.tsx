'use client';
// app/page.tsx
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Shield, Activity, Bell, MapPin, Users, Zap,
  ArrowRight, CheckCircle, Heart, Phone, Radio
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' }
  }),
};

const FEATURES = [
  {
    icon: Radio,
    title: 'Simulation Wearable Nodes',
    desc: 'Add and arm virtual sensor nodes with configurable thresholds for BPM, BP, temperature, and location.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Bell,
    title: 'Real-Time Alert Routing',
    desc: 'Instant notifications for DISTRESS, FALL, SOS, and BUZZER alerts routed to the right contacts.',
    color: 'bg-rose-50 text-rose-600',
  },
  {
    icon: MapPin,
    title: 'Live Map Tracking',
    desc: 'View exact node coordinates on an interactive map with guardian distance and response metrics.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Users,
    title: 'Buddy & Guardian System',
    desc: 'Enlist emergency contacts with protocol groups — Family, Friends, Guardians — and auto-route SMS.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: Phone,
    title: 'SMS Notifications',
    desc: 'Automated SMS via Semaphore PH or Vonage when urgent alerts fire. Full delivery log included.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Granular access control for Admin, User, and Guardian roles with admin-controlled feature flags.',
    color: 'bg-indigo-50 text-indigo-600',
  },
];

const ALERT_TYPES = [
  { type: 'DISTRESS_ALERT', color: 'bg-red-500', label: 'Distress' },
  { type: 'CONFIRMED_FALL', color: 'bg-orange-500', label: 'Fall' },
  { type: 'MANUAL_SOS', color: 'bg-rose-500', label: 'SOS' },
  { type: 'BUZZER_ALERT', color: 'bg-blue-500', label: 'Buzzer' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-gradient flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">AEGIS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/register" className="aegis-btn-primary text-sm">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-24 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-blue-200/20 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-0 w-[400px] h-[400px] rounded-full bg-indigo-200/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-4 py-2 rounded-full mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Real-Time Emergency Monitoring Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-5xl md:text-7xl font-bold text-slate-900 leading-[1.08] tracking-tight mb-6"
            >
              Guard lives with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                intelligent
              </span>{' '}
              wearable nodes
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto"
            >
              AEGIS routes distress alerts from wearable simulation nodes to the right people — instantly.
              Guardians get notified, SMS fires, and every event is logged.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/register" className="aegis-btn-primary px-8 py-3.5 text-base">
                Start Monitoring Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login" className="aegis-btn-secondary px-8 py-3.5 text-base">
                Sign In to Dashboard
              </Link>
            </motion.div>

            {/* Alert type pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center justify-center gap-3 mt-12"
            >
              {ALERT_TYPES.map(({ type, color, label }) => (
                <div key={type} className="flex items-center gap-2 bg-white border border-slate-100 rounded-full px-4 py-2 shadow-sm">
                  <span className={`w-2 h-2 rounded-full ${color} animate-pulse`} />
                  <span className="text-xs font-semibold text-slate-600">{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Dashboard preview mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-20 relative max-w-5xl mx-auto"
          >
            <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_32px_80px_rgba(0,0,0,0.12)] overflow-hidden">
              {/* Browser chrome */}
              <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="flex-1 mx-4 bg-white rounded-lg px-4 py-1.5 text-xs text-slate-400 font-mono border border-slate-200">
                  app.aegis.dev/dashboard
                </div>
              </div>

              {/* Mock dashboard content */}
              <div className="p-6 bg-slate-50 grid grid-cols-4 gap-4">
                {[
                  { label: 'Active Nodes', value: '12', icon: Radio, color: 'text-blue-600 bg-blue-50' },
                  { label: 'Urgent Alerts', value: '3', icon: Bell, color: 'text-red-600 bg-red-50' },
                  { label: 'Buddies', value: '8', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
                  { label: 'SMS Sent', value: '47', icon: Phone, color: 'text-purple-600 bg-purple-50' },
                ].map((s) => (
                  <div key={s.label} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                      <s.icon className="w-4.5 h-4.5 w-[18px] h-[18px]" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="px-6 pb-6 bg-slate-50 grid grid-cols-3 gap-4">
                {/* Alert feed mockup */}
                <div className="col-span-2 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                  <div className="text-sm font-semibold text-slate-700 mb-3">Live Alert Feed</div>
                  {[
                    { type: 'DISTRESS_ALERT', node: 'Node-Alpha', time: '2m ago', color: 'bg-red-500' },
                    { type: 'CONFIRMED_FALL', node: 'Node-Beta', time: '15m ago', color: 'bg-orange-500' },
                    { type: 'BUZZER_ALERT', node: 'Node-Gamma', time: '1h ago', color: 'bg-blue-500' },
                  ].map((a) => (
                    <div key={a.type} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                      <span className={`w-2 h-2 rounded-full ${a.color} flex-shrink-0`} />
                      <span className="text-xs font-mono font-semibold text-slate-600">{a.type}</span>
                      <span className="text-xs text-slate-400 ml-auto">{a.node}</span>
                      <span className="text-xs text-slate-400">{a.time}</span>
                    </div>
                  ))}
                </div>

                {/* Node status */}
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                  <div className="text-sm font-semibold text-slate-700 mb-3">Node Health</div>
                  {[
                    { name: 'Alpha', bpm: 88, status: 'online' },
                    { name: 'Beta', bpm: 72, status: 'warning' },
                    { name: 'Gamma', bpm: 0, status: 'offline' },
                  ].map((n) => (
                    <div key={n.name} className="flex items-center gap-2 py-2 border-b border-slate-50 last:border-0">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        n.status === 'online' ? 'bg-emerald-500' : n.status === 'warning' ? 'bg-amber-500' : 'bg-slate-300'
                      }`} />
                      <span className="text-xs font-semibold text-slate-700">{n.name}</span>
                      <span className="text-xs text-slate-400 ml-auto">{n.bpm > 0 ? `${n.bpm} BPM` : '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="absolute -top-4 -right-4 bg-white rounded-2xl border border-slate-100 shadow-lg px-4 py-3 flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center">
                <Bell className="w-4 h-4 text-red-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">DISTRESS_ALERT</div>
                <div className="text-xs text-slate-500">SMS sent to 3 contacts</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.p custom={0} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="text-blue-600 font-semibold text-sm mb-3 tracking-wide uppercase">
              Platform Features
            </motion.p>
            <motion.h2 custom={1} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="text-4xl font-bold text-slate-900 mb-4">
              Everything you need to protect lives
            </motion.h2>
            <motion.p custom={2} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="text-slate-500 text-lg max-w-2xl mx-auto">
              A complete emergency monitoring stack — from node simulation to guardian response.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="aegis-card p-6 group"
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">How AEGIS works</h2>
            <p className="text-slate-500 text-lg">From sensor to guardian, in seconds.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200" />
            {[
              { step: '01', title: 'Node Fires Alert', desc: 'Wearable node detects distress via BPM, BP, or manual trigger.', icon: Radio },
              { step: '02', title: 'Platform Receives', desc: 'AEGIS processes the alert and classifies urgency level.', icon: Zap },
              { step: '03', title: 'SMS Dispatched', desc: 'Emergency contacts and guardians receive instant SMS alerts.', icon: Phone },
              { step: '04', title: 'Guardian Responds', desc: 'Guardians view location, acknowledge alerts, and log responses.', icon: CheckCircle },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                className="flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-white border-2 border-blue-100 shadow-card flex items-center justify-center">
                    <s.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </div>
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500 text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }} />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex items-center justify-center gap-2 mb-8">
              <Heart className="w-5 h-5 text-red-300 animate-pulse" />
              <span className="text-blue-100 font-semibold text-sm">Protecting people in real time</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Start monitoring with AEGIS today
            </h2>
            <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
              Set up nodes, enlist guardians, and receive instant alerts — all in one platform built for emergency response.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register"
                className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold px-8 py-4 rounded-2xl hover:bg-blue-50 transition-colors shadow-lg text-base">
                Create Free Account <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login"
                className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/20 transition-colors text-base">
                Admin Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-blue-600 flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-white">AEGIS</span>
            <span className="text-slate-600 text-sm">Wearable Emergency Monitoring</span>
          </div>
          <p className="text-sm">© 2024 AEGIS Platform. Built for safety, designed for clarity.</p>
        </div>
      </footer>
    </div>
  );
}
