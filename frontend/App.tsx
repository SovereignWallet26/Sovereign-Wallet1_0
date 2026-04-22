import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';

import WelcomeScreen from './src/screens/WelcomeScreen';
import CreateAccountScreen from './src/screens/CreateAccountScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import LendBorrowScreen from './src/screens/LendBorrowScreen';
import SwapScreen from './src/screens/SwapScreen';
import SettingsScreen from './src/screens/SettingsScreen';

import useStore from './src/store/useStore';
import type { RootStackParamList } from './src/navigation/types';

void SplashScreen.preventAutoHideAsync();

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const { isInitialized, initializeApp } = useStore();

  useEffect(() => {
    async function prepare() {
      try {
        await initializeApp();
      } catch (error) {
        console.warn(error);
      } finally {
        await SplashScreen.hideAsync();
      }
    }

    void prepare();
  }, [initializeApp]);

  if (!isInitialized) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: '#0F0F23' },
          }}
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="LendBorrow" component={LendBorrowScreen} />
          <Stack.Screen name="Swap" component={SwapScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </Stack.Navigator>
        <StatusBar style="light" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
