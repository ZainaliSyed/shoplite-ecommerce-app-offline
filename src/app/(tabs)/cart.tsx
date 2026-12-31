import { router } from 'expo-router';
import { View, Text } from 'react-native';
import { useAppSelector, useAppDispatch } from '@/store';
import { cart, selectCart } from '@/features/cart/model';
import { RouteMessage } from '@/shared/ui/RouteMessage';
import { s, Page, Button, Photo, money } from '@/shared/ui/shop';
export default function Cart() {
  const { lines, total, valid } = useAppSelector(selectCart),
    dispatch = useAppDispatch();
  if (!lines.length)
    return <RouteMessage title="Your cart is empty" body="🛒 Find something you like." />;
  return (
    <Page>
      {lines.map(({ id, qty, product: p, amount, valid }) => (
        <View key={id} style={s.box}>
          <View style={s.row}>
            <View style={{ width: 80 }}>
              <Photo name={p?.name ?? id} url={p?.imageUrl ?? ''} height={74} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.bold}>{p?.name ?? 'Unavailable item'}</Text>
              {p && <Text style={s.sub}>{money(p.priceCents)} each</Text>}
            </View>
            {valid && <Text style={s.price}>{money(amount)}</Text>}
          </View>
          {!valid && (
            <Text style={s.danger}>
              Unavailable quantity · excluded from total. Reduce or remove this item.
            </Text>
          )}
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            <Button
              quiet
              label={'Decrease ' + (p?.name ?? id)}
              onPress={() => dispatch(cart.change({ id, delta: -1, limit: 0 }))}
            >
              <Text style={s.bold}>−</Text>
            </Button>
            <Text style={s.bold}>{qty}</Text>
            <Button
              quiet
              label={'Increase ' + (p?.name ?? id)}
              disabled={qty >= (p?.stock ?? 0)}
              onPress={() => dispatch(cart.change({ id, delta: 1, limit: p?.stock ?? 0 }))}
            >
              <Text style={s.bold}>+</Text>
            </Button>
            <Button
              quiet
              label={'Remove ' + (p?.name ?? id)}
              onPress={() => dispatch(cart.remove(id))}
            >
              <Text style={s.danger}>Remove</Text>
            </Button>
          </View>
        </View>
      ))}
      <View style={s.box}>
        <View style={s.row}>
          <Text style={s.sub}>Subtotal</Text>
          <Text>{money(total)}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.bold}>Grand total</Text>
          <Text style={s.price}>{money(total)}</Text>
        </View>
        <Button
          label="Checkout"
          disabled={!valid}
          onPress={() => router.push('/checkout/address')}
        />
      </View>
    </Page>
  );
}
