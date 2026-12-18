'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import TradeTypeField, { TRADE_OPTIONS } from '@/components/TradeTypeField';
import { PACKAGE_LABELS } from '@/lib/pricing';
import { sendLead } from '@/lib/lead';
import TurnstileField from '@/components/TurnstileField';

export default function ContactForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Only known slugs are accepted; anything else is treated as no package.
  const packageParam = searchParams.get('package') ?? '';
  const packageSlug = packageParam in PACKAGE_LABELS ? packageParam : '';
  const packageLabel = packageSlug ? PACKAGE_LABELS[packageSlug] : '';
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [tradeError, setTradeError] = useState('');
  const [token, setToken] = useState('');
  const [consent, setConsent] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    tradeType: '',
    businessName: '',
    phone: '',
    email: '',
    website: '', // honeypot
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTradeChange = (v: string) => {
    setFormData(prev => ({ ...prev, tradeType: v }));
    if (tradeError) setTradeError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.website) {
      router.push('/thank-you/?type=quote');
      return;
    }

    if (!TRADE_OPTIONS.includes(formData.tradeType as (typeof TRADE_OPTIONS)[number])) {
      setTradeError('Please tell us your trade');
      setStatus('error');
      setErrorMessage('Please tell us your trade.');
      return;
    }

    if (!token) {
      setStatus('error');
      setErrorMessage('The security check has not finished. Wait a moment and try again.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    setTradeError('');

    try {
      await sendLead({
        name: formData.name,
        business: formData.businessName,
        phone: formData.phone,
        email: formData.email,
        need: formData.tradeType,
        message: packageLabel ? `Package: ${packageLabel}` : '',
        package: packageSlug,
        website: formData.website,
        token,
      });

      window.dataLayer?.push({
        event: 'lead_form_submit',
        form_name: 'quote',
        trade_type: formData.tradeType,
        business_name: formData.businessName,
      });
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'lead_form_submit', {
          form_name: 'quote',
          trade_type: formData.tradeType,
          business_name: formData.businessName,
        });
      }
      router.push('/thank-you/?type=quote');
    } catch (err: unknown) {
      setStatus('error');
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setErrorMessage(msg);
      setToken('');
      setResetKey(k => k + 1);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 md:p-8 shadow-xl border border-slate-blue/10">
      {status === 'error' && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
          {errorMessage}
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input type="text" id="website" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-6">
        {packageLabel && (
          <p className="text-sm font-medium text-navy-card bg-amber/10 border border-amber/30 rounded-lg px-4 py-3">
            Package: <span className="font-bold">{packageLabel}</span>
          </p>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-navy-card mb-1">Name</label>
          <input required type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <TradeTypeField value={formData.tradeType} onChange={handleTradeChange} error={tradeError} />

        <div>
          <label htmlFor="businessName" className="block text-sm font-medium text-navy-card mb-1">Business name</label>
          <input required type="text" id="businessName" name="businessName" value={formData.businessName} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-navy-card mb-1">Phone</label>
          <input required type="tel" inputMode="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-navy-card mb-1">Email</label>
          <input required type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <label className="flex items-start gap-3 text-sm text-slate-blue">
          <input required type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 w-4 h-4" />
          <span>I agree to be contacted about my enquiry. <a href="/privacy-policy/" className="underline">Privacy policy</a></span>
        </label>

        <TurnstileField onToken={setToken} resetKey={resetKey} />

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-amber text-navy-dark font-bold text-lg py-4 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
        >
          {status === 'loading' ? 'Sending...' : 'Get My Free Quote'}
        </button>

        <p className="text-xs text-slate-blue/70 text-center">We reply within one working day. No hard sell.</p>
      </div>
    </form>
  );
}
