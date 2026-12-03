import { useState } from 'react';
import { resumeData, type Language } from '../data/resumeData';

export function ContactGuard({ language }: { language: Language }) {
  const [visible, setVisible] = useState(false);
  const labels = resumeData.get(language).labels;
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  function reveal() {
    if (!siteKey || !window.turnstile) { setVisible(true); return; }
    let widgetId = window.turnstile.render('#turnstile-contact-guard', {
      sitekey: siteKey,
      appearance: 'interaction-only',
      execution: 'execute',
      callback: () => setVisible(true),
      'error-callback': () => setVisible(true),
      'timeout-callback': () => setVisible(true),
    });
    if (widgetId) window.turnstile.execute(widgetId);
    window.setTimeout(() => setVisible(true), 1800);
  }
  return <span className="contact-phone"><span>{labels.phone}: </span>{visible ? <span className="phone-screen">{resumeData.contact.phone}</span> : <button type="button" onPointerDown={reveal} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') reveal(); }} onClick={() => { if (!siteKey) setVisible(true); }}>{labels.showPhone}</button>}<span className="phone-print">{resumeData.contact.phone}</span>{siteKey && <span id="turnstile-contact-guard" className="turnstile-guard" />}</span>;
}
