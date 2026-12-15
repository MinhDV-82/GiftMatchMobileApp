import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import {
  colors,
  ColorToken,
  tabularNums as tabularNumsStyle,
  typography,
  TypographyVariant,
} from '../theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ColorToken | string;
  tabularNums?: boolean;
  align?: TextStyle['textAlign'];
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
  const resolvedColor =
    color in colors ? colors[color as ColorToken] : color;

  return (
    <Text
      style={[
        typography[variant],
        { color: resolvedColor as string },
        align ? { textAlign: align } : undefined,
        tabularNums ? tabularNumsStyle : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
