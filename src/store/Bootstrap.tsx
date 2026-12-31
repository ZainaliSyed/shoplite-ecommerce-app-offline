import { useEffect, type ReactNode } from 'react';
import { AppState, Text, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useStore } from 'react-redux';
import { type AppStore, patch, useAppSelector } from './index';
import { Button, s } from '@/shared/ui/shop';
export const useShop = useStore.withTypes<AppStore>();
export function Bootstrap({ children }: { children: ReactNode }) {
  const store = useShop();
  const { ready, errors, offline, damaged } = useAppSelector((state) => state.status);
  useEffect(() => {
    const unsub = NetInfo.addEventListener((net) => {
      const was = store.getState().status.offline;
      const down = net.isConnected === false || net.isInternetReachable === false;
      store.dispatch(patch({ offline: down }));
      if (was && !down) void store.refresh();
    });
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') void store.flush();
    });
    void store.start();
    return () => {
      unsub();
      listener.remove();
      store.stop();
    };
  }, [store]);
  if (!ready)
    return (
      <View style={s.page}>
        <Text style={s.bold} accessibilityLiveRegion="polite">
          Loading ShopLite…
        </Text>
        {[1, 2, 3].map((n) => (
          <View key={n} style={[s.box, { height: 168 }]} />
        ))}
      </View>
    );
  return (
    <>
      {children}
      {(offline || damaged || errors.length > 0) && (
        <View style={s.box}>
          <Text accessibilityLiveRegion="polite" style={s.sub}>
            {offline ? '📡 Offline · Using saved products. ' : ''}
            {damaged ? 'Some saved data could not be restored. ' : ''}
            {errors.length ? 'Unsaved changes: ' + errors.join(', ') : ''}
          </Text>
          {damaged && (
            <Button
              quiet
              label="Dismiss"
              onPress={() => store.dispatch(patch({ damaged: false }))}
            />
          )}
          {!!errors.length && <Button label="Retry saving" onPress={() => void store.flush()} />}
        </View>
      )}
    </>
  );
}
