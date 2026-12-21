import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar, MainTabKey } from '@/components';
import { useUi } from '@/context';
import { EventsScreen } from '@/screens/events/EventsScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { RecipientsScreen } from '@/screens/recipients/RecipientsScreen';
import { DiscoverScreen } from '@/screens/wallet/DiscoverScreen';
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

  useEffect(() => {
    if (route?.params?.tab) {
      setActiveTab(route.params.tab);
    }
  }, [route?.params?.tab]);

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeScreen onSwitchTab={setActiveTab} />;
      case 'Recipients':
        return <RecipientsScreen />;
      case 'Events':
        return <EventsScreen />;
      case 'Discover':
        return <DiscoverScreen />;
    }
  };

  return (
    <View style={baseStyles.screenCanvas}>
      {renderScreen()}

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onPressGiGi={() => openGigi()}
      />
    </View>
  );
}
