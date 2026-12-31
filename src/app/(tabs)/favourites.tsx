import { createSelector } from '@reduxjs/toolkit';
import { Grid } from '@/features/catalog/components/Grid';
import { products } from '@/features/catalog/model/catalog';
import { RouteMessage } from '@/shared/ui/RouteMessage';
import { useAppSelector, type RootState } from '@/store';
const selectSaved = createSelector(
  [(state: RootState) => state.saved.favourites, products.selectEntities],
  (ids, items) => ids.filter((id) => items[id]),
);
export default function Favourites() {
  const ids = useAppSelector(selectSaved);
  return (
    <Grid
      ids={ids}
      empty={<RouteMessage title="No favourites yet" body="💝 Tap a heart to save a product." />}
    />
  );
}
