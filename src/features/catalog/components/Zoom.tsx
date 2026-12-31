import { useState } from 'react';
import { View, Modal, Pressable, Text } from 'react-native';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, clamp } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Button, s } from '@/shared/ui/shop';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function Zoom({ url, name }: { url: string; name: string }) {
  const [open, setOpen] = useState(false),
    [failed, setFailed] = useState(!/^https?:/.test(url));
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
  function change(n: number) {
    scale.value = clamp(n, 1, 4);
    x.value = 0;
    y.value = 0;
  }
  function close() {
    setOpen(false);
    change(1);
  }
  if (failed) return <Text style={s.sub}>📦 Image unavailable</Text>;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Zoom image"
        onPress={() => setOpen(true)}
      >
        <Image
          source={url}
          accessibilityLabel={name}
          style={{ height: 245, borderRadius: 16 }}
          onError={() => setFailed(true)}
        />
        <Text style={s.sub}>Tap to zoom</Text>
      </Pressable>
      <Modal visible={open} onRequestClose={close}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1, padding: 12, gap: 14 }}>
            <Button label="Close" onPress={close} />
            <GestureDetector gesture={Gesture.Simultaneous(pinch, pan)}>
              <View
                style={{ flex: 1, overflow: 'hidden' }}
                onLayout={(e) => {
                  w.value = e.nativeEvent.layout.width;
                  h.value = e.nativeEvent.layout.height;
                }}
              >
                <Animated.View style={[{ flex: 1 }, style]}>
                  <Image
                    source={url}
                    contentFit="contain"
                    style={{ flex: 1 }}
                    accessibilityLabel={name}
                  />
                </Animated.View>
              </View>
            </GestureDetector>
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              {[-1, 0, 1].map((n) => (
                <Button
                  key={n}
                  label={n === 0 ? 'Reset' : n === 1 ? 'Zoom in' : 'Zoom out'}
                  onPress={() => change(n === 0 ? 1 : scale.value + n)}
                />
              ))}
            </View>
          </SafeAreaView>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
