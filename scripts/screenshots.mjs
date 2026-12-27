import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('docs/screenshots', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1080 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://127.0.0.1:5173');
  await page
    .getByRole('button', { name: 'Edit Frigga Cloud application' })
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: 'docs/screenshots/dashboard.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Edit Frigga Cloud application' })
    .click();
  await page.getByRole('dialog').waitFor();
  await page.screenshot({
    path: 'docs/screenshots/application-editor.png',
    fullPage: false,
  });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: 'docs/screenshots/mobile.png',
    fullPage: true,
  });
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth,
  );
  if (!fits || errors.length) throw new Error(JSON.stringify({ fits, errors }));
  console.log(
    'Captured desktop, editor, and mobile screenshots. No page errors or mobile overflow.',
  );
} finally {
  await browser.close();
}
