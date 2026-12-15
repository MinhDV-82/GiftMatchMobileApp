import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import { borderWidth, colors, radius, shadows, spacing } from '../theme';

export interface CardProps extends ViewProps {
  muted?: boolean;
  elevated?: boolean;
  padding?: keyof typeof spacing | number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Card({
  muted = false,
  elevated = true,
  padding = 'cardPad',
  onPress,
  style,
  children,
  ...rest
}: CardProps) {
  const resolvedPadding =
    typeof padding === 'number' ? padding : spacing[padding];

  const cardStyle: StyleProp<ViewStyle> = [
    styles.base,
    muted ? styles.muted : styles.surface,
    elevated && !muted ? shadows.card : undefined,
    { padding: resolvedPadding },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          cardStyle,
          pressed ? styles.pressed : undefined,
        ]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  surface: {
    backgroundColor: colors.surface,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.95,
  },
});
