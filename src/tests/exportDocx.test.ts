import { describe, expect, it } from 'vitest';
import { mkdir, writeFile } from 'node:fs/promises';
import JSZip from 'jszip';
import { createResumeDocx } from '../export/exportDocx';
import { getResumeText } from '../export/atsAudit';
import { resumeData, type Language, type ResumeView } from '../data/resumeData';

function tokens(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

describe('DOCX OpenXML ATS structure and text parity', () => {
  for (const language of ['en', 'es'] as const satisfies Language[]) {
    for (const view of ['continuous', 'two-page'] as const satisfies ResumeView[]) {
      it(`generates a linear white ${language.toUpperCase()} ${view} document matching the plain-text review`, async () => {
        const blob = await createResumeDocx(language, view);
        const buffer = Buffer.from(await blob.arrayBuffer());
        const zip = await JSZip.loadAsync(buffer);
        const xml = await zip.file('word/document.xml')!.async('string');
        const text = [...xml.matchAll(/<w:t(?: [^>]*)?>(.*?)<\/w:t>/g)].map((match) => match[1]!.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&apos;', "'")).join(' ');
        const headings = Object.values(resumeData.get(language).sections);
        const order = headings.map((heading) => text.indexOf(heading));
        expect((xml.match(/<w:tbl\b/g) ?? [])).toHaveLength(0);
        expect((xml.match(/<w:drawing\b|<v:imagedata\b/g) ?? [])).toHaveLength(0);
        expect((xml.match(/<w:br w:type="page"\s*\/?\s*>/g) ?? [])).toHaveLength(view === 'two-page' ? 1 : 0);
        expect([...xml.matchAll(/<w:shd\b[^>]*w:fill="([A-Fa-f0-9]+)"/g)].every((match) => ['FFFFFF', 'auto'].includes(match[1]!))).toBe(true);
        expect(order.every((position, index) => position >= 0 && (index === 0 || position > order[index - 1]!))).toBe(true);
        expect(text).toContain('Junior Orlando Cantor');
        if (language === 'en') {
          expect(text).toContain('Junior Orlando Cantor Arevalo');
          expect(text.normalize('NFD')).not.toMatch(/\p{M}/u);
        }
        expect(text).toContain('jcantor.dev@gmail.com');
        expect(tokens(text)).toEqual(tokens(getResumeText(language)));
        expect(text).not.toMatch(/\[(?:X%|N)\]|\bTODO\b|undefined|null/i);
        for (const project of resumeData.get(language).projects) expect(text).toContain(project.name);
        for (const important of ['linkedin.com/in/junior-cantor-arevalo', 'github.com/cantor11', '70%', '94.84%', '15.64 ms', '2.39%']) expect(text).toContain(important);
        if (language === 'en' && view === 'two-page') {
          await mkdir('test-results/ats-pdf', { recursive: true });
          await writeFile('test-results/ats-pdf/resume-two-page.docx', buffer);
        }
      });
    }
  }
});
