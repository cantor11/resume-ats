import type { Language } from '../data/resumeData';

function uniqueExportId() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

export function exportPdf(language: Language) {
  const previousTitle = document.title;
  document.title = `Junior_Orlando_Cantor_Arevalo_Resume_${language.toUpperCase()}_${uniqueExportId()}`;
  const restoreTitle = () => {
    document.title = previousTitle;
    window.removeEventListener('afterprint', restoreTitle);
  };
  window.addEventListener('afterprint', restoreTitle, { once: true });
  window.print();
}
