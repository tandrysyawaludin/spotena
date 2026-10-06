import 'server-only';

import { randomUUID } from 'node:crypto';

import nodemailer, { type Transporter } from 'nodemailer';
import { after } from 'next/server';

import { db } from '@/db';
import { emailNotifications } from '@/db/schema';
import { env } from '@/lib/env';

/**
 * SMTP delivery plus the audit log behind /admin/email-notifications.
 * Ported from internal/email/mailer.go.
 *
 * The Go mailer fired a goroutine per message so the HTTP response never
 * waited on SMTP. A serverless function is frozen the moment it responds, so
 * a detached promise would be killed mid-flight. `after()` is the equivalent:
 * Next.js keeps the invocation alive until the callback settles, after the
 * response has already been streamed to the client.
 */

export interface Outbound {
  kind: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  refType?: string;
  refId?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  transporter ??= nodemailer.createTransport({
    host: env.email.host,
    port: env.email.port,
    // Port 465 is implicit TLS; everything else upgrades via STARTTLS.
    secure: env.email.port === 465,
    auth: { user: env.email.user, pass: env.email.pass },
  });
  return transporter;
}

/** Queues a message for delivery after the current response is sent. */
export function sendAsync(message: Outbound): void {
  after(async () => {
    await send(message);
  });
}

export async function send(message: Outbound): Promise<void> {
  const base = {
    id: randomUUID(),
    kind: message.kind,
    fromAddr: env.email.from,
    toAddr: message.to,
    subject: message.subject,
    bodyPreview: stripHtml(message.html).slice(0, 500),
    refType: message.refType ?? null,
    refId: message.refId ?? null,
  };

  // Every attempt is recorded, including the ones we never tried, so the
  // admin page can distinguish "SMTP is off" from "SMTP rejected it".
  if (!env.email.enabled) {
    await log({ ...base, status: 'skipped', errorMessage: 'SMTP is not configured' });
    return;
  }
  if (!message.to) {
    await log({ ...base, status: 'skipped', errorMessage: 'no recipient address' });
    return;
  }

  try {
    await getTransporter().sendMail({
      from: env.email.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    await log({ ...base, status: 'sent', errorMessage: null });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error('[email] delivery failed', message.kind, detail);
    await log({ ...base, status: 'failed', errorMessage: detail });
  }
}

async function log(row: {
  id: string;
  kind: string;
  fromAddr: string;
  toAddr: string;
  subject: string;
  bodyPreview: string;
  status: string;
  errorMessage: string | null;
  refType: string | null;
  refId: string | null;
}) {
  try {
    await db.insert(emailNotifications).values(row);
  } catch (error) {
    // The audit log is best-effort; never let it mask the real outcome.
    console.error('[email] could not record notification', error);
  }
}

export function stripHtml(input: string): string {
  return input
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Port of the `escape` helper in notify.go. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&#34;')
    .replace(/'/g, '&#39;');
}
