import { useAnnounce } from '@/shared/ui/Announcements';
import { Dock, Stepper, Stock } from '@/shared/ui/Controls';
import { useState, useCallback } from 'react';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { View, Text } from 'react-native';
import { products } from '@/features/catalog/model/catalog';
import Zoom from '@/features/catalog/components/Zoom';
import { Heart } from '@/features/catalog/components/Grid';
import { cart } from '@/features/cart/model';
import { RouteMessage } from '@/shared/ui/RouteMessage';
import { useAppSelector, useAppDispatch, visit } from '@/store';
import { s, Page, Button, money, feedback } from '@/shared/ui/shop';
export default function ProductRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = useAppSelector((state) => products.selectById(state, id));
  const announce = useAnnounce();
  const qty = useAppSelector((state) => state.cart[id] ?? 0),
    dispatch = useAppDispatch();
  const [desired, setDesired] = useState(1);
  const valid = p?.id === id;
  useFocusEffect(
    useCallback(() => {
      if (valid) dispatch(visit(id));
    }, [valid, id, dispatch]),
  );
  if (!p || !valid)
    return <RouteMessage title="Product unavailable" body="This product could not be found." />;

  const available = Math.max(0, (p.stock ?? 0) - qty);
  const amount = Math.min(desired, available);
  return (
    <View style={{ flex: 1 }}>
      <Page>
        <View style={s.box}>
          <Zoom key={p.imageUrl} url={p.imageUrl} name={p.name} />
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            <Text style={s.sub}>{p.category}</Text>
            <Stock value={p.stock} />
            <Heart id={id} />
          </View>
          <Text style={s.title}>{p.name}</Text>
          <Text style={s.price}>{money(p.priceCents)}</Text>
          <Text style={s.bold}>About this product</Text>
          <Text style={s.sub}>{p.description}</Text>
          {available > 0 && (
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              <Text style={s.bold}>Quantity</Text>
              <Stepper
                qty={amount}
                name={p.name}
                min={1}
                limit={available}
                onChange={(d) => setDesired(amount + d)}
              />
            </View>
          )}
        </View>
      </Page>
      <Dock safe>
        {!!qty && (
          <Button
            quiet
            label={'View cart · ' + qty + ' added'}
            onPress={() => router.navigate('/cart')}
          />
        )}
        <Button
          label="Add to cart"
          disabled={!available}
          onPress={() => {
            dispatch(cart.add({ id, amount, limit: p.stock ?? 0 }));
            announce(p.name + ' added to cart. Quantity ' + (qty + amount));
            setDesired(1);
            feedback();
          }}
        >
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            <Text style={[s.bold, { color: 'white' }]}>Add to cart</Text>
            {!!amount && <Text style={{ color: 'white' }}>· {money(p.priceCents * amount)}</Text>}
          </View>
        </Button>
      </Dock>
    </View>
  );
}
