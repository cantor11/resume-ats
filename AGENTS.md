# AGENTS.md — Instrucciones del Proyecto `resume-ats`

Antes de escribir codigo o modificar archivos en este repositorio:

1. Lee completo [PLAN_PARA_IA.md](./PLAN_PARA_IA.md). Contiene la arquitectura, reglas ATS, diseno tipo documento, estrategia anti-scraping gratuita, datos verificados del candidato y pruebas obligatorias.
2. Consulta y aplica las skills instaladas en `.agents/skills/`:
   - `.agents/skills/resume-ats-optimizer/SKILL.md`
   - `.agents/skills/tech-resume-optimizer/SKILL.md`
   - `.agents/skills/docx/SKILL.md`
   - `.agents/skills/pdf/SKILL.md`
   - `.agents/skills/vercel-react-best-practices/SKILL.md`
   - `.agents/skills/web-design-guidelines/SKILL.md`
   - `.agents/skills/playwright-best-practices/SKILL.md`
3. Si necesitas capacidades adicionales, busca primero en el ecosistema abierto con `npx skills find <query>` (prioriza fuentes oficiales y >1K instalaciones).
4. Cero emojis, cero placeholders, cero datos inventados. No hagas `git push` sin instruccion explicita del usuario.
