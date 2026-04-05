// lib/sms/smsService.ts
import { addSMSLog } from '@/lib/firebase/firestore';
import { Buddy, Alert, SMSLog } from '@/types';

const URGENT_TYPES = ['DISTRESS_ALERT', 'CONFIRMED_FALL', 'MANUAL_SOS'];

function buildAlertMessage(alert: Alert, recipientName: string): string {
  const lines = [
    `[AEGIS ALERT] ${alert.alertType}`,
    `Node: ${alert.nodeName}`,
    `Location: ${alert.place}`,
    `BPM: ${alert.bpm} | BP: ${alert.bpSystolic}/${alert.bpDiastolic} | Temp: ${alert.temperature}°C`,
    `Time: ${new Date(alert.timestamp).toLocaleString('en-PH')}`,
    `Coordinates: ${alert.latitude.toFixed(4)}, ${alert.longitude.toFixed(4)}`,
    `Please respond immediately.`,
  ];
  return lines.join('\n');
}

export async function dispatchAlertSMS(
  userId: string,
  alert: Alert,
  buddies: Buddy[]
): Promise<void> {
  // Determine which groups to notify
  const isUrgent = URGENT_TYPES.includes(alert.alertType);
  const targetGroups = alert.crowdAssistStatus === 'active'
    ? buddies.map(b => b.protocolGroup) // all groups for crowd assist
    : buddies
        .filter(b => {
          if (!isUrgent) return false; // BUZZER_ALERT: log only, no SMS by default
          return true;
        })
        .map(b => b.protocolGroup);

  const recipients = buddies.filter(b =>
    b.isActive && (isUrgent || alert.alertType === 'BUZZER_ALERT' ? false : true)
  );

  if (!isUrgent) return; // BUZZER_ALERT: skip SMS dispatch

  // Notify all active buddies whose group is in targetGroups
  const toNotify = buddies.filter(b => b.isActive);

  await Promise.allSettled(
    toNotify.map(async (buddy) => {
      const message = buildAlertMessage(alert, buddy.fullName);

      try {
        const res = await fetch('/api/sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ to: buddy.phoneNumber, message, recipientName: buddy.fullName, alertType: alert.alertType }),
        });

        const data = await res.json();
        const status = data.success ? 'sent' : 'failed';

        const log: Omit<SMSLog, 'id'> = {
          userId,
          alertId: alert.id,
          recipientName: buddy.fullName,
          recipientNumber: buddy.phoneNumber,
          messagePreview: message.substring(0, 80) + '...',
          alertType: alert.alertType,
          deliveryStatus: status,
          source: 'AEGIS Auto-Dispatch',
          timestamp: new Date().toISOString(),
        };

        await addSMSLog(userId, log);
      } catch (err) {
        console.error(`Failed to send SMS to ${buddy.fullName}:`, err);
      }
    })
  );
}
