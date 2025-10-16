import { Stack } from "expo-router";
import { Provider as PaperProvider } from "react-native-paper";
import { AppProvider } from '../components/AppContext';
import SplashUI from '../components/splash-ui';
import '../global.css';
import React, { useEffect, useState } from 'react';

export default function RootLayout() {
    const [showSplash, setShowSplash] = useState(true);
useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return <SplashUI />;
  }
  return (
    <AppProvider>
      <PaperProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </PaperProvider>
    </AppProvider>
  );
}
