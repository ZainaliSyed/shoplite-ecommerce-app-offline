import Ionicons from '@expo/vector-icons/Ionicons';
import { productImage } from '@/features/catalog/data/productImages';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Platform,
  View,
  Modal,
  Pressable,
  Text,
} from 'react-native';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, clamp } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { IconButton } from '@/shared/ui/Controls';
import { s } from '@/shared/ui/shop';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
export default function Zoom({ url, name }: { url: string; name: string }) {
  const trigger = useRef<View>(null);
  function restoreFocus() {
    if (Platform.OS === 'web' || !trigger.current) return;
    const tag = findNodeHandle(trigger.current);
    if (tag != null) AccessibilityInfo.setAccessibilityFocus(tag);
  }
  const source = productImage(url, name);
  const [open, setOpen] = useState(false),
    [failed, setFailed] = useState(false);
  const scale = useSharedValue(1),
    base = useSharedValue(1),
    x = useSharedValue(0),
    y = useSharedValue(0),
    w = useSharedValue(0),
    h = useSharedValue(0);
  const pinch = Gesture.Pinch()
    .onStart(() => {
      base.value = scale.value;
    })
    .onUpdate((e) => {
      scale.value = clamp(base.value * e.scale, 1, 4);
    });
  const pan = Gesture.Pan().onChange((e) => {
    const dx = (w.value * (scale.value - 1)) / 2,
      dy = (h.value * (scale.value - 1)) / 2;
    x.value = clamp(x.value + e.changeX, -dx, dx);
    y.value = clamp(y.value + e.changeY, -dy, dy);
  });
  const style = useAnimatedStyle(() => {
    const dx = (w.value * (scale.value - 1)) / 2,
      dy = (h.value * (scale.value - 1)) / 2;
    return {
      transform: [
        { translateX: clamp(x.value, -dx, dx) },
        { translateY: clamp(y.value, -dy, dy) },
        { scale: scale.value },
      ],
    };
  });
  const change = useCallback(
    (n: number) => {
      scale.value = clamp(n, 1, 4);
      x.value = 0;
      y.value = 0;
    },
    [scale, x, y],
  );
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function onHistory(event: PopStateEvent) {
      setOpen(event.state?.shopliteZoom === url);
      change(1);
    }
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  }, [url, change]);
  function show() {
    if (Platform.OS === 'web')
      window.history.pushState({ ...window.history.state, shopliteZoom: url }, '');
    setOpen(true);
  }
  function close() {
    if (Platform.OS === 'web' && window.history.state?.shopliteZoom === url) {
      window.history.back();
      return;
    }
    setOpen(false);
    if (Platform.OS === 'android') requestAnimationFrame(restoreFocus);
    change(1);
  }
  if (failed || source === undefined) return <Text style={s.sub}>📦 Image unavailable</Text>;
  return (
    <>
      <Pressable
        ref={trigger}
        accessibilityRole="button"
        accessibilityLabel="Zoom image"
        onPress={show}
      >
        <Image
          source={source}
          accessibilityLabel={name}
          contentFit="contain"
          style={{ height: 300, backgroundColor: '#F3F5F9', borderRadius: 20 }}
          onError={() => setFailed(true)}
        />
        <Text style={s.sub}>
          <Ionicons
            aria-hidden
            accessible={false}
            importantForAccessibility="no"
            name="expand-outline"
            size={16}
          />{' '}
          Tap to zoom
        </Text>
      </Pressable>
      <Modal
        onDismiss={Platform.OS === 'ios' ? restoreFocus : undefined}
        visible={open}
        onRequestClose={close}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <SafeAreaView
              accessibilityViewIsModal
              onAccessibilityEscape={close}
              style={{ flex: 1, padding: 12, gap: 12, backgroundColor: 'white' }}
            >
              <View style={s.row}>
                <IconButton icon="chevron-back" label="Back to product details" onPress={close} />
                <Text
                  accessibilityRole="header"
                  numberOfLines={2}
                  style={[s.bold, { flex: 1, textAlign: 'center', marginHorizontal: 8 }]}
                >
                  {name}
                </Text>
                <View style={{ width: 44 }} />
              </View>
              <GestureDetector
                gesture={Gesture.Simultaneous(
                  pinch,
                  pan,
                  Gesture.Tap()
                    .numberOfTaps(2)
                    .onEnd(() => {
                      scale.value = scale.value > 1 ? 1 : 2.5;
                      x.value = 0;
                      y.value = 0;
                    }),
                )}
              >
                <View
                  style={{
                    flex: 1,
                    overflow: 'hidden',
                    borderRadius: 20,
                    backgroundColor: '#F3F5F9',
                  }}
                  onLayout={(e) => {
                    w.value = e.nativeEvent.layout.width;
                    h.value = e.nativeEvent.layout.height;
                  }}
                >
                  <Animated.View style={[{ flex: 1 }, style]}>
                    <Image
                      source={source}
                      contentFit="contain"
                      style={{ flex: 1 }}
                      accessibilityLabel={name}
                    />
                  </Animated.View>
                </View>
              </GestureDetector>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  gap: 16,
                  paddingVertical: 8,
                }}
              >
                {[-1, 0, 1].map((n) => (
                  <IconButton
                    icon={n === 0 ? 'refresh-outline' : n === 1 ? 'add' : 'remove'}
                    key={n}
                    label={n === 0 ? 'Reset' : n === 1 ? 'Zoom in' : 'Zoom out'}
                    onPress={() => change(n === 0 ? 1 : scale.value + n)}
                  />
                ))}
              </View>
            </SafeAreaView>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
