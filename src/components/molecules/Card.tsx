import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  componentTokens,
  shadows,
  spacing,
} from '@/theme';

export interface CardProps extends ViewProps {
  muted?: boolean;
  subtle?: boolean;
  elevated?: boolean;
  padding?: keyof typeof spacing | number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  muted = false,
  subtle = false,
  elevated = true,
  padding = 'cardPad',
  onPress,
  style,
  children,
  ...rest
}: CardProps) {
  const padVal = typeof padding === 'number' ? padding : spacing[padding];
  const padStyle: ViewStyle = { padding: padVal };
  const bgStyle = muted
    ? styles.muted
    : subtle
    ? styles.subtle
    : styles.surface;

  const boxStyle: StyleProp<ViewStyle> = [
    styles.base,
    bgStyle,
    elevated && !muted && !subtle ? shadows.card : undefined,
    padStyle,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          boxStyle,
          pressed ? styles.pressed : undefined,
        ]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={boxStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: componentTokens.card.radius,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.card.border,
  },
  surface: {
    backgroundColor: componentTokens.card.bg,
  },
  subtle: {
    backgroundColor: colors.surfaceSubtle,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.95,
  },
});
