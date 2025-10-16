import { Stack } from "expo-router";
import { Provider as PaperProvider } from "react-native-paper";
import { AppProvider } from '../components/AppContext';
import '../global.css';

export default function RootLayout() {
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
