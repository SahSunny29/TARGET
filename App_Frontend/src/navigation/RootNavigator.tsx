import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { Login1Screen } from '../screens/Login1Screen';
import { Login2Screen } from '../screens/Login2Screen';
import { HomeScreen } from '../screens/HomeScreen';
import { QRScannerScreen } from '../screens/QRScannerScreen';
import { HouseScreen } from '../screens/HouseScreen';
import { CamScreen } from '../screens/CamScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login1"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#F8F9FF' },
      }}
    >
      <Stack.Screen
        name="Login1"
        component={Login1Screen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen
        name="Login2"
        component={Login2Screen}
        options={{ animation: 'fade_from_bottom' }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen
        name="QRScanner"
        component={QRScannerScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="House"
        component={HouseScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Cam"
        component={CamScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
    </Stack.Navigator>
  );
};
