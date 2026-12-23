import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { BottomTabBar, MainTabKey } from '@/components';
import { useUi } from '@/context';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { EventsScreen } from '@/screens/events/EventsScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { RecipientsScreen } from '@/screens/recipients/RecipientsScreen';
import { baseStyles } from '@/theme';
import type { MainTabName } from '@/types';

const TAB_ORDER: readonly MainTabKey[] = [
  'Home',
  'Recipients',
  'Events',
  'Discover',
];

interface MainTabProps {
  route?: {
    params?: {
      tab?: MainTabName;
    };
  };
}

export function MainTabNavigator({ route }: MainTabProps) {
  const initTab: MainTabKey = route?.params?.tab ?? 'Home';
  const [activeTab, setActiveTab] = useState<MainTabKey>(initTab);
  const [mounted, setMounted] = useState<Record<MainTabKey, boolean>>({
    Home: initTab === 'Home',
    Recipients: initTab === 'Recipients',
    Events: initTab === 'Events',
    Discover: initTab === 'Discover',
  });
  const { openGigi } = useUi();

  const fadeVal = useRef(new Animated.Value(1)).current;
  const shiftVal = useRef(new Animated.Value(0)).current;
  const prevTabRef = useRef<MainTabKey>(initTab);

  const handleSelectTab = (next: MainTabKey) => {
    setMounted(prev => (prev[next] ? prev : { ...prev, [next]: true }));
    setActiveTab(next);
  };

  useEffect(() => {
    const next = route?.params?.tab;
    if (next) {
      setMounted(prev => (prev[next] ? prev : { ...prev, [next]: true }));
      setActiveTab(next);
    }
  }, [route?.params?.tab]);

  useEffect(() => {
    if (prevTabRef.current === activeTab) {
      return;
    }
    const prevIdx = TAB_ORDER.indexOf(prevTabRef.current);
    const nextIdx = TAB_ORDER.indexOf(activeTab);
    const dir = nextIdx >= prevIdx ? 1 : -1;
    prevTabRef.current = activeTab;

    fadeVal.setValue(0.35);
    shiftVal.setValue(dir * 10);

    const anim = Animated.parallel([
      Animated.timing(fadeVal, {
        toValue: 1,
        duration: 170,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(shiftVal, {
        toValue: 0,
        duration: 170,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => {
      anim.stop();
    };
  }, [activeTab, fadeVal, shiftVal]);

  const animStyle = {
    opacity: fadeVal,
    transform: [{ translateX: shiftVal }],
  };

  return (
    <View style={baseStyles.screenCanvas}>
      <Animated.View style={[styles.content, animStyle]}>
        {mounted.Home ? (
          <View
            style={[
              styles.tabPane,
              activeTab !== 'Home' ? styles.hiddenPane : undefined,
            ]}
          >
            <HomeScreen onSwitchTab={handleSelectTab} />
          </View>
        ) : null}

        {mounted.Recipients ? (
          <View
            style={[
              styles.tabPane,
              activeTab !== 'Recipients' ? styles.hiddenPane : undefined,
            ]}
          >
            <RecipientsScreen />
          </View>
        ) : null}

        {mounted.Events ? (
          <View
            style={[
              styles.tabPane,
              activeTab !== 'Events' ? styles.hiddenPane : undefined,
            ]}
          >
            <EventsScreen />
          </View>
        ) : null}

        {mounted.Discover ? (
          <View
            style={[
              styles.tabPane,
              activeTab !== 'Discover' ? styles.hiddenPane : undefined,
            ]}
          >
            <DiscoverScreen onSwitchTab={handleSelectTab} />
          </View>
        ) : null}
      </Animated.View>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onPressGiGi={() => openGigi()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  tabPane: {
    flex: 1,
  },
  hiddenPane: {
    display: 'none',
  },
});
