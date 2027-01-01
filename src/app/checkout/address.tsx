import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, useEffect, useRef } from 'react';
import { Steps } from '@/features/checkout/Steps';
import { Platform, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { type Address, addressSchema, useCheckout } from '@/features/checkout/session';
import { selectCart } from '@/features/cart/model';
import { useAppSelector } from '@/store';
import { Page, s, Button } from '@/shared/ui/shop';
const fields = [
  ['recipient', 'Full name'],
  ['street', 'Street address'],
  ['apartment', 'Apartment (optional)'],
  ['city', 'City'],
  ['region', 'Region (optional)'],
  ['country', 'Country'],
  ['postal', 'Postal code (if applicable)'],
] as const;
export default function AddressScreen() {
  const { state, review } = useCheckout();
  const valid = useAppSelector((s) => selectCart(s).valid);
  const [active, setActive] = useState<string>();
  const largeText = useWindowDimensions().fontScale > 1.2;
  const focused = useIsFocused();
  const { control, trigger, handleSubmit } = useForm<Address>({
    resolver: zodResolver(addressSchema),
    defaultValues:
      'address' in state
        ? state.address
        : {
            recipient: '',
            street: '',
            city: '',
            country: '',
            region: '',
            postal: '',
            apartment: '',
          },
  });
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>()).current;
  function cancel() {
    timers.forEach((t) => clearTimeout(t));
    timers.clear();
  }
  useEffect(
    () => () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    },
    [timers],
  );
  if (!focused) return null;
  if (!valid) return <Redirect href="/cart" />;
  return (
    <Page>
      <Steps step={1} />
      <Text style={s.sub}>Demo checkout · Use a sample address. Nothing will be shipped.</Text>
      {fields.map(([name, label]) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <View style={{ gap: 6 }}>
              <View
                style={[
                  s.input,
                  {
                    padding: 0,
                    position: 'relative',
                    borderColor: active === name ? '#1458D6' : '#DFE4EE',
                  },
                ]}
              >
                <View pointerEvents="none" style={{ position: 'absolute', left: 12, top: 19 }}>
                  <Ionicons
                    aria-hidden
                    accessible={false}
                    importantForAccessibility="no"
                    size={20}
                    color="#535F73"
                    name={name === 'recipient' ? 'person-outline' : 'location-outline'}
                  />
                </View>
                <Text
                  pointerEvents="none"
                  aria-hidden
                  style={{
                    ...(largeText
                      ? { paddingLeft: 42, paddingRight: 8, paddingTop: 8 }
                      : {
                          position: 'absolute',
                          top: active === name || field.value ? 5 : 18,
                          left: 42,
                        }),
                    color: '#535F73',
                    fontSize: largeText || active === name || field.value ? 12 : 16,
                  }}
                >
                  {label}
                </Text>
                <TextInput
                  ref={field.ref}
                  accessibilityLabel={
                    Platform.OS !== 'web' && fieldState.error
                      ? label + ', ' + fieldState.error.message
                      : label
                  }
                  aria-invalid={!!fieldState.error}
                  aria-describedby={fieldState.error ? 'error-' + name : undefined}
                  aria-required={['recipient', 'street', 'city', 'country'].includes(name)}
                  value={field.value}
                  onFocus={() => setActive(name)}
                  style={{
                    paddingLeft: 42,
                    paddingTop: largeText ? 0 : 22,
                    minHeight: 58,
                    fontSize: 16,
                    color: '#14213D',
                  }}
                  onChangeText={(value) => {
                    field.onChange(value);
                    clearTimeout(timers.get(name));
                    timers.set(
                      name,
                      setTimeout(() => void trigger(name), 300),
                    );
                  }}
                  onBlur={() => {
                    clearTimeout(timers.get(name));
                    setActive(undefined);
                    field.onBlur();
                    void trigger(name);
                  }}
                />
              </View>
              {fieldState.error && (
                <Text nativeID={'error-' + name} accessibilityRole="alert" style={s.danger}>
                  {fieldState.error.message}
                </Text>
              )}
            </View>
          )}
        />
      ))}
      <Button
        label="Review order"
        onPress={() => {
          cancel();
          void handleSubmit((data) => {
            review(data);
            router.push('/checkout/summary');
          })();
        }}
      />
    </Page>
  );
}
