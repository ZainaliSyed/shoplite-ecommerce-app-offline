import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
export type Product = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  priceCents: number;
  category: string;
  stock: number | null;
};
const adapter = createEntityAdapter<Product>();
const slice = createSlice({
  name: 'catalog',
  initialState: adapter.getInitialState(),
  reducers: { replaceProducts: adapter.setAll },
});
export const { replaceProducts } = slice.actions;
export const catalogReducer = slice.reducer;
export const products = adapter.getSelectors(
  (state: { catalog: ReturnType<typeof catalogReducer> }) => state.catalog,
);
