'use client';
// components/providers/AuthProvider.tsx
import { useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { AuthContext } from '@/hooks/useAuth';
import { onAuthChange, getUserProfile } from '@/lib/firebase/auth';
import { UserProfile } from '@/types';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const p = await getUserProfile(firebaseUser.uid);
        setProfile(p);
        // Set cookies for middleware
        document.cookie = `aegis-session=${firebaseUser.uid}; path=/; max-age=86400`;
        document.cookie = `aegis-role=${p?.role ?? 'user'}; path=/; max-age=86400`;
      } else {
        setProfile(null);
        document.cookie = 'aegis-session=; path=/; max-age=0';
        document.cookie = 'aegis-role=; path=/; max-age=0';
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
