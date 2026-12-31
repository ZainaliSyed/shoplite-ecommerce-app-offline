import { cart } from '@/features/cart/model';
import { IconButton, Stock } from '@/shared/ui/Controls';
import { createSelector } from '@reduxjs/toolkit';
import { memo, useRef, useState, type ReactElement } from 'react';
import { FlatList, View, Pressable, Text, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { products } from '../model/catalog';
import { toggle, useAppSelector, useAppDispatch } from '@/store';
import { s, Photo, money, feedback, Button } from '@/shared/ui/shop';
export const openProduct = (id: string) =>
  router.push({ pathname: '/product/[id]', params: { id } });
export function Heart({ id }: { id: string }) {
  const active = useAppSelector((state) => state.saved.favourites.includes(id)),
    dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  return (
    <Button
      quiet
      label={active ? 'Remove from favourites' : 'Add to favourites'}
      onPress={() => {
        dispatch(toggle(id));
        feedback();
      }}
    >
      <Animated.View key={String(active)} entering={reduced ? undefined : ZoomIn.duration(180)}>
        <Ionicons
          size={21}
          name={active ? 'heart' : 'heart-outline'}
          color={active ? '#C22B55' : '#14213D'}
        />
      </Animated.View>
    </Button>
  );
}
export const ProductCard = memo(function ProductCard({
  id,
  fixed,
}: {
  id: string;
  fixed: boolean;
}) {
  const p = useAppSelector((state) => products.selectById(state, id));
  const qty = useAppSelector((s) => s.cart[id] ?? 0);
  const dispatch = useAppDispatch(),
    reduced = useReducedMotion();
  if (!p) return null;
  return (
    <View style={[s.box, { flex: 1, margin: 7, padding: 12 }, fixed && { height: 312 }]}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={p.name}
        onPress={() => openProduct(id)}
        style={({ pressed }) => ({
          gap: 6,
          transform: [{ scale: pressed && !reduced ? 0.98 : 1 }],
        })}
      >
        <Photo url={p.imageUrl} name={p.name} height={180} />
        <View style={s.row}>
          <Text style={s.sub}>{p.category}</Text>
          <Stock value={p.stock} />
        </View>
        <Text style={s.bold}>{p.name}</Text>
      </Pressable>
      <View style={[s.row, { marginTop: -10 }]}>
        <Text style={s.price}>{money(p.priceCents)}</Text>
        <IconButton
          label={'Quick add ' + p.name}
          icon={qty ? 'bag-check-outline' : 'add'}
          disabled={qty >= (p.stock ?? 0)}
          tone="primary"
          onPress={() => {
            dispatch(cart.change({ id, delta: 1, limit: p.stock ?? 0 }));
            feedback();
          }}
        />
      </View>
      <View style={{ position: 'absolute', right: 20, top: 20 }}>
        <Heart id={id} />
      </View>
    </View>
  );
});
export function Grid({
  ids,
  header,
  empty,
  refreshing,
  onRefresh,
}: {
  ids: string[];
  header?: ReactElement;
  empty: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const columns = width >= 768 ? 2 : 1;
  const fixed = useAppSelector(selectFixed) && fontScale <= 1 && width >= 360;
  const [top, setTop] = useState(0);
  const list = useRef<FlatList<string>>(null);
  const [show, setShow] = useState(false);
  return (
    <View
      style={{ flex: 1, width: '100%', maxWidth: 1040, alignSelf: 'center', paddingHorizontal: 8 }}
    >
      <FlatList
        ref={list}
        key={columns}
        numColumns={columns}
        data={ids}
        keyExtractor={(id) => id}
        ListHeaderComponent={
          header && <View onLayout={(e) => setTop(e.nativeEvent.layout.height)}>{header}</View>
        }
        ListEmptyComponent={empty}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={6}
        windowSize={5}
        maxToRenderPerBatch={6}
        scrollEventThrottle={100}
        onScroll={(e) => setShow(e.nativeEvent.contentOffset.y > 900)}
        onMomentumScrollEnd={(e) => setShow(e.nativeEvent.contentOffset.y > 900)}
        getItemLayout={
          fixed && (!header || top)
            ? (_, index) => ({ length: 326, offset: top + index * 326, index })
            : undefined
        }
        renderItem={({ item }) => <ProductCard id={item} fixed={fixed} />}
      />
      {show && (
        <View style={{ position: 'absolute', right: 14, bottom: 15 }}>
          <Button
            label="Back to top"
            onPress={() => list.current?.scrollToOffset({ offset: 0, animated: false })}
          />
        </View>
      )}
    </View>
  );
}
const selectFixed = createSelector([products.selectAll], (items) =>
  items.every((p) => p.name.length <= 26 && p.category.length <= 22),
);
