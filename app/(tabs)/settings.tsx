import { useAuth, useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { styled } from "nativewind";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";

const SafeAreaView =  styled(RNSafeAreaView);

const Settings = () => {
  const { signOut } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    router.replace('/(auth)/signIn');
  };

  return (
    <SafeAreaView className="flex-1 bg-background p-5" edges={["top"]}>
      <Text className="mt-2 text-3xl font-sans-bold text-primary">Settings</Text>
      <View className="mt-6 rounded-3xl border border-border bg-card p-5">
        <Text className="text-xs font-sans-semibold uppercase tracking-[1px] text-muted-foreground">Account</Text>
        <Text className="mt-2 text-lg font-sans-bold text-primary">
          {user?.fullName || user?.primaryEmailAddress?.emailAddress || "Recurly member"}
        </Text>
        {user?.primaryEmailAddress?.emailAddress ? (
          <Text className="mt-1 text-sm font-sans-medium text-muted-foreground">
            {user.primaryEmailAddress.emailAddress}
          </Text>
        ) : null}
      </View>
      <Pressable
        className="mt-5 flex-row items-center justify-center gap-2 rounded-2xl bg-primary py-4"
        onPress={handleSignOut}
        disabled={isSigningOut}
      >
        {isSigningOut ? (
          <ActivityIndicator color="#fff9e3" />
        ) : (
          <>
            <Ionicons name="log-out-outline" size={20} color="#fff9e3" />
            <Text className="font-sans-bold text-background">Sign out</Text>
          </>
        )}
      </Pressable>
    </SafeAreaView>
  )
}

export default Settings