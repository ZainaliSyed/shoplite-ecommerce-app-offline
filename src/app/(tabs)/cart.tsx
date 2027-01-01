import { useAnnounce } from '@/shared/ui/Announcements';
import { router } from 'expo-router';
import { Text, View, Platform, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { FadeOutLeft, useReducedMotion } from 'react-native-reanimated';
import { useAppSelector, useAppDispatch } from '@/store';
import { cart, selectCart } from '@/features/cart/model';
import { RouteMessage } from '@/shared/ui/RouteMessage';
import { Button, s, money, Photo, feedback } from '@/shared/ui/shop';
import { Dock, Stepper, IconButton } from '@/shared/ui/Controls';
export default function Cart() {
  const { lines, count, total, valid } = useAppSelector(selectCart);
  const announce = useAnnounce();
  const dispatch = useAppDispatch(),
    reduced = useReducedMotion();
  const [removed, setRemoved] = useState<{ id: string; qty: number; name: string } | null>(null);
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 5000);
    return () => clearTimeout(timer);
  }, [removed]);
  return (
    <View style={{ flex: 1 }}>
      {lines.length ? (
        <ScrollView contentContainerStyle={s.page}>
          <View style={s.row}>
            <Text style={s.title}>My cart</Text>
            <Text style={s.sub}>{count + (count === 1 ? ' item' : ' items')}</Text>
          </View>
          {lines.map(({ id, qty, product: p, amount, valid }) => {
            const name = p?.name ?? 'Unavailable item';
            function remove() {
              setRemoved({ id, qty, name });
              dispatch(cart.remove(id));
              announce(name + ' removed from cart. Undo available.');
              feedback();
            }
            const bin = (
              <IconButton
                tone="danger"
                icon="trash-outline"
                label={'Remove ' + name}
                onPress={remove}
              />
            );
            const row = (
              <View style={s.box}>
                <View style={s.row}>
                  <View style={{ width: 84 }}>
                    <Photo name={p?.name ?? id} url={p?.imageUrl ?? ''} height={84} />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.bold}>{name}</Text>
                    {p && <Text style={s.sub}>{money(p.priceCents)} each</Text>}
                    {valid && <Text style={s.price}>{money(amount)}</Text>}
                  </View>
                  {bin}
                </View>
                {!valid && (
                  <Text style={s.danger}>
                    Unavailable quantity · excluded from total. Reduce or remove this item.
                  </Text>
                )}
                <View style={[s.row, { flexWrap: 'wrap' }]}>
                  <Text style={s.sub}>Quantity</Text>
                  <Stepper
                    name={name}
                    qty={qty}
                    limit={p?.stock ?? 0}
                    onChange={(delta) => {
                      if (qty === 1 && delta === -1) remove();
                      else {
                        dispatch(cart.change({ id, delta, limit: p?.stock ?? 0 }));
                        announce(name + ', quantity ' + (qty + delta));
                      }
                    }}
                  />
                </View>
              </View>
            );
            return (
              <Animated.View key={id} exiting={reduced ? undefined : FadeOutLeft.duration(220)}>
                {Platform.OS === 'web' ? (
                  row
                ) : (
                  <Swipeable
                    enabled={!reduced}
                    renderRightActions={() => (
                      <View
                        style={{
                          width: 80,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#FFEAF0',
                        }}
                      >
                        <Text style={s.danger}>Delete</Text>
                      </View>
                    )}
                    onSwipeableOpen={remove}
                  >
                    {row}
                  </Swipeable>
                )}
              </Animated.View>
            );
          })}
          <View style={s.box}>
            <Text style={s.bold}>Order summary</Text>
            <View style={s.row}>
              <Text style={s.sub}>Subtotal</Text>
              <Text>{money(total)}</Text>
            </View>
            <View style={s.row}>
              <Text style={s.sub}>Shipping</Text>
              <Text style={{ color: '#157F3D' }}>Free</Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        <RouteMessage
          title="Your cart is empty"
          body="Explore the collection to find your next favourite."
        />
      )}
      {removed && (
        <View style={[s.row, { padding: 12, backgroundColor: '#14213D' }]}>
          <Text style={{ color: 'white', flex: 1 }}>{removed.name} removed</Text>
          <Button
            label="Undo"
            quiet
            onPress={() => {
              announce(removed.name + ' restored to cart');
              dispatch(cart.undo({ id: removed.id, qty: removed.qty }));
              setRemoved(null);
            }}
          />
        </View>
      )}
      {lines.length > 0 && (
        <Dock>
          <View style={s.row}>
            <Text style={s.bold}>Grand total</Text>
            <Text style={s.price}>{money(total)}</Text>
          </View>
          <Button
            label="Checkout"
            disabled={!valid}
            onPress={() => {
              setRemoved(null);
              router.push('/checkout/address');
            }}
          />
        </Dock>
      )}
    </View>
  );
}
