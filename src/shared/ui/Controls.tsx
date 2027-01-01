import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View, Pressable } from 'react-native';
import type { ComponentProps, ReactNode } from 'react';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { colors } from '../theme';
import { s } from './shop';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
export function IconButton({
  icon,
  label,
  onPress,
  disabled = false,
  tone = 'plain',
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'plain' | 'danger' | 'primary';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
        backgroundColor:
          tone === 'primary' ? colors.primary : tone === 'danger' ? '#FFF0F2' : '#EFF3FC',
      })}
    >
      <Ionicons
        aria-hidden
        accessible={false}
        importantForAccessibility="no"
        name={icon}
        size={21}
        color={tone === 'primary' ? 'white' : tone === 'danger' ? '#BF2546' : colors.ink}
      />
    </Pressable>
  );
}
export function Stepper({
  qty,
  name,
  limit,
  onChange,
  min = 0,
}: {
  qty: number;
  name: string;
  limit: number;
  min?: number;
  onChange: (n: 1 | -1) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <View style={s.row}>
      <IconButton
        label={'Decrease ' + name}
        disabled={qty <= min}
        icon="remove"
        onPress={() => onChange(-1)}
      />
      <Animated.Text
        accessibilityLabel={name + ', quantity ' + qty}
        entering={reduced ? undefined : ZoomIn.duration(160)}
        key={qty}
        style={[s.bold, { minWidth: 26, textAlign: 'center' }]}
      >
        {qty}
      </Animated.Text>
      <IconButton
        label={'Increase ' + name}
        disabled={qty >= limit}
        icon="add"
        onPress={() => onChange(1)}
      />
    </View>
  );
}
export function Stock({ value }: { value: number | null }) {
  return (
    <Text
      style={{
        color: !value ? '#B02645' : value <= 3 ? '#945200' : '#167547',
        fontWeight: '600',
        fontSize: 13,
      }}
    >
      {value === null
        ? 'Stock unavailable'
        : !value
          ? 'Out of stock'
          : value <= 3
            ? 'Only ' + value + ' left'
            : value + ' in stock'}
    </Text>
  );
}
export function Dock({ children, safe = false }: { children: ReactNode; safe?: boolean }) {
  const inset = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderColor: colors.border,
        paddingBottom: safe ? inset.bottom : 0,
      }}
    >
      <View style={[s.page, { paddingBottom: 12, paddingTop: 12, gap: 10 }]}>{children}</View>
    </View>
  );
}
