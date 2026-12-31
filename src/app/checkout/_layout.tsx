import { Stack } from 'expo-router';
import { CheckoutProvider } from '@/features/checkout/session';
export default function CheckoutLayout() {
  return (
    <CheckoutProvider>
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerBackTitle: '' }}>
        <Stack.Screen name="address" options={{ title: 'Shipping address' }} />
        <Stack.Screen name="summary" options={{ title: 'Order summary' }} />
        <Stack.Screen
          name="confirmation"
          options={{ title: 'Confirmation', headerBackVisible: false, gestureEnabled: false }}
        />
      </Stack>
    </CheckoutProvider>
  );
}
