import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { BottomTabBar, MainTabKey } from '@/components';
import { useUi } from '@/context';
import { EventsScreen } from '@/screens/events/EventsScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { RecipientsScreen } from '@/screens/recipients/RecipientsScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { baseStyles } from '@/theme';
import type { MainTabName } from '@/types';

interface MainTabProps {
  route?: {
    params?: {
      tab?: MainTabName;
    };
  };
}

export function MainTabNavigator({ route }: MainTabProps) {
  const [activeTab, setActiveTab] = useState<MainTabKey>(
    route?.params?.tab ?? 'Home',
  );
  const { openGigi } = useUi();
  const fadeVal = useRef(new Animated.Value(1)).current;
  const prevTabRef = useRef<MainTabKey>(activeTab);

  useEffect(() => {
    if (route?.params?.tab) {
      setActiveTab(route.params.tab);
    }
  }, [route?.params]);

  useEffect(() => {
    if (prevTabRef.current === activeTab) {
      return;
    }
    prevTabRef.current = activeTab;
    fadeVal.setValue(0);
    const anim = Animated.timing(fadeVal, {
      toValue: 1,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [activeTab, fadeVal]);

  const fadeStyle = {
    opacity: fadeVal,
  };

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeScreen onSwitchTab={setActiveTab} />;
      case 'Recipients':
        return <RecipientsScreen />;
      case 'Events':
        return <EventsScreen />;
      case 'Discover':
        return <DiscoverScreen onSwitchTab={setActiveTab} />;
    }
  };

  return (
    <View style={baseStyles.screenCanvas}>
      <Animated.View style={[styles.content, fadeStyle]}>
        {renderScreen()}
      </Animated.View>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPressGiGi={() => openGigi()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
