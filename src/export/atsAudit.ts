import { resumeData, type Language } from '../data/resumeData';

export function getResumeText(language: Language): string {
  const data = resumeData.get(language);
  const labels = data.labels;
  return [
    data.name,
    data.headline,
    data.location,
    `${labels.phone}: ${resumeData.contact.phone} | ${labels.email}: ${resumeData.contact.email}`,
    `${labels.linkedin}: ${resumeData.contact.linkedin}`,
    `${labels.github}: ${resumeData.contact.github} | ${labels.portfolio}: ${resumeData.contact.portfolio}`,
    data.sections.summary,
    data.summary,
    data.sections.experience,
    ...data.experiences.flatMap((job) => [`${job.title} — ${job.company} | ${job.dates}${job.length ? ` | ${job.length}` : ''}`, ...job.bullets.map((bullet) => `- ${bullet}`)]),
    data.sections.projects,
    ...data.projects.flatMap((project) => [project.name, project.role, project.description, `Stack: ${project.stack}`, project.url]),
    data.sections.skills,
    ...data.skills.map(([category, skills]) => `${category}: ${skills}`),
    data.sections.education,
    ...data.education.split('\n'),
    data.sections.languages,
    data.languages,
  ].join('\n');
}

export function auditResume(language: Language) {
  const text = getResumeText(language);
  const expected = Object.values(resumeData.get(language).sections);
  const positions = expected.map((heading) => text.indexOf(heading));
  return {
    text,
    words: text.trim().split(/\s+/).length,
    links: [resumeData.contact.linkedin, resumeData.contact.github, resumeData.contact.portfolio, ...resumeData.get(language).projects.map((project) => project.url)].length,
    sectionsInOrder: positions.every((position, index) => position >= 0 && (index === 0 || position > positions[index - 1]!)),
    hasTables: false,
    hasImages: false,
    placeholders: /\[(?:X%|N)\]|\bTODO\b|undefined|null/i.test(text),
  };
}
