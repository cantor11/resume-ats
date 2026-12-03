import { useEffect, useState } from 'react';
import { ResumeDocument } from './components/ResumeDocument';
import { Toolbar } from './components/Toolbar';
import { resumeData, type Language, type ResumeView, type Theme } from './data/resumeData';
import { downloadDocx } from './export/exportDocx';
import { exportPdf } from './export/exportPdf';

function queryValue<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const value = new URLSearchParams(window.location.search).get(key);
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => queryValue('lang', ['en', 'es'], 'en'));
  const [view, setView] = useState<ResumeView>(() => queryValue('view', ['continuous', 'two-page'], 'two-page'));
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('resume-theme') === 'dark' ? 'dark' : 'light'));
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.style.colorScheme = theme;
    document.title = `${resumeData.get(language).name} | ${language === 'en' ? 'Resume' : 'Hoja de vida'}`;
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0d12' : '#e9edf2');
    const url = new URL(window.location.href); url.searchParams.set('lang', language); url.searchParams.set('view', view); history.replaceState(null, '', url);
    localStorage.setItem('resume-theme', theme);
  }, [language, view, theme]);
  return <div className={`app theme-${theme}`}>
    <a className="skip-link" href="#resume">{language === 'en' ? 'Skip to resume' : 'Ir a la hoja de vida'}</a>
    <Toolbar language={language} view={view} theme={theme} setLanguage={setLanguage} setView={setView} setTheme={setTheme} onPdf={() => exportPdf(language)} onDocx={() => downloadDocx(language, view).then(() => undefined)} />
    <div className="desk"><ResumeDocument language={language} view={view} /></div>
  </div>;
}
