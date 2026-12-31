import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { act, render, renderHook } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import Cart from '@/app/(tabs)/cart';
import { cart } from '@/features/cart/model';
import { readBundle } from '@/features/catalog/data/bundle';
import { createAppStore } from '@/store';
import { CheckoutProvider, useCheckout } from '@/features/checkout/session';
test('CartScreen with two headphones', async () => {
  const store = createAppStore({ loadProducts: readBundle });
  store.dispatch(cart.restore({ '1': 2 }));
  const result = render(
    <Provider store={store}>
      <SafeAreaInsetsContext.Provider value={{ top: 0, left: 0, right: 0, bottom: 0 }}>
        <Cart />
      </SafeAreaInsetsContext.Provider>
    </Provider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  expect(result.toJSON()).toMatchSnapshot();
});

test('an approved payment cannot be replayed by double tap or failed save', async () => {
  const setItem = jest.fn(async (_key: string, _value: string) => {});
  const store = createAppStore({
    loadProducts: readBundle,
    storage: { getItem: async () => null, setItem },
  });
  await store.start();
  store.dispatch(cart.restore({ '1': 1 }));
  await store.flush();
  const payment = jest.fn(async () => true);
  const { result } = renderHook(() => useCheckout(), {
    wrapper: ({ children }) => (
      <Provider store={store}>
        <CheckoutProvider payment={payment}>{children}</CheckoutProvider>
      </Provider>
    ),
  });
  act(() =>
    result.current.review({
      recipient: 'Test',
      street: '1',
      city: 'Dubai',
      country: 'UAE',
      region: '',
      postal: '',
      apartment: '',
    }),
  );
  setItem.mockRejectedValueOnce(Error('storage unavailable'));
  await act(async () => {
    await Promise.all([result.current.submit(false), result.current.submit(false)]);
  });
  expect(result.current.state.step).toBe('confirmed');
  expect(store.getState().cart).toEqual({});
  expect(store.getState().status.errors).toContain('cart');
  await store.flush();
  expect(store.getState().status.errors).toEqual([]);
  expect(payment).toHaveBeenCalledTimes(1);
});
