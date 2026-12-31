import { readBundle } from '@/features/catalog/data/bundle';
import { products, replaceProducts } from '@/features/catalog/model/catalog';
import { createAppStore } from '@/store';

test('hydrates the 40 bundled products with normalized prices', () => {
  const { getState } = createAppStore({ loadProducts: readBundle });
  expect(products.selectTotal(getState())).toBe(40);
  expect(products.selectById(getState(), '1')).toMatchObject({
    name: 'Wireless Headphones',
    priceCents: 5999,
    stock: 12,
  });
});
test('a catalog update stays local to its store', () => {
  const first = createAppStore({ loadProducts: readBundle });
  const second = createAppStore({ loadProducts: readBundle });
  first.dispatch(replaceProducts([]));
  expect(products.selectTotal(first.getState())).toBe(0);
  expect(products.selectTotal(second.getState())).toBe(40);
});
