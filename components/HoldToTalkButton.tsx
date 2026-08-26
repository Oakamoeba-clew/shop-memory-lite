import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

import { colors } from '@/constants/theme';

type Props = {
  listening: boolean;
  disabled?: boolean;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  label: string;
};

export function HoldToTalkButton({ listening, disabled, onHoldStart, onHoldEnd, label }: Props) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = listening
      ? withRepeat(withTiming(1.08, { duration: 700 }), -1, true)
      : withTiming(1, { duration: 180 });
  }, [listening, pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: listening ? 1 : 0.35,
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.ring, ringStyle]} />
      <Pressable
        disabled={disabled}
        onPressIn={onHoldStart}
        onPressOut={onHoldEnd}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.button,
          listening && styles.listening,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}>
        <View style={styles.dot} />
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 196,
    height: 196,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  ring: {
    position: 'absolute',
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 2,
    borderColor: colors.brass,
  },
  button: {
    width: 168,
    height: 168,
    borderRadius: 84,
    backgroundColor: colors.plate,
    borderWidth: 2,
    borderColor: colors.brass,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  listening: {
    backgroundColor: '#3A2C0E',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.rust,
  },
  label: {
    color: colors.paper,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
