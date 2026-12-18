'use client';

import { useEffect, useRef } from 'react';
import { turnstileSiteKey } from '@/lib/lead';

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __tsReady?: () => void;
  }
}

/** Renders a Cloudflare Turnstile widget and reports the token (empty string when it expires). */
export default function TurnstileField({ onToken, resetKey = 0 }: { onToken: (t: string) => void; resetKey?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  useEffect(() => {
    const render = () => {
      if (!ref.current || id.current || !window.turnstile) return;
      id.current = window.turnstile.render(ref.current, {
        sitekey: turnstileSiteKey(),
        callback: onToken,
        'expired-callback': () => onToken(''),
      });
    };
    if (window.turnstile) render();
    else {
      window.__tsReady = render;
      if (!document.getElementById('cf-turnstile-api')) {
        const s = document.createElement('script');
        s.id = 'cf-turnstile-api';
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsReady';
        s.async = true;
        document.head.appendChild(s);
      }
    }
    return () => {
      if (id.current && window.turnstile) window.turnstile.remove(id.current);
      id.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resetKey && id.current && window.turnstile) window.turnstile.reset(id.current);
  }, [resetKey]);

  return <div ref={ref} />;
}
