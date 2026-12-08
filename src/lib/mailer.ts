import nodemailer from 'nodemailer';
import { COMPANY_CONFIG, resolveCompanyEmail } from '../config/company.ts';

export interface NotificationDeliveryResult {
  sent: boolean;
  reason?: string;
  to: string;
  replyTo?: string;
  subject: string;
  messageId?: string;
}

interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

function getSmtpSettings(): SmtpSettings | null {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587) || 587;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '').trim();
  if (!host || !user || !pass) {
    return null;
  }
  const fromAddress = (process.env.SMTP_FROM || '').trim() || `"${COMPANY_CONFIG.companyName}" <${user}>`;
  return { host, port, user, pass, from: fromAddress };
}

function sanitizeHeaderValue(value: unknown): string {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeCustomerReplyTo(customerEmail?: unknown): string | undefined {
  const clean = sanitizeHeaderValue(customerEmail).toLowerCase();
  if (!clean || clean === COMPANY_CONFIG.officialEmail) return undefined;
  const [localPart = '', domainPart = ''] = clean.split('@');
  if (domainPart === 'adduglobal.com' && (localPart === 'exports' || localPart === 'whatsapp-lead')) {
    return undefined;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return undefined;
  return clean;
}

function resolveNotificationRecipient(configuredCompanyEmail?: unknown): string {
  const envTarget = (process.env.COMPANY_NOTIFICATION_EMAIL || '').trim();
  if (envTarget && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(envTarget)) {
    return resolveCompanyEmail(envTarget);
  }
  return resolveCompanyEmail(configuredCompanyEmail);
}

export function buildCompanyEmailSignatureText(): string {
  return [
    '--',
    `${COMPANY_CONFIG.companyName} · ${COMPANY_CONFIG.tagline}`,
    COMPANY_CONFIG.locationTitle,
    `Email: ${COMPANY_CONFIG.officialEmail}`,
    `Phone / WhatsApp: ${COMPANY_CONFIG.phone}`,
    `Website: ${COMPANY_CONFIG.websiteUrl}`,
  ].join('\n');
}

export function buildCompanyEmailSignatureHtml(): string {
  return `
    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #d9e5e7;font-family:'Segoe UI',Arial,sans-serif;font-size:13px;line-height:1.5;color:#27444b;">
      <p style="margin:0;font-weight:700;color:#0B4654;font-size:14px;">${escapeHtml(COMPANY_CONFIG.companyName)}</p>
      <p style="margin:2px 0 8px;color:#FF6D45;font-weight:600;font-size:12px;">${escapeHtml(COMPANY_CONFIG.tagline)}</p>
      <p style="margin:2px 0;">${escapeHtml(COMPANY_CONFIG.locationTitle)}</p>
      <p style="margin:2px 0;">
        Email: <a href="${COMPANY_CONFIG.mailtoHref}" style="color:#0B4654;font-weight:600;text-decoration:none;">${escapeHtml(COMPANY_CONFIG.officialEmail)}</a>
        &nbsp;·&nbsp;
        Phone / WhatsApp: <a href="tel:${COMPANY_CONFIG.phone.replace(/\s+/g, '')}" style="color:#0B4654;text-decoration:none;">${escapeHtml(COMPANY_CONFIG.phone)}</a>
      </p>
    </div>
  `;
}

export function buildEnquiryEmailTemplate(input: {
  enquiryReference?: string;
  fullName: string;
  companyName: string;
  email: string;
  whatsappNumber: string;
  country: string;
  productName: string;
  requiredQuantity: string;
  targetPrice?: string;
  packagingPreference: string;
  message?: string;
  source?: string;
}) {
  const ref = sanitizeHeaderValue(input.enquiryReference || 'NEW-ENQUIRY');
  const subject = `[ADDU GLOBAL Export Enquiry ${ref}] ${sanitizeHeaderValue(input.productName)} – ${sanitizeHeaderValue(input.country)}`;

  const text = [
    `New B2B Export Enquiry (${ref})`,
    '',
    `Full Name: ${input.fullName}`,
    `Company: ${input.companyName}`,
    `Customer Email: ${input.email}`,
    `WhatsApp / Phone: ${input.whatsappNumber}`,
    `Destination Market: ${input.country}`,
    `Product: ${input.productName}`,
    `Required Quantity: ${input.requiredQuantity}`,
    input.targetPrice ? `Target Price: ${input.targetPrice}` : null,
    `Packaging Preference: ${input.packagingPreference}`,
    `Source: ${input.source || 'website'}`,
    input.message ? `\nAdditional Requirements:\n${input.message}` : null,
    '',
    buildCompanyEmailSignatureText(),
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const html = `
    <div style="background:#f4f8f9;padding:24px;font-family:'Segoe UI',Arial,sans-serif;color:#0C2318;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e5e7;border-radius:16px;overflow:hidden;">
        <div style="background:#0B4654;color:#ffffff;padding:20px 24px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#FF6D45;font-weight:700;">B2B EXPORT ENQUIRY ALERT</p>
          <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(input.productName)} · ${escapeHtml(input.country)}</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#A8BFC4;">Reference: ${escapeHtml(ref)} · Source: ${escapeHtml(input.source || 'website')}</p>
        </div>
        <div style="padding:24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#4D6459;width:180px;">Full Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.fullName)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Company</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.companyName)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Customer Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(input.email)}" style="color:#0B4654;font-weight:600;">${escapeHtml(input.email)}</a></td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">WhatsApp / Phone</td><td style="padding:8px 0;">${escapeHtml(input.whatsappNumber)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Destination Market</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.country)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Required Quantity</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.requiredQuantity)}</td></tr>
            ${input.targetPrice ? `<tr><td style="padding:8px 0;color:#4D6459;">Target Price</td><td style="padding:8px 0;">${escapeHtml(input.targetPrice)}</td></tr>` : ''}
            <tr><td style="padding:8px 0;color:#4D6459;">Packaging Preference</td><td style="padding:8px 0;">${escapeHtml(input.packagingPreference)}</td></tr>
          </table>
          ${
            input.message
              ? `<div style="margin-top:16px;padding:14px;background:#F0FDFE;border-radius:10px;border:1px solid #d9e5e7;"><p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0B4654;text-transform:uppercase;">Additional Requirements</p><p style="margin:0;font-size:14px;line-height:1.5;white-space:pre-line;">${escapeHtml(input.message)}</p></div>`
              : ''
          }
          ${buildCompanyEmailSignatureHtml()}
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
}

export function buildContactLeadEmailTemplate(input: {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  country?: string;
  message: string;
  leadSource?: string;
}) {
  const subject = `[ADDU GLOBAL Contact Lead] ${sanitizeHeaderValue(input.name)}${input.country ? ` (${sanitizeHeaderValue(input.country)})` : ''}`;

  const text = [
    'New Website Contact Message',
    '',
    `Name: ${input.name}`,
    input.company ? `Company: ${input.company}` : null,
    `Customer Email: ${input.email}`,
    input.phone ? `Phone / WhatsApp: ${input.phone}` : null,
    input.country ? `Country: ${input.country}` : null,
    `Source: ${input.leadSource || 'website_contact'}`,
    `\nMessage:\n${input.message}`,
    '',
    buildCompanyEmailSignatureText(),
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  const html = `
    <div style="background:#f4f8f9;padding:24px;font-family:'Segoe UI',Arial,sans-serif;color:#0C2318;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e5e7;border-radius:16px;overflow:hidden;">
        <div style="background:#0B4654;color:#ffffff;padding:20px 24px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#FF6D45;font-weight:700;">WEBSITE CONTACT LEAD</p>
          <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">Message from ${escapeHtml(input.name)}</h2>
        </div>
        <div style="padding:24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#4D6459;width:160px;">Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.name)}</td></tr>
            ${input.company ? `<tr><td style="padding:8px 0;color:#4D6459;">Company</td><td style="padding:8px 0;">${escapeHtml(input.company)}</td></tr>` : ''}
            <tr><td style="padding:8px 0;color:#4D6459;">Customer Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(input.email)}" style="color:#0B4654;font-weight:600;">${escapeHtml(input.email)}</a></td></tr>
            ${input.phone ? `<tr><td style="padding:8px 0;color:#4D6459;">Phone / WhatsApp</td><td style="padding:8px 0;">${escapeHtml(input.phone)}</td></tr>` : ''}
            ${input.country ? `<tr><td style="padding:8px 0;color:#4D6459;">Country</td><td style="padding:8px 0;">${escapeHtml(input.country)}</td></tr>` : ''}
          </table>
          <div style="margin-top:16px;padding:14px;background:#F0FDFE;border-radius:10px;border:1px solid #d9e5e7;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0B4654;text-transform:uppercase;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.5;white-space:pre-line;">${escapeHtml(input.message)}</p>
          </div>
          ${buildCompanyEmailSignatureHtml()}
        </div>
      </div>
    </div>
  `;

  return { subject, text, html };
}

async function dispatchEmail(params: {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<NotificationDeliveryResult> {
  const smtp = getSmtpSettings();
  if (!smtp) {
    return {
      sent: false,
      reason: 'smtp_not_configured',
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      connectionTimeout: 8000,
    });

    const info = await transporter.sendMail({
      from: smtp.from,
      to: params.to,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return {
      sent: true,
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      messageId: info.messageId,
    };
  } catch (err: any) {
    console.error('[Mailer] Notification email dispatch failed:', {
      code: err?.code,
      message: err?.message || 'SMTP transport error',
      to: params.to,
    });
    return {
      sent: false,
      reason: err?.code || 'smtp_error',
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
    };
  }
}

export async function sendEnquiryNotification(
  enquiry: {
    enquiryReference?: string;
    fullName: string;
    companyName: string;
    email: string;
    whatsappNumber: string;
    country: string;
    productName: string;
    requiredQuantity: string;
    targetPrice?: string;
    packagingPreference: string;
    message?: string;
    source?: string;
  },
  configuredCompanyEmail?: unknown
): Promise<NotificationDeliveryResult> {
  const to = resolveNotificationRecipient(configuredCompanyEmail);
  const replyTo = sanitizeCustomerReplyTo(enquiry.email);
  const template = buildEnquiryEmailTemplate(enquiry);
  return dispatchEmail({ to, replyTo, ...template });
}

export async function sendContactLeadNotification(
  lead: {
    name: string;
    company?: string;
    email: string;
    phone?: string;
    country?: string;
    message: string;
    leadSource?: string;
  },
  configuredCompanyEmail?: unknown
): Promise<NotificationDeliveryResult> {
  const to = resolveNotificationRecipient(configuredCompanyEmail);
  const replyTo = sanitizeCustomerReplyTo(lead.email);
  const template = buildContactLeadEmailTemplate(lead);
  return dispatchEmail({ to, replyTo, ...template });
}
