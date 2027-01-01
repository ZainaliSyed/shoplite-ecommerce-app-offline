import { Announcements } from '@/shared/ui/Announcements';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bootstrap } from '@/store/Bootstrap';
import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { readBundle } from '@/features/catalog/data/bundle';
import { theme } from '@/shared/theme';
import { createAppStore } from '@/store';

export { ErrorBoundary } from 'expo-router';
export const unstable_settings = { initialRouteName: '(tabs)' };
export default function RootLayout() {
  const [store] = useState(() =>
    createAppStore({ loadProducts: readBundle, storage: AsyncStorage }),
  );
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <ThemeProvider value={theme}>
          <StatusBar style="dark" />
          <Announcements>
            <Bootstrap>
              <Stack
                screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerBackTitle: '' }}
              >
                <Stack.Screen name="(tabs)" options={{ title: 'ShopLite', headerShown: false }} />
                <Stack.Screen
                  name="product/[id]"
                  options={{
                    title: 'Product details',
                    headerBackButtonDisplayMode: 'minimal',
                    headerBackTitle: '',
                  }}
                />
                <Stack.Screen name="checkout" options={{ title: 'ShopLite', headerShown: false }} />
              </Stack>
            </Bootstrap>
          </Announcements>
        </ThemeProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

if (
  !__DEV__ &&
  typeof window !== 'undefined' &&
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator
) {
  void navigator.serviceWorker
    .register('/sw.js')
    .catch(() => console.warn('Offline installation unavailable'));
}
