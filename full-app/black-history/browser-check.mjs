import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 5189, strictPort: true } });
let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH ? {
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
    args: ['--disable-dev-shm-usage']
  } : {});
  for (const [width, height] of [[1366, 900], [390, 844], [768, 1024], [1024, 768]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 800, hasTouch: width < 1100 });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('http://127.0.0.1:5189/history.html');
    await page.getByRole('button', { name: /Who Wrote the Label/ }).click();
    const age = page.getByRole('combobox', { name: /Learning age pathway/ });
    await page.getByText(/pick one of those pathways/i).waitFor();
    assert.equal(await page.getByRole('button', { name: 'TRY IT', exact: true }).count(), 0);
    await age.selectOption('14-17');
    await page.getByText(/This lesson quotes one outdated racial label/).waitFor();
    await page.getByRole('button', { name: /Make room for the family/ }).click();
    await page.getByText(/A family’s own account and a government record/).waitFor();
    await page.getByText('VIEW VERIFIED HISTORY & SOURCES', { exact: true }).click();
    assert.equal(await page.getByRole('link', { name: /Virginia’s 1705 statute/ }).getAttribute('href'), 'https://www.virtualjamestown.org/laws1.html');
    await page.getByRole('button', { name: 'TRY IT', exact: true }).click();
    await page.getByRole('radio', { name: /exact family ancestry/ }).check();
    await page.getByText(/Find another source before drawing a conclusion/).waitFor();
    await page.getByRole('radio', { name: /how the record classified/ }).check();
    await page.getByRole('textbox').fill('The record shows a legal label. I would check an oral history.');
    await page.getByText(/Not saved or sent. No XP awarded/).waitFor();
    await page.getByText(/one question for an archivist or mentor/).waitFor();
    assert.equal(await page.getByText(/COMPARE THE READINGS/).count(), 0);
    await age.selectOption('18-24');
    await page.getByText(/COMPARE THE READINGS/).click();
    await page.getByRole('link', { name: /published FBA definition/ }).waitFor();
    assert.equal(await page.getByRole('textbox').count(), 0);
    await page.getByRole('button', { name: 'TRY IT', exact: true }).click();
    await page.getByText(/Compare the statute with Forbes/).waitFor();
    assert.equal(await page.getByRole('textbox').inputValue(), '');
    await page.getByRole('button', { name: /James Forten/ }).click();
    await page.getByText(/James Forten ·/).waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
    assert.deepEqual(pageErrors, []);
    await context.close();
    console.log(`History source lab PASS at ${width}×${height}`);
  }
  const root = await browser.newPage();
  await root.goto('http://127.0.0.1:5189/');
  assert.equal(await root.getByRole('button', { name: /Who Wrote the Label/ }).count(), 0);
  await root.close();
  console.log('Existing POC-style root does not expose the history source lab.');
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()));
}
