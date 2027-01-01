import Animated, { ZoomIn, useReducedMotion } from 'react-native-reanimated';
import { View, Text } from 'react-native';
import { useAppSelector } from '@/store';
import { selectCart } from '@/features/cart/model';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { colors } from '@/shared/theme';

const tabs = [
  ['index', 'Products', 'grid-outline'],
  ['cart', 'Cart', 'bag-outline'],
  ['favourites', 'Favourites', 'heart-outline'],
] as const;
export default function TabLayout() {
  const reduced = useReducedMotion();
  const count = useAppSelector((s) => selectCart(s).count);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerShadowVisible: false,
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,

            headerShown: name !== 'index',
            tabBarAccessibilityLabel:
              name === 'cart' && count
                ? 'Cart, ' + count + (count === 1 ? ' item' : ' items')
                : title,
            tabBarIcon: ({ color, size }) => (
              <View aria-hidden importantForAccessibility="no-hide-descendants">
                <Ionicons
                  aria-hidden
                  accessible={false}
                  importantForAccessibility="no"
                  name={icon}
                  color={color}
                  size={size}
                />
                {name === 'cart' && count > 0 && (
                  <Animated.View
                    key={count}
                    entering={reduced ? undefined : ZoomIn.duration(150)}
                    style={{
                      position: 'absolute',
                      top: -5,
                      right: -12,
                      paddingHorizontal: 4,
                      minWidth: 18,
                      height: 18,
                      borderRadius: 9,
                      backgroundColor: colors.primary,
                    }}
                  >
                    <Text
                      style={{
                        color: 'white',
                        textAlign: 'center',
                        fontSize: 12,
                        fontWeight: '700',
                      }}
                    >
                      {count}
                    </Text>
                  </Animated.View>
                )}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
