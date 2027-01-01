import { cart, selectCart } from '@/features/cart/model';
import { normalize, readBundle } from '@/features/catalog/data/bundle';
import { repository } from '@/features/catalog/data/repository';
import { products, replaceProducts } from '@/features/catalog/model/catalog';
import { addressSchema, transition } from '@/features/checkout/session';
import { createAppStore, toggle, visit } from '@/store';
import { writer } from '@/shared/storage/queue';

const example = {
  id: 9,
  imageUrl: 'https://example.org/9',
  name: 'Test',
  description: 'Demo',
  price: 12.34,
  stock: 2,
};
function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: async (k: string) => data.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      data.set(k, v);
    },
  };
}
const local = () => createAppStore({ loadProducts: readBundle });
test('cart adds, increments, limits stock, decrements, removes and recalculates cents', () => {
  const { dispatch, getState } = local();
  const adjust = (id: string, delta: 1 | -1) => dispatch(cart.change({ id, delta, limit: 2 }));
  adjust('1', 1);
  adjust('1', 1);
  adjust('1', 1);
  adjust('2', 1);
  expect(selectCart(getState())).toMatchObject({ total: 31997, count: 3, valid: true });
  dispatch(cart.remove('2'));
  expect(selectCart(getState()).total).toBe(11998);
  adjust('1', -1);
  expect(selectCart(getState()).total).toBe(5999);
  adjust('1', -1);
  adjust('1', -1);
  expect(selectCart(getState())).toMatchObject({ total: 0, count: 0, valid: false });
});
test('missing stock blocks checkout and changed prices invalidate memoized totals', () => {
  const { dispatch, getState } = local();
  dispatch(cart.change({ id: '1', delta: 1, limit: 12 }));
  const first = selectCart(getState());
  dispatch(toggle('2'));
  expect(selectCart(getState())).toBe(first);
  dispatch(replaceProducts(normalize([{ ...example, id: 1 }])));
  expect(selectCart(getState()).total).toBe(1234);
  dispatch(replaceProducts([]));
  expect(selectCart(getState()).valid).toBe(false);
});
test('adapter accepts both shapes and rejects bad data', () => {
  expect(normalize([example])[0]).toMatchObject({ id: '9', priceCents: 1234 });
  expect(readBundle()[0]?.imageUrl).toContain('picsum');
  expect(() => normalize([example, { ...example, id: '9' }])).toThrow();
  expect(() => normalize([{ ...example, price: -1 }])).toThrow();
  expect(normalize([])).toEqual([]);
});
test('cart, favourites and last ten unique IDs survive restart independently', async () => {
  const storage = memory();
  const build = () => createAppStore({ storage, loadProducts: readBundle });
  const first = build();
  await first.start();
  first.dispatch(cart.change({ id: '1', delta: 1, limit: 2 }));
  first.dispatch(toggle('1'));
  for (let i = 1; i <= 11; i++) first.dispatch(visit(String(i)));
  first.dispatch(visit('5'));
  await first.flush();
  const next = build();
  await next.start();
  expect(next.getState().saved).toEqual({
    favourites: ['1'],
    history: ['5', '11', '10', '9', '8', '7', '6', '4', '3', '2'],
  });
  expect(next.getState().cart).toEqual({ '1': 1 });
  storage.data.set('shoplite.v1.history', '{');
  const recovered = build();
  await recovered.start();
  expect(recovered.getState().saved).toEqual({ history: [], favourites: ['1'] });
  expect(recovered.getState().status.damaged).toBe(true);
});
test('successful refresh persists normalized cents through a failed refresh', async () => {
  const storage = memory();
  const source = repository(async () => new Response(JSON.stringify([example])));
  const first = createAppStore({ storage, source, loadProducts: readBundle });
  await first.start();
  await first.flush();
  const second = createAppStore({ storage, loadProducts: readBundle });
  await second.start();
  expect(products.selectById(second.getState(), '9')?.priceCents).toBe(1234);
  expect(second.getState().status.stale).toBe(true);
});
test('shares a request and retries 503 but never 404', async () => {
  const request = jest
    .fn(async () => new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  const repo = repository(request, () => 0);
  const first = repo.refresh();
  expect(repo.refresh()).toBe(first);
  await expect(first).rejects.toThrow('404');
  expect(request).toHaveBeenCalledTimes(2);
});
test('cancel ignores a late result', async () => {
  const repo = repository(async () => new Response('[]'));
  const p = repo.refresh();
  repo.cancel();
  await expect(p).rejects.toThrow('Cancelled');
});
test('pending writes coalesce, failure retains latest snapshot', async () => {
  const storage = memory(),
    report = jest.fn();
  const put = jest.spyOn(storage, 'setItem').mockRejectedValueOnce(Error('full'));
  const save = writer(storage, 'key', report);
  await save('1');
  expect(report).toHaveBeenCalledWith(true);
  void save('2');
  void save('3');
  await save();
  expect(put).toHaveBeenCalledTimes(2);
  expect(storage.data.get('key')).toBe('3');
});
test('address validation and checkout reject stale and duplicate responses', () => {
  expect(addressSchema.safeParse({ recipient: ' ' }).success).toBe(false);
  const address = addressSchema.parse({
    recipient: 'Demo',
    street: 'Street',
    country: 'UAE',
    city: 'Dubai',
    postal: '',
    region: '',
    apartment: '',
  });
  const review = transition(
    { step: 'address' },
    { type: 'review', data: { address, order: selectCart(local().getState()) } },
  );
  const pending = transition(review, { type: 'submit', attempt: 'A' });
  expect(transition(pending, { type: 'submit', attempt: 'B' })).toBe(pending);
  expect(transition(pending, { type: 'result', attempt: 'B', ok: true })).toBe(pending);
  expect(transition(pending, { type: 'result', attempt: 'A', ok: false }).step).toBe('failed');
  const success = transition(pending, { type: 'result', attempt: 'A', ok: true });
  expect(transition(success, { type: 'result', attempt: 'A', ok: true })).toBe(success);
});

test('only matching sample items inherit missing demo metadata', () => {
  const item = {
    id: 1,
    name: 'Wireless Headphones',
    price: 59.99,
    description: 'Updated',
    image: readBundle()[0]?.imageUrl,
  };
  expect(normalize([item])[0]).toMatchObject({ category: 'Audio', stock: 12 });
  expect(normalize([{ ...item, stock: 0, category: 'New' }])[0]).toMatchObject({
    stock: 0,
    category: 'New',
  });
  expect(normalize([{ ...item, stock: null }])[0]?.stock).toBeNull();
  expect(normalize([{ ...item, image: 'different' }])[0]?.stock).toBeNull();
});
