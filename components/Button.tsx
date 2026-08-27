import { StyleSheet, Text } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, radius, space } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
};

export function Button({ label, onPress, kind = 'primary', disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        kind === 'primary' && styles.primary,
        kind === 'ghost' && styles.ghost,
        kind === 'danger' && styles.danger,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text
        style={[
          styles.label,
          kind === 'primary' && styles.primaryLabel,
          kind === 'ghost' && styles.ghostLabel,
          kind === 'danger' && styles.dangerLabel,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  primary: {
    backgroundColor: colors.brass,
  },
  ghost: {
    backgroundColor: colors.plate,
    borderWidth: 1,
    borderColor: colors.line,
  },
  danger: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
  },
  primaryLabel: {
    color: colors.ink,
  },
  ghostLabel: {
    color: colors.paper,
  },
  dangerLabel: {
    color: colors.danger,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.plate,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    borderColor: colors.brass,
    backgroundColor: '#2A2414',
  },
  chipLabel: {
    color: colors.mute,
    fontSize: 13,
    fontWeight: '600',
  },
  chipLabelSelected: {
    color: colors.brassSoft,
  },
});
