// app/api/sms/route.ts
import { NextRequest, NextResponse } from 'next/server';

interface SMSPayload {
  to: string;
  message: string;
  recipientName?: string;
  alertType?: string;
}

async function sendViaSemaphore(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const apiKey = process.env.SEMAPHORE_API_KEY;
  const senderName = process.env.SEMAPHORE_SENDER_NAME || 'AEGIS';

  if (!apiKey) return { success: false, error: 'Semaphore API key not configured' };

  const body = new URLSearchParams({
    apikey: apiKey,
    number: to,
    message,
    sendername: senderName,
  });

  const res = await fetch('https://api.semaphore.co/api/v4/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    const err = await res.text();
    return { success: false, error: err };
  }

  const data = await res.json();
  return { success: true, messageId: data[0]?.message_id?.toString() };
}

async function sendViaVonage(to: string, message: string): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const apiKey = process.env.VONAGE_API_KEY;
  const apiSecret = process.env.VONAGE_API_SECRET;

  if (!apiKey || !apiSecret) return { success: false, error: 'Vonage credentials not configured' };

  const res = await fetch('https://rest.nexmo.com/sms/json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      api_secret: apiSecret,
      to,
      from: 'AEGIS',
      text: message,
    }),
  });

  const data = await res.json();
  if (data.messages?.[0]?.status === '0') {
    return { success: true, messageId: data.messages[0]['message-id'] };
  }
  return { success: false, error: data.messages?.[0]?.['error-text'] || 'Unknown error' };
}

export async function POST(request: NextRequest) {
  try {
    const payload: SMSPayload = await request.json();
    const { to, message } = payload;

    if (!to || !message) {
      return NextResponse.json({ error: 'Missing required fields: to, message' }, { status: 400 });
    }

    const gateway = process.env.SMS_GATEWAY || 'semaphore';
    let result: { success: boolean; messageId?: string; error?: string };

    if (gateway === 'vonage') {
      result = await sendViaVonage(to, message);
    } else {
      result = await sendViaSemaphore(to, message);
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, messageId: result.messageId });
  } catch (err: any) {
    console.error('SMS route error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
