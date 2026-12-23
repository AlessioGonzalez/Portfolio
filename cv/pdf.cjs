// Genera los dos PDF del CV: node cv/pdf.cjs (necesita Playwright con Chromium).
const { chromium } = require('playwright');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [lang, name] of [['es', 'CV-Alessio-Gonzalez.pdf'], ['en', 'CV-Alessio-Gonzalez-EN.pdf']]) {
    await page.goto(pathToFileURL(join(__dirname, lang + '.html')).href);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: join(__dirname, '..', name), preferCSSPageSize: true, printBackground: true, tagged: true });
  }
  await browser.close();
})();
