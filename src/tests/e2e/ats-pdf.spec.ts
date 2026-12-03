import { expect, test } from '@playwright/test';
import pdfParse from 'pdf-parse';
import JSZip from 'jszip';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getResumeText } from '../../export/atsAudit';

function tokens(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

test('keeps complete ATS text consistent across dark-mode page, PDF, DOCX and plain-text review', async ({ page }) => {
  await mkdir('test-results/ats-pdf', { recursive: true });
  await page.goto('/?lang=en&view=continuous');
  await page.setViewportSize({ width: 1703, height: 900 });
  const toolbarAlignment = await page.evaluate(() => {
    const bounds = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const brand = bounds('.brand');
    const controls = bounds('.toolbar-controls');
    const actions = bounds('.toolbar-actions');
    return { brandLeft: brand.left, controlsCenter: controls.left + controls.width / 2, actionsRight: actions.right, viewportWidth: window.innerWidth };
  });
  expect(toolbarAlignment.brandLeft).toBeLessThan(40);
  expect(Math.abs(toolbarAlignment.controlsCenter - toolbarAlignment.viewportWidth / 2)).toBeLessThan(12);
  expect(toolbarAlignment.actionsRight).toBeGreaterThan(toolbarAlignment.viewportWidth - 40);
  await page.getByLabel('Theme').selectOption('dark');
  await expect(page.locator('.app')).toHaveClass(/theme-dark/);
  await page.getByRole('button', { name: 'Show phone' }).click();

  const expectedTokens = tokens(getResumeText('en'));
  expect(getResumeText('en')).toContain('Junior Orlando Cantor Arevalo');
  expect(getResumeText('en').normalize('NFD')).not.toMatch(/\p{M}/u);
  const required = ['Junior Orlando Cantor', '+57 302 211 3532', 'jcantor.dev@gmail.com', 'linkedin.com/in/junior-cantor-arevalo', 'github.com/cantor11', 'cantor11.github.io/dev', '70%', '94.84%', '15.64 ms', '2.39%'];
  for (const project of ['AI-Triage', 'PredictivePlayer', 'AdventureWorks ETL Data Mart', 'Interactive 3D Portfolio', 'Nailsoft', 'Alexa Google TV Remote']) expect(await page.locator('#resume').innerText()).toContain(project);
  expect(await page.locator('.project').count()).toBe(6);
  expect(await page.locator('.experience li').count()).toBe(8);

  for (const [view, sheetCount] of [['continuous', 1], ['two-page', 2]] as const) {
    await page.getByLabel('Layout').selectOption(view);
    const pages = page.locator('.resume-page');
    await expect(pages).toHaveCount(sheetCount);
    const inPageTokens = tokens(await page.locator('#resume').innerText());
    const inPageText = await page.locator('#resume').innerText();
    expect(inPageText).toContain('Junior Orlando Cantor Arevalo');
    expect(inPageText.normalize('NFD')).not.toMatch(/\p{M}/u);
    expect(inPageTokens).toEqual(expectedTokens);
    await page.screenshot({ path: `test-results/ats-pdf/in-page-${view}-dark.png`, fullPage: true });

    const plainTextButton = page.getByRole('button', { name: 'ATS plain-text' });
    await plainTextButton.click();
    await expect(page.locator('.inspector pre')).toHaveText(getResumeText('en'));
    await page.getByRole('button', { name: 'Close' }).click();

    if (view === 'two-page') {
      const screenPageHeights = await pages.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
      expect(screenPageHeights.every((height) => height <= 1080)).toBe(true);
    }

    await page.emulateMedia({ media: 'print' });
    const printState = await page.evaluate(() => {
      const sheet = document.querySelector('.resume-page')!;
      return {
        background: getComputedStyle(sheet).backgroundColor,
        paddingLeft: Number.parseFloat(getComputedStyle(sheet).paddingLeft),
        documentBackground: getComputedStyle(document.body).backgroundColor,
        toolbar: getComputedStyle(document.querySelector('.toolbar')!).display,
      };
    });
    expect(printState.background).toBe('rgb(255, 255, 255)');
    expect(printState.documentBackground).toBe('rgb(255, 255, 255)');
    expect(printState.paddingLeft).toBeGreaterThanOrEqual(19);
    expect(printState.toolbar).toBe('none');

    const pageLayouts: Array<{ width: number; minX: number; maxX: number }> = [];
    const pdf = await page.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true });
    await writeFile(`test-results/ats-pdf/${view}.pdf`, pdf);
    type PdfTextPage = { getTextContent: (options: { normalizeWhitespace: boolean; disableCombineTextItems: boolean }) => Promise<{ items: Array<{ str: string; transform: number[]; width: number }> }>; view: number[] };
    type PdfParser = (buffer: Buffer, options: { pagerender: (pageData: PdfTextPage) => Promise<string> }) => Promise<{ numpages: number; text: string }>;
    const parsePdfWithLayout = pdfParse as unknown as PdfParser;
    const parsed = await parsePdfWithLayout(pdf, {
      pagerender: async (pageData: PdfTextPage) => {
        const content = await pageData.getTextContent({ normalizeWhitespace: false, disableCombineTextItems: false });
        const width = pageData.view[2]! - pageData.view[0]!;
        const xValues = content.items.map((item) => item.transform[4]!);
        const rightValues = content.items.map((item) => item.transform[4]! + item.width);
        pageLayouts.push({ width, minX: Math.min(...xValues), maxX: Math.max(...rightValues) });
        let lastY: number | undefined;
        let previousRight = 0;
        let text = '';
        for (const item of content.items) {
          const x = item.transform[4]!;
          const sameLine = lastY === item.transform[5];
          text += lastY === undefined ? item.str : sameLine ? `${x - previousRight > 1.5 ? ' ' : ''}${item.str}` : `\n${item.str}`;
          previousRight = x + item.width;
          lastY = item.transform[5];
        }
        return text;
      },
    });
    expect(parsed.text.length).toBeGreaterThan(2500);
    expect(parsed.text).toContain('Junior Orlando Cantor Arevalo');
    expect(parsed.text.normalize('NFD')).not.toMatch(/\p{M}/u);
    expect(parsed.numpages).toBeGreaterThanOrEqual(1);
    expect(parsed.numpages).toBeLessThanOrEqual(2);
    if (view === 'two-page') expect(parsed.numpages).toBe(2);
    expect(pageLayouts).toHaveLength(parsed.numpages);
    expect(pageLayouts.every(({ width, minX, maxX }) => minX >= 13 && maxX <= width - 13)).toBe(true);
    expect(tokens(parsed.text)).toEqual(expectedTokens);
    for (const value of required) expect(parsed.text).toContain(value);
    expect(parsed.text.split('+57 302 211 3532')).toHaveLength(2);
    await page.emulateMedia({ media: 'screen' });
  }

  await page.getByLabel('Layout').selectOption('two-page');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export DOCX' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^Junior_Orlando_Cantor_Arevalo_Resume_EN_\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z-\d{3}\.docx$/);
  const downloadedDocx = 'test-results/ats-pdf/browser-export.docx';
  await download.saveAs(downloadedDocx);
  await expect(page.getByRole('status')).toHaveText('DOCX download started.');
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 4000 });
  const zip = await JSZip.loadAsync(await readFile(downloadedDocx));
  const documentXml = await zip.file('word/document.xml')!.async('string');
  const docxText = [...documentXml.matchAll(/<w:t(?: [^>]*)?>(.*?)<\/w:t>/g)].map((match) => match[1]!.replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&apos;', "'")).join(' ');
  expect(docxText).toContain('Junior Orlando Cantor Arevalo');
  expect(docxText.normalize('NFD')).not.toMatch(/\p{M}/u);
  expect((documentXml.match(/<w:tbl\b/g) ?? [])).toHaveLength(0);
  expect(tokens(docxText)).toEqual(expectedTokens);

  const [secondDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export DOCX' }).click(),
  ]);
  expect(secondDownload.suggestedFilename()).not.toBe(download.suggestedFilename());
  await secondDownload.cancel();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.getByLabel('Layout')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export DOCX' })).toBeVisible();
});
