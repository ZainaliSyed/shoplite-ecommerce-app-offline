import { ActivityIndicator, View, Text, Switch } from 'react-native';
import { Steps } from '@/features/checkout/Steps';
import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { usePreventRemove } from '@react-navigation/native';
import { useCheckout } from '@/features/checkout/session';
import { selectCart } from '@/features/cart/model';
import { useAppSelector } from '@/store';
import { Page, s, Button, money, Photo } from '@/shared/ui/shop';
export default function Summary() {
  const { state, submit, review } = useCheckout();
  const [decline, setDecline] = useState(false);
  const current = useAppSelector(selectCart);
  const pending = state.step === 'processing';
  usePreventRemove(pending, () => {});
  if (state.step === 'confirmed') return <Redirect href="/checkout/confirmation" />;
  if (!current.valid && !pending) return <Redirect href="/cart" />;
  if (state.step === 'address') return <Redirect href="/checkout/address" />;
  const { address, order } = state;
  const changed = current.signature !== order.signature;
  return (
    <Page>
      <Steps step={2} />
      <View style={s.box}>
        <Text style={s.bold}>Deliver to {address.recipient}</Text>
        <Text style={s.sub}>
          {[
            address.street,
            address.apartment,
            address.city,
            address.region,
            address.postal,
            address.country,
          ]
            .filter(Boolean)
            .join(', ')}
        </Text>
        <Button quiet disabled={pending} label="Edit address" onPress={() => router.back()} />
      </View>
      <View style={s.box}>
        {order.lines.map((l) => (
          <View key={l.id} style={s.row}>
            <View style={{ width: 66 }}>
              <Photo name={l.product?.name ?? l.id} url={l.product?.imageUrl ?? ''} height={66} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.bold}>{l.product?.name}</Text>
              <Text style={s.sub}>
                {l.qty} × {money(l.product?.priceCents ?? 0)} = {money(l.amount)}
              </Text>
            </View>
          </View>
        ))}
        <Text style={s.sub}>Subtotal {money(order.total)}</Text>
        <Text style={s.price}>Grand total {money(order.total)}</Text>
      </View>
      <Text style={s.sub}>Mock payment · No money will be taken.</Text>
      <View style={s.row}>
        <Text style={s.bold}>Simulate decline</Text>
        <Switch
          accessibilityLabel="Simulate decline"
          disabled={pending}
          value={decline}
          onValueChange={setDecline}
        />
      </View>
      {state.step === 'failed' && (
        <Text accessibilityRole="alert" style={s.danger}>
          Payment unsuccessful. Your cart is saved. Turn off the simulated decline to retry.
        </Text>
      )}
      {pending && <ActivityIndicator accessibilityLabel="Processing payment" />}
      {changed && !pending ? (
        <Button label="Cart changed · Review new totals" onPress={() => review(address)} />
      ) : (
        <Button
          disabled={pending}
          label={pending ? 'Processing…' : 'Confirm mock payment'}
          onPress={() => void submit(decline)}
        />
      )}
    </Page>
  );
}
