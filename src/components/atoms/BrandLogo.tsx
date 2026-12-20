import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { brandLogoMarkSvg } from '@/assets/icons/brandSvgs';
import { spacing } from '@/theme';
import { AppText } from './AppText';

export type BrandLogoVariant = 'mark' | 'horizontal' | 'stacked';
export type BrandLogoSize = 'sm' | 'md' | 'lg';

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  showTagline?: boolean;
  style?: StyleProp<ViewStyle>;
}

const MARK_PX: Record<BrandLogoSize, number> = {
  sm: 36,
  md: 48,
  lg: 72,
};

export function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  showTagline = false,
  style,
}: BrandLogoProps) {
  const px = MARK_PX[size];

  if (variant === 'mark') {
    return (
      <View style={[styles.markBox, style]}>
        <SvgXml xml={brandLogoMarkSvg} width={px} height={px} />
      </View>
    );
  }

  const titleVariant =
    size === 'lg' ? 'h1Screen' : size === 'sm' ? 'titleCard' : 'h2Section';

  if (variant === 'stacked') {
    return (
      <View style={[styles.stackedBox, style]}>
        <SvgXml xml={brandLogoMarkSvg} width={px} height={px} />
        <View style={styles.stackedText}>
          <AppText variant={titleVariant} color="textPrimary">
            GiftMatch
          </AppText>
          {showTagline ? (
            <AppText variant="bodyCompact" color="textSecondary">
              Gợi ý quà tinh tế
            </AppText>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.rowBox, style]}>
      <SvgXml xml={brandLogoMarkSvg} width={px} height={px} />
      <View style={styles.rowText}>
        <AppText variant={titleVariant} color="textPrimary">
          GiftMatch
        </AppText>
        {showTagline ? (
          <AppText variant="caption" color="textSecondary">
            Chọn quà tinh tế cùng GiGi
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  markBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  rowText: {
    gap: spacing[2],
  },
  stackedBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[12],
  },
  stackedText: {
    alignItems: 'center',
    gap: spacing[4],
  },
});
