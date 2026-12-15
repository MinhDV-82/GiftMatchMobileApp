import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { tabIconSvgs } from '../assets/icons/tabIcons';
import {
  borderWidth,
  colors,
  radius,
  shadows,
  sizing,
  spacing,
} from '../theme';
import { AppText } from './AppText';

export type MainTabKey = 'Home' | 'Recipients' | 'Events' | 'Discover';

export interface BottomTabItem {
  key: MainTabKey;
  label: string;
}

export const MAIN_TABS: readonly BottomTabItem[] = [
  { key: 'Home', label: 'Trang chủ' },
  { key: 'Recipients', label: 'Người thân' },
  { key: 'Events', label: 'Lịch nhắc' },
  { key: 'Discover', label: 'Tiện ích' },
] as const;

export interface BottomTabBarProps {
  activeTab: MainTabKey;
  onSelectTab: (tab: MainTabKey) => void;
  onPressGiGi: () => void;
}

const TAB_SVG_MAP: Record<
  MainTabKey,
  { active: string; inactive: string }
> = {
  Home: {
    active: tabIconSvgs.homeActive,
    inactive: tabIconSvgs.homeInactive,
  },
  Recipients: {
    active: tabIconSvgs.recipientsActive,
    inactive: tabIconSvgs.recipientsInactive,
  },
  Events: {
    active: tabIconSvgs.eventsActive,
    inactive: tabIconSvgs.eventsInactive,
  },
  Discover: {
    active: tabIconSvgs.discoverActive,
    inactive: tabIconSvgs.discoverInactive,
  },
};

/**
 * Center-Notch GiGi AI Bottom Navigation Bar (Design System v4.0 — Section 05)
 * Uses exact Figma SVG vectors for the curved notch bar, 4 tab icons, and GiGi sparkle FAB.
 */
export function BottomTabBar({
  activeTab,
  onSelectTab,
  onPressGiGi,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, spacing[12]);

  const leftTabs = MAIN_TABS.slice(0, 2);
  const rightTabs = MAIN_TABS.slice(2, 4);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: bottomOffset }]}
    >
      <View style={styles.barContainer}>
        {/* Curved Center-Notch SVG Background */}
        <View pointerEvents="none" style={styles.notchBgLayer}>
          <SvgXml
            xml={tabIconSvgs.notchBg}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
          />
        </View>

        {/* Tab Items Row */}
        <View style={styles.tabRow}>
          <View style={styles.tabGroup}>
            {leftTabs.map(tab => (
              <TabButton
                key={tab.key}
                tab={tab}
                active={activeTab === tab.key}
                onPress={() => onSelectTab(tab.key)}
              />
            ))}
          </View>

          <View style={styles.centerSpacer} />

          <View style={styles.tabGroup}>
            {rightTabs.map(tab => (
              <TabButton
                key={tab.key}
                tab={tab}
                active={activeTab === tab.key}
                onPress={() => onSelectTab(tab.key)}
              />
            ))}
          </View>
        </View>

        {/* Center GiGi AI FAB (52x52) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mở trợ lý GiGi AI"
          onPress={onPressGiGi}
          style={({ pressed }) => [
            styles.fabButton,
            pressed ? styles.fabPressed : undefined,
          ]}
        >
          <SvgXml
            xml={tabIconSvgs.gigiSparkle}
            width={sizing.iconFab}
            height={sizing.iconFab}
          />
        </Pressable>
      </View>
    </View>
  );
}

function TabButton({
  tab,
  active,
  onPress,
}: {
  tab: BottomTabItem;
  active: boolean;
  onPress: () => void;
}) {
  const labelColor = active ? colors.coral750 : colors.textSecondary;
  const iconXml = active
    ? TAB_SVG_MAP[tab.key].active
    : TAB_SVG_MAP[tab.key].inactive;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tabItem,
        pressed ? styles.tabPressed : undefined,
      ]}
    >
      <SvgXml xml={iconXml} width={sizing.iconTab} height={sizing.iconTab} />
      <AppText
        variant={active ? 'tabLabelActive' : 'tabLabel'}
        color={labelColor}
        numberOfLines={1}
      >
        {tab.label}
      </AppText>
    </Pressable>
  );
}

const BAR_HEIGHT = sizing.tabBarHeight + sizing.tabBarNotchPaddingTop;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.screenMargin,
    right: spacing.screenMargin,
    alignItems: 'center',
  },
  barContainer: {
    width: '100%',
    maxWidth: 380,
    height: BAR_HEIGHT,
    paddingTop: sizing.tabBarNotchPaddingTop,
    position: 'relative',
    ...shadows.notchNav,
  },
  notchBgLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  tabRow: {
    height: sizing.tabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[10],
  },
  tabGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  centerSpacer: {
    width: sizing.fabSize + 12,
  },
  tabItem: {
    width: 62,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: radius.md,
  },
  tabPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.95 }],
  },
  fabButton: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: sizing.fabSize,
    height: sizing.fabSize,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    borderWidth: borderWidth.focus,
    borderColor: colors.iconOnBrand,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fabGlow,
  },
  fabPressed: {
    backgroundColor: colors.primaryPressed,
    transform: [{ scale: 0.94 }],
  },
});
