import { verifyAccessibility } from './accessibility.mts';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright-core';
const root = resolve('dist');
const types: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
};
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = resolve(root, '.' + url.pathname);
  if (!path.startsWith(root + sep) || !statSync(path, { throwIfNoEntry: false })?.isFile())
    path = resolve(root, 'index.html');
  res.setHeader('Content-Type', types[extname(path)] ?? 'application/octet-stream');
  res.end(readFileSync(path));
});
const browser = await chromium.launch({ channel: 'chrome' });
try {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const addr = server.address();
  assert(addr && typeof addr !== 'string');
  const page = await browser.newPage({
    viewport: { width: 390, height: 700 },
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(9000);
  const photoUrl = 'https://picsum.photos/id/1010/300/200';
  const fixture = {
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="blue"/></svg>',
  };
  await page.context().route('https://mocki.io/**', (route) => route.fulfill({ status: 404 }));
  await page.context().route('https://picsum.photos/**', (route) => route.fulfill(fixture));
  const control = (name: string) => page.getByLabel(name, { exact: true }).last();
  const click = (name: string) => control(name).click();
  const done = (id: number) => console.log('Passed TC-' + id);
  await page.goto('http://127.0.0.1:' + addr.port + '/product/1');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.reload();
  await page.waitForFunction(async (url) => !!(await caches.match(url)), photoUrl);
  await page.context().unroute('https://picsum.photos/**');
  done(128);
  await page.context().setOffline(true);
  await page.reload();
  await control('Zoom image').waitFor();
  await page.waitForFunction(() => Array.from(document.images).some((i) => i.naturalWidth === 300));
  done(129);
  await click('Zoom image');
  await click('Zoom in');
  await click('Reset');
  await click('Back to product details');
  done(130);
  await click('Add Wireless Headphones to favourites');
  await click('Add to cart');
  const add = control('Add to cart');
  const before = await add.boundingBox();
  await page.mouse.move(150, 270);
  await page.mouse.wheel(0, 560);
  await page.waitForTimeout(400);
  assert.equal((await add.boundingBox())?.y, before?.y);
  done(131);
  await click('View cart · 1 added');
  await page.reload();
  await control('Checkout').waitFor();
  await page.waitForFunction(() => Array.from(document.images).some((i) => i.naturalWidth === 300));
  done(132);
  const checkout = await control('Checkout').boundingBox();
  assert(checkout && checkout.y + checkout.height <= 700);
  await click('Remove Wireless Headphones');
  await click('Undo');
  await control('Checkout').waitFor();
  done(133);
  await click('Favourites');
  await page.getByRole('link', { name: /^Wireless Headphones, Audio,/ }).waitFor();
  await page.waitForFunction(() =>
    Array.from(document.images).some(
      (i) => i.naturalWidth === 300 && i.getBoundingClientRect().width > 0,
    ),
  );
  done(134);
  await click('Products');
  await control('Reopen Wireless Headphones').waitFor();
  await control('Quick add Wireless Headphones').waitFor();
  await page.goto('http://127.0.0.1:' + addr.port + '/product/40');
  await page.getByText('Image unavailable', { exact: true }).waitFor();
  assert.equal(await control('Zoom image').count(), 0);
  done(135);
  const keyboard = await browser.newPage({
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 780 },
  });
  keyboard.setDefaultTimeout(4000);
  await keyboard.route('https://mocki.io/**', (route) => route.fulfill({ status: 404 }));
  await keyboard.route('https://picsum.photos/**', (route) => route.fulfill(fixture));
  await verifyAccessibility(keyboard, 'http://127.0.0.1:' + addr.port);
} finally {
  await browser.close();
  server.close();
}
