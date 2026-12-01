import '@/global.css';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { useFonts } from "expo-font";
import { Redirect, SplashScreen, Stack, useSegments } from "expo-router";
import { useEffect } from "react";
import { View } from 'react-native';

export const unstable_settings = {
  anchor: "(tabs)",
};

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();

  if (!isLoaded) {
    return <View className="flex-1 bg-background" />;
  }

  const inProtectedRoute =
    segments[0] === '(tabs)' || segments[0] === 'subscriptions';

  if (!isSignedIn && inProtectedRoute) {
    return <Redirect href="/(auth)/signIn" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
  'sans-regular': require('../assets/fonts/PlusJakartaSans-Regular.ttf'),
  'sans-bold': require('../assets/fonts/PlusJakartaSans-Bold.ttf'),
  'sans-medium': require('../assets/fonts/PlusJakartaSans-Medium.ttf'),
  'sans-semibold': require('../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
  'sans-extrabold': require('../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  'sans-light': require('../assets/fonts/PlusJakartaSans-Light.ttf')
  });

  useEffect(() => {
    if(fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError])

  if (!fontsLoaded && !fontError) return null;

  if (!publishableKey) {
    throw new Error('Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY');
  }

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootNavigator />
    </ClerkProvider>
  );
}
