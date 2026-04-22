import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';
import xss from 'xss';
import { z } from 'zod';

// ─────────────────────────────────────────────
// In-memory rate limiter (per Vercel serverless instance).
// For cross-instance rate limiting, replace with Vercel KV / Upstash Redis.
// ─────────────────────────────────────────────
const rateLimitStore = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now - record.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
    return true; // allowed
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false; // blocked
  }

  record.count += 1;
  return true; // allowed
}

// ─────────────────────────────────────────────
// Zod schema — server-side validation
// ─────────────────────────────────────────────
const contactSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or fewer'),
  email: z
    .string()
    .email('Invalid email address')
    .max(254, 'Email must be 254 characters or fewer'),
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must be 5000 characters or fewer'),
  recaptchaToken: z.string().min(1, 'reCAPTCHA token is missing'),
});

// ─────────────────────────────────────────────
// Main handler
// ─────────────────────────────────────────────
export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. CORS headers
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
    : ['*'];

  const origin = req.headers.origin ?? '';
  const isAllowed = allowedOrigins.includes('*') || allowedOrigins.includes(origin);

  if (isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') return res.status(200).end();

  // 2. Only accept POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // 3. Rate limiting
  const rawIp =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (!checkRateLimit(rawIp)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a moment before trying again.',
    });
  }

  // 4. Validate payload
  const parseResult = contactSchema.safeParse(req.body);
  if (!parseResult.success) {
    const fieldErrors = parseResult.error.flatten().fieldErrors;
    return res.status(400).json({ error: 'Validation failed', details: fieldErrors });
  }

  const { name, email, message, recaptchaToken } = parseResult.data;

  // 5. Sanitize inputs (prevent XSS / injection)
  const safeName = xss(name.trim());
  const safeEmail = xss(email.trim().toLowerCase());
  const safeMessage = xss(message.trim());

  // 6. Verify reCAPTCHA v3 token (Optional Bypass)
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  if (!recaptchaSecret) {
    console.warn('[contact] Missing RECAPTCHA_SECRET_KEY env var. Bypassing reCAPTCHA check.');
    // Bypass validation logic gracefully since no token is set.
  } else {
    try {
      const recaptchaParams = new URLSearchParams({
        secret: recaptchaSecret,
        response: recaptchaToken,
      });

      const recaptchaRes = await fetch(
        `https://www.google.com/recaptcha/api/siteverify?${recaptchaParams}`,
        { method: 'POST' }
      );

      if (!recaptchaRes.ok) throw new Error('reCAPTCHA API unreachable');

      const recaptchaData = (await recaptchaRes.json()) as {
        success: boolean;
        score?: number;
        'error-codes'?: string[];
      };

      // v3: score >= 0.5 is typically human. Adjust threshold as needed.
      if (!recaptchaData.success || (recaptchaData.score !== undefined && recaptchaData.score < 0.5)) {
        console.warn('[contact] reCAPTCHA check failed:', recaptchaData);
        return res.status(400).json({ error: 'reCAPTCHA verification failed. Please try again.' });
      }
    } catch (err) {
      console.error('[contact] reCAPTCHA verification error:', err);
      return res.status(500).json({ error: 'Could not verify reCAPTCHA. Please try again.' });
    }
  }

  // 7. Send email via Nodemailer (Gmail App Password)
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    console.error('[contact] Missing EMAIL_USER or EMAIL_PASS env var');
    return res.status(500).json({ error: 'Server configuration error.' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass, // Gmail App Password (not your regular password)
    },
  });

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 32px; border-radius: 8px;">
      <h2 style="color: #111; margin-bottom: 4px;">New Portfolio Contact Message</h2>
      <p style="color: #888; font-size: 13px; margin-bottom: 24px;">Sent from your portfolio contact form</p>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #555; width: 120px;"><strong>Name</strong></td>
          <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #111;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0; color: #555;"><strong>Email</strong></td>
          <td style="padding: 12px 0; border-bottom: 1px solid #e0e0e0;">
            <a href="mailto:${safeEmail}" style="color: #2563eb;">${safeEmail}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; color: #555; vertical-align: top; padding-top: 16px;"><strong>Message</strong></td>
          <td style="padding: 12px 0; color: #111; white-space: pre-wrap; padding-top: 16px;">${safeMessage}</td>
        </tr>
      </table>
      <p style="margin-top: 32px; color: #aaa; font-size: 12px;">Reply directly to this email to respond to ${safeName}.</p>
    </div>
  `;

  const textBody = `New Portfolio Contact Message\n\nName: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`;

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${emailUser}>`,
      replyTo: `"${safeName}" <${safeEmail}>`,
      to: 'shihanshereef2@gmail.com',
      subject: 'New Portfolio Contact Message',
      text: textBody,
      html: htmlBody,
    });

    return res.status(200).json({ success: true, message: 'Message sent successfully!' });
  } catch (err) {
    console.error('[contact] Nodemailer send error:', err);
    return res.status(500).json({
      error: 'Failed to send email. Please try again or contact directly.',
    });
  }
}
