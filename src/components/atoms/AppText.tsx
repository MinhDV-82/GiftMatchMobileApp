import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import {
  colors,
  ColorToken,
  tabularNums as tabularNumsStyle,
  typography,
  TypographyVariant,
} from '@/theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorToken | string;
  tabularNums?: boolean;
  align?: TextStyle['textAlign'];
}

function resolveColor(val: ColorToken | string): string {
  if (val in colors) {
    const found = colors[val as ColorToken];
    if (typeof found === 'string') {
      return found;
    }
  }
  return val;
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  tabularNums = false,
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const txtStyle: TextStyle = {
    color: resolveColor(color),
    ...(align ? { textAlign: align } : undefined),
  };

  return (
    <Text
      style={[
        typography[variant],
        txtStyle,
        tabularNums ? tabularNumsStyle : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
