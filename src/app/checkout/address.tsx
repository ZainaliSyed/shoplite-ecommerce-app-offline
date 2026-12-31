import { useEffect, useRef } from 'react';
import { Text, TextInput, View } from 'react-native';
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
      <Text style={s.sub}>Demo checkout · Use a sample address. Nothing will be shipped.</Text>
      {fields.map(([name, label]) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <View style={{ gap: 6 }}>
              <Text style={s.bold}>{label}</Text>
              <TextInput
                ref={field.ref}
                accessibilityLabel={label}
                value={field.value}
                style={s.input}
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
                  field.onBlur();
                  void trigger(name);
                }}
              />
              {fieldState.error && (
                <Text accessibilityRole="alert" style={s.danger}>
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
