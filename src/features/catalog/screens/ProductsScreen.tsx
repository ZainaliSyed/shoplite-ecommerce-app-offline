import { useMemo, useState } from 'react';
import { FlatList, ScrollView, Pressable, View, Text, TextInput } from 'react-native';
import Animated, { LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { products } from '../model/catalog';
import { Grid, openProduct } from '../components/Grid';
import { useAppSelector } from '@/store';
import { useShop } from '@/store/Bootstrap';
import { Button, Photo, s } from '@/shared/ui/shop';
import { colors } from '@/shared/theme';
import type { Product } from '../model/catalog';

export function matches(items: Product[], query: string, category: string) {
  const q = query.trim().toLowerCase();
  return items
    .filter(
      (p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(q),
    )
    .map((p) => p.id);
}
export default function ProductsScreen() {
  const shop = useShop();
  const items = useAppSelector(products.selectAll),
    entities = useAppSelector(products.selectEntities);
  const recent = useAppSelector((st) => st.saved.history);
  const { busy, stale, time, offline } = useAppSelector((st) => st.status);
  const [query, setQuery] = useState(''),
    [selected, setSelected] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(items.map((p) => p.category))], [items]);
  const active = categories.includes(selected) ? selected : 'All';
  const ids = useMemo(() => matches(items, query, active), [items, query, active]);
  const [bounds, setBounds] = useState<Record<string, { x: number; width: number }>>({});
  const reduced = useReducedMotion();
  const visible = recent.filter((id) => entities[id]);
  const refresh = () => void shop.refresh();
  function reset() {
    setQuery('');
    setSelected('All');
  }
  return (
    <Grid
      ids={ids}
      refreshing={busy}
      onRefresh={refresh}
      header={
        <View style={{ padding: 8, gap: 12 }}>
          <View style={s.row}>
            <Text style={s.title}>
              Shop<Text style={{ color: colors.primary }}>Lite</Text>
            </Text>
            <Button
              label={busy ? 'Refreshing…' : stale ? 'Retry sync' : 'Refresh'}
              disabled={busy || offline}
              onPress={refresh}
              quiet
            />
          </View>
          <Text accessibilityLiveRegion="polite" style={s.sub}>
            {stale && !offline ? 'Live updates unavailable. ' : ''}
            {time
              ? 'Last updated ' + new Date(time).toLocaleString()
              : 'Local collection · Demo inventory'}
          </Text>
          <TextInput
            accessibilityLabel="Search products"
            placeholder="Search products"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            style={s.input}
            returnKeyType="search"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {categories.map((cat) => (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: active === cat }}
                accessibilityLabel={cat}
                key={cat}
                onLayout={({
                  nativeEvent: {
                    layout: { x, width },
                  },
                }) => setBounds((old) => ({ ...old, [cat]: { x, width } }))}
                style={{ padding: 13 }}
                onPress={() => setSelected(cat)}
              >
                <Text style={[s.bold, { color: active === cat ? colors.primary : colors.muted }]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
            {bounds[active] && (
              <Animated.View
                layout={reduced ? undefined : LinearTransition.duration(180)}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  height: 3,
                  borderRadius: 2,
                  left: bounds[active]?.x,
                  width: bounds[active]?.width,
                  backgroundColor: colors.primary,
                }}
              />
            )}
          </ScrollView>
          {!!visible.length && !query && active === 'All' && (
            <>
              <Text style={s.bold}>Recently viewed</Text>
              <FlatList
                horizontal
                data={visible}
                keyExtractor={(id) => id}
                getItemLayout={(_, index) => ({ length: 132, offset: index * 132, index })}
                renderItem={({ item }) => {
                  const p = entities[item];
                  return p ? (
                    <Pressable
                      accessibilityRole="link"
                      accessibilityLabel={'Reopen ' + p.name}
                      onPress={() => openProduct(item)}
                      style={{ width: 132, paddingRight: 10 }}
                    >
                      <Photo name={p.name} url={p.imageUrl} height={76} />
                      <Text numberOfLines={2} style={s.sub}>
                        {p.name}
                      </Text>
                    </Pressable>
                  ) : null;
                }}
              />
            </>
          )}
          <View style={s.row}>
            <Text style={s.bold}>{ids.length} products</Text>
            {(!!query || active !== 'All') && (
              <Button quiet label="Clear filters" onPress={reset} />
            )}
          </View>
        </View>
      }
      empty={
        <View style={s.box}>
          <Text style={s.title}>
            🔎{' '}
            {items.length
              ? 'No matches' + (query ? ' for “' + query + '”' : '')
              : 'No products available'}
          </Text>
          <Text style={s.sub}>
            {items.length ? 'Try a shorter name or explore another category.' : 'Check again soon.'}
          </Text>
          {categories.slice(1, 3).map((cat) => (
            <Button
              quiet
              key={cat}
              label={'Explore ' + cat}
              onPress={() => {
                setQuery('');
                setSelected(cat);
              }}
            />
          ))}
          <Button
            label={items.length ? 'Show all products' : 'Try again'}
            onPress={items.length ? reset : refresh}
          />
        </View>
      }
    />
  );
}
