import React, { useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar, MainTabKey } from '@/components';
import { useUi } from '@/context';
import { EventsScreen } from '@/screens/events/EventsScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { RecipientsScreen } from '@/screens/recipients/RecipientsScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { baseStyles } from '@/theme';

export function MainTabNavigator() {
  const [activeTab, setActiveTab] = useState<MainTabKey>('Home');
  const { openGigi } = useUi();

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeScreen />;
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
