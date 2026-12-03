import { Page, TestInfo } from '@playwright/test';
import * as path from 'path';

// Logical page -> URL. Update here if the upgraded app's URLs ever differ.
export const routes = {
  root: '/',
  featuredProducts: '/shop',
  leaders: '/users',
};

export async function fullPageShot(page: Page, testInfo: TestInfo, name: string) {
  const file = path.join(__dirname, '..', 'report', 'screens', testInfo.project.name, `${name}.png`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file, fullPage: true, animations: 'disabled' });
}
