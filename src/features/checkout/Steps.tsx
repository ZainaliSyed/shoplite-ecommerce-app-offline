import { Text, View } from 'react-native';
import { colors } from '@/shared/theme';
import { s } from '@/shared/ui/shop';
import Ionicons from '@expo/vector-icons/Ionicons';
export function Steps({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View style={s.row}>
      {['Address', 'Review', 'Success'].map((title, i) => {
        const current = i + 1 === step,
          done = i < step - 1 || step === 3;
        return (
          <View key={title} style={{ flex: 1, alignItems: 'center', gap: 5 }}>
            <View
              style={{
                height: 3,
                backgroundColor: done ? '#157F3D' : current ? colors.primary : colors.border,
                borderRadius: 4,
                width: '100%',
              }}
            />
            <Text
              accessibilityState={{ selected: current }}
              style={[
                s.sub,
                {
                  fontWeight: '600',
                  color: done ? '#157F3D' : current ? colors.primary : colors.muted,
                },
              ]}
            >
              {done ? (
                <Ionicons
                  aria-hidden
                  accessible={false}
                  importantForAccessibility="no"
                  name="checkmark-circle"
                  size={15}
                />
              ) : (
                i + 1
              )}{' '}
              {title}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
