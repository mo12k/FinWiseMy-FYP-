import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ToastProvider} from './src/components';
import {AppStoreProvider} from './src/store/AppStore';
import {RootNavigator} from './src/navigation/RootNavigator';
import {navigationTheme} from './src/theme/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar barStyle="dark-content" />
          <ToastProvider>
            <RootNavigator />
          </ToastProvider>
        </NavigationContainer>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
