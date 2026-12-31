import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';
import { products } from '../catalog/model/catalog';
import type { RootState } from '@/store';
export type Cart = Record<string, number>;
const slice = createSlice({
  name: 'cart',
  initialState: (): Cart => ({}),
  reducers: {
    restore: (_, a: PayloadAction<Cart>) => a.payload,
    add(
      state,
      {
        payload: { id, amount, limit },
      }: PayloadAction<{ id: string; amount: number; limit: number }>,
    ) {
      const next = (state[id] ?? 0) + amount;
      if (Number.isSafeInteger(amount) && amount > 0 && next <= limit) state[id] = next;
    },
    undo(state, { payload: { id, qty } }: PayloadAction<{ id: string; qty: number }>) {
      if (!state[id]) state[id] = qty;
    },
    change(
      state,
      {
        payload: { id, delta, limit },
      }: PayloadAction<{ id: string; delta: 1 | -1; limit: number }>,
    ) {
      const old = state[id] ?? 0;
      if (delta === 1 && old >= limit) return;
      if (old + delta <= 0) delete state[id];
      else state[id] = old + delta;
    },
    remove(state, a: PayloadAction<string>) {
      delete state[a.payload];
    },
    clear: () => ({}),
  },
});
export const cart = slice.actions;
export const cartReducer = slice.reducer;
export const selectCart = createSelector(
  [(s: RootState) => s.cart, products.selectEntities],
  (quantities, entities) => {
    const lines = Object.entries(quantities).map(([id, qty]) => {
      const product = entities[id],
        valid = qty <= (product?.stock ?? 0);
      return { id, qty, product, valid, amount: valid ? qty * (product?.priceCents ?? 0) : 0 };
    });
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.qty, 0),
      total: lines.reduce((sum, l) => sum + l.amount, 0),
      valid: lines.length > 0 && lines.every((l) => l.valid),
      signature: JSON.stringify(
        lines.map((l) => [l.id, l.qty, l.product?.priceCents, l.product?.stock]),
      ),
    };
  },
);
