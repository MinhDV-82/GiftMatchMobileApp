import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AuthProvider, ThemeProvider, UiProvider } from '@/context';
import { RootNavigator } from '@/navigation';
import { store } from '@/store';

function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <StatusBar barStyle="dark-content" />
        <AuthProvider>
          <ThemeProvider>
            <UiProvider>
              <RootNavigator />
            </UiProvider>
          </ThemeProvider>
        </AuthProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

export default App;
