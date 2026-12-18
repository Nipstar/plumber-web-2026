'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import TradeTypeField, { TRADE_OPTIONS } from '@/components/TradeTypeField';
import { sendLead } from '@/lib/lead';
import TurnstileField from '@/components/TurnstileField';

export default function AuditForm() {
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [tradeError, setTradeError] = useState('');
  const [token, setToken] = useState('');
  const [consent, setConsent] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    tradeType: '',
    siteUrl: '',
    email: '',
    chatOptIn: false,
    website: '', // honeypot
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleTradeChange = (v: string) => {
    setFormData(prev => ({ ...prev, tradeType: v }));
    if (tradeError) setTradeError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.website) {
      router.push('/thank-you/?type=audit');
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
        email: formData.email,
        need: 'Free website audit',
        message: `Trade: ${formData.tradeType}\nWebsite: ${formData.siteUrl}\nAlso wants a chat about a new build: ${formData.chatOptIn ? 'yes' : 'no'}`,
        website: formData.website,
        token,
      });

      window.dataLayer?.push({
        event: 'lead_form_submit',
        form_name: 'audit',
        trade_type: formData.tradeType,
      });
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'lead_form_submit', {
          form_name: 'audit',
          trade_type: formData.tradeType,
        });
      }
      router.push('/thank-you/?type=audit');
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
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">
          {errorMessage}
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input type="text" id="website" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-navy-card mb-1">Name</label>
          <input required type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <TradeTypeField value={formData.tradeType} onChange={handleTradeChange} error={tradeError} />

        <div>
          <label htmlFor="siteUrl" className="block text-sm font-medium text-navy-card mb-1">Current website URL</label>
          <input required type="url" id="siteUrl" name="siteUrl" value={formData.siteUrl} onChange={handleChange} placeholder="https://yoursite.co.uk" className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-navy-card mb-1">Email</label>
          <input required type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="Where we send your Loom" className="w-full px-4 py-3 rounded-lg border border-slate-blue/20 bg-light-gray focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-all" />
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" id="chatOptIn" name="chatOptIn" checked={formData.chatOptIn} onChange={handleChange} className="mt-1 w-4 h-4 text-amber border-slate-blue/30 rounded focus:ring-amber" />
          <span className="text-sm text-slate-blue">Also send me a quick chat about a new build</span>
        </label>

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
          {status === 'loading' ? 'Sending...' : 'Send Me My Free Audit'}
        </button>
      </div>
    </form>
  );
}
