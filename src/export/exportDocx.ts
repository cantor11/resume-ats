import { Document, Packer, Paragraph, TextRun, HeadingLevel, TabStopType, PageBreak } from 'docx';
import { resumeData, type Language, type ResumeView } from '../data/resumeData';

const ink = '111111';
const accent = '0F3D6E';
const normal = (text: string, bold = false) => new TextRun({ text, bold, color: ink, font: 'Arial', size: 19 });

export async function createResumeDocx(language: Language, view: ResumeView): Promise<Blob> {
  const data = resumeData.get(language);
  const labels = data.labels;
  const paragraphs: Paragraph[] = [
    new Paragraph({ children: [new TextRun({ text: data.name, bold: true, color: accent, font: 'Arial', size: 44 })], spacing: { after: 95, line: 285 } }),
    new Paragraph({ children: [normal(data.headline, true)], spacing: { after: 85, line: 265 } }),
    new Paragraph({ children: [normal(data.location)], spacing: { after: 50, line: 255 } }),
    new Paragraph({ children: [normal(`${labels.phone}: ${resumeData.contact.phone} | ${labels.email}: ${resumeData.contact.email}`)], spacing: { after: 50, line: 255 } }),
    new Paragraph({ children: [normal(`${labels.linkedin}: ${resumeData.contact.linkedin}`)], spacing: { after: 50, line: 255 } }),
    new Paragraph({ children: [normal(`${labels.github}: ${resumeData.contact.github} | ${labels.portfolio}: ${resumeData.contact.portfolio}`)], spacing: { after: 135, line: 255 } }),
  ];
  const heading = (text: string) => paragraphs.push(new Paragraph({ text, heading: HeadingLevel.HEADING_2, border: { bottom: { color: '9AA7B6', space: 4, style: 'single', size: 5 } }, spacing: { before: 165, after: 100, line: 270, lineRule: 'auto' }, keepNext: true }));
  const line = (text: string, bold = false, keepNext = false, after = 60) => paragraphs.push(new Paragraph({ children: [normal(text, bold)], spacing: { after, line: 260 }, keepNext }));
  heading(data.sections.summary);
  line(data.summary, false, false, 105);
  heading(data.sections.experience);
  for (const job of data.experiences) {
    const dateText = `${job.dates}${job.length ? ` | ${job.length}` : ''}`;
    paragraphs.push(new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: 10300 }], children: [normal(`${job.title} — ${job.company}`, true), normal(`\t${dateText}`)], spacing: { before: 115, after: 60, line: 255 }, keepNext: true }));
    for (const bullet of job.bullets) paragraphs.push(new Paragraph({ children: [normal(`- ${bullet}`)], indent: { left: 260, hanging: 140 }, spacing: { after: 45, line: 255 } }));
  }
  heading(data.sections.projects);
  for (const [index, project] of data.projects.entries()) {
    if (view === 'two-page' && index === 2) paragraphs.push(new Paragraph({ children: [new PageBreak()] }));
    line(project.name, true, true, 35);
    line(project.role, true, true, 55);
    line(project.description, false, false, 55);
    line(`Stack: ${project.stack}`, false, false, 55);
    line(project.url, false, false, 115);
  }
  heading(data.sections.skills);
  for (const [category, skills] of data.skills) line(`${category}: ${skills}`, false, false, 65);
  heading(data.sections.education);
  for (const item of data.education.split('\n')) line(item, false, false, 50);
  heading(data.sections.languages);
  line(data.languages);
  const doc = new Document({ sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 690, right: 790, bottom: 690, left: 790 } } }, children: paragraphs }], styles: { default: { document: { run: { font: 'Arial', color: ink, size: 19 }, paragraph: { spacing: { line: 240 } } }, heading2: { run: { font: 'Arial', bold: true, color: accent, size: 21 } } } } });
  return Packer.toBlob(doc);
}

let exportSequence = 0;
function uniqueExportId() {
  exportSequence += 1;
  return `${new Date().toISOString().replace(/[:.]/g, '-')}-${String(exportSequence).padStart(3, '0')}`;
}

export async function downloadDocx(language: Language, view: ResumeView): Promise<string> {
  const blob = await createResumeDocx(language, view);
  const fileName = `Junior_Orlando_Cantor_Arevalo_Resume_${language.toUpperCase()}_${uniqueExportId()}.docx`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return fileName;
}
