import mockStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import { setUpTests } from 'react-native-reanimated';
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-community/netinfo', () => ({ addEventListener: () => () => {} }));
jest.mock('expo-haptics', () => ({ selectionAsync: async () => {} }));
setUpTests();
beforeEach(async () => {
  await mockStorage.clear();
  jest.spyOn(global, 'fetch').mockResolvedValue(new Response(null, { status: 404 }));
});
afterEach(() => jest.restoreAllMocks());
jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated/mock'),
  useReducedMotion: () => true,
}));
// Use a plain host view in renderer tests. Swipe physics need a native runtime.
jest.mock(
  'react-native-gesture-handler/ReanimatedSwipeable',
  () => jest.requireActual('react-native').View,
);
