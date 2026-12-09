import { Page, TestInfo } from '@playwright/test';
import { mkdirSync } from 'fs';
import { join } from 'path';

export async function snap(page: Page, testInfo: TestInfo, name: string) {
  const dir = join(__dirname, '..', 'report', 'shots', testInfo.project.name);
  mkdirSync(dir, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true, animations: 'disabled' });
}
