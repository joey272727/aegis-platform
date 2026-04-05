'use client';
// app/(admin)/admin/users/page.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, UserX, UserCheck, Settings2, ChevronDown, Shield, Users, Plus } from 'lucide-react';
import { getAllUsers, toggleUserDisabled, updateUserFeatures } from '@/lib/firebase/firestore';
import { UserProfile } from '@/types';
import { UserFeaturesModal } from '@/components/modals/UserFeaturesModal';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filtered, setFiltered] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'guardian' | 'admin'>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [featuresModalOpen, setFeaturesModalOpen] = useState(false);

  async function loadUsers() {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
      setFiltered(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  useEffect(() => {
    let result = users;
    if (roleFilter !== 'all') result = result.filter(u => u.role === roleFilter);
    if (search) result = result.filter(u =>
      u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, roleFilter, users]);

  async function handleToggleDisabled(user: UserProfile) {
    const next = !user.isDisabled;
    try {
      await toggleUserDisabled(user.uid, next);
      toast.success(`Account ${next ? 'disabled' : 'enabled'}: ${user.displayName}`);
      loadUsers();
    } catch {
      toast.error('Failed to update account');
    }
  }

  function openFeatures(user: UserProfile) {
    setSelectedUser(user);
    setFeaturesModalOpen(true);
  }

  async function handleSaveFeatures(features: UserProfile['features']) {
    if (!selectedUser) return;
    try {
      await updateUserFeatures(selectedUser.uid, features);
      toast.success('Feature flags updated');
      setFeaturesModalOpen(false);
      loadUsers();
    } catch {
      toast.error('Failed to update features');
    }
  }

  const totalUsers = users.filter(u => u.role === 'user').length;
  const totalGuardians = users.filter(u => u.role === 'guardian').length;
  const totalDisabled = users.filter(u => u.isDisabled).length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Users</h1>
            <p className="text-slate-500 text-sm mt-1">Manage user accounts, roles, and feature access</p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: 'Guardians', value: totalGuardians, icon: Shield, color: 'text-purple-600 bg-purple-50' },
            { label: 'Disabled', value: totalDisabled, icon: UserX, color: 'text-red-600 bg-red-50' },
          ].map(s => (
            <div key={s.label} className="aegis-card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              className="aegis-input pl-10"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="aegis-input pr-9 appearance-none"
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value as any)}
            >
              <option value="all">All Roles</option>
              <option value="user">Users</option>
              <option value="guardian">Guardians</option>
              <option value="admin">Admins</option>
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
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Joined</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-6 py-4">
                          <div className="h-4 bg-slate-100 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filtered.map(user => (
                    <tr key={user.uid} className={`hover:bg-slate-50 transition-colors ${user.isDisabled ? 'opacity-60' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {user.displayName?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{user.displayName}</div>
                            <div className="text-xs text-slate-400">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          user.role === 'admin' ? 'bg-purple-50 text-purple-700' :
                          user.role === 'guardian' ? 'bg-emerald-50 text-emerald-700' :
                          'bg-blue-50 text-blue-700'
                        }`}>{user.role}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{user.phone || '—'}</td>
                      <td className="px-6 py-4">
                        {user.isDisabled
                          ? <span className="badge-urgent">Disabled</span>
                          : <span className="badge-online">Active</span>}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {user.role !== 'admin' && (
                            <>
                              <button
                                onClick={() => handleToggleDisabled(user)}
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                                  user.isDisabled
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                                }`}
                              >
                                {user.isDisabled
                                  ? <><UserCheck className="w-3.5 h-3.5" /> Enable</>
                                  : <><UserX className="w-3.5 h-3.5" /> Disable</>}
                              </button>
                              {user.role === 'user' && (
                                <button
                                  onClick={() => openFeatures(user)}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                                >
                                  <Settings2 className="w-3.5 h-3.5" /> Features
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {featuresModalOpen && selectedUser && (
        <UserFeaturesModal
          user={selectedUser}
          onClose={() => setFeaturesModalOpen(false)}
          onSave={handleSaveFeatures}
        />
      )}
    </div>
  );
}
