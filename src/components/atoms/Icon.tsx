import React from 'react';
import { SvgXml } from 'react-native-svg';
import {
  Icon2DName,
  icon2dSvgs,
  UIconName,
  uiIcons,
} from '@/assets/icons/iconSvgs';
import {
  colors,
  ColorToken,
  icon2dSize,
  Icon2DSizeKey,
  iconSize,
  IconSizeKey,
} from '@/theme';

export interface IconProps {
  name: UIconName;
  size?: IconSizeKey | number;
  color?: ColorToken | string;
}

export interface Icon2DProps {
  name: Icon2DName;
  size?: Icon2DSizeKey | number;
}

function getColorVal(val?: ColorToken | string): string | undefined {
  if (!val) {
    return undefined;
  }
  if (val in colors) {
    const found = colors[val as ColorToken];
    if (typeof found === 'string') {
      return found;
    }
  }
  return val;
}

function tintSvg(xml: string, hex: string): string {
  return xml
    .replace(/#23272D/gi, hex)
    .replace(/#EF6B5B/gi, hex);
}

export function Icon({ name, size = 'md', color }: IconProps) {
  const sz = typeof size === 'number' ? size : iconSize[size];
  const hex = getColorVal(color);
  const raw = uiIcons[name];
  const xml = hex && name !== 'google' ? tintSvg(raw, hex) : raw;

  return <SvgXml xml={xml} width={sz} height={sz} />;
}

export function Icon2D({ name, size = 'mdPlus' }: Icon2DProps) {
  const sz = typeof size === 'number' ? size : icon2dSize[size];
  return <SvgXml xml={icon2dSvgs[name]} width={sz} height={sz} />;
}
