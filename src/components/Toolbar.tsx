import { useEffect, useState } from 'react';
import { AtsInspectorModal } from './AtsInspectorModal';
import { resumeData, type Language, type ResumeView, type Theme } from '../data/resumeData';

interface Props { language: Language; view: ResumeView; theme: Theme; setLanguage: (value: Language) => void; setView: (value: ResumeView) => void; setTheme: (value: Theme) => void; onPdf: () => void; onDocx: () => Promise<void> }
export function Toolbar({ language, view, theme, setLanguage, setView, setTheme, onPdf, onDocx }: Props) {
  const labels = resumeData.get(language).labels;
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'started' | 'error'>('idle');
  async function handleDocx() {
    setDownloadState('loading');
    try { await onDocx(); setDownloadState('started'); }
    catch { setDownloadState('error'); }
  }
  useEffect(() => {
    if (downloadState !== 'started' && downloadState !== 'error') return;
    const timeout = window.setTimeout(() => setDownloadState('idle'), 2500);
    return () => window.clearTimeout(timeout);
  }, [downloadState]);
  return <nav className="toolbar" aria-label={language === 'en' ? 'Resume controls' : 'Controles de hoja de vida'}>
    <div className="toolbar-inner">
      <div className="brand"><strong>resume-ats</strong><span>ATS-Ready</span></div>
      <div className="toolbar-controls">
        <label>{language === 'en' ? 'Language' : 'Idioma'}<select value={language} onChange={(event) => setLanguage(event.target.value as Language)}><option value="en">EN</option><option value="es">ES</option></select></label>
        <label className="toolbar-control-layout">{labels.layout}<select value={view} onChange={(event) => setView(event.target.value as ResumeView)}><option value="continuous">{labels.continuous}</option><option value="two-page">{labels.twoPages}</option></select></label>
        <label>{labels.theme}<select value={theme} onChange={(event) => setTheme(event.target.value as Theme)}><option value="light">{language === 'en' ? 'Light' : 'Claro'}</option><option value="dark">{language === 'en' ? 'Dark' : 'Oscuro'}</option></select></label>
      </div>
      <div className="toolbar-actions">
        <AtsInspectorModal language={language} />
        <button type="button" className="button primary" onClick={onPdf}>{labels.exportPdf}</button>
        <button type="button" className="button secondary" onClick={() => void handleDocx()} disabled={downloadState === 'loading'}>{downloadState === 'loading' ? labels.preparing : labels.exportDocx}</button>
      </div>
      {downloadState !== 'idle' && <span role="status" className={`download-status ${downloadState}`}>{downloadState === 'loading' ? labels.preparing : downloadState === 'started' ? labels.downloadStarted : labels.downloadError}</span>}
      <span className="sr-only">{resumeData.get(language).sections.summary}</span>
    </div>
  </nav>;
}
