import { useAnnounce } from '@/shared/ui/Announcements';
import { cart } from '@/features/cart/model';
import { IconButton, Stock } from '@/shared/ui/Controls';
import { createSelector } from '@reduxjs/toolkit';
import { memo, useRef, useState, type ReactElement } from 'react';
import { FlatList, View, Pressable, Text, useWindowDimensions } from 'react-native';
import { Link } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { products } from '../model/catalog';
import { toggle, useAppSelector, useAppDispatch } from '@/store';
import { s, Photo, money, feedback, Button } from '@/shared/ui/shop';
export const productHref = (id: string) => ({ pathname: '/product/[id]' as const, params: { id } });

export function Heart({ id }: { id: string }) {
  const announce = useAnnounce();
  const name = useAppSelector((s) => products.selectById(s, id)?.name ?? id);
  const active = useAppSelector((state) => state.saved.favourites.includes(id)),
    dispatch = useAppDispatch();
  const reduced = useReducedMotion();
  return (
    <Button
      quiet
      selected={active}
      label={active ? 'Remove ' + name + ' from favourites' : 'Add ' + name + ' to favourites'}
      onPress={() => {
        dispatch(toggle(id));
        announce(name + (active ? ' removed from favourites' : ' saved to favourites'));
        feedback();
      }}
    >
      <Animated.View key={String(active)} entering={reduced ? undefined : ZoomIn.duration(180)}>
        <Ionicons
          aria-hidden
          accessible={false}
          importantForAccessibility="no"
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
  const announce = useAnnounce();
  const qty = useAppSelector((s) => s.cart[id] ?? 0);
  const dispatch = useAppDispatch(),
    reduced = useReducedMotion();
  if (!p) return null;
  return (
    <View style={[s.box, { flex: 1, margin: 7, padding: 12 }, fixed && { height: 312 }]}>
      <Link href={productHref(id)} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={[
            p.name,
            p.category,
            money(p.priceCents),
            p.stock === null
              ? 'Stock unavailable'
              : p.stock
                ? p.stock + ' in stock'
                : 'Out of stock',
          ].join(', ')}
          accessibilityHint="Opens product details"
          style={({ pressed }) => ({
            gap: 6,
            transform: [{ scale: pressed && !reduced ? 0.98 : 1 }],
          })}
        >
          <Photo url={p.imageUrl} name={p.name} height={180} />
          <View style={[s.row, { flexWrap: 'wrap' }]}>
            <Text style={s.sub}>{p.category}</Text>
            <Stock value={p.stock} />
          </View>
          <Text style={s.bold}>{p.name}</Text>
        </Pressable>
      </Link>
      <View style={[s.row, { marginTop: -10 }]}>
        <Text style={s.price}>{money(p.priceCents)}</Text>
        <IconButton
          label={'Quick add ' + p.name}
          icon={qty ? 'bag-check-outline' : 'add'}
          disabled={qty >= (p.stock ?? 0)}
          tone="primary"
          onPress={() => {
            dispatch(cart.change({ id, delta: 1, limit: p.stock ?? 0 }));
            announce(p.name + ' added to cart. Quantity ' + (qty + 1));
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
