import { env } from '../config.js';

function buildVerificationEmail({ ownerName, restaurantName, otp, expiryMinutes }) {
  const subject = `${otp} is your TableTap verification code`;
  const text = [
    `Hello ${ownerName || 'there'},`,
    '',
    `Welcome to TableTap! Use the 6-digit verification code below to verify your email address for ${restaurantName || 'your restaurant'}:`,
    '',
    `    ${otp}`,
    '',
    `This code expires in ${expiryMinutes} minutes. If you did not request this, you can safely ignore this email.`,
    '',
    '— The TableTap Team',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; background: #faf9f6; border: 1px solid #e7e5e4; border-radius: 16px; color: #18181b;">
      <h2 style="margin: 0 0 8px; color: #18181b;">Verify your email for TableTap</h2>
      <p style="margin: 0 0 20px; color: #52525b; font-size: 14px; line-height: 1.6;">
        Hello ${ownerName || 'there'}, use the 6-digit code below to verify your owner account for <strong>${restaurantName || 'your restaurant'}</strong>.
      </p>
      <div style="background: #ffffff; border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
        <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #e85523;">${otp}</span>
      </div>
      <p style="margin: 0; color: #71717a; font-size: 12px; line-height: 1.5;">
        This code expires in <strong>${expiryMinutes} minutes</strong> and can only be used once. If you did not sign up for TableTap, please ignore this email.
      </p>
    </div>
  `;

  return { subject, text, html };
}

export async function sendVerificationOtpEmail({ to, ownerName, restaurantName, otp, expiryMinutes }) {
  const { subject, text, html } = buildVerificationEmail({
    ownerName,
    restaurantName,
    otp,
    expiryMinutes,
  });

  if (env.emailProvider === 'resend') {
    if (!env.resendApiKey) {
      throw new Error('EMAIL_PROVIDER is set to "resend" but RESEND_API_KEY is missing.');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.emailFrom,
        to: [to],
        subject,
        text,
        html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Resend email delivery failed (${response.status}): ${errorText}`);
    }

    return { delivered: true, provider: 'resend' };
  }

  // Local development console delivery (100% free, zero external account needed)
  console.log('');
  console.log('============================================================');
  console.log('  [TableTap Dev Email] Verification OTP');
  console.log(`  To         : ${to}`);
  console.log(`  Restaurant : ${restaurantName || 'N/A'}`);
  console.log(`  OTP Code   : ${otp}`);
  console.log(`  Expires In : ${expiryMinutes} minutes`);
  console.log('============================================================');
  console.log('');

  return { delivered: true, provider: 'console' };
}
