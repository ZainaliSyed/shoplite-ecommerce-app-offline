import { renderRouter, screen } from 'expo-router/testing-library';
import { fireEvent } from '@testing-library/react-native';
import Root from '@/app/_layout';
import Tabs from '@/app/(tabs)/_layout';
import Products from '@/app/(tabs)';
import Favourites from '@/app/(tabs)/favourites';
import Cart from '@/app/(tabs)/cart';
import Product from '@/app/product/[id]';
import Checkout from '@/app/checkout/_layout';
import Address from '@/app/checkout/address';
import Summary from '@/app/checkout/summary';
import Confirmation from '@/app/checkout/confirmation';

function openRoute(initialUrl: string) {
  return renderRouter(
    {
      _layout: Root,
      '(tabs)/_layout': Tabs,
      '(tabs)/index': Products,
      '(tabs)/cart': Cart,
      '(tabs)/favourites': Favourites,
      'product/[id]': Product,
      'checkout/_layout': Checkout,
      'checkout/address': Address,
      'checkout/summary': Summary,
      'checkout/confirmation': Confirmation,
    },
    { initialUrl },
  );
}

test('opens the first bundled product from the grid', async () => {
  const route = openRoute('/');
  fireEvent.press(await screen.findByLabelText('Wireless Headphones'));
  expect(await screen.findByText(/20 hours of battery life/)).toBeTruthy();
  expect(route.getPathname()).toBe('/product/1');
});
test('a direct product link resolves without a prior list visit', async () => {
  openRoute('/product/2');
  expect(await screen.findByText(/Track your fitness/)).toBeTruthy();
});
test('unknown product links offer a route back', async () => {
  openRoute('/product/missing');
  expect(await screen.findByText('Product unavailable')).toBeTruthy();
  fireEvent.press(screen.getByText('Browse products'));
  expect(await screen.findByLabelText('Wireless Headphones')).toBeTruthy();
});
test('switches between shopping tabs', async () => {
  openRoute('/');
  fireEvent.press(await screen.findByLabelText('Cart'));
  expect(await screen.findByText('Your cart is empty')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Favourites'));
  expect(await screen.findByText('No favourites yet')).toBeTruthy();
});
test.each(['address', 'summary', 'confirmation'])(
  'guards checkout/%s without a cart',
  async (step) => {
    openRoute('/checkout/' + step);
    expect(await screen.findByText('Your cart is empty')).toBeTruthy();
  },
);

test('card shows its image, price and category and opens the matching product', async () => {
  const route = openRoute('/');
  expect(await screen.findByLabelText('Wireless Headphones image')).toBeTruthy();
  expect(screen.getAllByText('$59.99').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Audio').length).toBeGreaterThan(1);
  fireEvent.press(screen.getByLabelText('Wireless Headphones'));
  expect(await screen.findByText('Add to cart')).toBeTruthy();
  expect(route.getPathname()).toBe('/product/1');
});
test('adding from detail updates the tab badge and cart totals', async () => {
  openRoute('/product/1');
  fireEvent.press(await screen.findByText('Add to cart'));
  fireEvent.press(await screen.findByText('View cart · 1 added'));
  expect(await screen.findByText('Grand total')).toBeTruthy();
  expect(screen.getAllByText('1').length).toBeGreaterThan(1);
  fireEvent.press(screen.getByLabelText('Increase Wireless Headphones'));
  expect(screen.getAllByText('$119.98')).toHaveLength(3);
});
test('search and category combine and can be reset', async () => {
  openRoute('/');
  fireEvent.changeText(await screen.findByLabelText('Search products'), '  WaTch ');
  fireEvent.press(screen.getByLabelText('Audio'));
  expect(screen.getByText(/No matches/)).toBeTruthy();
  fireEvent.press(screen.getByText('Show all products'));
  expect(screen.getByText('40 products')).toBeTruthy();
});
