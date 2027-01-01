import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { colors as c } from '../theme';
export const money = (v: number) => '$' + (v / 100).toFixed(2);
export const feedback = () => {
  void Haptics.selectionAsync().catch(() => {});
};
export function Button({
  label,
  onPress,
  disabled = false,
  quiet = false,
  selected,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  quiet?: boolean;
  selected?: boolean;
  children?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      accessibilityState={{ disabled, selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        quiet && s.soft,
        { opacity: disabled ? 0.48 : pressed ? 0.7 : 1 },
      ]}
    >
      {children ?? (
        <Text style={[s.bold, { color: quiet ? c.primary : 'white', textAlign: 'center' }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
type PhotoProps = {
  url: string;
  name: string;
  height?: number | '100%';
  contentFit?: 'cover' | 'contain';
  detail?: boolean;
  onReady?: () => void;
};
export function Photo(props: PhotoProps) {
  return <RemotePhoto key={props.url} {...props} />;
}
function RemotePhoto({
  url,
  name,
  height = 180,
  contentFit = 'cover',
  detail = false,
  onReady,
}: PhotoProps) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>(
    /^https?:\/\//i.test(url) ? 'loading' : 'failed',
  );
  return (
    <View
      style={{
        height,
        backgroundColor: '#F3F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderRadius: 14,
      }}
    >
      {state === 'failed' ? (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={name + ' image unavailable'}
          style={{ alignItems: 'center', gap: 6 }}
        >
          <Ionicons aria-hidden name="image-outline" size={30} color="#68758A" />
          {detail && <Text style={s.sub}>Image unavailable</Text>}
        </View>
      ) : (
        <>
          <Image
            source={url}
            accessibilityLabel={name + ' image'}
            style={StyleSheet.absoluteFill}
            recyclingKey={url}
            cachePolicy="memory-disk"
            contentFit={contentFit}
            onLoad={() => {
              setState('ready');
              onReady?.();
            }}
            onError={() => setState('failed')}
          />
          {state === 'loading' && (
            <View
              testID="image-skeleton"
              pointerEvents="none"
              aria-hidden
              style={[StyleSheet.absoluteFill, { backgroundColor: '#E4E9F1' }]}
            />
          )}
        </>
      )}
    </View>
  );
}
export function Page({ children }: { children: ReactNode }) {
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
      {children}
    </ScrollView>
  );
}
export const s = StyleSheet.create({
  page: {
    padding: 16,
    gap: 16,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingBottom: 48,
  },
  box: { borderRadius: 20, padding: 16, gap: 12, backgroundColor: c.surface },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8, color: c.ink },
  bold: { fontWeight: '700', fontSize: 17, color: c.ink },
  price: { fontSize: 20, color: c.primary, fontWeight: '700' },
  sub: { fontSize: 14, lineHeight: 22, color: c.muted },
  input: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 14,
    color: c.ink,
    fontSize: 16,
    borderWidth: 1,
    borderColor: c.border,
  },
  button: {
    minWidth: 44,
    minHeight: 44,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.primary,
    borderRadius: 14,
  },
  soft: { backgroundColor: '#EDF2FF' },
  danger: { color: '#AE233E', fontWeight: '600' },
});
