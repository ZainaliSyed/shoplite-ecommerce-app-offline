import { z } from 'zod';
import type { Product } from '../model/catalog';
import sample from './sample.json';
const demo: Record<string, string> = {
  Audio: '1 5 11 28 38',
  Wearables: '2 16',
  Gaming: '3 4 12 22 27 31 37 40',
  Cameras: '6 17 26 34',
  Home: '10 15 20 23 25 30 33 36 39',
  Computing: '7 18 24 29 32 35',
  Accessories: '8 9 13 14 19 21',
};
const idSchema = z
  .string()
  .trim()
  .min(1)
  .refine((x) => !(x in Object.prototype) && !/[/?#]/.test(x));
const common = z.object({
  name: z.string().trim().min(1),
  description: z.string(),
  category: z.string().trim().min(1),
  stock: z.number().int().nonnegative().nullable(),
  id: idSchema,
  imageUrl: z.string(),
});
export const cached = z
  .object({
    time: z.number().positive(),
    items: z.array(common.extend({ priceCents: z.number().int().nonnegative() })),
  })
  .refine((x) => new Set(x.items.map((i) => i.id)).size === x.items.length);
const raw = common.partial({ category: true, imageUrl: true, stock: true }).extend({
  id: z.union([z.number().int(), z.string()]).transform(String).pipe(idSchema),
  image: z.string().optional(),
  price: z.number().nonnegative().max(1e8),
});
const originals = new Map(sample.map((item) => [item.id, item]));
export function normalize(input: unknown, bundled = false): Product[] {
  const seen = new Set<string>();
  return z
    .array(raw)
    .parse(input)
    .map(({ id, name, description, image, imageUrl, category, price, stock }) => {
      if (seen.has(id)) throw Error('Duplicate product');
      seen.add(id);
      const original = originals.get(id);
      const demoItem =
        bundled || (original?.name === name && original.image === (imageUrl ?? image));
      const group = demoItem
        ? Object.keys(demo).find((k) => demo[k]?.split(' ').includes(id))
        : undefined;
      return {
        id,
        name,
        description,
        imageUrl: imageUrl ?? image ?? '',
        category: category ?? group ?? 'Other',
        stock:
          stock === undefined && demoItem
            ? id === '3'
              ? 0
              : id === '4'
                ? 2
                : 12
            : (stock ?? null),
        priceCents: Math.round(price * 100),
      };
    });
}
export const readBundle = () => normalize(sample, true);
