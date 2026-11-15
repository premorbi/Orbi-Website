import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';

const ABDUL_WHATSAPP_DIGITS = process.env.WHATSAPP_ABDUL_NUMBER?.replace(/\D/g, '') || '917892551533';
const ABDUL_AUTO_GREETING =
  'Thank you for contacting ORBI AUTOMATIFY! Please let us know how we can help you.';

function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

interface BookingPayload {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  projectType: string;
  stage: string;
  preferredDate?: string;
  notes?: string;
  timestamp: string;
}

function buildLeadWhatsAppText(data: BookingPayload): string {
  const lines = [
    'Hello! I filled in your form and would like to know more about your business.',
    '',
    `First name: ${data.name}`,
    `Email: ${data.email || 'Not provided'}`,
    `Phone number: ${data.phone}`,
    `City: ${data.city || 'Bengaluru'}`,
    `Property: ${data.projectType}`,
    `Stage: ${data.stage}`,
  ];
  if (data.preferredDate) lines.push(`Preferred Date: ${data.preferredDate}`);
  if (data.notes) lines.push(`Notes: ${data.notes}`);
  return lines.join('\n');
}

async function dispatchWhatsAppCloudMessages(data: BookingPayload): Promise<{
  sentToAbdul: boolean;
  sentToClient: boolean;
  provider: 'whatsapp_cloud' | 'none';
}> {
  const token = process.env.WHATSAPP_CLOUD_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!token || !phoneNumberId) {
    return { sentToAbdul: false, sentToClient: false, provider: 'none' };
  }

  const endpoint = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;
  const sendText = async (toDigits: string, body: string) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toDigits,
        type: 'text',
        text: { body },
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      console.error(`[ORBi WhatsApp] Failed sending to ${toDigits}:`, res.status, err);
      return false;
    }
    return true;
  };

  let sentToAbdul = false;
  let sentToClient = false;

  try {
    // 1. Send formatted lead notification TO Abdul
    sentToAbdul = await sendText(ABDUL_WHATSAPP_DIGITS, buildLeadWhatsAppText(data));

    // 2. Send welcome greeting FROM ORBi AUTOMATIFY / Abdul TO the visitor
    const clientDigits = normalizeWhatsAppDigits(data.phone);
    if (clientDigits.length >= 10) {
      const clientReply = `${ABDUL_AUTO_GREETING}\n\nYour Experience Centre request for ${data.projectType} has been received by Abdul Mahsheed.`;
      sentToClient = await sendText(clientDigits, clientReply);
    }
  } catch (err) {
    console.error('[ORBi WhatsApp] Dispatch error:', err);
  }

  return { sentToAbdul, sentToClient, provider: 'whatsapp_cloud' };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.post('/api/book-visit', async (req, res) => {
    const { name, phone, email, city, projectType, stage, preferredDate, notes } = req.body ?? {};

    if (!name || !String(name).trim() || !phone || !String(phone).trim()) {
      res.status(400).json({
        success: false,
        whatsappDispatched: false,
        message: 'Name and phone number are required.',
      });
      return;
    }

    const timestamp = new Date().toISOString();
    const payload: BookingPayload = {
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : '',
      city: city ? String(city).trim() : 'Bengaluru',
      projectType: String(projectType || 'Villa / Standalone Residence'),
      stage: String(stage || 'Under Construction (Rough-in Wiring)'),
      preferredDate: preferredDate ? String(preferredDate).trim() : '',
      notes: notes ? String(notes).trim() : '',
      timestamp,
    };

    console.log('====================================================');
    console.log('NEW EXPERIENCE CENTRE WHATSAPP LEAD');
    console.log(buildLeadWhatsAppText(payload));
    console.log(`Auto-reply from Abdul: ${ABDUL_AUTO_GREETING}`);
    console.log('====================================================');

    const waResult = await dispatchWhatsAppCloudMessages(payload);

    res.status(200).json({
      success: true,
      whatsappDispatched: waResult.sentToAbdul,
      whatsappClientGreeted: waResult.sentToClient,
      whatsappProvider: waResult.provider,
      timestamp,
      message: waResult.sentToAbdul
        ? 'WhatsApp messages dispatched to Abdul and the visitor.'
        : 'Lead formatted for instant WhatsApp handoff with Abdul.',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'ORBi AUTOMATIFY' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const portArgIndex = process.argv.indexOf('--port');
  const cliPort = portArgIndex !== -1 ? parseInt(process.argv[portArgIndex + 1], 10) : NaN;
  const envPort = process.env.PORT ? parseInt(process.env.PORT, 10) : NaN;
  const port = !Number.isNaN(cliPort)
    ? cliPort
    : !Number.isNaN(envPort) && (process.env.NODE_ENV === 'production' || envPort !== 8080)
      ? envPort
      : 3000;

  app.listen(port, '0.0.0.0', () => {
    console.log(`[ORBi Server] Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[ORBi Server] Failed to start:', err);
  process.exit(1);
});
