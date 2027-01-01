import { createContext, useContext, useReducer, useRef, type ReactNode } from 'react';
import { z } from 'zod';
import { cart, selectCart } from '@/features/cart/model';
import { useShop } from '@/store/Bootstrap';
const required = (field: string) =>
  z
    .string()
    .trim()
    .min(1, field + ' is required');
export const addressSchema = z
  .object({
    recipient: required('Full name'),
    street: required('Street address'),
    apartment: z.string(),
    city: required('City'),
    region: z.string(),
    country: required('Country'),
    postal: z.string().trim(),
  })
  .superRefine(({ country, postal }, ctx) => {
    const us = /^(us|usa|united states( of america)?)$/i.test(country);
    if (us && !/^\d{5}(-\d{4})?$/.test(postal))
      ctx.addIssue({ code: 'custom', path: ['postal'], message: 'Enter a valid US ZIP code' });
  });
export type Address = z.infer<typeof addressSchema>;
type Review = { address: Address; order: ReturnType<typeof selectCart> };
type State =
  | { step: 'address' }
  | ({ step: 'review' | 'failed' } & Review)
  | ({ step: 'processing'; attempt: string } & Review)
  | { step: 'confirmed'; receipt: string; total: number };
type Event =
  | { type: 'review'; data: Review }
  | { type: 'submit'; attempt: string }
  | { type: 'result'; attempt: string; ok: boolean };
export function transition(state: State, event: Event): State {
  if (state.step === 'confirmed') return state;
  if (event.type === 'review' && state.step !== 'processing')
    return { step: 'review', ...event.data };
  if (event.type === 'submit' && (state.step === 'review' || state.step === 'failed'))
    return { ...state, step: 'processing', attempt: event.attempt };
  if (event.type === 'result' && state.step === 'processing' && event.attempt === state.attempt)
    return event.ok
      ? { step: 'confirmed', receipt: event.attempt, total: state.order.total }
      : { step: 'failed', address: state.address, order: state.order };
  return state;
}
export const mockPayment = async (_attempt: string, decline: boolean) => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  return !decline;
};
function useSession(payment: typeof mockPayment) {
  const [state, send] = useReducer(transition, { step: 'address' });
  const shop = useShop(),
    locked = useRef(false);
  function review(address: Address) {
    send({ type: 'review', data: { address, order: selectCart(shop.getState()) } });
  }
  async function submit(decline: boolean) {
    if (locked.current || !('order' in state) || state.step === 'processing') return;
    const current = selectCart(shop.getState());
    if (!current.valid || current.signature !== state.order.signature) return;
    locked.current = true;
    const attempt = 'SL-' + Date.now().toString(36).toUpperCase();
    send({ type: 'submit', attempt });
    const approved = await payment(attempt, decline).catch(() => false);
    const ok = approved && selectCart(shop.getState()).signature === current.signature;
    if (ok) {
      shop.dispatch(cart.clear());
      await shop.flush();
    } else locked.current = false;
    send({ type: 'result', attempt, ok });
  }
  return { state, review, submit };
}
const Context = createContext<ReturnType<typeof useSession> | null>(null);
export function CheckoutProvider({
  children,
  payment = mockPayment,
}: {
  children: ReactNode;
  payment?: typeof mockPayment;
}) {
  const session = useSession(payment);
  return <Context.Provider value={session}>{children}</Context.Provider>;
}
export function useCheckout() {
  const ctx = useContext(Context);
  if (!ctx) throw Error('Checkout provider missing');
  return ctx;
}
