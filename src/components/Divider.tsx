import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { borderWidth, colors, spacing } from '../theme';

export interface DividerProps {
  verticalSpace?: keyof typeof spacing | number;
  style?: StyleProp<ViewStyle>;
}

export function Divider({ verticalSpace = 0, style }: DividerProps) {
  const marginVertical =
    typeof verticalSpace === 'number'
      ? verticalSpace
      : spacing[verticalSpace];

  return <View style={[styles.line, { marginVertical }, style]} />;
}

const styles = StyleSheet.create({
  line: {
    height: borderWidth.hairline,
    width: '100%',
    backgroundColor: colors.borderSubtle,
  },
});
