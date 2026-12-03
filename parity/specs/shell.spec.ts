import { test, expect } from '@playwright/test';
import { routes } from './routes';

test.describe('S&P Global shell (header, nav, footer)', () => {
  test('root redirects to Featured Products', async ({ page }) => {
    await page.goto(routes.root);
    await expect(page).toHaveURL(/\/shop$/);
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
  });

  test('header shows logo, utility links and main nav', async ({ page }) => {
    await page.goto(routes.featuredProducts);
    await expect(page.getByRole('img', { name: 'S&P Global' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Explore S&P Global/ })).toBeVisible();
    const utility = page.getByRole('navigation', { name: 'Utility' });
    for (const label of ['Search', 'EN', 'Support']) {
      await expect(utility.getByRole('link', { name: new RegExp(label) })).toBeVisible();
    }
    const main = page.getByRole('navigation', { name: 'Main' });
    for (const label of ['Find Products', 'Research & Insights', 'Who We Are', 'Contact Us']) {
      await expect(main.getByRole('link', { name: new RegExp(label) })).toBeVisible();
    }
  });

  test('main nav routes between Featured Products and Leaders', async ({ page }) => {
    await page.goto(routes.featuredProducts);
    const main = page.getByRole('navigation', { name: 'Main' });
    await main.getByRole('link', { name: /Who We Are/ }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole('heading', { name: 'Leaders' })).toBeVisible();
    await main.getByRole('link', { name: /Find Products/ }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
    await page.getByRole('img', { name: 'S&P Global' }).click();
    await expect(page).toHaveURL(/\/shop$/);
  });

  test('footer lists the divisions and the brand line', async ({ page }) => {
    await page.goto(routes.leaders);
    const footer = page.locator('footer');
    for (const division of [
      'S&P Global Market Intelligence',
      'S&P Global Ratings',
      'S&P Global Energy',
      'S&P Dow Jones Indices',
      'S&P Global Mobility',
    ]) {
      await expect(footer.getByRole('heading', { name: division })).toBeVisible();
    }
    await expect(footer).toContainText('© 2026 S&P Global. Essential Intelligence.');
    await expect(footer).toContainText('Demo only, not affiliated with S&P Global.');
  });
});
