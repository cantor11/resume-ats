# PLAN MAESTRO Y ESPECIFICACION TECNICA: `resume-ats`

> **INSTRUCCION PARA LA IA IMPLEMENTADORA (LEER ANTES DE ESCRIBIR CODIGO):**
> Eres el ingeniero responsable de construir desde cero este proyecto en este repositorio (`cantor11/resume-ats`). No asumas ningun contexto externo: toda la arquitectura, reglas ATS, diseno visual, logica de exportacion, datos verificados del candidato, despliegue y pruebas automatizadas estan especificados en este documento.
>
> **Reglas obligatorias de ejecucion:**
> 1. Lee este documento completo y las skills relevantes en `.agents/skills/` antes de crear archivos (ver Seccion 0).
> 2. **Prohibido inventar datos, metricas, fechas, URLs o certificaciones**, y prohibido dejar placeholders (`[X%]`, `[N]`, `TODO`, `tu-usuario`). Todo dato oficial esta en la Seccion 6.
> 3. **Cero emojis** en codigo, comentarios, UI del CV, archivos exportados (PDF/DOCX), README y commits.
> 4. Mejora la redaccion tecnica de los textos base manteniendo fidelidad absoluta a los hechos verificados (verbos de accion al inicio de cada bullet, claridad ejecutiva, cero muletillas como "apasionado", "proactivo" o "aprendizaje continuo").
> 5. Al terminar la implementacion, **debes ejecutar y pasar todas las pruebas automatizadas de verificacion 100% ATS** definidas en la Seccion 8 antes de dar el trabajo por finalizado.

---

## 0. Skills Instaladas en `.agents/skills/` (Uso Obligatorio Segun Fase)

Este repositorio ya incluye 7 skills curadas en `.agents/skills/` (rastreadas en `skills-lock.json`). Lee el `SKILL.md` correspondiente antes de ejecutar cada fase:

| Skill | Ruta local | Cuando leerla y aplicarla |
| :--- | :--- | :--- |
| `resume-ats-optimizer` | `.agents/skills/resume-ats-optimizer/SKILL.md` | Al estructurar encabezados, orden lineal, densidad de keywords y reglas anti-parser ATS. |
| `tech-resume-optimizer` | `.agents/skills/tech-resume-optimizer/SKILL.md` | Al pulir la redaccion tecnica de bullets (accion + tecnologia + impacto) manteniendo fidelidad a los hechos de la Seccion 6. |
| `docx` | `.agents/skills/docx/SKILL.md` | Al disenar y validar la generacion OpenXML en `exportDocx.ts` y las aserciones de estructura XML. |
| `pdf` | `.agents/skills/pdf/SKILL.md` | Al verificar la extraccion real de texto y estructura de paginas del PDF generado via `@media print`. |
| `vercel-react-best-practices` | `.agents/skills/vercel-react-best-practices/SKILL.md` | Al estructurar la app Vite + React + TypeScript sin waterfalls ni re-renders innecesarios. |
| `web-design-guidelines` | `.agents/skills/web-design-guidelines/SKILL.md` | Al auditar accesibilidad, contraste Light/Dark, foco, responsividad y tipografia del visor documental. |
| `playwright-best-practices` | `.agents/skills/playwright-best-practices/SKILL.md` | Al escribir el test E2E de Playwright que verifica impresion en blanco y extraccion PDF real. |

Si durante la implementacion detectas una necesidad adicional especifica (por ejemplo, una regla concreta de accesibilidad o deploy), puedes consultar o instalar skills adicionales verificadas con `npx skills find <consulta>` (priorizando fuentes oficiales con >1K instalaciones).

---

## 1. Objetivo del Producto

Construir una aplicacion web estatica (100% client-side, sin backend) que presenta la **hoja de vida profesional bilingue (EN / ES) de Junior Orlando Cantor Arevalo**, optimizada al **100% para sistemas ATS (Applicant Tracking Systems)** como Greenhouse, Lever, Workday, iCIMS y Taleo.

La aplicacion debe:
1. **Verse en pantalla exactamente como un documento / PDF real** (hoja proporcion US Letter centrada sobre un escritorio neutro, tipografia limpia, jerarquia editorial sobria, sin elementos web distractores dentro del papel).
2. Soportar **Modo Claro y Modo Oscuro en pantalla** para lectura comoda en navegador.
3. Permitir **cambiar instantaneamente entre Ingles (`EN`) y Espanol (`ES`)**, sincronizado con URL (`?lang=en|es`), `<html lang>` y `<title>`.
4. Permitir elegir entre **1 pagina (Compact)** y **2 paginas (Complete — maximo absoluto 2 paginas)** para equilibrar sintesis o cobertura completa de proyectos.
5. **Exportar a PDF y a DOCX 100% en el cliente (sin servidor)**:
   - **SIEMPRE en fondo blanco (`#FFFFFF`) y tinta oscura (`#111111`)**, sin importar si el usuario tiene activado el modo oscuro en pantalla.
   - **100% parseable por ATS**: texto real seleccionable, orden de lectura estrictamente lineal en 1 sola columna, sin rasterizacion a imagen, sin tablas de maquetacion ni graficos decorativos.
6. Ser desplegable sin cambios tanto en **Vercel** como en **GitHub Pages**.

---

## 2. Decision de Hosting y Arquitectura (Sin Backend)

### Por que NO se necesitan funciones serverless
Tanto la generacion de **PDF** (via `@media print` nativo del navegador) como la generacion de **DOCX** (via paquete `docx` con `Packer.toBlob()` en el cliente) se ejecutan **100% en el navegador**. No se requiere API, Puppeteer en servidor ni Python backend.

### Compatibilidad simultanea Vercel + GitHub Pages
- En `vite.config.ts`, configurar **`base: './'`** (rutas relativas de assets) para que la misma build funcione en raiz de Vercel (`/`) y en subruta de GitHub Pages (`/resume-ats/`).
- No usar `BrowserRouter` dependiente de rutas de servidor; manejar estado de idioma/modo via `URLSearchParams` (`?lang=en|es&view=complete|compact`) + `localStorage`.
- Incluir ambos archivos listos para despliegue:
  - `vercel.json` (headers de seguridad / CSP basicos si aplica, build command `npm run build`, output `dist`).
  - `.github/workflows/ci-and-pages.yml` (en cada push/PR corre `typecheck`, `lint`, `test`, `build`, y en `main` puede desplegar a GitHub Pages usando `actions/deploy-pages@v4`).

---

## 3. Reglas Duras de Compatibilidad 100% ATS (No Negociables)

Un parser ATS extrae texto lineal de PDF y DOCX. Cualquier desviacion visual de "CV disenado" suele romper la extraccion. Cumplir estrictamente:

1. **Disposicion de una sola columna (Single-Column)**:
   - Prohibido barras laterales (sidebars), grids de 2 columnas o tarjetas lado a lado dentro de la hoja exportable. Todo fluye de arriba hacia abajo.
2. **Prohibido `html2canvas`, `dom-to-image` o PDFs basados en imagen**:
   - Esas librerias convierten el HTML en un PNG incrustado en PDF, volviendo el CV ilegible para cualquier ATS.
   - El PDF debe generarse exclusivamente mediante **`window.print()` + `@media print`** (o motor vectorial nativo), garantizando texto seleccionable al 100%, fuentes embebidas limpias e hipervinculos `<a href="...">` clicables.
3. **Prohibido tablas para maquetacion (tanto en HTML del documento como en DOCX)**:
   - En HTML: usar bloques `<section>`, `<article>`, `<div>` con `flex` simple de una sola linea (ej. titulo a la izquierda y fecha a la derecha en la misma linea logica) o flujo vertical puro; el texto en el DOM debe seguir el orden natural de lectura.
   - En DOCX: **cero `<w:tbl>` (tablas)** para alinear columnas. Usar tabulaciones derecha (`TabStopType.RIGHT`) en un mismo `<w:p>` para alinear `Cargo — Empresa` a la izquierda y `May 2026 - Nov 2026` a la derecha. Eso garantiza lectura lineal perfecta en Word y en parsers ATS.
4. **Cero iconos, barras de progreso, estrellas, graficos o emojis en el documento**:
   - Los iconos (`lucide-react` u otros) se permiten **unicamente en la barra de herramientas de la UI** (que lleva `display: none` en `@media print`), nunca dentro de `.resume-sheet` ni en el `.docx`.
   - En la linea de contacto usar separadores ASCII limpios (` | ` o ` · `) y etiquetas claras cuando aporte contexto.
5. **Contacto en el cuerpo principal (NO en `@page` headers/footers)**:
   - Muchos ATS ignoran los encabezados y pies de pagina de Word/PDF (`Header`/`Footer`). Nombre, titular, ubicacion, telefono, correo y URLs completas (`https://...`) deben ir dentro del cuerpo principal superior.
6. **Encabezados de seccion estandar ATS**:
   - **Ingles (`EN`)**: `PROFESSIONAL SUMMARY`, `WORK EXPERIENCE`, `PROJECTS`, `TECHNICAL SKILLS`, `EDUCATION & CERTIFICATIONS`, `LANGUAGES`.
   - **Espanol (`ES`)**: `PERFIL PROFESIONAL`, `EXPERIENCIA LABORAL`, `PROYECTOS DESTACADOS`, `HABILIDADES TECNICAS`, `EDUCACION Y CERTIFICACIONES`, `IDIOMAS`.
7. **Paginacion limpia (maximo 2 paginas)**:
   - `@page { size: letter; margin: 0.48in 0.55in; }`
   - Evitar que un bloque de experiencia o proyecto se parta mal (`break-inside: avoid` en cada `<article>` de experiencia/proyecto; `break-after: avoid` en todos los encabezados `h2` y `h3`).
   - En modo `Compact (1 Page)`, debe caber exactamente en **1 pagina** (sin desbordar ni 1 linea a una pagina 2).
   - En modo `Complete (2 Pages)`, debe caber exactamente en **2 paginas maximo** (nunca desbordar a pagina 3).

---

## 4. Diseno Visual y UX ("Aspecto de Documento / PDF Real")

### Estructura en pantalla
- **Barra de herramientas flotante superior** (`Toolbar.tsx`, oculta totalmente en `@media print`):
  - Titulo discreto del workspace (`resume-ats`) + indicador de estado ATS (`ATS-Ready`).
  - Selector de idioma: `EN` | `ES`.
  - Selector de longitud: `1 Page (Compact)` | `2 Pages (Complete)`.
  - Selector de tema (solo afecta pantalla): `Light` | `Dark`.
  - Boton `ATS Plain-Text Check`: abre un modal/drawer limpio mostrando exactamente la cadena de texto plano lineal y el reporte de auditoria ATS (orden de secciones, enlaces verificados, conteo de palabras, sin tablas/imagenes).
  - Boton primario `Export PDF` (dispara exportacion PDF en blanco).
  - Boton secundario `Export DOCX` (descarga `.docx` generado en blanco).
- **Lienzo del documento (`ResumeDocument.tsx`)**:
  - Centrado horizontalmente (`max-width: 816px`, equivalente a `8.5in` a 96 DPI), padding interno similar a margenes de hoja (`44px 52px` en desktop, adaptable en movil manteniendo legibilidad).
  - En modo `2 Pages`, mostrar opcionalmente en pantalla una linea sutil discontinua con etiqueta `Page 2` o dividir visualmente en dos hojas apiladas con separacion de escritorio (nota: si se usa contenedor unico continuo para `@media print`, un marcador visual sutil no imprimible o simular la hoja sin romper la seleccion de texto es preferible para que `window.print()` fluya sin cortes artificiales).
  - **Paleta en pantalla**:
    - Light mode: escritorio `#E9EDF2`, hoja `#FFFFFF`, borde `#D1D5DB`, sombra suave, texto primario `#111827`, secundario `#374151`, acento sobrio `#0F3D6E` (titulos/links).
    - Dark mode: escritorio `#0A0D12`, hoja `#141922`, borde `#262F3F`, texto primario `#E6EDF3`, secundario `#9FB0C4`, acento `#60A5FA`.
  - **Paleta en `@media print` y en `.docx` (OBLIGATORIA)**:
    - Fondo `#FFFFFF`, texto `#111111`, texto secundario `#333333`, lineas divisorias `#CBD5E1` o `#999999`, acento en titulos `#0F3D6E` (PDF) y `#0F3D6E` o `#111111` (DOCX).
- **Tipografia**:
  - En pantalla y PDF: pila limpia legible (`'Inter', 'Liberation Sans', 'Segoe UI', Arial, sans-serif` o `'Carlito'`, `'Calibri'`, `Arial`, `sans-serif`), tamanos calibrados: Nombre `20-22pt`, Subtitulo `10.5pt`, Encabezados de seccion `10.5pt` uppercase con `border-bottom: 1px solid`, cuerpo `9.5pt - 10pt`, line-height `1.35 - 1.42`.
  - En DOCX: `Calibri` o `Arial` (universalmente soportadas en Word/Google Docs/LibreOffice y parsers ATS).

---

## 5. Proteccion Anti-Bot / Anti-Scraping Gratis (Sin Romper ATS ni UX)

> [!IMPORTANT]
> **No colocar un CAPTCHA bloqueante sobre la vista del CV ni sobre las descargas.** Si un reclutador o sistema automatizado abre tu enlace desde LinkedIn o tu portafolio y choca con un muro de "Verify you are human", pierdes conversion inmediata y rompes las pruebas E2E.

Implementar una estrategia gratuita de **dos capas sin friccion**:
1. **Proteccion contra scrapers estaticos (por defecto, cero friccion)**:
   - No escribir el telefono (`+57 302 211 3532`) ni el correo (`jcantor.dev@gmail.com`) en texto plano en `index.html`.
   - En el codigo fuente estatico (`resumeData.ts`), almacenar los fragmentos de contacto sensibles de forma que se ensamblen en tiempo de ejecucion tras la hidratacion del cliente (o revelar el telefono completo en web tras interaccion, con opcion de mostrarlo siempre en pantalla tras montar React).
   - **Nota clave**: En los documentos exportados (PDF y DOCX), el correo y el telefono SIEMPRE se incluyen completos y legibles en texto plano para compatibilidad ATS total.
2. **Soporte opcional gratuito de Cloudflare Turnstile Invisible (`VITE_TURNSTILE_SITE_KEY`)**:
   - Implementar un wrapper ligero (`HumanGuard` / `useHumanVerification`):
     - Si la variable de entorno `VITE_TURNSTILE_SITE_KEY` esta definida en Vercel/Pages, cargar el script oficial de Cloudflare Turnstile en modo invisible (`appearance: "interaction-only"` o `execution: "execute"`) para proteger el boton de revelado/copiado del telefono en la web contra bots automatizados.
     - Si `VITE_TURNSTILE_SITE_KEY` NO esta definida (desarrollo local, CI/CD o despliegues sin cuenta Cloudflare), hacer fallback silencioso a verificacion local por evento humano (`pointerdown` / `keydown`) sin bloquear nunca al usuario ni romper las pruebas.
   - Documentar en el `README.md` del proyecto como activar Cloudflare Turnstile gratis en 2 minutos solo agregando la env var.

---

## 6. Fuente Unica de Contexto Verificado del Candidato

> **IMPORTANTE**: Los PDFs antiguos tienen datos desactualizados (`junior.cantor11@gmail.com`, `linkedin.com/in/jr-cantor`, `jcantor.vercel.app`, placeholders `[X%]`, `[N]`, y telefonos de referencias). Usa **UNICAMENTE** los datos verificados de esta seccion.

### 6.1 Identidad y Contacto
- **Nombre completo**: `Junior Orlando Cantor Arévalo`
- **Titular profesional (EN)**: `Software & Data Engineer | Applied AI`
- **Titular profesional (ES)**: `Ingeniero de Software y Datos | IA Aplicada`
- **Ubicacion**: `Cali, Colombia (Remote / Hybrid)` *(ES: `Cali, Colombia (Remoto / Hibrido)`)*
- **Telefono**: `+57 302 211 3532`
- **Email**: `jcantor.dev@gmail.com`
- **LinkedIn**: `https://www.linkedin.com/in/junior-cantor-arevalo/`
- **GitHub**: `https://github.com/cantor11`
- **Portafolio**: `https://cantor11.github.io/dev/` *(nota: el repo `web3D-project` fue renombrado a `dev`; `jcantor.vercel.app` tambien resuelve, pero la URL canonica verificada es `https://cantor11.github.io/dev/`)*

### 6.2 Perfil Profesional (Resumen Ejecutivo)
- **Puntos clave a comunicar (4 lineas maximo)**:
  - Estudiante de ultimo ano (noveno semestre aprobado, graduacion esperada abril 2027) de Ingenieria de Sistemas en la Universidad del Valle, con enfoque practico en **ingenieria de datos, desarrollo de software full-stack e IA aplicada**.
  - Experiencia comprobada en **Uplanner (7 meses)** migrando pipelines ETL de Pentaho a Apache Airflow (`KubernetesExecutor`) + Polars/PyArrow/Parquet (reduciendo tiempos de ejecucion en **70% en promedio**), disenando un motor de reglas JSON DSL, pruebas de paridad/idempotencia, vistas Streamlit para optimizacion de horarios y agentes IA (**LangGraph, MCP, Amazon Bedrock, n8n**) con observabilidad **Langfuse/OpenTelemetry** sobre **AWS EKS y ArgoCD**.
  - Experiencia previa en **Global System Solutions (6 meses)** desarrollando app movil en produccion que agilizo el ciclo de entrega para trabajadores internos, y entregas freelance web/e-commerce para clientes reales.
  - Lider de proyecto capstone de IA en Samsung Innovation Campus (TRL 6, `94.84%` ROC-AUC) y contribuyente principal (`151/267` commits) en plataforma clinica de voz con RAG y ASR.

### 6.3 Experiencia Laboral (Orden Cronologico Inverso)

#### 1. Uplanner — Research & Development Intern / Practicante de Investigacion y Desarrollo
- **Periodo**: `May 2026 – Nov 2026` *(ES: `May 2026 – Nov 2026`)* · `7 months` / `7 meses` · `Cali, Colombia`
- **Hechos verificados para redactar bullets de alto impacto**:
  - Migro pipelines ETL institucionales de ingestion de cursos desde **Pentaho** (`.kjb`/`.ktr`) hacia **Apache Airflow** (`KubernetesExecutor`, `XCom`, Hooks) usando **Polars** y **PyArrow / Apache Parquet**, optimizando memoria y filtrado de columnas bajo estandares de **Databricks** y reduciendo el tiempo de ejecucion en **70% en promedio**.
  - Implemento pruebas automatizadas de paridad de datos, idempotencia, rollback transaccional y validacion de esquemas (`Pydantic`, `pytest`) sobre PostgreSQL, MySQL/MariaDB y SQL Server, junto a un motor de reglas de negocio (BRE) con **DSL declarativo en JSON**, arquitectura multi-tenant, RBAC e i18n.
  - Construyo pantallas dinamicas en **Streamlit** para inspeccionar y configurar parametros de un algoritmo de optimizacion de horarios basado en restricciones hard/soft y ranking lexicografico con vector de costo.
  - Desarrollo agentes de IA y automatizaciones (**LangGraph, LangChain, MCP, Amazon Bedrock, Gemini API, n8n**) con extraccion PDF (`pdfplumber`) y observabilidad **Langfuse / OpenTelemetry**, junto a servicios full-stack (**FastAPI, GraphQL/Apollo, Prisma, Vue 3/Nuxt**) desplegados en **AWS (S3, SSM a RDS, ECR/EKS)** y **Kubernetes / ArgoCD / Kustomize**.

#### 2. Freelance Web Developer / Desarrollador Web Freelance
- **Periodo**: `Dec 2025 – Jul 2026` *(ES: `Dic 2025 – Jul 2026`)* · `Independent Clients` / `Clientes Independientes`
- **Hechos verificados**:
  - Lidero el desarrollo de **Nailsoft** (`https://nailsoft.vercel.app`), aplicacion PWA y Android (**React, TypeScript, Vite, Capacitor, Firebase**) para gestion de salones (citas, clientes, catalogo, inventario y finanzas).
  - Desarrollo y desplego landing pages responsivas en **React, TypeScript, Tailwind CSS y Vite** sobre **Vercel** para dos agencias de viajes reales: **MF Travel** (`https://mf-travel-landing-page.vercel.app`) y **Viajes Viajaja** (`https://viajes-viajaja.vercel.app/`).
  - Construyo una tienda online completa de extremo a extremo en **Tiendanube** (configuracion de storefront, logistica/envios, pasarelas de pago y checkout) y diseno el storefront visual de una segunda tienda en **WordPress / WooCommerce**.

#### 3. Global System Solutions — Software Developer / Desarrollador de Software
- **Periodo**: `Jan 2024 – Jun 2024` *(ES: `Ene 2024 – Jun 2024`)* · `6 months` / `6 meses` · `Contract` / `Servicios Profesionales`
- **Hechos verificados**:
  - Arquitecturo y desarrollo una aplicacion movil en produccion orientada a agilizar el ciclo de entrega operativa de los trabajadores internos.
  - Integro servicios y sincronizacion de datos mediante **APIs REST**, implementando diseno de interfaz **UX/UI**, flujos de autenticacion segura y ciclos de pruebas **QA** previos al despliegue a produccion.

### 6.4 Proyectos Destacados (Con Stats y Enlaces Reales de GitHub)

En modo **Complete (2 Pages)** incluir los **6 proyectos** ordenados por impacto ingenieril; en modo **Compact (1 Page)** seleccionar los **top 4** (`AI-Triage`, `PredictivePlayer`, `AdventureWorks ETL Data Mart`, `Interactive 3D Portfolio` — o ajustar segun densidad para garantizar exactamente 1 pagina).

1. **AI-Triage — Clinical Voice Triage & RAG Assistant**
   - **Repo**: `https://github.com/kevinJ1910/ai-triage`
   - **Rol y Evidencia**: Proyecto en equipo (`151 de 267 commits` propios). Alcance principal de Junior: desarrollo del agente de IA, arquitectura RAG sobre base vectorial (`pgvector`) y fine-tuning/optimizacion del motor ASR, modelo NER biomedico y modelo LLM local (`Qwen`).
   - **Arquitectura y Metricas**: Plataforma en cuasi tiempo real para triaje en urgencias hospitalarias. Transcripcion incremental con **Faster-Whisper** (`2.39% WER` empirico, `0.044 RTF` en GPU), extraccion NER con **RoBERTa** normalizada a **SNOMED CT / CIE-10 / ATC**, recuperacion **RAG hibrida (`pgvector` + Okapi BM25)**, inferencia asincrona en workers **Celery + Redis**, respaldo determinista por reglas clinicas, flujo human-in-the-loop y soporte HL7/FHIR.
   - **Stack**: `Python, Faster-Whisper, RoBERTa NER, Qwen LLM, pgvector, RAG, Celery, Redis, Docker, TypeScript`.

2. **PredictivePlayer — Gaming Churn, Engagement & Segmentation Platform**
   - **Repo**: `https://github.com/cantor11/colombiaGames-SIC-project`
   - **Rol y Evidencia**: Lider de equipo (5 integrantes), proyecto Capstone del programa Samsung Innovation Campus AI Course (`2025–2026`) para **Colombia Games SAS** (`36 de 36 commits`, madurez **TRL 6**).
   - **Arquitectura y Metricas**: Clasificacion multiclase de engagement con red neuronal **Keras MLP** (`91.94%` accuracy, `91.53%` F1-Macro, `94.36%` ROC-AUC), prediccion binaria de churn con **XGBoost + SMOTE** (`94.84%` ROC-AUC, `89.57%` F1) y segmentacion comercial **K-Means**, servidos mediante API **FastAPI** (`15.64 ms` latencia promedio) e interfaz **Streamlit** con pruebas automatizadas.
   - **Stack**: `Python, TensorFlow, Keras, XGBoost, Scikit-learn, FastAPI, Streamlit`.

3. **Interactive 3D Portfolio & Classic Web Showcase**
   - **Repo / Demo**: `https://github.com/cantor11/dev` | `https://cantor11.github.io/dev/`
   - **Rol y Evidencia**: Autor principal (`86+ commits` en `develop`).
   - **Arquitectura y Metricas**: Portafolio interactivo WebGL2 en **React 18, TypeScript estricto, Three.js, React Three Fiber, GSAP y fisica Rapier**, con version HTML clasica equivalente de accesibilidad automatica si falta WebGL2, shaders GLSL propios y audio procedural Web Audio API. Pipeline CI ejecutando typecheck, ESLint (`jsx-a11y`), **95 pruebas unitarias con umbral de cobertura**, pruebas E2E con **Playwright + axe (WCAG 2.2 AA)** y presupuesto estricto de bundle.
   - **Stack**: `React, TypeScript, Three.js, React Three Fiber, GSAP, Rapier, Vitest, Playwright`.

4. **AdventureWorks ETL Data Mart**
   - **Repo**: `https://github.com/cantor11/adventure_works_etl_datamart`
   - **Rol y Evidencia**: Autor (`6 de 6 commits`).
   - **Arquitectura**: Pipeline ETL incremental en **Python** que extrae datos transaccionales de **SQL Server** (`pyodbc`), limpia nulos/tipos, carga en staging de **PostgreSQL** mediante `COPY` masivo (`psycopg2`), ejecuta `UPSERT` en dimensiones y carga tablas de hechos en esquema estrella controlado por marcas de tiempo de ejecucion y bitacora de auditoria.
   - **Stack**: `Python, SQL Server, PostgreSQL, SQL, Dimensional Modeling, ETL`.

5. **Nailsoft (Nail Studio) — Salon Operations PWA & Mobile App**
   - **Repo / Demo**: `https://github.com/cantor11/nailsoft` | `https://nailsoft.vercel.app`
   - **Rol y Evidencia**: **Lead Developer** (autor de la arquitectura base inicial y revisor/integrador de PRs; nota honesta: companeros agregaron posteriormente funciones de comandos de voz y Google Cloud Vision para una asignatura universitaria).
   - **Arquitectura**: Aplicacion PWA y Android (**Capacitor**) construida con **React, TypeScript, Vite, Tailwind CSS, Zustand y Firebase** para gestion integral de salones (agenda de citas, historial de clientes, catalogo de servicios, control de inventario y reportes financieros).
   - **Stack**: `React, TypeScript, Vite, Capacitor, Firebase, Tailwind CSS, Vercel`.

6. **Alexa Google TV Remote — Serverless Voice Control over MQTT**
   - **Repo**: `https://github.com/cantor11/alexa-googletv-remote`
   - **Rol y Evidencia**: Diseno de arquitectura e implementacion integral.
   - **Arquitectura y Metricas**: Control remoto por voz sin servidor local para Google TV / Android TV mediante Alexa Skill en **Python**, mensajeria **MQTT sobre TLS** en broker serverless **EMQX Cloud** y cliente nativo en **Kotlin** para Android TV; **19 comandos bilingues** con proteccion anti-replay, deduplicacion, reconexion exponencial y suite de pruebas en `pytest`.
   - **Stack**: `Python, Kotlin, MQTT TLS, EMQX Cloud, Alexa Skills Kit, Android TV, pytest`.

*(Nota para la IA sobre otros repos en GitHub: `SKYSHIELD` [70/194 commits, JavaScript 3D web ambiental], `proyecto-novelas` [MiniZinc COPs + Python + oraculo exacto en 13 instancias] son proyectos academicos validos de respaldo, y `MicroHabits` tuvo aporte unicamente de ideacion/elicitacion de requerimientos sin commits propios, por lo que NO debe incluirse atribuyendo codigo.)*

### 6.5 Habilidades Tecnicas (Agrupadas para Lectura ATS — Priorizar Relevancia Laboral)
- **Data Engineering & BI**: Python, Apache Airflow (DAGs, KubernetesExecutor), Polars, PyArrow / Parquet, Pandas, dbt, Databricks, Apache Spark, Pentaho, ETL / ELT, Dimensional Modeling, SQL (PostgreSQL, MySQL/MariaDB, SQL Server), MongoDB, Redis, Power BI, Tableau, Looker.
- **AI, Agents & ML**: LangGraph, LangChain, Model Context Protocol (MCP), Amazon Bedrock, Google Gemini API, RAG, Vector Databases (pgvector), LLM Fine-Tuning (Qwen, RoBERTa NER, Faster-Whisper ASR), TensorFlow, Keras, PyTorch, XGBoost, Scikit-learn, Langfuse, OpenTelemetry.
- **Backend & Full-Stack**: FastAPI, Pydantic, SQLAlchemy, GraphQL (Apollo Server), Express.js, Prisma ORM, Django, Streamlit, Celery, BullMQ, n8n, REST APIs, TypeScript, JavaScript, React, Vue.js (Vue 3), Nuxt.js, Pinia, Angular, Tailwind CSS, Kotlin, Capacitor, Three.js.
- **Cloud, DevOps & QA**: AWS (S3, Bedrock, SSM, RDS, ECR/EKS, IAM/SSO), Google Cloud (GCP), Docker, Kubernetes, ArgoCD, Kustomize, GitHub Actions, Woodpecker CI, Bitbucket Pipelines, Playwright, Vitest, pytest, Git (worktrees, Conventional Commits), Monorepos (Turborepo, pnpm), SCRUM.

### 6.6 Educacion y Certificaciones Priorizadas
- **Educacion**:
  - **B.Sc. in Systems Engineering** / **Ingenieria de Sistemas** — Universidad del Valle, Cali, Colombia (`2022 – Apr 2027 expected` / `2022 – Abr 2027 esperado`; noveno semestre aprobado / ultimo ano en curso).
- **Certificaciones y Formacion Destacada** (filtradas para maximo peso laboral, evitando relleno de cursos introductorios de 2021-2023):
  - **Artificial Intelligence — Samsung Innovation Campus** | Universidad del Rosario (`2026`)
  - **Data Analytics Bootcamp** | MinTIC TalentoTech (`2026`)
  - **Data & Programming Track (Qversity: 20+ Courses)** | DataCamp (`2026`)
  - **Cloud Foundations & Data Engineering** | AWS Academy (`2025`)
  - **Cloud Computing Fundamentals on GCP** | Universidad del Valle (`2024`)
  - **Data Analytics Fundamentals** | Correlation One (`2022`)

### 6.7 Idiomas
- **Spanish / Espanol**: Native / Nativo.
- **English / Ingles**: B2 — Upper Intermediate / Professional Working Proficiency (Intermedio Alto).

### 6.8 Referencias (Privacidad)
- **No incluir telefonos personales de terceros** (`Eric Blandon`, `Anderson Alban`, `Christian Hoyos`) en la web ni en los exports publicos.
- En la vista/export ATS, omitir la seccion de referencias o colocar opcionalmente solo en modo `2 Pages` una linea sobria: `References available upon request.` / `Referencias profesionales disponibles bajo solicitud.`

---

## 7. Arquitectura del Codigo Esperada

```text
resume-ats/
├── .github/
│   └── workflows/
│       └── ci-and-pages.yml      # Lint, typecheck, test, build + deploy opcional GitHub Pages
├── .gitignore
├── index.html
├── LICENSE                        # Mantener archivo MIT existente
├── package.json
├── PLAN_PARA_IA.md                # Este documento
├── README.md                      # Documentacion del proyecto (instalacion, scripts, Turnstile, deploy)
├── tsconfig.json
├── vercel.json
├── vite.config.ts                 # base: './' para compatibilidad Vercel + GitHub Pages
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── data/
    │   └── resumeData.ts          # Fuente unica tipada (EN + ES, Compact + Complete)
    ├── components/
    │   ├── Toolbar.tsx            # Selector EN/ES, 1P/2P, Light/Dark, ATS Inspector, Export PDF/DOCX
    │   ├── ResumeDocument.tsx     # Hoja ATS de 1 columna estilo documento PDF
    │   └── AtsInspectorModal.tsx  # Auditoria interactiva de texto plano extraido
    ├── export/
    │   ├── exportDocx.ts          # Generador OpenXML (.docx) con `docx` (siempre blanco, 0 tablas)
    │   ├── exportPdf.ts           # Ajusta titulo de archivo + invoca window.print()
    │   └── atsAudit.ts            # Generador de texto plano lineal + checks programaticos ATS
    ├── security/
    │   └── ContactGuard.tsx       # Ensamblaje post-hidratacion + Turnstile invisible opcional gratis
    ├── styles/
    │   ├── tokens.css             # Variables Light / Dark solo pantalla
    │   ├── document.css           # Estilo papel/hoja en pantalla
    │   └── print.css              # @page + @media print forzando #FFFFFF y ocultando Toolbar
    └── tests/
        ├── resumeData.test.ts     # Paridad EN/ES, cero placeholders, URLs validas
        ├── exportDocx.test.ts     # Parseo real de word/document.xml verificando 100% ATS
        └── e2e/
            └── ats-pdf.spec.ts    # Playwright: dark mode -> page.pdf() -> extraer texto PDF y verificar 100% ATS
```

---

## 8. Plan de Verificacion Obligatoria (100% ATS)

Antes de considerar terminado el proyecto, la IA implementadora debe crear y ejecutar en verde los siguientes checks:

1. **Verificacion de Build y Tipado**:
   - `npm run typecheck` (`tsc --noEmit`) sin errores.
   - `npm run lint` sin errores ni warnings criticos (`jsx-a11y` recomendado).
   - `npm run build` generando `dist/` funcional con rutas relativas (`./assets/...`).
2. **Verificacion Programatica del DOCX (`vitest` + `jszip`)**:
   - Generar `.docx` en todas las combinaciones: `(EN, ES) x (Compact 1P, Complete 2P)`.
   - Descomprimir el buffer `.docx` generado y parsear `word/document.xml` para verificar por asercion:
     - Contiene `0` elementos `<w:tbl>` (sin tablas de layout).
     - Contiene `0` elementos `<w:drawing>` o `<v:imagedata>` (sin imagenes ni graficos).
     - No contiene sombreados de fondo oscuro (`w:shd` distinto de blanco/auto).
     - El texto extraido contiene todos los encabezados esperados en orden lineal (`Nombre -> Contacto -> Resumen -> Experiencia -> Proyectos -> Habilidades -> Educacion -> Idiomas`).
     - No existe ninguna cadena placeholder (`[X%]`, `[N]`, `TODO`, `undefined`, `null`).
3. **Verificacion Real del PDF Exportado (`playwright` + `pdf-parse` o `pdfjs-dist`)**:
   - Abrir la app compilada en **Dark Mode**.
   - Ejecutar `page.pdf({ format: 'Letter', printBackground: true })` (que activa `@media print`).
   - Verificar mediante CSS computado en media `print` que el fondo de la hoja es `#ffffff` (`rgb(255, 255, 255)`) y que la barra `.toolbar` no se imprime (`display: none`).
   - Extraer el texto del buffer PDF generado con `pdf-parse` / `pdfjs-dist` y afirmar:
     - El texto extraido tiene >2000 caracteres seleccionables (prueba irrefutable de que NO se rasterizo a imagen).
     - Conteo de paginas: `1` pagina en modo Compact, `<= 2` paginas en modo Complete.
     - El texto extraido contiene `Junior Orlando Cantor`, `jcantor.dev@gmail.com`, `linkedin.com/in/junior-cantor-arevalo`, `github.com/cantor11`, `70%`, `94.84%`, `15.64 ms`, `2.39%` en orden secuencial sin saltos ni palabras cortadas por columnas.
