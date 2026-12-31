import { Text } from 'react-native';
import { Redirect, router } from 'expo-router';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useCheckout } from '@/features/checkout/session';
import { Page, s, Button, money } from '@/shared/ui/shop';
export default function Confirmation() {
  const { state } = useCheckout(),
    reduced = useReducedMotion();
  if (state.step !== 'confirmed') return <Redirect href="/cart" />;
  return (
    <Page>
      <Animated.View entering={reduced ? undefined : FadeInDown} style={s.box}>
        <Text style={s.title}>🎉 Order confirmed</Text>
        <Text style={s.bold}>
          {state.receipt} · {money(state.total)}
        </Text>
        <Text style={s.sub}>Demo only. No payment was taken.</Text>
        <Button label="Continue shopping" onPress={() => router.dismissTo('/')} />
      </Animated.View>
    </Page>
  );
}
