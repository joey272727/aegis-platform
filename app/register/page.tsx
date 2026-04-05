'use client';
// app/register/page.tsx
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Shield, Eye, EyeOff, Loader2, ArrowRight, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { registerUser } from '@/lib/firebase/auth';

const BENEFITS = [
  'Free node simulation setup',
  'Real-time alert routing',
  'SMS notifications via Semaphore',
  'Guardian response tracking',
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    displayName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await registerUser(form.email, form.password, form.displayName, form.phone);
      toast.success('Account created! Welcome to AEGIS.');
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Email already in use. Try signing in.'
        : err.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-hero-gradient flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] bg-gradient-to-br from-blue-600 to-indigo-700 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, white 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="relative">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-white text-xl">AEGIS</span>
          </Link>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Join AEGIS and<br />protect what matters
          </h2>
          <p className="text-blue-100 text-base leading-relaxed mb-8">
            Set up your emergency monitoring profile in minutes. Add nodes, enlist guardians, and let AEGIS do the rest.
          </p>
          <div className="space-y-3">
            {BENEFITS.map((b) => (
              <div key={b} className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span className="text-white/90 text-sm">{b}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-blue-200 text-sm">© 2024 AEGIS Platform</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-xl bg-blue-gradient flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg">AEGIS</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Create your account</h1>
            <p className="text-slate-500">Start monitoring in less than 2 minutes</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="aegis-label">Full Name</label>
              <input type="text" className="aegis-input" placeholder="Juan Dela Cruz"
                value={form.displayName} onChange={update('displayName')} required />
            </div>

            <div>
              <label className="aegis-label">Email address</label>
              <input type="email" className="aegis-input" placeholder="you@example.com"
                value={form.email} onChange={update('email')} required />
            </div>

            <div>
              <label className="aegis-label">Phone Number</label>
              <input type="tel" className="aegis-input" placeholder="+63 917 123 4567"
                value={form.phone} onChange={update('phone')} required />
            </div>

            <div>
              <label className="aegis-label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className="aegis-input pr-12"
                  placeholder="At least 8 characters"
                  value={form.password} onChange={update('password')} required minLength={8} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="aegis-label">Confirm Password</label>
              <input type="password" className="aegis-input" placeholder="Repeat password"
                value={form.confirmPassword} onChange={update('confirmPassword')} required />
            </div>

            <button type="submit" disabled={loading}
              className="w-full aegis-btn-primary justify-center py-3.5 text-base mt-2">
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Creating account...</>
              ) : (
                <>Create Account <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <p className="text-xs text-slate-400 text-center mt-4">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Sign in <ArrowRight className="inline w-3.5 h-3.5" />
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
