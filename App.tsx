import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MainTabNavigator } from './src/navigation/MainTabNavigator';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <MainTabNavigator />
    </SafeAreaProvider>
  );
}

export default App;
