import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { UserProfileProvider, useUserProfile } from './src/context/UserProfileContext';
import { initImageCache } from './src/services/ImageService';
import { Colors } from './src/theme/colors';

function AppContent() {
  const { profile, isLoading } = useUserProfile();

  useEffect(() => {
    initImageCache();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const initialRoute = profile ? 'LevelMap' : 'Onboarding';

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <AppNavigator initialRoute={initialRoute} />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <UserProfileProvider>
      <AppContent />
    </UserProfileProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
