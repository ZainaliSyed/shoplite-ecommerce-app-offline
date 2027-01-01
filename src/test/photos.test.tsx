import { fireEvent, render } from '@testing-library/react-native';
import sample from '@/features/catalog/data/sample.json';
import { readBundle } from '@/features/catalog/data/bundle';
import { Photo } from '@/shared/ui/shop';
import Zoom from '@/features/catalog/components/Zoom';
jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
const url = readBundle()[0]!.imageUrl;
test('TC-116 all 40 catalog images use the original URLs', () => {
  expect(readBundle()).toHaveLength(40);
  expect(readBundle().map((item) => item.imageUrl)).toEqual(sample.map((item) => item.image));
});
test('TC-117 skeleton clears after loading and a recycled photo starts fresh', () => {
  const view = render(<Photo url={url} name="Item" />);
  expect(view.getByTestId('image-skeleton', { includeHiddenElements: true })).toBeTruthy();
  fireEvent(view.getByLabelText('Item image'), 'load', { nativeEvent: {} });
  expect(view.queryByTestId('image-skeleton', { includeHiddenElements: true })).toBeNull();
  view.rerender(<Photo url={url + '2'} name="Next" />);
  expect(view.getByTestId('image-skeleton', { includeHiddenElements: true })).toBeTruthy();
});
test('TC-118 missing URL shows an accessible placeholder', () => {
  const view = render(<Photo url="" name="Item" />);
  expect(view.getByLabelText('Item image unavailable')).toBeTruthy();
});
test('TC-127 failed detail image has a placeholder and no zoom action', () => {
  const view = render(<Zoom url={url} name="Item" />);
  expect(view.queryByLabelText('Zoom image')).toBeNull();
  fireEvent(view.getByLabelText('Item image'), 'error', { nativeEvent: { error: 'offline' } });
  expect(view.getByText('Image unavailable')).toBeTruthy();
  expect(view.queryByLabelText('Zoom image')).toBeNull();
});
