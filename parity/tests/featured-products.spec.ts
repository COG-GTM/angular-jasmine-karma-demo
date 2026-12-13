import { test, expect, Page } from '@playwright/test';
import { routes, featuredProducts } from './routes';

const cardTitles = (page: Page) => page.locator('mat-card mat-card-title');
const sortButton = (page: Page, label: string) =>
  page.locator('.sort-controls').getByRole('button', { name: new RegExp(`^${label}`) });

test.describe('Featured Products', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.featuredProducts);
  });

  test('shows the page intro and every product card', async ({ page }) => {
    await expect(page.getByText('Find Products', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('We provide Essential Intelligence')).toBeVisible();
    await expect(page.locator('mat-card')).toHaveCount(featuredProducts.length);
    await expect(cardTitles(page)).toHaveText(featuredProducts.map(p => p.name));
    for (const product of featuredProducts) {
      const card = page.locator('mat-card', { has: page.getByText(product.name, { exact: true }) });
      await expect(card).toContainText(product.division);
      await expect(card).toContainText(`USD ${product.price} / year`);
      await expect(card).toContainText(`Annual enterprise licence — S&P Global ${product.division}`);
      await expect(card.getByRole('button', { name: 'like' })).toBeEnabled();
    }
  });

  test('sort controls start on Name ↑ while the cards stay in catalogue order', async ({ page }) => {
    // Known baseline quirk: sortBy defaults to "name" but no sort is applied until a click.
    await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
    await expect(sortButton(page, 'Name')).toHaveClass(/active/);
    await expect(sortButton(page, 'Description')).toHaveText('Description');
    await expect(sortButton(page, 'Price')).toHaveText('Price');
    await expect(cardTitles(page)).toHaveText(featuredProducts.map(p => p.name));
  });

  test('sort by name: first click descends, second ascends', async ({ page }) => {
    const byName = [...featuredProducts].map(p => p.name).sort((a, b) => a.localeCompare(b));
    await sortButton(page, 'Name').click();
    await expect(sortButton(page, 'Name')).toHaveText('Name ↓');
    await expect(cardTitles(page)).toHaveText([...byName].reverse());

    await sortButton(page, 'Name').click();
    await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
    await expect(sortButton(page, 'Name')).toHaveClass(/active/);
    await expect(cardTitles(page)).toHaveText(byName);
  });

  test('sort by division (description)', async ({ page }) => {
    await sortButton(page, 'Description').click();
    await expect(sortButton(page, 'Description')).toHaveText('Description ↑');
    await expect(sortButton(page, 'Name')).not.toHaveClass(/active/);
    await expect(cardTitles(page)).toHaveText([
      'Platts Dated Brent', 'S&P 500 Index Data', 'Capital IQ Pro', 'RatingsDirect', 'ESG Scores',
    ]);
  });

  test('sort by price compares the price label as text', async ({ page }) => {
    // Prices are strings in the component, so "4500" sorts after "32000". Keep this behaviour across the upgrade.
    await sortButton(page, 'Price').click();
    await expect(sortButton(page, 'Price')).toHaveText('Price ↑');
    await expect(page.locator('.sp-card__price')).toHaveText([
      'USD 18500 / year', 'USD 24000 / year', 'USD 32000 / year', 'USD 4500 / year', 'USD 9900 / year',
    ]);
    await sortButton(page, 'Price').click();
    await expect(sortButton(page, 'Price')).toHaveText('Price ↓');
    await expect(page.locator('.sp-card__price').first()).toHaveText('USD 9900 / year');
  });

  test('switching sort field restarts ascending', async ({ page }) => {
    await sortButton(page, 'Price').click();
    await sortButton(page, 'Price').click();
    await expect(sortButton(page, 'Price')).toHaveText('Price ↓');
    await sortButton(page, 'Name').click();
    await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
    await expect(sortButton(page, 'Price')).toHaveText('Price');
    await expect(sortButton(page, 'Price')).not.toHaveClass(/active/);
  });

  test('like button records the product', async ({ page }) => {
    const message = page.waitForEvent('console', m => m.text().startsWith('like '));
    const card = page.locator('mat-card', { has: page.getByText('Capital IQ Pro', { exact: true }) });
    await card.getByRole('button', { name: 'like' }).click();
    expect((await message).text()).toBe('like Capital IQ Pro');
  });
});
