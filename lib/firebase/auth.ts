// lib/firebase/auth.ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';
import { UserProfile, UserRole } from '@/types';

export const DEFAULT_FEATURES: UserProfile['features'] = {
  canViewMap: true,
  canViewSMSLogs: true,
  canManageNodes: true,
  canManageBuddy: true,
  canViewNotifications: true,
};

export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  phone: string
): Promise<UserProfile> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName });

  const profile: UserProfile = {
    uid: credential.user.uid,
    email,
    displayName,
    phone,
    role: 'user',
    isActive: true,
    isDisabled: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    features: DEFAULT_FEATURES,
  };

  await setDoc(doc(db, 'users', credential.user.uid), profile);
  return profile;
}

export async function loginUser(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function logoutUser() {
  return signOut(auth);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export function getRoleDashboard(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'guardian':
      return '/guardian/dashboard';
    default:
      return '/dashboard';
  }
}
