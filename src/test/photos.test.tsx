import { fireEvent, render } from '@testing-library/react-native';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { productImage, photos } from '@/features/catalog/data/productImages';
import { readBundle } from '@/features/catalog/data/bundle';
import { Photo } from '@/shared/ui/shop';
const items = readBundle();
test('TC-116 every sample resolves to its own indexed asset', () => {
  expect(Object.keys(photos)).toHaveLength(40);
  for (const item of items) {
    expect(photos[item.id]).toBeDefined();
    expect(productImage(item.imageUrl, item.name)).toBe(photos[item.id]);
  }
});
test('TC-117 forty distinct WebP files exist', () => {
  const hashes = items.map((item) => {
    const file = readFileSync('assets/products/' + item.id + '.webp');
    expect(file.toString('ascii', 8, 12)).toBe('WEBP');
    return createHash('sha256').update(file).digest('hex');
  });
  expect(new Set(hashes).size).toBe(40);
});
test('TC-118 URL reuse cannot mislabel a remote product', () => {
  const url = items[0]?.imageUrl ?? '';
  expect(productImage(url, 'Unrelated')).toBe(url);
  expect(productImage('', 'Missing')).toBeUndefined();
});
test('TC-127 broken image falls back to local placeholder', () => {
  const item = items[0];
  if (!item) throw Error('missing item');
  const view = render(<Photo url={item.imageUrl} name={item.name} />);
  fireEvent(view.getByLabelText(item.name + ' image'), 'error', {
    nativeEvent: { error: 'missing' },
  });
  expect(view.getByText(/Image unavailable/)).toBeTruthy();
});
