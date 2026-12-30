import { CONTACT_FORM_TO_EMAIL } from 'astro:env/server';
import { z } from 'zod';
import { defaultLanguage, ui } from '@/i18n/ui';
import { sendEmail } from '@/lib/email';
import {
  contactFormSchema,
  type ContactFormApiResponse,
  type ContactFormValues,
} from './type';

const languageSchema = z.object({ lang: z.enum(['fr', 'en']) });

/**
 * Checks what the contact form sent and emails it to the site's owner. Never
 * throws: every outcome has a reply the form can show, in the visitor's
 * language.
 */
export async function receiveContactMessage(
  body: unknown
): Promise<{ httpStatus: number; reply: ContactFormApiResponse }> {
  const language = languageSchema.safeParse(body);
  const copy =
    ui[language.success ? language.data.lang : defaultLanguage].contactPage;

  const message = contactFormSchema.safeParse(body);
  if (!message.success) {
    return {
      httpStatus: 400,
      reply: {
        status: 'error',
        message: copy.toastErrorValidationFailed,
        errors: z.flattenError(message.error).fieldErrors,
      },
    };
  }

  const delivery = await sendEmail({
    to: CONTACT_FORM_TO_EMAIL,
    ...writeEmail(message.data),
  });
  if (delivery.status === 'failed') {
    // The reason only: a message holds personal data, which logs must not keep.
    console.error(`Contact message not sent: ${delivery.reason}`);
    return {
      httpStatus: 500,
      reply: { status: 'error', message: copy.toastErrorFailedToSend },
    };
  }

  return {
    httpStatus: 200,
    reply: { status: 'success', message: copy.toastSuccessMessageSent },
  };
}

function writeEmail(values: ContactFormValues) {
  const { firstName, lastName, email, company, message } = values;
  const details = [
    ['Name', `${firstName} ${lastName}`],
    ['Email', email],
    ...(company ? [['Company', company]] : []),
  ];

  return {
    replyTo: email,
    subject: `New Contact Form Submission from ${firstName} ${lastName}`,
    text: [
      ...details.map(([label, value]) => `${label}: ${value}`),
      '',
      message,
    ].join('\n'),
    html: [
      ...details.map(
        ([label, value]) =>
          `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`
      ),
      `<p>${escapeHtml(message).replaceAll('\n', '<br>')}</p>`,
    ].join('\n'),
  };
}

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
