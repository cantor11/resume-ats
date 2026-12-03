import { describe, expect, it } from 'vitest';
import { auditResume } from '../export/atsAudit';
import { resumeData, type Language } from '../data/resumeData';

describe('verified resume data', () => {
  it('contains the required bilingual sections, verified contact, and no placeholders', () => {
    for (const language of ['en', 'es'] as const satisfies Language[]) {
      const audit = auditResume(language);
      expect(audit.sectionsInOrder).toBe(true);
      expect(audit.placeholders).toBe(false);
      expect(audit.hasTables).toBe(false);
      expect(audit.hasImages).toBe(false);
      expect(audit.links).toBe(9);
      expect(audit.text).toContain('70%');
      expect(audit.text).toContain('94.84%');
      expect(audit.text).toContain('15.64 ms');
      expect(audit.text).toContain('2.39%');
      expect(audit.text).toContain(resumeData.contact.email);
      expect(audit.text.match(/AI-Triage/g)).toHaveLength(1);
      expect(resumeData.get(language).projects.every((project) => audit.text.includes(project.name))).toBe(true);
    }
  });

  it('includes every verified project, role, full description, stack, and link', () => {
    for (const language of ['en', 'es'] as const) {
      const text = auditResume(language).text;
      for (const project of resumeData.get(language).projects) {
        expect(text).toContain(project.name);
        expect(text).toContain(project.role);
        expect(text).toContain(project.description);
        expect(text).toContain(project.stack);
        expect(text).toContain(project.url);
      }
    }
  });

  it('uses an unaccented name and text throughout the English ATS resume', () => {
    const englishText = auditResume('en').text;
    expect(englishText).toContain('Junior Orlando Cantor Arevalo');
    expect(englishText.normalize('NFD')).not.toMatch(/\p{M}/u);
    expect(auditResume('es').text).toContain('Junior Orlando Cantor Arévalo');
  });

  it('uses only absolute HTTPS portfolio and project links', () => {
    const urls = [resumeData.contact.linkedin, resumeData.contact.github, resumeData.contact.portfolio, ...resumeData.get('en').projects.map((project) => project.url)];
    for (const value of urls) expect(new URL(value).protocol).toBe('https:');
  });
});
