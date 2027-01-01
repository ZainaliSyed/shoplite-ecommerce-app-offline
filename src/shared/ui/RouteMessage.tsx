import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { Link, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '@/shared/theme';

type Props = { title: string; body: string; action?: string; href?: Href };
export function RouteMessage({ title, body, action = 'Browse products', href = '/' }: Props) {
  const reduced = useReducedMotion();
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Animated.View
        entering={reduced ? undefined : FadeInDown.duration(300)}
        style={{ backgroundColor: '#E0E9FF', padding: 22, borderRadius: 48 }}
      >
        <Ionicons
          aria-hidden
          accessible={false}
          importantForAccessibility="no"
          name={
            title.includes('cart')
              ? 'bag-outline'
              : title.includes('favourites')
                ? 'heart-outline'
                : 'cube-outline'
          }
          size={42}
          color={colors.primary}
        />
      </Animated.View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
      <Link href={href} accessibilityLabel={action} style={styles.link}>
        {action}
      </Link>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 14 },
  title: { color: colors.ink, fontSize: 25, fontWeight: '700', textAlign: 'center' },
  body: { color: colors.muted, fontSize: 16, lineHeight: 24, maxWidth: 460, textAlign: 'center' },
  link: {
    backgroundColor: colors.primary,
    color: colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
