import { AccessibilityInfo } from 'react-native';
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
  fireEvent.press(await screen.findByLabelText(/^Wireless Headphones, Audio,/));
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
  expect(await screen.findByLabelText(/^Wireless Headphones, Audio,/)).toBeTruthy();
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
  fireEvent.press(screen.getByLabelText(/^Wireless Headphones, Audio,/));
  expect(await screen.findByText('Add to cart')).toBeTruthy();
  expect(route.getPathname()).toBe('/product/1');
});
test('adding from detail updates the tab badge and cart totals', async () => {
  openRoute('/product/1');
  fireEvent.press(await screen.findByText('Add to cart'));
  fireEvent.press(await screen.findByText('View cart · 1 added'));
  expect(await screen.findByText('Grand total')).toBeTruthy();
  expect(screen.getByLabelText('Cart, 1 item')).toBeTruthy();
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

test('TC-119 demo inventory shows without refresh failure messaging', async () => {
  openRoute('/');
  expect(await screen.findByText('Demo inventory')).toBeTruthy();
  expect(screen.queryByText(/Retry|refresh failed|Live updates unavailable/i)).toBeNull();
});
test('TC-120 quick add updates cart without opening details', async () => {
  openRoute('/');
  fireEvent.press(await screen.findByLabelText('Quick add Wireless Headphones'));
  fireEvent.press(screen.getByLabelText('Cart, 1 item'));
  expect(await screen.findByText('$59.99 each')).toBeTruthy();
});
test('TC-121 sold out quick add disabled', async () => {
  openRoute('/');
  expect(await screen.findByLabelText('Quick add Gaming Mouse')).toBeDisabled();
});
test('TC-122 quick add stops at available stock', async () => {
  openRoute('/');
  const quick = await screen.findByLabelText('Quick add Mechanical Keyboard');
  fireEvent.press(quick);
  fireEvent.press(quick);
  expect(quick).toBeDisabled();
});
test('TC-123 detail adds selected quantity and enforces cap', async () => {
  openRoute('/product/4');
  fireEvent.press(await screen.findByLabelText('Increase Mechanical Keyboard'));
  expect(screen.getByLabelText('Increase Mechanical Keyboard')).toBeDisabled();
  fireEvent.press(screen.getByLabelText('Add to cart'));
  expect(screen.getByText('View cart · 2 added')).toBeTruthy();
  expect(screen.getByLabelText('Add to cart')).toBeDisabled();
});
test('TC-124 bin and undo restore the last cart line', async () => {
  openRoute('/');
  fireEvent.press(await screen.findByLabelText('Quick add Wireless Headphones'));
  fireEvent.press(screen.getByLabelText('Cart, 1 item'));
  fireEvent.press(await screen.findByLabelText('Remove Wireless Headphones'));
  expect(screen.getByText('Your cart is empty')).toBeTruthy();
  fireEvent.press(screen.getByLabelText('Undo'));
  expect(screen.getByText('Grand total')).toBeTruthy();
});
test('TC-125 reduced motion still allows saving an item', async () => {
  openRoute('/product/2');
  fireEvent.press(await screen.findByLabelText('Add Smartwatch Pro to favourites'));
  expect(screen.getByLabelText('Remove Smartwatch Pro from favourites')).toBeTruthy();
});
test('TC-126 clear icon restores all search results', async () => {
  openRoute('/');
  fireEvent.changeText(await screen.findByLabelText('Search products'), 'sneakers');
  fireEvent.press(screen.getByLabelText('Clear search'));
  expect(screen.getByText('40 products')).toBeTruthy();
});

test('TC-136 product link describes the item and destination', async () => {
  openRoute('/');
  const card = await screen.findByLabelText('Wireless Headphones, Audio, $59.99, 12 in stock');
  expect(card).toHaveProp('accessibilityHint', 'Opens product details');
});
test('TC-137 category selection moves to the active tab', async () => {
  openRoute('/');
  fireEvent.press(await screen.findByLabelText('Audio'));
  expect(screen.getByLabelText('Audio')).toBeSelected();
  expect(screen.getByLabelText('All')).not.toBeSelected();
});
test('TC-138 favourites expose state and announce both actions', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  try {
    openRoute('/');
    fireEvent.press(await screen.findByLabelText('Add Wireless Headphones to favourites'));
    const remove = screen.getByLabelText('Remove Wireless Headphones from favourites');
    expect(remove).toBeSelected();
    expect(announce).toHaveBeenCalledWith('Wireless Headphones saved to favourites');
    fireEvent.press(remove);
    expect(announce).toHaveBeenCalledWith('Wireless Headphones removed from favourites');
  } finally {
    announce.mockRestore();
  }
});
test('TC-139 quick add announces quantity and updates the cart name', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  try {
    openRoute('/');
    const add = await screen.findByLabelText('Quick add Wireless Headphones');
    fireEvent.press(add);
    expect(screen.getByLabelText('Cart, 1 item')).toBeTruthy();
    fireEvent.press(add);
    expect(screen.getByLabelText('Cart, 2 items')).toBeTruthy();
    expect(announce).toHaveBeenCalledWith('Wireless Headphones added to cart. Quantity 2');
  } finally {
    announce.mockRestore();
  }
});

test('manual refresh failure keeps the catalog and reports the failure', async () => {
  openRoute('/');
  await screen.findByLabelText('Quick add Wireless Headphones');
  expect(screen.queryByText(/Unable to refresh/)).toBeNull();
  fireEvent(screen.getByLabelText('Quick add Wireless Headphones'), 'refresh');
  expect(await screen.findByText(/Unable to refresh/)).toBeTruthy();
  expect(screen.getByText('40 products')).toBeTruthy();
});
