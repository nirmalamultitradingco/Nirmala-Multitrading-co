/**
 * @file sendEmail.js
 * @description Pooled, rate-limited Nodemailer SMTP utility with SPF/DKIM alignment, multipart plain-text fallback, RFC 8058 one-click unsubscribe headers, and Ethereal test fallback.
 */
import nodemailer from 'nodemailer';
import crypto from 'crypto';

let etherealTransporterPromise = null;
let liveTransporterCache = null;
let liveTransporterKey = '';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stripQuotes = (val = '') => String(val).trim().replace(/^["']|["']$/g, '');

const extractEmail = (address = '') => {
  const match = String(address).match(/<([^>]+)>/);
  return (match ? match[1] : String(address)).trim().toLowerCase();
};

const getEmailDomain = (address = '') => {
  const email = extractEmail(address);
  const parts = email.split('@');
  return parts.length === 2 ? parts[1] : 'nirmalamultitrading.com';
};

/**
 * Converts HTML email body into a clean, readable plain-text fallback
 * (multipart/alternative is critical for inbox placement & spam filters).
 */
export const htmlToPlainText = (html = '') => {
  if (!html) return '';
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<\s*(br|\/p|\/div|\/h[1-6]|\/tr|\/li)[^>]*>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&copy;/gi, '(c)')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .replace(/^ +| +$/gm, '')
    .trim();
};

/**
 * Checks whether live SMTP credentials are configured in environment variables.
 */
export const isSmtpConfigured = () => {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_SERVICE } = process.env;
  if (SMTP_SERVICE && SMTP_USER && SMTP_PASS) return true;
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) return true;
  return false;
};

/**
 * Resolves an SPF/DKIM-aligned From address matching the authenticated SMTP user
 * when using Gmail or strict relay providers.
 */
export const getAlignedFromAddress = (requestedFrom) => {
  const smtpUser = stripQuotes(process.env.SMTP_USER || '');
  const envFrom = stripQuotes(process.env.MAIL_FROM || '');
  const brandName = 'Nirmala Multi Trading Co.';

  const candidate = requestedFrom ? stripQuotes(requestedFrom) : envFrom;
  if (!candidate) {
    return smtpUser ? `"${brandName}" <${smtpUser}>` : `"${brandName}" <info@nirmalamultitrading.com>`;
  }

  // If authenticated via Gmail SMTP, ensure From address matches SMTP_USER to pass DMARC/SPF alignment
  const smtpHost = stripQuotes(process.env.SMTP_HOST || '').toLowerCase();
  const isGmail =
    smtpHost.includes('gmail') ||
    stripQuotes(process.env.SMTP_SERVICE || '').toLowerCase() === 'gmail' ||
    smtpUser.toLowerCase().endsWith('@gmail.com');

  if (isGmail && smtpUser) {
    const candidateEmail = extractEmail(candidate);
    if (candidateEmail && candidateEmail !== smtpUser.toLowerCase()) {
      const displayMatch = candidate.match(/^([^<]+)</);
      const displayName = displayMatch ? stripQuotes(displayMatch[1]) : brandName;
      return `"${displayName || brandName}" <${smtpUser}>`;
    }
  }

  return candidate;
};

/**
 * Returns safe SMTP configuration metadata & anti-spam deliverability audit for admin dashboards.
 */
export const getSmtpConfigInfo = () => {
  const configured = isSmtpConfigured();
  const smtpUser = stripQuotes(process.env.SMTP_USER || '');
  const smtpHost = stripQuotes(process.env.SMTP_HOST || '');
  const from = getAlignedFromAddress();
  const fromEmail = extractEmail(from);
  const clientUrl = stripQuotes(process.env.PUBLIC_URL || process.env.CLIENT_URL || '');
  const isLocalhostUrl = !clientUrl || /localhost|127\.0\.0\.1/i.test(clientUrl);
  const isGmailPersonal = smtpUser.toLowerCase().endsWith('@gmail.com');

  const maskedUser = smtpUser
    ? smtpUser.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + '*'.repeat(Math.min(b.length, 5)) + c)
    : 'None';

  const warnings = [];
  if (!configured) {
    warnings.push('SMTP credentials missing — emails are running in Ethereal test preview mode.');
  }
  if (isLocalhostUrl) {
    warnings.push(
      'PUBLIC_URL / CLIENT_URL points to localhost. Set your live HTTPS domain in server/.env so email links and unsubscribe URLs do not trigger spam filters.'
    );
  }
  if (isGmailPersonal) {
    warnings.push(
      'Sending bulk subscriber mail via personal @gmail.com SMTP works for small lists, but for high inbox placement use a custom domain email (e.g. info@nirmalamultitrading.com) with SPF, DKIM, and DMARC DNS records.'
    );
  }
  if (configured && smtpUser && fromEmail !== smtpUser.toLowerCase()) {
    warnings.push('MAIL_FROM address differs from SMTP_USER. Align both to pass SPF/DMARC checks.');
  }

  return {
    isConfigured: configured,
    host: process.env.SMTP_SERVICE ? `Service: ${process.env.SMTP_SERVICE}` : smtpHost || 'Not configured',
    port: Number(process.env.SMTP_PORT) || 587,
    user: maskedUser,
    from,
    mode: configured ? 'live_smtp' : 'test_preview',
    deliverability: {
      oneClickUnsubscribe: true,
      multipartPlainText: true,
      pooledThrottledDelivery: true,
      fromAligned: !smtpUser || fromEmail === smtpUser.toLowerCase(),
      usesHttpsPublicUrl: !isLocalhostUrl && /^https:\/\//i.test(clientUrl),
      isCustomDomain: Boolean(smtpUser) && !isGmailPersonal,
      warnings,
      recommendedDnsRecords: [
        'SPF (TXT on @): v=spf1 include:_spf.google.com ~all (replace with your SMTP provider)',
        'DKIM (TXT on selector._domainkey): enable in Google Workspace / Zoho / Brevo / Resend',
        'DMARC (TXT on _dmarc): v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com; adkim=r; aspf=r',
      ],
    },
  };
};

/**
 * Creates or retrieves a pooled, rate-limited live SMTP transporter.
 */
const getLiveTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SERVICE, SMTP_SECURE, SMTP_ALLOW_SELF_SIGNED } =
    process.env;

  const cleanUser = stripQuotes(SMTP_USER || '');
  const cleanPass = stripQuotes(SMTP_PASS || '').replace(/\s+/g, '');
  const cleanHost = stripQuotes(SMTP_HOST || 'smtp.gmail.com');
  const port = Number(SMTP_PORT) || 587;
  const isSecure = SMTP_SECURE === 'true' || port === 465;
  const rejectUnauthorized = SMTP_ALLOW_SELF_SIGNED !== 'true';

  const key = `${SMTP_SERVICE || ''}|${cleanHost}|${port}|${isSecure}|${cleanUser}|${rejectUnauthorized}`;
  if (liveTransporterCache && liveTransporterKey === key) {
    return liveTransporterCache;
  }

  const baseOptions = {
    auth: { user: cleanUser, pass: cleanPass },
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
    rateDelta: 1000,
    rateLimit: 4, // max 4 emails/sec to avoid spam burst flags
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    tls: {
      rejectUnauthorized,
      minVersion: 'TLSv1.2',
    },
  };

  liveTransporterCache = SMTP_SERVICE
    ? nodemailer.createTransport({
        service: stripQuotes(SMTP_SERVICE),
        ...baseOptions,
      })
    : nodemailer.createTransport({
        host: cleanHost,
        port,
        secure: isSecure,
        ...baseOptions,
      });

  liveTransporterKey = key;
  return liveTransporterCache;
};

/**
 * Creates a persistent test mailbox via Ethereal when SMTP credentials are not yet set.
 */
const getTestTransporter = async () => {
  if (!etherealTransporterPromise) {
    etherealTransporterPromise = (async () => {
      const account = await nodemailer.createTestAccount();
      console.log(`\n[SMTP Test Mode] Initialized Ethereal test inbox: ${account.user}`);
      const transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: { user: account.user, pass: account.pass },
      });
      return { transporter, accountUser: account.user };
    })();
  }
  return etherealTransporterPromise;
};

/**
 * Build RFC-compliant deliverability headers for transactional and bulk newsletter emails.
 */
const buildHeaders = ({ fromAddress, replyTo, unsubscribeUrl, isBulk = false }) => {
  const headers = {};
  const entityId = crypto.randomBytes(8).toString('hex');

  if (isBulk) {
    // Prevent unwanted conversation threading & signal legitimate opt-in newsletter
    headers['X-Entity-Ref-ID'] = entityId;
    headers['Precedence'] = 'bulk';
    headers['Auto-Submitted'] = 'auto-generated';
  }

  if (unsubscribeUrl) {
    const mailtoEmail = extractEmail(replyTo || fromAddress);
    const listParts = [];
    if (mailtoEmail && mailtoEmail.includes('@')) {
      listParts.push(`<mailto:${mailtoEmail}?subject=unsubscribe>`);
    }
    listParts.push(`<${unsubscribeUrl}>`);
    headers['List-Unsubscribe'] = listParts.join(', ');
    // RFC 8058 One-Click Unsubscribe — required by Gmail & Yahoo for bulk inbox placement
    if (/^https?:\/\//i.test(unsubscribeUrl)) {
      headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
    }
  }

  return headers;
};

/**
 * Sends mail via live SMTP if configured; otherwise uses Ethereal test inbox and
 * logs/returns a web preview URL so emails can be visually verified immediately.
 */
export const sendEmail = async ({
  to,
  subject,
  html,
  text,
  replyTo,
  from,
  unsubscribeUrl,
  isBulk = false,
}) => {
  const fromAddress = getAlignedFromAddress(from);
  const effectiveReplyTo = replyTo || stripQuotes(process.env.MAIL_REPLY_TO || '') || extractEmail(fromAddress);
  const plainText = text && text.trim() ? text.trim() : htmlToPlainText(html);
  const domain = getEmailDomain(fromAddress);
  const messageId = `<${Date.now()}.${crypto.randomBytes(6).toString('hex')}@${domain}>`;
  const headers = buildHeaders({ fromAddress, replyTo: effectiveReplyTo, unsubscribeUrl, isBulk });

  // Clean accidental excessive whitespace in subject
  const cleanSubject = String(subject || '').replace(/\s+/g, ' ').trim();

  // 1. Live SMTP Mode
  if (isSmtpConfigured()) {
    try {
      const transporter = getLiveTransporter();
      const info = await transporter.sendMail({
        from: fromAddress,
        to,
        subject: cleanSubject,
        html,
        text: plainText,
        replyTo: effectiveReplyTo,
        messageId,
        headers,
      });
      console.log(`[Email Sent via SMTP] To: ${to} | Subject: "${cleanSubject}" | MessageId: ${info.messageId}`);
      return { sent: true, mode: 'live_smtp', messageId: info.messageId };
    } catch (smtpErr) {
      console.error(`[SMTP Error] Delivery failed to ${to}:`, smtpErr.message);
      throw smtpErr;
    }
  }

  // 2. Automated Test Preview Fallback (when SMTP credentials are blank/unconfigured)
  try {
    const { transporter, accountUser } = await getTestTransporter();
    const info = await transporter.sendMail({
      from: fromAddress.includes('@') ? fromAddress : `"NMC System" <${accountUser}>`,
      to,
      subject: `[TEST PREVIEW] ${cleanSubject}`,
      html,
      text: plainText,
      replyTo: effectiveReplyTo,
      headers,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`\n================================================================`);
    console.log(`[EMAIL DISPATCHED — TEST PREVIEW MODE]`);
    console.log(`  To:          ${to}`);
    console.log(`  Subject:     ${cleanSubject}`);
    console.log(`  Preview URL: ${previewUrl}`);
    console.log(`================================================================\n`);
    return {
      sent: true,
      mode: 'test_preview',
      previewUrl,
      messageId: info.messageId,
      notice: 'Live SMTP credentials not configured in server/.env. Generated instant test preview link.',
    };
  } catch (err) {
    console.error('[Email Error in Test Fallback]:', err.message);
    return { sent: false, error: err.message, mode: 'test_preview' };
  }
};

/**
 * Sends bulk subscriber emails sequentially with gentle pacing to protect
 * sender reputation and avoid SMTP burst/spam-filter triggers.
 */
export const sendBulkEmails = async (items, { delayMs = 180 } = {}) => {
  const results = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    try {
      const res = await sendEmail({ ...item, isBulk: true });
      results.push({ email: item.to, ok: Boolean(res?.sent), res });
    } catch (err) {
      results.push({ email: item.to, ok: false, error: err.message });
    }
    if (delayMs > 0 && i < items.length - 1) {
      await sleep(delayMs);
    }
  }
  return results;
};

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
