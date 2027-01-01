import assert from 'node:assert/strict';
import type { Page, Locator } from 'playwright-core';

export async function verifyAccessibility(page: Page, origin: string) {
  const key = (k: string) => page.keyboard.press(k);
  const named = (name: string) => page.getByLabel(name, { exact: true }).last();
  async function tabTo(target: Locator) {
    await target.waitFor();
    for (let i = 0; i < 90; i++) {
      if (await target.evaluate((node) => node === document.activeElement)) {
        assert.notEqual(
          await target.evaluate((node) => getComputedStyle(node).outlineStyle),
          'none',
        );
        return;
      }
      await key('Tab');
    }
    throw Error('Tab did not reach ' + target);
  }
  async function activate(target: Locator) {
    await tabTo(target);
    await key('Enter');
  }
  const card = page.getByRole('link', {
    name: /^Wireless Headphones, Audio, \$59\.99, 12 in stock/,
  });
  await page.goto(origin);
  await activate(named('Audio'));
  await page.getByText('5 products', { exact: true }).waitFor();
  assert.equal(await named('Audio').getAttribute('aria-selected'), 'true');
  assert.equal(await named('All').getAttribute('aria-selected'), 'false');
  await activate(card);
  await page.waitForURL('**/product/1');
  await activate(named('Zoom image'));
  await named('Back to product details').waitFor();
  await key('Escape');
  await page.waitForFunction(
    () => document.activeElement?.getAttribute('aria-label') === 'Zoom image',
  );
  await activate(named('Zoom image'));
  await named('Back to product details').waitFor();
  await page.goBack();
  await named('Back to product details').waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).pathname, '/product/1');
  await activate(named('Add Wireless Headphones to favourites'));
  assert.equal(
    await named('Remove Wireless Headphones from favourites').getAttribute('aria-pressed'),
    'true',
  );
  await page
    .getByText('Wireless Headphones saved to favourites', { exact: true })
    .waitFor({ state: 'attached' });
  await page.goto(origin);
  await activate(named('Reopen Wireless Headphones'));
  await page.waitForURL('**/product/1');
  await activate(named('Add to cart'));
  await activate(named('View cart · 1 added'));
  await named('Cart, 1 item').waitFor();
  await activate(named('Increase Wireless Headphones'));
  await named('Cart, 2 items').waitFor();
  await activate(named('Checkout'));
  await activate(named('Review order'));
  await page.getByText('Full name is required').waitFor();
  for (const [field, text] of [
    ['Full name', 'Demo Shopper'],
    ['Street address', '1 Test Street'],
    ['City', 'Dubai'],
    ['Country', 'UAE'],
  ] as const) {
    const input = named(field);
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.equal(
      await input.evaluate(
        (el) => document.getElementById(el.getAttribute('aria-describedby') ?? '')?.textContent,
      ),
      field + ' is required',
    );
    await tabTo(input);
    await page.keyboard.type(text);
  }
  await activate(named('Review order'));
  await activate(named('Confirm mock payment'));
  await page.getByText('Order confirmed').waitFor();
  await activate(named('Continue shopping'));
  await page.waitForURL(origin + '/');
  console.log(
    'Keyboard shopping, selection states, focus restoration, validation and payment passed',
  );
}
