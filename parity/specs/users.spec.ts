import { expect, test } from '@playwright/test';
import { readFileSync } from 'fs';
import { join } from 'path';
import { snap } from './screenshot';

const API = 'https://jsonplaceholder.typicode.com/users';

test('users page loads names from the API on click (mocked)', async ({ page }, testInfo) => {
  await page.route(API, (route) =>
    route.fulfill({ contentType: 'application/json', body: readFileSync(join(__dirname, '..', 'fixtures', 'users.json')) }),
  );
  await page.goto('/users');
  await expect(page.getByText('users works!')).toBeVisible();
  await expect(page.locator('li')).toHaveCount(0);
  await snap(page, testInfo, 'users-empty');

  const request = page.waitForRequest(API);
  await page.getByRole('button', { name: 'Get Users' }).click();
  expect((await request).method()).toBe('GET');
  await expect(page.locator('li')).toHaveText(['Ada Lovelace', 'Grace Hopper', 'Alan Turing']);
  await snap(page, testInfo, 'users-loaded');
});

test('users page loads ten users from the live API', async ({ page }) => {
  await page.goto('/users');
  await page.getByRole('button', { name: 'Get Users' }).click();
  await expect(page.locator('li')).toHaveCount(10);
  await expect(page.locator('li').first()).toHaveText('Leanne Graham');
});

test('unknown route renders the shell only', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/does-not-exist');
  await expect(page.getByText('angular-jasmine-karma-demo app is running!')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Shop Items' })).toHaveCount(0);
  await expect.poll(() => errors.join('\n')).toMatch(/Cannot match any routes|NG04002/);
});
