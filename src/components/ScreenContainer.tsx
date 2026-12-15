import React from 'react';
import {
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, sizing, spacing } from '../theme';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  withBottomTabClearance?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  scroll = false,
  withBottomTabClearance = true,
  style,
  contentContainerStyle,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const bottomClearance = withBottomTabClearance
    ? insets.bottom + sizing.tabBarHeight + spacing[24]
    : insets.bottom + spacing[16];

  if (scroll) {
    return (
      <ScrollView
        style={[styles.canvas, { paddingTop: insets.top }, style]}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: bottomClearance },
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View
      style={[
        styles.canvas,
        {
          paddingTop: insets.top,
          paddingBottom: bottomClearance,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
});
