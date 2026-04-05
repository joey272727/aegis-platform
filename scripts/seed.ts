// scripts/seed.ts
// Run: npx ts-node scripts/seed.ts
import { initializeApp } from 'firebase/app';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, collection, addDoc, updateDoc
} from 'firebase/firestore';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const DEFAULT_FEATURES = {
  canViewMap: true,
  canViewSMSLogs: true,
  canManageNodes: true,
  canManageBuddy: true,
  canViewNotifications: true,
};

async function createUserWithProfile(
  email: string, password: string, displayName: string,
  phone: string, role: string
): Promise<string> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;
    const profile = {
      uid, email, displayName, phone, role,
      isActive: true, isDisabled: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      features: DEFAULT_FEATURES,
    };
    await setDoc(doc(db, 'users', uid), profile);
    console.log(`✅ Created ${role}: ${email}`);
    return uid;
  } catch (err: any) {
    if (err.code === 'auth/email-already-in-use') {
      console.log(`⚠️  ${email} already exists, skipping`);
      return '';
    }
    throw err;
  }
}

async function seedAll() {
  console.log('\n🚀 Seeding AEGIS Platform...\n');

  // ─── Admin ────────────────────────────────────────
  const adminUid = await createUserWithProfile(
    'admin@aegis.dev', 'Aegis@Admin2024', 'AEGIS Administrator', '+63 900 000 0001', 'admin'
  );

  // ─── Demo User ─────────────────────────────────────
  const userUid = await createUserWithProfile(
    'juan@example.com', 'User@1234', 'Juan Dela Cruz', '+63 917 123 4567', 'user'
  );

  // ─── Demo Guardian ─────────────────────────────────
  const guardianUid = await createUserWithProfile(
    'guardian@example.com', 'Guardian@1234', 'Maria Santos', '+63 918 765 4321', 'guardian'
  );

  if (userUid) {
    // Buddies
    const buddies = [
      { fullName: 'Ana Dela Cruz', phoneNumber: '+63 917 111 1111', relationship: 'Sister', protocolGroup: 'Family', isActive: true, userId: userUid, createdAt: new Date().toISOString() },
      { fullName: 'Jose Reyes', phoneNumber: '+63 918 222 2222', relationship: 'Best Friend', protocolGroup: 'Close Friend', isActive: true, userId: userUid, createdAt: new Date().toISOString() },
      { fullName: 'Maria Santos', phoneNumber: '+63 918 765 4321', relationship: 'Guardian', protocolGroup: 'Guardian', isActive: true, userId: userUid, createdAt: new Date().toISOString() },
    ];
    for (const b of buddies) {
      const ref = await addDoc(collection(db, 'users', userUid, 'buddies'), b);
      await updateDoc(ref, { id: ref.id });
    }
    console.log('✅ Seeded buddies');

    // Nodes
    const now = new Date().toISOString();
    const nodes = [
      {
        nodeName: 'Node-Alpha', hardwareId: 'HW-001', status: 'online', isArmed: true,
        thermalThreshold: 38.5, targetGroups: ['Family', 'Guardian'],
        latitude: 14.5995, longitude: 120.9842,
        bpm: 88, bpSystolic: 125, bpDiastolic: 82, temperature: 36.8,
        crowdAssistStatus: 'inactive', userId: userUid, createdAt: now, updatedAt: now,
      },
      {
        nodeName: 'Node-Beta', hardwareId: 'HW-002', status: 'warning', isArmed: true,
        thermalThreshold: 38.5, targetGroups: ['Family'],
        latitude: 14.6010, longitude: 120.9820,
        bpm: 102, bpSystolic: 140, bpDiastolic: 90, temperature: 37.9,
        crowdAssistStatus: 'active', userId: userUid, createdAt: now, updatedAt: now,
      },
      {
        nodeName: 'Node-Gamma', hardwareId: 'HW-003', status: 'offline', isArmed: false,
        thermalThreshold: 38.5, targetGroups: ['Friend'],
        latitude: 14.5980, longitude: 120.9860,
        bpm: 0, bpSystolic: 0, bpDiastolic: 0, temperature: 0,
        crowdAssistStatus: 'inactive', userId: userUid, createdAt: now, updatedAt: now,
      },
    ];
    for (const n of nodes) {
      const ref = await addDoc(collection(db, 'users', userUid, 'nodes'), n);
      await updateDoc(ref, { id: ref.id });
    }
    console.log('✅ Seeded nodes');

    // Alerts
    const alerts = [
      {
        userId: userUid, nodeId: 'HW-001', nodeName: 'Node-Alpha',
        alertType: 'DISTRESS_ALERT', status: 'active',
        triggerSource: 'Auto-detect: BPM spike',
        place: 'Ermita, Manila, Metro Manila',
        latitude: 14.5995, longitude: 120.9842,
        bpm: 142, bpSystolic: 155, bpDiastolic: 100, temperature: 38.9,
        guardianDistance: 850, responseTime: 28, crowdAssistStatus: 'requested',
        timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
        date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString(),
      },
      {
        userId: userUid, nodeId: 'HW-002', nodeName: 'Node-Beta',
        alertType: 'CONFIRMED_FALL', status: 'acknowledged',
        triggerSource: 'Accelerometer: Fall detected',
        place: 'Intramuros, Manila, Metro Manila',
        latitude: 14.6010, longitude: 120.9820,
        bpm: 88, bpSystolic: 130, bpDiastolic: 85, temperature: 37.2,
        guardianDistance: 200, responseTime: 45, crowdAssistStatus: 'active',
        acknowledgedBy: 'Maria Santos', acknowledgedAt: new Date(Date.now() - 2 * 60000).toISOString(),
        timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
        date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString(),
      },
      {
        userId: userUid, nodeId: 'HW-001', nodeName: 'Node-Alpha',
        alertType: 'BUZZER_ALERT', status: 'resolved',
        triggerSource: 'Manual: Buzzer triggered',
        place: 'Malate, Manila, Metro Manila',
        latitude: 14.5980, longitude: 120.9830,
        bpm: 76, bpSystolic: 118, bpDiastolic: 78, temperature: 36.5,
        crowdAssistStatus: 'inactive',
        timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
        date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString(),
      },
    ];
    for (const a of alerts) {
      const ref = await addDoc(collection(db, 'users', userUid, 'notifications'), a);
      await updateDoc(ref, { id: ref.id });
    }
    console.log('✅ Seeded alerts');

    // SMS Logs
    const smsLogs = [
      {
        userId: userUid, alertId: 'alert-1',
        recipientName: 'Ana Dela Cruz', recipientNumber: '+63 917 111 1111',
        messagePreview: '[AEGIS ALERT] DISTRESS_ALERT\nNode: Node-Alpha\nLocation: Ermita, Manila...',
        alertType: 'DISTRESS_ALERT', deliveryStatus: 'delivered',
        source: 'AEGIS Auto-Dispatch', timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      },
      {
        userId: userUid, alertId: 'alert-1',
        recipientName: 'Maria Santos', recipientNumber: '+63 918 765 4321',
        messagePreview: '[AEGIS ALERT] DISTRESS_ALERT\nNode: Node-Alpha\nLocation: Ermita, Manila...',
        alertType: 'DISTRESS_ALERT', deliveryStatus: 'sent',
        source: 'AEGIS Auto-Dispatch', timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
      },
      {
        userId: userUid, alertId: 'alert-2',
        recipientName: 'Jose Reyes', recipientNumber: '+63 918 222 2222',
        messagePreview: '[AEGIS ALERT] CONFIRMED_FALL\nNode: Node-Beta\nLocation: Intramuros...',
        alertType: 'CONFIRMED_FALL', deliveryStatus: 'failed',
        source: 'AEGIS Auto-Dispatch', timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
      },
    ];
    for (const s of smsLogs) {
      const ref = await addDoc(collection(db, 'users', userUid, 'smsLogs'), s);
      await updateDoc(ref, { id: ref.id });
    }
    console.log('✅ Seeded SMS logs');
  }

  // System settings
  await setDoc(doc(db, 'system', 'settings'), {
    platformName: 'AEGIS',
    smsEnabled: true,
    smsGateway: 'semaphore',
    defaultAlertCooldown: 60,
    maintenanceMode: false,
    allowRegistration: true,
    defaultFeatures: DEFAULT_FEATURES,
  });
  console.log('✅ Seeded system settings');

  console.log('\n🎉 Seeding complete!\n');
  console.log('Admin credentials:');
  console.log('  Email:    admin@aegis.dev');
  console.log('  Password: Aegis@Admin2024\n');
  console.log('Demo user credentials:');
  console.log('  Email:    juan@example.com');
  console.log('  Password: User@1234\n');
  process.exit(0);
}

seedAll().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
