import AuthBrand from '@/components/AuthBrand';
import { useAuth, useSignUp } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [validationError, setValidationError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const isFetching = fetchStatus === 'fetching';

  const validate = () => {
    if (!email.trim()) return 'Enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
    if (password.length < 8) return 'Use at least 8 characters for your password.';
    if (password !== confirmPassword) return 'The passwords do not match.';
    return '';
  };

  const handleSubmit = async () => {
    const validation = validate();
    if (validation) {
      setValidationError(validation);
      return;
    }
    setValidationError('');
    setGeneralError('');

    const result = await signUp.password({
      emailAddress: email.trim(),
      password,
    });
    if (result.error) {
      setGeneralError(result.error.message || 'We could not create your account.');
      return;
    }
    const sent = await signUp.verifications.sendEmailCode();
    if (sent.error) {
      setGeneralError(sent.error.message || 'Unable to send the verification code.');
    }
  };

  const handleVerify = async () => {
    if (!/^\d{6}$/.test(code)) {
      setValidationError('Enter the 6-digit verification code.');
      return;
    }
    setValidationError('');
    setGeneralError('');
    const result = await signUp.verifications.verifyEmailCode({ code });
    if (result.error) {
      setGeneralError(result.error.message || 'That verification code was not accepted.');
      return;
    }
    if (signUp.status === 'complete') {
      const finalized = await signUp.finalize({
        navigate: () => router.replace('/(tabs)'),
      });
      if (finalized.error) setGeneralError(finalized.error.message || 'Unable to finish creating your account.');
    }
  };

  if (isSignedIn || signUp.status === 'complete') return null;

  const isVerifying =
    signUp.status === 'missing_requirements' &&
    signUp.unverifiedFields.includes('email_address') &&
    signUp.missingFields.length === 0;

  return (
    <SafeAreaView className="auth-safe-area" edges={['top', 'bottom']}>
      <KeyboardAvoidingView className="auth-screen" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView className="auth-scroll" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View className="auth-content">
            <View className="auth-brand-block">
              <AuthBrand />
            </View>

            <View className="mt-10 items-center">
              <Text className="auth-title">{isVerifying ? 'Check your email' : 'Create account'}</Text>
              <Text className="auth-subtitle">
                {isVerifying
                  ? `Enter the 6-digit code sent to ${email}.`
                  : 'Start tracking every subscription with confidence'}
              </Text>
            </View>

            <View className="auth-card">
              <View className="auth-form">
                {isVerifying ? (
                  <>
                    <View className="auth-field">
                      <Text className="auth-label">Verification code</Text>
                      <TextInput
                        className={`auth-input ${validationError ? 'auth-input-error' : ''}`}
                        value={code}
                        onChangeText={setCode}
                        placeholder="000000"
                        placeholderTextColor="#08112680"
                        keyboardType="number-pad"
                        maxLength={6}
                        textContentType="oneTimeCode"
                      />
                      {errors.fields.code ? <Text className="auth-error">{errors.fields.code.message}</Text> : null}
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={handleVerify} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Verify account</Text>}
                    </Pressable>
                    <Pressable
                      className="auth-secondary-button"
                      onPress={async () => {
                        setGeneralError('');
                        const sent = await signUp.verifications.sendEmailCode();
                        if (sent.error) setGeneralError(sent.error.message || 'Unable to resend the code.');
                      }}
                      disabled={isFetching}
                    >
                      <Text className="auth-secondary-button-text">Send a new code</Text>
                    </Pressable>
                    <Pressable className="auth-secondary-button" onPress={() => signUp.reset()}>
                      <Text className="auth-secondary-button-text">Use a different email</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <View className="auth-field">
                      <Text className="auth-label">Email</Text>
                      <TextInput
                        className={`auth-input ${validationError ? 'auth-input-error' : ''}`}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Enter your email"
                        placeholderTextColor="#08112680"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType="emailAddress"
                      />
                      {errors.fields.emailAddress ? <Text className="auth-error">{errors.fields.emailAddress.message}</Text> : null}
                    </View>
                    <View className="auth-field">
                      <Text className="auth-label">Password</Text>
                      <View className="relative justify-center">
                        <TextInput
                          className={`auth-input pr-12 ${validationError ? 'auth-input-error' : ''}`}
                          value={password}
                          onChangeText={setPassword}
                          placeholder="Create a password"
                          placeholderTextColor="#08112680"
                          secureTextEntry={!showPassword}
                          textContentType="newPassword"
                        />
                        <Pressable className="absolute right-4" hitSlop={8} onPress={() => setShowPassword((current) => !current)}>
                          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#081126" />
                        </Pressable>
                      </View>
                      {errors.fields.password ? <Text className="auth-error">{errors.fields.password.message}</Text> : null}
                    </View>
                    <View className="auth-field">
                      <Text className="auth-label">Confirm password</Text>
                      <TextInput
                        className={`auth-input ${validationError ? 'auth-input-error' : ''}`}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Repeat your password"
                        placeholderTextColor="#08112680"
                        secureTextEntry={!showPassword}
                        textContentType="newPassword"
                      />
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <View nativeID="clerk-captcha" />
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={handleSubmit} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Create account</Text>}
                    </Pressable>
                    <View className="auth-link-row">
                      <Text className="auth-link-copy">Already have an account?</Text>
                      <Link href="/(auth)/signIn" className="auth-link">Sign in</Link>
                    </View>
                  </>
                )}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}