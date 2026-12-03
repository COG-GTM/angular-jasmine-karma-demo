import { test, expect, Page } from '@playwright/test';
import { routes } from './routes';

const cardTitles = (page: Page) => page.locator('app-item mat-card-title');
const sortButton = (page: Page, name: string) =>
  page.locator('.sort-controls').getByRole('button', { name: new RegExp(`^${name}`) });

test.describe('Featured Products (shop)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(routes.featuredProducts);
  });

  test('shows heading, intro and five product cards', async ({ page }) => {
    await expect(page.getByText('Essential Intelligence', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Featured Products' })).toBeVisible();
    await expect(page.getByText(/We provide Essential Intelligence/)).toBeVisible();
    await expect(page.locator('app-item')).toHaveCount(5);
    await expect(cardTitles(page)).toHaveText(['Capital IQ Pro', 'RatingsDirect', 'S&P 500 Index Data', 'Platts Dated Brent', 'ESG Scores']);
    const first = page.locator('app-item').first();
    await expect(first).toContainText('Featured Product');
    await expect(first).toContainText('24000 €');
    await expect(first).toContainText('Market Intelligence');
    await expect(page.getByRole('button', { name: 'like' })).toHaveCount(5);
  });

  test('Name is the active sort on load and toggles asc/desc', async ({ page }) => {
    await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
    await expect(sortButton(page, 'Name')).toHaveClass(/active/);
    await sortButton(page, 'Name').click();
    await expect(sortButton(page, 'Name')).toHaveText('Name ↓');
    await expect(cardTitles(page)).toHaveText(['S&P 500 Index Data', 'RatingsDirect', 'Platts Dated Brent', 'ESG Scores', 'Capital IQ Pro']);
    await sortButton(page, 'Name').click();
    await expect(sortButton(page, 'Name')).toHaveText('Name ↑');
    await expect(cardTitles(page)).toHaveText(['Capital IQ Pro', 'ESG Scores', 'Platts Dated Brent', 'RatingsDirect', 'S&P 500 Index Data']);
  });

  test('sorting by Price uses string order and toggles', async ({ page }) => {
    await sortButton(page, 'Price').click();
    await expect(sortButton(page, 'Price')).toHaveText('Price ↑');
    await expect(sortButton(page, 'Price')).toHaveClass(/active/);
    await expect(sortButton(page, 'Name')).not.toHaveClass(/active/);
    await expect(page.locator('app-item .sp-card__price')).toHaveText(['18500 €', '24000 €', '32000 €', '4500 €', '9900 €']);
    await sortButton(page, 'Price').click();
    await expect(sortButton(page, 'Price')).toHaveText('Price ↓');
    await expect(page.locator('app-item .sp-card__price')).toHaveText(['9900 €', '4500 €', '32000 €', '24000 €', '18500 €']);
  });

  test('sorting by Description groups products', async ({ page }) => {
    await sortButton(page, 'Description').click();
    await expect(sortButton(page, 'Description')).toHaveText('Description ↑');
    await expect(page.locator('app-item .sp-card__desc')).toHaveText(['Commodity Insights', 'Dow Jones Indices', 'Market Intelligence', 'Market Intelligence', 'Ratings']);
    await expect(cardTitles(page).first()).toHaveText('Platts Dated Brent');
  });

  test('like button logs the product', async ({ page }) => {
    const logs: string[] = [];
    page.on('console', (msg) => logs.push(msg.text()));
    await page.getByRole('button', { name: 'like' }).nth(1).click();
    await expect.poll(() => logs).toContain('like RatingsDirect');
  });
});
