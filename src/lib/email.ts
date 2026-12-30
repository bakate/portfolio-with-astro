import { RESEND_API_KEY, RESEND_FROM_EMAIL } from 'astro:env/server';
import { z } from 'zod';

const resendErrorSchema = z.object({ name: z.string() });

type Delivery = { status: 'sent' } | { status: 'failed'; reason: string };

/**
 * Sends an email through Resend. Never throws, and the reason of a failure
 * holds no personal data: it can be logged.
 */
export async function sendEmail({
  to,
  replyTo,
  subject,
  html,
  text,
}: {
  to: string | undefined;
  replyTo: string;
  subject: string;
  html: string;
  text: string;
}): Promise<Delivery> {
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !to) {
    return {
      status: 'failed',
      reason:
        'RESEND_API_KEY, RESEND_FROM_EMAIL and CONTACT_FORM_TO_EMAIL must all be set',
    };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to,
        reply_to: replyTo,
        subject,
        html,
        text,
      }),
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
    });
    if (response.ok) return { status: 'sent' };

    // Resend's error message can quote an address: only its name is kept.
    const error = resendErrorSchema.safeParse(
      await response.json().catch(() => null)
    );
    const name = error.success ? error.data.name : 'unknown error';
    return {
      status: 'failed',
      reason: `Resend answered ${response.status} (${name})`,
    };
  } catch {
    return { status: 'failed', reason: 'Resend could not be reached' };
  }
}
