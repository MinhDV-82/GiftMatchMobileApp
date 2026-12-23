import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderWidth, colors, sizing, spacing } from '@/theme';
import { TopAppBar } from '@/components/organisms';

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
  const bottomPad = withBottomTabClearance
    ? insets.bottom + sizing.tabBarHeight + spacing[24]
    : insets.bottom + spacing[16];
  const topPadStyle: ViewStyle = { paddingTop: insets.top };
  const bottomPadStyle: ViewStyle = { paddingBottom: bottomPad };

  if (scroll) {
    return (
      <ScrollView
        style={[styles.canvas, topPadStyle, style]}
        contentContainerStyle={[
          styles.scrollContent,
          bottomPadStyle,
          contentContainerStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.canvas, topPadStyle, bottomPadStyle, style]}>
      {children}
    </View>
  );
}

export interface FormScreenTemplateProps {
  leftSlot?: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  variant?: 'default' | 'auth';
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function FormScreenTemplate({
  leftSlot,
  contentContainerStyle,
  variant = 'default',
  title,
  subtitle,
  onBack,
  rightSlot,
  footer,
  children,
  style,
}: FormScreenTemplateProps) {
  const auth = variant === 'auth';
  const insets = useSafeAreaInsets();
  const topPadStyle: ViewStyle = { paddingTop: insets.top };
  const footerPadStyle: ViewStyle = {
    paddingBottom: auth
      ? insets.bottom + spacing[16]
      : Math.max(insets.bottom, spacing[16]),
  };

  const header = (
    <TopAppBar
      variant={auth ? 'auth' : 'subScreenBack'}
      centerTitle={!!leftSlot}
      leftSlot={leftSlot}
      compact={!!leftSlot}
      style={leftSlot ? styles.compactHeader : undefined}
      title={title}
      subtitle={subtitle}
      onBack={onBack}
      rightSlot={rightSlot}
    />
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.canvas, topPadStyle, style]}
    >
      {!auth && <View style={styles.headerWrap}>{header}</View>}

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={
          auth
            ? [styles.authContent, footerPadStyle]
            : [styles.formContent, contentContainerStyle]
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {auth && header}
        {children}
        {auth && footer && <View style={styles.authFooter}>{footer}</View>}
      </ScrollView>

      {!auth && footer ? (
        <View style={[styles.footerWrap, footerPadStyle]}>{footer}</View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  compactHeader: { paddingTop: spacing[2], paddingBottom: spacing[4] },
  flex1: {
    flex: 1,
  },
  canvas: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  headerWrap: {
    paddingHorizontal: spacing.screenMargin,
  },
  authContent: { flexGrow: 1, paddingHorizontal: spacing[20] },
  authFooter: { marginTop: 'auto', paddingTop: spacing[20], gap: spacing[20] },
  formContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[24],
    gap: spacing[14],
  },
  footerWrap: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
  },
});
