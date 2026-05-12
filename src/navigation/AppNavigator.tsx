import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/OnboardingScreen';
import LevelMapScreen from '../screens/LevelMapScreen';
import GameSessionScreen from '../screens/GameSessionScreen';
import { GameMode } from '../types';
import { Colors } from '../theme/colors';

export type RootStackParamList = {
  Onboarding: undefined;
  LevelMap: undefined;
  GameSession: {
    levelId: number;
    difficulty: 1 | 2 | 3;
    gameMode: GameMode;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

interface AppNavigatorProps {
  initialRoute: keyof RootStackParamList;
}

export default function AppNavigator({ initialRoute }: AppNavigatorProps) {
  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: Colors.backgroundDark },
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="LevelMap" component={LevelMapScreen} />
      <Stack.Screen name="GameSession" component={GameSessionScreen} />
    </Stack.Navigator>
  );
}
