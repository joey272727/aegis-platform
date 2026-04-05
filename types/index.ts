// types/index.ts

export type UserRole = 'admin' | 'user' | 'guardian';

export type AlertType =
  | 'DISTRESS_ALERT'
  | 'CONFIRMED_FALL'
  | 'MANUAL_SOS'
  | 'BUZZER_ALERT';

export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type NodeStatus = 'online' | 'offline' | 'warning';
export type DeliveryStatus = 'sent' | 'failed' | 'pending' | 'delivered';
export type CrowdAssistStatus = 'active' | 'inactive' | 'requested';

export type ProtocolGroup =
  | 'Family'
  | 'Friend'
  | 'Close Friend'
  | 'Guardian'
  | string;

// ─── User ────────────────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  isDisabled: boolean;
  createdAt: string;
  updatedAt: string;
  // Admin-controlled feature flags
  features: {
    canViewMap: boolean;
    canViewSMSLogs: boolean;
    canManageNodes: boolean;
    canManageBuddy: boolean;
    canViewNotifications: boolean;
  };
}

// ─── Buddy / Emergency Contact ────────────────────────────────────────────────

export interface Buddy {
  id: string;
  userId: string;
  fullName: string;
  phoneNumber: string;
  relationship: string;
  protocolGroup: ProtocolGroup;
  isActive: boolean;
  createdAt: string;
}

// ─── Node ────────────────────────────────────────────────────────────────────

export interface WearableNode {
  id: string;
  userId: string;
  nodeName: string;
  hardwareId: string;
  status: NodeStatus;
  isArmed: boolean;
  thermalThreshold: number;
  targetGroups: ProtocolGroup[];
  latitude: number;
  longitude: number;
  bpm: number;
  bpSystolic: number;
  bpDiastolic: number;
  temperature: number;
  crowdAssistStatus: CrowdAssistStatus;
  updatedAt: string;
  createdAt: string;
}

// ─── Alert / Notification ─────────────────────────────────────────────────────

export interface Alert {
  id: string;
  userId: string;
  nodeId: string;
  nodeName: string;
  alertType: AlertType;
  status: AlertStatus;
  triggerSource: string;
  place: string;
  latitude: number;
  longitude: number;
  bpm: number;
  bpSystolic: number;
  bpDiastolic: number;
  temperature: number;
  guardianDistance?: number;
  responseTime?: number;
  crowdAssistStatus: CrowdAssistStatus;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  timestamp: string;
  date: string;
  time: string;
}

// ─── SMS Log ──────────────────────────────────────────────────────────────────

export interface SMSLog {
  id: string;
  userId: string;
  alertId: string;
  recipientName: string;
  recipientNumber: string;
  messagePreview: string;
  alertType: AlertType;
  deliveryStatus: DeliveryStatus;
  source: string;
  timestamp: string;
}

// ─── Guardian ────────────────────────────────────────────────────────────────

export interface Guardian {
  id: string;
  email: string;
  displayName: string;
  phone: string;
  linkedUserIds: string[];
  isActive: boolean;
  createdAt: string;
}

// ─── System ───────────────────────────────────────────────────────────────────

export interface ProtocolGroupConfig {
  id: string;
  name: string;
  priority: number;
  color: string;
  autoSMS: boolean;
  description: string;
}

export interface SystemSettings {
  platformName: string;
  smsEnabled: boolean;
  smsGateway: 'semaphore' | 'vonage' | 'twilio';
  defaultAlertCooldown: number;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  defaultFeatures: UserProfile['features'];
}

// ─── Dashboard Analytics ──────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  totalGuardians: number;
  totalNodes: number;
  totalAlerts: number;
  activeAlerts: number;
  smsSentToday: number;
  onlineNodes: number;
}

export interface UserStats {
  totalBuddies: number;
  totalNodes: number;
  activeNodes: number;
  urgentAlerts: number;
  totalAlerts: number;
}
