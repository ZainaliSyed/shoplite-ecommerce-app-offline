import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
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
  const qty = useAppSelector((state) => state.cart[id] ?? 0),
    dispatch = useAppDispatch();
  const valid = p?.id === id;
  useFocusEffect(
    useCallback(() => {
      if (valid) dispatch(visit(id));
    }, [valid, id, dispatch]),
  );
  if (!p || !valid)
    return <RouteMessage title="Product unavailable" body="This product could not be found." />;
  return (
    <Page>
      <View style={s.box}>
        <Zoom key={id} url={p.imageUrl} name={p.name} />
        <View style={s.row}>
          <Text style={s.sub}>{p.category}</Text>
          <Heart id={id} />
        </View>
        <Text style={s.title}>{p.name}</Text>
        <Text style={s.price}>{money(p.priceCents)}</Text>
        <Text style={s.sub}>{p.description}</Text>
        <Text style={s.bold}>
          {p.stock === null
            ? 'Stock unavailable'
            : p.stock
              ? p.stock + ' in stock'
              : 'Out of stock'}
        </Text>
        <Button
          label="Add to cart"
          disabled={qty >= (p.stock ?? 0)}
          onPress={() => {
            dispatch(cart.change({ id, delta: 1, limit: p.stock ?? 0 }));
            feedback();
          }}
        />
        {!!qty && (
          <Button
            label={'View cart · ' + qty + ' added'}
            quiet
            onPress={() => router.navigate('/cart')}
          />
        )}
      </View>
    </Page>
  );
}
