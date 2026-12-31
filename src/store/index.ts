import {
  configureStore,
  createSlice,
  createListenerMiddleware,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { useSelector, useDispatch } from 'react-redux';
import { z } from 'zod';
import { catalogReducer, replaceProducts, type Product } from '@/features/catalog/model/catalog';
import { cart, cartReducer } from '@/features/cart/model';
import { cached } from '@/features/catalog/data/bundle';
import { repository } from '@/features/catalog/data/repository';
import { writer, type StoragePort } from '@/shared/storage/queue';
const keys = ['cart', 'favourites', 'history', 'catalog'] as const;
type Key = (typeof keys)[number];
const initial = {
  ready: false,
  busy: false,
  offline: false,
  stale: false,
  time: 0,
  errors: [] as Key[],
  damaged: false,
};
const status = createSlice({
  name: 'status',
  initialState: initial,
  reducers: {
    patch: (s, a: PayloadAction<Partial<typeof initial>>) => ({ ...s, ...a.payload }),
    error(s, { payload: { key, failed } }: PayloadAction<{ key: Key; failed: boolean }>) {
      s.errors = s.errors.filter((k) => k !== key);
      if (failed) s.errors.push(key);
    },
  },
});
const ids = z.array(z.string().min(1)).transform((a) => [...new Set(a)]);
const quantities = z.record(
  z.string().refine((k) => !(k in Object.prototype)),
  z.number().int().positive().max(100000),
);
const saved = createSlice({
  name: 'saved',
  initialState: { favourites: [] as string[], history: [] as string[] },
  reducers: {
    restore: (_, a: PayloadAction<{ favourites: string[]; history: string[] }>) => a.payload,
    toggle(s, { payload: id }: PayloadAction<string>) {
      s.favourites = s.favourites.includes(id)
        ? s.favourites.filter((x) => x !== id)
        : [id, ...s.favourites];
    },
    visit(s, { payload: id }: PayloadAction<string>) {
      s.history = [id, ...s.history.filter((x) => x !== id)].slice(0, 10);
    },
  },
});
export const { toggle, visit } = saved.actions;
export const { patch } = status.actions;
export function createAppStore({
  loadProducts,
  storage,
  source = repository(),
}: {
  loadProducts: () => Product[];
  storage?: StoragePort;
  source?: ReturnType<typeof repository>;
}) {
  const listener = createListenerMiddleware();
  const store = configureStore({
    reducer: {
      catalog: catalogReducer,
      cart: cartReducer,
      saved: saved.reducer,
      status: status.reducer,
    },
    middleware: (g) => g().prepend(listener.middleware),
  });
  store.dispatch(replaceProducts(loadProducts()));
  const { dispatch, getState } = store;
  function make(key: Key) {
    return storage
      ? writer(storage, 'shoplite.v1.' + key, (failed) => {
          if (getState().status.errors.includes(key) !== failed)
            dispatch(status.actions.error({ key, failed }));
        })
      : async () => {};
  }
  const writes = {
    cart: make('cart'),
    history: make('history'),
    favourites: make('favourites'),
    catalog: make('catalog'),
  };
  type State = ReturnType<typeof getState>;
  listener.startListening.withTypes<State>()({
    predicate: (_, s, prev) =>
      s.status.ready && prev.status.ready && (s.cart !== prev.cart || s.saved !== prev.saved),
    effect: (_, api) => {
      const s = api.getState(),
        old = api.getOriginalState();
      if (s.cart !== old.cart) void writes.cart(JSON.stringify(s.cart));
      for (const k of ['history', 'favourites'] as const)
        if (s.saved[k] !== old.saved[k]) void writes[k](JSON.stringify(s.saved[k]));
    },
  });
  async function read<T>(key: Key, schema: z.ZodType<T>, fallback: T) {
    try {
      const raw = await storage?.getItem('shoplite.v1.' + key);
      return raw == null ? fallback : schema.parse(JSON.parse(raw));
    } catch {
      dispatch(patch({ damaged: true }));
      return fallback;
    }
  }
  let generation = 0;
  async function refresh() {
    const { offline, ready, busy } = getState().status;
    if (!ready || offline || busy) return;
    const token = generation;
    dispatch(patch({ busy: true }));
    try {
      const items = await source.refresh();
      if (token !== generation) return;
      const time = Date.now();
      dispatch(replaceProducts(items));
      dispatch(patch({ time, stale: false }));
      void writes.catalog(JSON.stringify({ items, time }));
    } catch {
      if (token === generation) dispatch(patch({ stale: true }));
    } finally {
      if (token === generation) dispatch(patch({ busy: false }));
    }
  }
  async function start() {
    const token = generation;
    if (!getState().status.ready) {
      const [values, favourites, history, cache] = await Promise.all([
        read('cart', quantities, {}),
        read('favourites', ids, []),
        read('history', ids, []),
        read('catalog', cached.nullable(), null),
      ]);
      if (token !== generation) return;
      dispatch(cart.restore(values));
      dispatch(saved.actions.restore({ favourites, history: history.slice(0, 10) }));
      if (cache) dispatch(replaceProducts(cache.items));
      dispatch(patch({ ready: true, time: cache?.time ?? 0 }));
    }
    await refresh();
  }
  return Object.assign(store, {
    start,
    refresh,
    flush: () => Promise.all(keys.map((k) => writes[k]())),
    stop() {
      generation++;
      source.cancel();
      dispatch(patch({ busy: false }));
    },
  });
}
export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>();
