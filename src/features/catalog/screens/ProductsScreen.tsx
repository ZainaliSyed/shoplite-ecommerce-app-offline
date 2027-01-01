import { Link } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/shared/ui/Controls';
import { useAnnounce } from '@/shared/ui/Announcements';
import { useMemo, useState, useEffect, useRef } from 'react';
import { FlatList, ScrollView, Pressable, View, Text, TextInput } from 'react-native';
import Animated, { FadeInDown, LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { products } from '../model/catalog';
import { Grid, productHref } from '../components/Grid';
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
  const { busy, time } = useAppSelector((st) => st.status);
  const [query, setQuery] = useState(''),
    [selected, setSelected] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(items.map((p) => p.category))], [items]);
  const active = categories.includes(selected) ? selected : 'All';
  const ids = useMemo(() => matches(items, query, active), [items, query, active]);
  const [bounds, setBounds] = useState<Record<string, { x: number; width: number }>>({});
  const reduced = useReducedMotion();
  const visible = recent.filter((id) => entities[id]);
  const announce = useAnnounce();
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function refresh() {
    if (shop.getState().status.busy) return;
    clearTimeout(timer.current);
    setNotice('');
    await shop.refresh();
    const { offline, stale } = shop.getState().status;
    if (offline || stale) {
      const message =
        'Unable to refresh. ' +
        (shop.getState().catalog.ids.length
          ? 'Showing saved products.'
          : 'Please try again later.');
      setNotice(message);
      announce(message);
      timer.current = setTimeout(() => setNotice(''), 4500);
    }
  }
  function reset() {
    setQuery('');
    setSelected('All');
  }
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Grid
        ids={ids}
        refreshing={busy}
        onRefresh={refresh}
        header={
          <View style={{ padding: 8, gap: 12 }}>
            <View style={{ gap: 3, paddingVertical: 6 }}>
              <Text accessibilityRole="header" style={[s.title, { fontSize: 30 }]}>
                Shop<Text style={{ color: colors.primary }}>Lite</Text>
              </Text>
              <Text style={s.sub}>
                {time ? 'Last updated ' + new Date(time).toLocaleString() : 'Demo inventory'}
              </Text>
              {!!notice && <Text style={s.sub}>{notice}</Text>}
            </View>
            <View style={[s.row, s.input, { padding: 5, paddingLeft: 14 }]}>
              <Ionicons
                aria-hidden
                accessible={false}
                importantForAccessibility="no"
                name="search"
                size={20}
                color={colors.muted}
              />
              <TextInput
                accessibilityLabel="Search products"
                placeholder="Search products"
                placeholderTextColor={colors.muted}
                value={query}
                onChangeText={setQuery}
                style={{ flex: 1, fontSize: 16, color: colors.ink, minHeight: 42 }}
                returnKeyType="search"
              />
              {!!query && (
                <IconButton label="Clear search" icon="close" onPress={() => setQuery('')} />
              )}
            </View>
            <ScrollView
              accessibilityRole="tablist"
              accessibilityLabel="Product categories"
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {categories.map((cat) => (
                <Pressable
                  accessibilityRole="tab"
                  aria-selected={active === cat}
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
                      <Link asChild href={productHref(item)}>
                        <Pressable
                          accessibilityRole="link"
                          accessibilityLabel={'Reopen ' + p.name}
                          accessibilityHint="Opens product details"
                          style={{ width: 132, paddingRight: 10 }}
                        >
                          <Photo name={p.name} url={p.imageUrl} height={76} />
                          <Text numberOfLines={2} style={s.sub}>
                            {p.name}
                          </Text>
                        </Pressable>
                      </Link>
                    ) : null;
                  }}
                />
              </>
            )}
            <View style={s.row}>
              <Text accessibilityLiveRegion="polite" style={s.bold}>
                {ids.length} {ids.length === 1 ? 'product' : 'products'}
              </Text>
              {(!!query || active !== 'All') && (
                <Button quiet label="Clear filters" onPress={reset} />
              )}
            </View>
          </View>
        }
        empty={
          <Animated.View entering={reduced ? undefined : FadeInDown.duration(280)} style={s.box}>
            <Text style={s.title}>
              <Ionicons
                aria-hidden
                accessible={false}
                importantForAccessibility="no"
                name="search-outline"
                size={26}
                color={colors.primary}
              />{' '}
              {items.length
                ? 'No matches' + (query ? ' for “' + query + '”' : '')
                : 'No products available'}
            </Text>
            <Text style={s.sub}>
              {items.length
                ? 'Try a shorter name or explore another category.'
                : 'Check again soon.'}
            </Text>
            {categories.slice(1, 3).map((cat) => (
              <Button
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
          </Animated.View>
        }
      />
    </SafeAreaView>
  );
}
