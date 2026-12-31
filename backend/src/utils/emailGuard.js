import dns from 'node:dns/promises';
import { env } from '../config.js';
import { ApiError } from './ApiError.js';

// Commonly abused disposable, temporary, and placeholder/defaulted email domains.
const BLOCKED_DOMAINS = new Set([
  // Placeholder & reserved domains
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'testing.com',
  'fake.com',
  'fakeemail.com',
  'email.com',
  'domain.com',
  'sample.com',
  'invalid.com',
  'localhost',
  'localhost.localdomain',
  'none.com',
  'noemail.com',
  'na.com',
  'abc.com',
  'xyz.com',
  // Popular disposable/throwaway providers
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamail.de',
  'guerrillamailblock.com',
  'sharklasers.com',
  'grr.la',
  'pokemail.net',
  'spam4.me',
  '10minutemail.com',
  '10minutemail.net',
  'tempmail.com',
  'temp-mail.org',
  'temp-mail.io',
  'tempail.com',
  'tmpmail.org',
  'tmpmail.net',
  'throwaway.email',
  'throwawaymail.com',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'trashmail.com',
  'trashmail.net',
  'trashmail.me',
  'getnada.com',
  'nada.email',
  'dispostable.com',
  'maildrop.cc',
  'fakeinbox.com',
  'mintemail.com',
  'mytemp.email',
  'mohmal.com',
  'emailondeck.com',
  'getairmail.com',
  'mailcatch.com',
  'inboxbear.com',
  'burnermail.io',
  'dropmail.me',
  'fakemailgenerator.com',
  'generator.email',
  'harakirimail.com',
  'incognitomail.org',
  'spamgourmet.com',
  'trash-mail.com',
  'wegwerfmail.de',
  'mailnesia.com',
  'nada.ltd',
  'crazymailing.com',
  'moakt.com',
  'jetable.org',
  'mailtemp.net',
  'tempmailo.com',
  'tmail.ws',
]);

// Suspicious placeholder local parts when paired with very short/generic domains.
const BLOCKED_LOCAL_PARTS = new Set([
  'noreply',
  'no-reply',
  'donotreply',
  'do-not-reply',
  'null',
  'none',
  'invalid',
  'spam',
  'fake',
  'asdf',
  'qwerty',
]);

function withTimeout(promise, ms) {
  let timer;
  const timeoutPromise = new Promise((_resolve, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('DNS timeout'), { code: 'ETIMEOUT' })), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

export function normalizeEmail(rawEmail) {
  return String(rawEmail || '').trim().toLowerCase();
}

export async function assertDeliverableEmail(rawEmail) {
  const email = normalizeEmail(rawEmail);
  const parts = email.split('@');

  if (parts.length !== 2) {
    throw new ApiError(400, 'Please enter a valid email address.', {
      email: 'Please enter a valid email address.',
    });
  }

  const [localPart, domain] = parts;

  if (!localPart || !domain || !domain.includes('.') || domain.endsWith('.')) {
    throw new ApiError(400, 'Please enter a valid email address.', {
      email: 'Please enter a valid email address.',
    });
  }

  if (!env.allowDisposableEmails) {
    if (BLOCKED_DOMAINS.has(domain)) {
      throw new ApiError(
        400,
        'Disposable, temporary, or placeholder email addresses are not allowed.',
        {
          email: 'Please use your real personal or business email address.',
        },
        'DISPOSABLE_EMAIL'
      );
    }

    // Block subdomains of blocked disposable providers (e.g. foo.mailinator.com)
    for (const blocked of BLOCKED_DOMAINS) {
      if (domain.endsWith(`.${blocked}`)) {
        throw new ApiError(
          400,
          'Disposable or temporary email addresses are not allowed.',
          {
            email: 'Please use your real personal or business email address.',
          },
          'DISPOSABLE_EMAIL'
        );
      }
    }

    if (BLOCKED_LOCAL_PARTS.has(localPart)) {
      throw new ApiError(
        400,
        'Please use a real email address instead of a placeholder or no-reply address.',
        {
          email: 'This email address looks like a placeholder or system address.',
        },
        'INVALID_EMAIL_ADDRESS'
      );
    }
  }

  if (env.checkEmailMx) {
    try {
      const mxRecords = await withTimeout(dns.resolveMx(domain), 3000);
      if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
        throw new ApiError(
          400,
          'This email domain cannot receive emails. Please check the spelling.',
          { email: 'No mail server found for this domain.' },
          'UNDELIVERABLE_DOMAIN'
        );
      }
    } catch (err) {
      if (err instanceof ApiError) throw err;

      // Reject clearly non-existent domains; ignore transient network/DNS timeouts so
      // local offline environments do not falsely block real email providers.
      if (err?.code === 'ENOTFOUND' || err?.code === 'ENODATA' || err?.code === 'EBADNAME') {
        throw new ApiError(
          400,
          'This email domain does not appear to exist. Please use a valid email address.',
          { email: 'Please check the domain name of your email address.' },
          'UNDELIVERABLE_DOMAIN'
        );
      }
    }
  }

  return email;
}
