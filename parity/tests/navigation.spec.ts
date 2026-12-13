import { test, expect } from '@playwright/test';
import { routes } from './routes';

test.describe('S&P Global shell and navigation', () => {
  test('root redirects to Featured Products', async ({ page }) => {
    await page.goto(routes.home);
    await expect(page).toHaveURL(/\/shop$/);
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
    await expect(page).toHaveTitle('S&P Global | Featured Products and Leaders (demo)');
  });

  test('header shows the S&P Global logo, utilities and main nav', async ({ page }) => {
    await page.goto(routes.featuredProducts);
    const header = page.locator('header');
    await expect(header.getByRole('img', { name: 'S&P Global' })).toBeVisible();
    for (const label of ['Explore S&P Global', 'Search', 'EN', 'Support', 'Research & Insights ▾']) {
      await expect(header.getByText(label, { exact: true })).toBeVisible();
    }
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Find Products ▾' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Who We Are ▾' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Contact Us' })).toHaveAttribute('href', 'https://www.spglobal.com/en/contact-us');
  });

  test('main nav moves between Featured Products and Leaders', async ({ page }) => {
    await page.goto(routes.featuredProducts);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Find Products ▾' })).toHaveClass(/active/);

    await nav.getByRole('link', { name: 'Who We Are ▾' }).click();
    await expect(page).toHaveURL(/\/users$/);
    await expect(page.getByRole('heading', { name: 'Leaders' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Who We Are ▾' })).toHaveClass(/active/);
    await expect(nav.getByRole('link', { name: 'Find Products ▾' })).not.toHaveClass(/active/);

    await page.getByRole('link', { name: 'S&P Global' }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
  });

  test('deep link to Leaders loads directly', async ({ page }) => {
    await page.goto(routes.leaders);
    await expect(page.getByRole('heading', { name: 'Leaders' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Get Leaders' })).toBeEnabled();
  });

  test('footer lists the S&P Global divisions', async ({ page }) => {
    await page.goto(routes.featuredProducts);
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
