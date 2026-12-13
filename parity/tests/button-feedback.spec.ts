import { test, expect, Page, Locator } from '@playwright/test';
import { PNG } from 'pngjs';
import { routes } from './routes';

// Pixel colour 6px inside the button's top-left corner (sp-red Get Leaders, white like button).
async function colourAt(page: Page, button: Locator): Promise<string> {
  const box = (await button.boundingBox())!;
  const shot = await page.screenshot({ clip: { x: box.x + 6, y: box.y + 6, width: 1, height: 1 } });
  return [...PNG.sync.read(shot).data.subarray(0, 3)].join(',');
}

async function feedback(page: Page, button: Locator) {
  await button.waitFor();
  const box = (await button.boundingBox())!;
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  const idle = await colourAt(page, button);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(400);
  const hover = await colourAt(page, button);
  await page.mouse.down();
  await page.waitForTimeout(800);
  const pressed = await colourAt(page, button);
  await page.mouse.up();
  return { idle, hover, pressed };
}

// Values measured on the Angular 12 rebrand baseline (legacy buttons: 10% ripple, no hover overlay
// on the like button); the upgraded MDC buttons must render the same feedback.
test.describe('Button feedback (hover and pressed ripple)', () => {
  test('Get Leaders: sp-red, darker on hover, 10% white ripple while pressed', async ({ page }) => {
    await page.route('https://jsonplaceholder.typicode.com/users', r => r.fulfill({ json: [] }));
    await page.goto(routes.leaders);
    expect(await feedback(page, page.getByRole('button', { name: 'Get Leaders' })))
      .toEqual({ idle: '214,0,42', hover: '176,0,34', pressed: '184,26,56' });
  });

  test('Get Leaders: hover fill fades in (legacy 400ms background transition), not a snap', async ({ page }) => {
    await page.route('https://jsonplaceholder.typicode.com/users', r => r.fulfill({ json: [] }));
    await page.goto(routes.leaders);
    const button = page.getByRole('button', { name: 'Get Leaders' });
    await button.waitFor();
    const box = (await button.boundingBox())!;
    await page.mouse.move(0, 0);
    await page.waitForTimeout(400);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    // Sampled in the page so the ~150 ms is not stretched by a CDP round trip.
    const mid = await button.evaluate(b => new Promise<string>(resolve =>
      setTimeout(() => resolve(getComputedStyle(b).backgroundColor), 150)));
    const red = Number(/rgba?\((\d+)/.exec(mid)![1]);
    // idle sp-red 214 -> hover sp-red-dark 176; mid-transition is strictly between the two.
    expect(red, `background ~150 ms after hover was ${mid}`).toBeGreaterThan(176);
    expect(red, `background ~150 ms after hover was ${mid}`).toBeLessThan(214);
  });

  test('like: no hover overlay, 10% sp-red ripple while pressed', async ({ page }) => {
    await page.goto(routes.featuredProducts);
    expect(await feedback(page, page.getByRole('button', { name: 'like' }).first()))
      .toEqual({ idle: '255,255,255', hover: '255,255,255', pressed: '251,229,233' });
  });
});
