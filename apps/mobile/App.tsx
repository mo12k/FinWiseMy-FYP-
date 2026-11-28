import React from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ToastProvider} from './src/components';
import {DemoStoreProvider} from './src/demo/DemoStore';
import {RootNavigator} from './src/navigation/RootNavigator';
import {navigationTheme} from './src/theme/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <DemoStoreProvider>
        <NavigationContainer theme={navigationTheme}>
          <StatusBar barStyle="dark-content" />
          <ToastProvider>
            <RootNavigator />
          </ToastProvider>
        </NavigationContainer>
      </DemoStoreProvider>
    </SafeAreaProvider>
  );
}
