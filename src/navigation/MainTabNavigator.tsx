import React, { useState } from 'react';
import { View } from 'react-native';
import { BottomTabBar, MainTabKey } from '../components';
import {
  DiscoverScreen,
  EventsScreen,
  GiGiModal,
  HomeScreen,
  RecipientsScreen,
} from '../screens';
import { baseStyles } from '../theme';

export function MainTabNavigator() {
  const [activeTab, setActiveTab] = useState<MainTabKey>('Home');
  const [gigiVisible, setGigiVisible] = useState(false);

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
        onPressGiGi={() => setGigiVisible(true)}
      />

      <GiGiModal
        visible={gigiVisible}
        onClose={() => setGigiVisible(false)}
      />
    </View>
  );
}
