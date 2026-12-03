import { useEffect, useState } from 'react';
import { auditResume } from '../export/atsAudit';
import { resumeData, type Language } from '../data/resumeData';

export function AtsInspectorModal({ language }: { language: Language }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const result = auditResume(language);
  const labels = resumeData.get(language).labels;
  useEffect(() => {
    if (!open) return;
    document.getElementById('inspector-close')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);
  async function copyText() { await navigator.clipboard.writeText(result.text); setCopied(true); }
  return <>
    <button type="button" className="button secondary" onClick={() => setOpen(true)}>{labels.plain}</button>
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="inspector" role="dialog" aria-modal="true" aria-labelledby="inspector-title">
        <div className="inspector-title"><h2 id="inspector-title">{labels.plain}</h2><button id="inspector-close" type="button" aria-label={labels.close} onClick={() => setOpen(false)}>×</button></div>
        <p>{result.words} {labels.words} · {result.links} {labels.verified} · {result.sectionsInOrder ? 'Section order verified' : 'Section order error'} · No layout tables · No images</p>
        <pre>{result.text}</pre><button type="button" className="button primary" onClick={() => void copyText()}>{copied ? labels.copied : labels.copy}</button><span className="sr-only" aria-live="polite">{copied ? labels.copied : ''}</span>
      </section>
    </div>}
  </>;
}
