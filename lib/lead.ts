// Posts enquiries to the self-hosted n8n lead workflow ("Antek network lead").
const WEBHOOK = 'https://auto.juxtarank.com/webhook/antek-network-lead';
export const LEAD_DOMAIN = 'plumberwebdesign.co.uk';
// Public Turnstile site key for the live domain; Cloudflare's always-pass test key everywhere else.
const SITE_KEY = '0x4AAAAAADePN3CcLtv5oLM-';
const TEST_KEY = '1x00000000000000000000AA';

export function turnstileSiteKey(): string {
  const h = typeof window !== 'undefined' ? window.location.hostname : '';
  return h === LEAD_DOMAIN || h === `www.${LEAD_DOMAIN}` ? SITE_KEY : TEST_KEY;
}

export interface LeadFields {
  name: string;
  email?: string;
  phone?: string;
  business?: string;
  need: string;
  message?: string;
  package?: string;
  website: string; // honeypot, must be empty
  token: string;
}

export async function sendLead(f: LeadFields): Promise<void> {
  const q = new URLSearchParams(window.location.search);
  const res = await fetch(WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: f.name,
      email: f.email ?? '',
      phone: f.phone ?? '',
      business: f.business ?? '',
      need: f.need,
      message: f.message ?? '',
      package: f.package || 'none',
      website: f.website,
      consent: 'yes',
      site: LEAD_DOMAIN,
      source: 'plumberwebdesign',
      site_type: 'sector',
      page_url: window.location.href,
      utm_source: q.get('utm_source') ?? '',
      utm_medium: q.get('utm_medium') ?? '',
      utm_campaign: q.get('utm_campaign') ?? '',
      cf_turnstile_response: f.token,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (res.status !== 200 || json.ok !== true) throw new Error('That did not send. Please try again or call 0333 038 9960.');
}
