import { Text, View } from 'react-native';

export default function AuthBrand() {
  return (
    <View className="auth-logo-wrap">
      <View className="auth-logo-mark">
        <Text className="auth-logo-mark-text">R</Text>
      </View>
      <View>
        <Text className="auth-wordmark">Recurly</Text>
        <Text className="auth-wordmark-sub">SMART BILLING</Text>
      </View>
    </View>
  );
}
