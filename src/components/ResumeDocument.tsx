import { resumeData, type Language, type ResumeView } from '../data/resumeData';
import { ContactGuard } from '../security/ContactGuard';

export function ResumeDocument({ language, view }: { language: Language; view: ResumeView }) {
  const data = resumeData.get(language);
  const labels = data.labels;
  const renderHeader = () => <header className="resume-header">
    <h1>{data.name}</h1>
    <p className="headline">{data.headline}</p>
    <p className="contact-line location-line">{data.location}</p>
    <p className="contact-line contact-details"><ContactGuard language={language} /><span aria-hidden="true"> | </span><a href={`mailto:${resumeData.contact.email}`}>{labels.email}: {resumeData.contact.email}</a></p>
    <p className="contact-line links"><a href={resumeData.contact.linkedin}>{labels.linkedin}: {resumeData.contact.linkedin}</a></p>
    <p className="contact-line links"><a href={resumeData.contact.github}>{labels.github}: {resumeData.contact.github}</a><span aria-hidden="true"> | </span><a href={resumeData.contact.portfolio}>{labels.portfolio}: {resumeData.contact.portfolio}</a></p>
  </header>;
  const renderSummary = () => <section><h2>{data.sections.summary}</h2><p>{data.summary}</p></section>;
  const renderExperience = () => <section><h2>{data.sections.experience}</h2>{data.experiences.map((job) => <article className="experience" key={`${job.company}-${job.title}`}>
    <div className="entry-heading"><h3>{job.title} — {job.company}</h3><span>{job.dates}{job.length ? ` | ${job.length}` : ''}</span></div>
    <ul>{job.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
  </article>)}</section>;
  const renderProject = (project: typeof data.projects[number]) => <article className="project" key={project.name}>
    <h3>{project.name}</h3><p className="project-role">{project.role}</p><p>{project.description}</p><p className="project-stack"><strong>Stack:</strong> {project.stack}</p><p><a href={project.url}>{project.url}</a></p>
  </article>;
  const renderProjects = (projects: typeof data.projects) => projects.map(renderProject);
  const renderRemainingSections = () => <>
    <section><h2>{data.sections.skills}</h2>{data.skills.map(([category, skills]) => <p className="skill-line" key={category}><strong>{category}:</strong> {skills}</p>)}</section>
    <section><h2>{data.sections.education}</h2>{data.education.split('\n').map((item) => <p className="education-line" key={item}>{item}</p>)}</section>
    <section><h2>{data.sections.languages}</h2><p>{data.languages}</p></section>
  </>;

  return <main id="resume" className={`resume-document view-${view}`} aria-label={`${data.name} resume`}>
    {view === 'two-page' ? <>
      <div className="resume-page resume-page-one">
        {renderHeader()}
        {renderSummary()}
        {renderExperience()}
        <section className="projects-section"><h2>{data.sections.projects}</h2>{renderProjects(data.projects.slice(0, 2))}</section>
      </div>
      <div className="resume-page resume-page-two">
        <section className="projects-continuation" aria-label={data.sections.projects}>{renderProjects(data.projects.slice(2))}</section>
        {renderRemainingSections()}
      </div>
    </> : <div className="resume-page">
      {renderHeader()}
      {renderSummary()}
      {renderExperience()}
      <section className="projects-section"><h2>{data.sections.projects}</h2>{renderProjects(data.projects)}</section>
      {renderRemainingSections()}
    </div>}
  </main>;
}
