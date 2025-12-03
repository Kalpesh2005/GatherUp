// Small SendGrid placeholder helper. Will not send unless SENDGRID_API_KEY is set.
let sgMail: any | null = null;
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || '';

// Lazy-init SendGrid only if an API key is provided and the module is available
function initSendGrid() {
  if (!SENDGRID_API_KEY || sgMail) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(SENDGRID_API_KEY);
  } catch (e) {
    console.warn('[email] @sendgrid/mail not installed; falling back to console stub');
    sgMail = null;
  }
}

export async function sendEmail(to: string, subject: string, text: string) {
  if (!SENDGRID_API_KEY) {
    console.log(`[email stub] to=${to} subject=${subject} text=${text}`);
    return;
  }
  initSendGrid();
  if (!sgMail) {
    console.log(`[email stub-no-module] to=${to} subject=${subject} text=${text}`);
    return;
  }
  const msg = {
    to,
    from: process.env.EMAIL_FROM || 'no-reply@gatherup.local',
    subject,
    text,
  };
  try {
    await sgMail.send(msg);
    console.log('Email sent to', to);
  } catch (err: any) {
    console.error('SendGrid error:', err);
  }
}