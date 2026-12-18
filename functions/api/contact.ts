// POST /api/contact: contact-form submissions from /contact.
// Validates input, checks the Turnstile token, then emails Cian through
// Cloudflare Email Service (REST API). Sending to a verified destination
// address is free on every Cloudflare plan.

import { z } from 'zod';
import { CONTACT_EMAIL } from '../../src/site';

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  CF_ACCOUNT_ID?: string;
  /** API token with the "Email Sending: Edit" permission. */
  CF_EMAIL_API_TOKEN?: string;
}

// Must be an address on brassil.net, the onboarded sending domain.
const FROM = { address: 'contact-form@brassil.net', name: 'brassil.net contact form' };

const Submission = z.object({
  name: z.string().trim().min(1, 'Please add your name.').max(100),
  // The Email API only accepts printable-ASCII addresses.
  email: z
    .string()
    .trim()
    .max(200)
    .pipe(z.email('Please check your email address.'))
    .refine((v) => /^[\x20-\x7E]+$/.test(v), 'Please check your email address.'),
  message: z.string().trim().min(1, 'Please write a message.').max(5000),
  website: z.string().optional(), // honeypot
  'cf-turnstile-response': z
    .string({ error: 'Please complete the spam check.' })
    .min(1, 'Please complete the spam check.'),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.TURNSTILE_SECRET_KEY || !env.CF_ACCOUNT_ID || !env.CF_EMAIL_API_TOKEN) {
    console.error('contact: missing environment variables');
    return json({ error: 'The contact form is not set up yet.' }, 503);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'Invalid form submission.' }, 400);
  }

  const parsed = Submission.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return json({ error: parsed.error.issues[0]?.message ?? 'Invalid form submission.' }, 400);
  }
  const { name, email, message, website } = parsed.data;

  // Bots that fill the hidden field get a fake success and no email.
  if (website) return json({ ok: true });

  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: parsed.data['cf-turnstile-response'],
      remoteip: request.headers.get('CF-Connecting-IP') ?? '',
    }),
  });
  const outcome = (await verify.json().catch(() => ({}))) as { success?: boolean };
  if (!outcome.success) {
    return json({ error: 'The spam check failed. Please try again.' }, 403);
  }

  const send = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.CF_EMAIL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM,
        to: CONTACT_EMAIL,
        reply_to: { address: email, name },
        subject: `brassil.net: message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}\n\n(Sent from the contact form on brassil.net. Reply to this email to answer.)`,
      }),
    },
  );

  if (!send.ok) {
    console.error('contact: email send failed', send.status, await send.text().catch(() => ''));
    return json({ error: 'Your message could not be sent.' }, 502);
  }

  return json({ ok: true });
};
