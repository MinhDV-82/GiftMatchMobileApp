import React from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { borderWidth, colors, radius } from '../theme';
import { AppText } from './AppText';

export interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name, uri, size = 40, style }: AvatarProps) {
  const dimensions = {
    width: size,
    height: size,
    borderRadius: radius.pill,
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.image, dimensions]}
        accessibilityLabel={name}
      />
    );
  }

  return (
    <View style={[styles.fallback, dimensions, style]}>
      <AppText variant={size >= 48 ? 'titleNav' : 'caption'} color="coral750">
        {getInitials(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  fallback: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
