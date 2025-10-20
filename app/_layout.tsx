// app/_layout.tsx hoặc RootLayout.tsx
import { Stack } from "expo-router";
import { Provider as PaperProvider } from "react-native-paper";
import { AppProvider } from '../components/AppContext';
import SplashUI from '../components/splash-ui';
import '../global.css';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  // KHÔNG cần setTimeout ở đây nữa – SplashUI sẽ gọi onFinish()
  return (
    <AppProvider>
      <PaperProvider>
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
          {showSplash && (
            <SplashUI onFinish={() => setShowSplash(false)} />
          )}
        </View>
      </PaperProvider>
    </AppProvider>
  );
}
