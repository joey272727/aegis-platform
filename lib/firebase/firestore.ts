// lib/firebase/firestore.ts
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import {
  Buddy,
  WearableNode,
  Alert,
  SMSLog,
  UserProfile,
  SystemSettings,
  ProtocolGroupConfig,
} from '@/types';

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map((d) => d.data() as UserProfile);
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function toggleUserDisabled(
  uid: string,
  isDisabled: boolean
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), { isDisabled, updatedAt: new Date().toISOString() });
}

export async function updateUserFeatures(
  uid: string,
  features: UserProfile['features']
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), { features, updatedAt: new Date().toISOString() });
}

// ─── Buddies ─────────────────────────────────────────────────────────────────

export async function addBuddy(
  userId: string,
  buddy: Omit<Buddy, 'id' | 'userId' | 'createdAt'>
): Promise<string> {
  const ref = await addDoc(collection(db, 'users', userId, 'buddies'), {
    ...buddy,
    userId,
    createdAt: new Date().toISOString(),
  });
  await updateDoc(ref, { id: ref.id });
  return ref.id;
}

export async function getBuddies(userId: string): Promise<Buddy[]> {
  const snap = await getDocs(collection(db, 'users', userId, 'buddies'));
  return snap.docs.map((d) => d.data() as Buddy);
}

export function subscribeBuddies(
  userId: string,
  cb: (buddies: Buddy[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, 'users', userId, 'buddies'), (snap) => {
    cb(snap.docs.map((d) => d.data() as Buddy));
  });
}

export async function updateBuddy(
  userId: string,
  buddyId: string,
  updates: Partial<Buddy>
): Promise<void> {
  await updateDoc(doc(db, 'users', userId, 'buddies', buddyId), updates);
}

export async function deleteBuddy(userId: string, buddyId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'buddies', buddyId));
}

// ─── Nodes ────────────────────────────────────────────────────────────────────

export async function addNode(
  userId: string,
  node: Omit<WearableNode, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const now = new Date().toISOString();
  const ref = await addDoc(collection(db, 'users', userId, 'nodes'), {
    ...node,
    userId,
    createdAt: now,
    updatedAt: now,
  });
  await updateDoc(ref, { id: ref.id });
  return ref.id;
}

export function subscribeNodes(
  userId: string,
  cb: (nodes: WearableNode[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, 'users', userId, 'nodes'), (snap) => {
    cb(snap.docs.map((d) => d.data() as WearableNode));
  });
}

export async function getAllNodes(): Promise<WearableNode[]> {
  const usersSnap = await getDocs(collection(db, 'users'));
  const results: WearableNode[] = [];
  for (const userDoc of usersSnap.docs) {
    const nodesSnap = await getDocs(collection(db, 'users', userDoc.id, 'nodes'));
    nodesSnap.docs.forEach((d) => results.push(d.data() as WearableNode));
  }
  return results;
}

export async function updateNode(
  userId: string,
  nodeId: string,
  updates: Partial<WearableNode>
): Promise<void> {
  await updateDoc(doc(db, 'users', userId, 'nodes', nodeId), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteNode(userId: string, nodeId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'nodes', nodeId));
}

// ─── Alerts / Notifications ───────────────────────────────────────────────────

export async function addAlert(
  userId: string,
  alert: Omit<Alert, 'id'>
): Promise<string> {
  const ref = await addDoc(collection(db, 'users', userId, 'notifications'), alert);
  await updateDoc(ref, { id: ref.id });
  return ref.id;
}

export function subscribeAlerts(
  userId: string,
  cb: (alerts: Alert[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'notifications'),
    orderBy('timestamp', 'desc')
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => d.data() as Alert));
  });
}

export async function getAllAlerts(): Promise<Alert[]> {
  const usersSnap = await getDocs(collection(db, 'users'));
  const results: Alert[] = [];
  for (const userDoc of usersSnap.docs) {
    const alertsSnap = await getDocs(
      query(collection(db, 'users', userDoc.id, 'notifications'), orderBy('timestamp', 'desc'))
    );
    alertsSnap.docs.forEach((d) => results.push(d.data() as Alert));
  }
  return results;
}

export async function acknowledgeAlert(
  userId: string,
  alertId: string,
  acknowledgedBy: string
): Promise<void> {
  await updateDoc(doc(db, 'users', userId, 'notifications', alertId), {
    status: 'acknowledged',
    acknowledgedBy,
    acknowledgedAt: new Date().toISOString(),
  });
}

// ─── SMS Logs ─────────────────────────────────────────────────────────────────

export async function addSMSLog(userId: string, log: Omit<SMSLog, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'users', userId, 'smsLogs'), log);
  await updateDoc(ref, { id: ref.id });
  return ref.id;
}

export function subscribeSMSLogs(
  userId: string,
  cb: (logs: SMSLog[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'smsLogs'),
    orderBy('timestamp', 'desc')
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => d.data() as SMSLog));
  });
}

export async function getAllSMSLogs(): Promise<SMSLog[]> {
  const usersSnap = await getDocs(collection(db, 'users'));
  const results: SMSLog[] = [];
  for (const userDoc of usersSnap.docs) {
    const logsSnap = await getDocs(
      query(collection(db, 'users', userDoc.id, 'smsLogs'), orderBy('timestamp', 'desc'))
    );
    logsSnap.docs.forEach((d) => results.push(d.data() as SMSLog));
  }
  return results;
}

// ─── System Settings ──────────────────────────────────────────────────────────

export async function getSystemSettings(): Promise<SystemSettings | null> {
  const snap = await getDoc(doc(db, 'system', 'settings'));
  return snap.exists() ? (snap.data() as SystemSettings) : null;
}

export async function updateSystemSettings(
  settings: Partial<SystemSettings>
): Promise<void> {
  await updateDoc(doc(db, 'system', 'settings'), settings);
}

export async function getProtocolGroups(): Promise<ProtocolGroupConfig[]> {
  const snap = await getDocs(collection(db, 'system', 'protocolGroups', 'items'));
  return snap.docs.map((d) => d.data() as ProtocolGroupConfig);
}
