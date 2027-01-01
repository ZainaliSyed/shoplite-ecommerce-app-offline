import { productImage } from '@/features/catalog/data/productImages';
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
export function Photo({ url, name, height = 180 }: { url: string; name: string; height?: number }) {
  const source = productImage(url, name);
  const [failed, setFailed] = useState('');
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
      {failed === url || source === undefined ? (
        <Text style={s.sub}>📦 Image unavailable</Text>
      ) : (
        <Image
          source={source}
          accessibilityLabel={name + ' image'}
          style={StyleSheet.absoluteFill}
          recyclingKey={url}
          cachePolicy="memory-disk"
          contentFit="contain"
          onError={() => setFailed(url)}
        />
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
