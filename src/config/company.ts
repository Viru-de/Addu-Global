/**
 * Centralized ADDU GLOBAL public contact & brand configuration.
 * Never store private SMTP, database, or auth credentials here.
 */
export const COMPANY_CONFIG = {
  companyName: 'ADDU GLOBAL',
  tagline: 'Freshness Beyond Borders.',
  supportingTagline: "Connecting India's Finest Harvests to Global Markets.",
  officialEmail: 'info@adduglobal.com',
  mailtoHref: 'mailto:info@adduglobal.com',
  phone: '+91 97558 48187',
  whatsappNumber: '919755848187',
  whatsappDefaultMessage:
    'Hello Addu Global, I am interested in your export products. Please share more details.',
  locationTitle: 'Risali, Chhattisgarh, India',
  addressLine: 'Risali, Chhattisgarh, India',
  websiteUrl: 'https://adduglobal.com',
} as const;

const LEGACY_EMAIL_PREFIXES = new Set(['exports', 'whatsapp-lead']);

/**
 * Resolves the public company contact email from database settings,
 * upgrading any legacy company alias back to info@adduglobal.com.
 */
export function resolveCompanyEmail(configuredEmail?: unknown): string {
  const clean = typeof configuredEmail === 'string' ? configuredEmail.trim() : '';
  if (!clean) {
    return COMPANY_CONFIG.officialEmail;
  }
  const [localPart = '', domainPart = ''] = clean.toLowerCase().split('@');
  if (domainPart === 'adduglobal.com' && LEGACY_EMAIL_PREFIXES.has(localPart)) {
    return COMPANY_CONFIG.officialEmail;
  }
  return clean;
}

export function resolveWhatsAppNumber(configuredNumber?: unknown): string {
  const digits =
    typeof configuredNumber === 'string'
      ? configuredNumber.replace(/[^0-9]/g, '')
      : '';
  if (!digits || digits === '919000000000') {
    return COMPANY_CONFIG.whatsappNumber;
  }
  return digits;
}

export function buildWhatsAppUrl(
  configuredNumber?: unknown,
  message?: string
): string {
  const digits = resolveWhatsAppNumber(configuredNumber);
  const text = (message || COMPANY_CONFIG.whatsappDefaultMessage).trim();
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildCompanyMailto(subject?: string, body?: string, email?: unknown): string {
  const target = resolveCompanyEmail(email);
  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return params.length > 0 ? `mailto:${target}?${params.join('&')}` : `mailto:${target}`;
}
