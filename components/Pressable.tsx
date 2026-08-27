import { useState, type ComponentProps } from 'react';
import {
  Platform,
  Pressable as RNPressable,
  View,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type WebMouseEvent = {
  preventDefault?: () => void;
  stopPropagation?: () => void;
  key?: string;
};

/**
 * RN-web Pressable routes presses through PressResponder. That path
 * preventDefault's pointerdown, so a normal browser click never becomes
 * onPress. On web, bind the real DOM click on a View instead. Native
 * keeps Pressable so phone taps stay the same.
 */
export function Pressable({
  accessibilityLabel,
  accessibilityRole,
  accessibilityState,
  children,
  disabled,
  onPress,
  style,
  ...rest
}: PressableProps) {
  if (Platform.OS !== 'web') {
    return (
      <RNPressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
        accessibilityState={accessibilityState}
        disabled={disabled}
        onPress={onPress}
        style={style}
        {...rest}>
        {children}
      </RNPressable>
    );
  }

  return (
    <WebClickable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPress={onPress}
      style={style}
      {...rest}>
      {children}
    </WebClickable>
  );
}

function WebClickable({
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  children,
  disabled,
  onPress,
  style,
  ...rest
}: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const state = { pressed } as never;
  const resolvedStyle = typeof style === 'function' ? style(state) : style;

  const fire = (event: WebMouseEvent) => {
    if (disabled || !onPress) return;
    event.preventDefault?.();
    event.stopPropagation?.();
    onPress(event as GestureResponderEvent);
  };

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      style={[
        {
          cursor: disabled ? 'default' : 'pointer',
          touchAction: 'manipulation',
        } as ViewStyle,
        resolvedStyle as StyleProp<ViewStyle>,
      ]}
      {...(rest as ComponentProps<typeof View>)}
      {...({
        role: accessibilityRole ?? 'button',
        tabIndex: disabled ? -1 : 0,
        onClick: fire,
        onPointerDown: () => {
          if (!disabled) setPressed(true);
        },
        onPointerUp: () => setPressed(false),
        onPointerCancel: () => setPressed(false),
        onPointerLeave: () => setPressed(false),
        onKeyDown: (event: WebMouseEvent) => {
          if (event.key === 'Enter' || event.key === ' ') fire(event);
        },
      } as ComponentProps<typeof View>)}>
      {typeof children === 'function' ? children(state) : children}
    </View>
  );
}
