import { Karla_400Regular, Karla_500Medium, Karla_700Bold, useFonts } from '@expo-google-fonts/karla';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '../components/Overlays';
import { StoreProvider } from '../state/store';
import { C } from '../theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Karla_400Regular, Karla_500Medium, Karla_700Bold });
  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.page } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
        </ToastProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
