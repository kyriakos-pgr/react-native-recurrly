import AuthBrand from '@/components/AuthBrand';
import { useAuth, useSignIn } from '@clerk/expo';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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

type ResetStep = 'request' | 'verify' | 'password';
type MfaStep = 'email' | 'totp' | null;

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetStep, setResetStep] = useState<ResetStep | null>(null);
  const [mfaStep, setMfaStep] = useState<MfaStep>(null);
  const [validationError, setValidationError] = useState('');
  const [generalError, setGeneralError] = useState('');
  const isFetching = fetchStatus === 'fetching';

  useEffect(() => {
    setGeneralError('');
  }, [email, password]);

  const finishSignIn = async () => {
    if (signIn.status === 'complete') {
      const { error } = await signIn.finalize({
        navigate: () => router.replace('/(tabs)'),
      });
      if (error) setGeneralError(error.message || 'Unable to finish signing in.');
    }
  };

  const validateSignIn = () => {
    if (!email.trim()) return 'Enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Enter a valid email address.';
    if (!password) return 'Enter your password.';
    return '';
  };

  const handleSignIn = async () => {
    const validation = validateSignIn();
    if (validation) {
      setValidationError(validation);
      return;
    }
    setValidationError('');
    setGeneralError('');

    const { error } = await signIn.password({
      identifier: email.trim(),
      password,
    });
    if (error) {
      setGeneralError(error.message || 'We could not sign you in.');
      return;
    }

    if (signIn.status === 'complete') {
      await finishSignIn();
    } else if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
      const emailFactor = signIn.supportedSecondFactors.find((factor) => factor.strategy === 'email_code');
      if (emailFactor) {
        const sent = await signIn.mfa.sendEmailCode();
        if (sent.error) setGeneralError(sent.error.message || 'Unable to send the verification code.');
        else setMfaStep('email');
      } else {
        setMfaStep('totp');
      }
    }
  };

  const verifyMfa = async () => {
    if (!/^\d{6}$/.test(code)) {
      setValidationError('Enter the 6-digit verification code.');
      return;
    }
    setValidationError('');
    const result = mfaStep === 'totp'
      ? await signIn.mfa.verifyTOTP({ code })
      : await signIn.mfa.verifyEmailCode({ code });
    if (result.error) {
      setGeneralError(result.error.message || 'That verification code was not accepted.');
      return;
    }
    await finishSignIn();
  };

  const startReset = async () => {
    if (!email.trim()) {
      setValidationError('Enter your email address first.');
      return;
    }
    setValidationError('');
    setGeneralError('');
    const created = await signIn.create({ identifier: email.trim() });
    if (created.error) {
      setGeneralError(created.error.message || 'We could not find that account.');
      return;
    }
    const sent = await signIn.resetPasswordEmailCode.sendCode();
    if (sent.error) {
      setGeneralError(sent.error.message || 'Unable to send a reset code.');
      return;
    }
    setResetStep('verify');
  };

  const verifyResetCode = async () => {
    if (!/^\d{6}$/.test(code)) {
      setValidationError('Enter the 6-digit reset code.');
      return;
    }
    setValidationError('');
    const result = await signIn.resetPasswordEmailCode.verifyCode({ code });
    if (result.error) {
      setGeneralError(result.error.message || 'That reset code was not accepted.');
      return;
    }
    setResetStep('password');
  };

  const submitNewPassword = async () => {
    if (newPassword.length < 8) {
      setValidationError('Use at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError('The passwords do not match.');
      return;
    }
    setValidationError('');
    const result = await signIn.resetPasswordEmailCode.submitPassword({ password: newPassword });
    if (result.error) {
      setGeneralError(result.error.message || 'Unable to update your password.');
      return;
    }
    await finishSignIn();
  };

  if (isSignedIn) return null;

  const verificationView = mfaStep !== null;
  const title = verificationView
    ? mfaStep === 'totp' ? 'Authenticator code' : 'Check your email'
    : resetStep === 'verify'
      ? 'Verify reset code'
      : resetStep === 'password'
        ? 'Create new password'
        : resetStep === 'request'
          ? 'Reset password'
          : 'Welcome back';

  const subtitle = verificationView
    ? mfaStep === 'totp' ? 'Enter the code from your authenticator app.' : `Enter the 6-digit code sent to ${email}.`
    : resetStep
      ? 'We will help you securely regain access to your account.'
      : 'Sign in to continue managing your subscriptions';

  return (
    <SafeAreaView className="auth-safe-area" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        className="auth-screen"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="auth-scroll" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View className="auth-content">
            <View className="auth-brand-block">
              <AuthBrand />
            </View>

            <View className="mt-10 items-center">
              <Text className="auth-title">{title}</Text>
              <Text className="auth-subtitle">{subtitle}</Text>
            </View>

            <View className="auth-card">
              <View className="auth-form">
                {verificationView ? (
                  <>
                    <View className="auth-field">
                      <Text className="auth-label">{mfaStep === 'totp' ? 'Authenticator code' : 'Verification code'}</Text>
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
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable
                      className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`}
                      onPress={verifyMfa}
                      disabled={isFetching}
                    >
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Verify and sign in</Text>}
                    </Pressable>
                    <Pressable
                      className="auth-secondary-button"
                      onPress={async () => {
                        setMfaStep(null);
                        setCode('');
                        await signIn.reset();
                      }}
                    >
                      <Text className="auth-secondary-button-text">Start over</Text>
                    </Pressable>
                  </>
                ) : resetStep === 'verify' ? (
                  <>
                    <View className="auth-field">
                      <Text className="auth-label">Reset code</Text>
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
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={verifyResetCode} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Continue</Text>}
                    </Pressable>
                  </>
                ) : resetStep === 'password' ? (
                  <>
                    <View className="auth-field">
                      <Text className="auth-label">New password</Text>
                      <TextInput
                        className={`auth-input ${validationError ? 'auth-input-error' : ''}`}
                        value={newPassword}
                        onChangeText={setNewPassword}
                        placeholder="At least 8 characters"
                        placeholderTextColor="#08112680"
                        secureTextEntry
                        textContentType="newPassword"
                      />
                    </View>
                    <View className="auth-field">
                      <Text className="auth-label">Confirm password</Text>
                      <TextInput
                        className={`auth-input ${validationError ? 'auth-input-error' : ''}`}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Repeat new password"
                        placeholderTextColor="#08112680"
                        secureTextEntry
                        textContentType="newPassword"
                      />
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={submitNewPassword} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Update password</Text>}
                    </Pressable>
                  </>
                ) : resetStep === 'request' ? (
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
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={startReset} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Send reset code</Text>}
                    </Pressable>
                    <Pressable className="auth-secondary-button" onPress={() => setResetStep(null)}>
                      <Text className="auth-secondary-button-text">Back to sign in</Text>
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
                      {errors.fields.identifier ? <Text className="auth-error">{errors.fields.identifier.message}</Text> : null}
                    </View>
                    <View className="auth-field">
                      <View className="flex-row items-center justify-between">
                        <Text className="auth-label">Password</Text>
                        <Pressable hitSlop={8} onPress={() => setResetStep('request')}>
                          <Text className="text-xs font-sans-semibold text-accent">Forgot password?</Text>
                        </Pressable>
                      </View>
                      <View className="relative justify-center">
                        <TextInput
                          className={`auth-input pr-12 ${validationError ? 'auth-input-error' : ''}`}
                          value={password}
                          onChangeText={setPassword}
                          placeholder="Enter your password"
                          placeholderTextColor="#08112680"
                          secureTextEntry={!showPassword}
                          textContentType="password"
                        />
                        <Pressable
                          className="absolute right-4"
                          hitSlop={8}
                          onPress={() => setShowPassword((current) => !current)}
                        >
                          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#081126" />
                        </Pressable>
                      </View>
                      {errors.fields.password ? <Text className="auth-error">{errors.fields.password.message}</Text> : null}
                    </View>
                    {validationError ? <Text className="auth-error">{validationError}</Text> : null}
                    {generalError ? <Text className="auth-error">{generalError}</Text> : null}
                    <Pressable className={`auth-button ${isFetching ? 'auth-button-disabled' : ''}`} onPress={handleSignIn} disabled={isFetching}>
                      {isFetching ? <ActivityIndicator color="#081126" /> : <Text className="auth-button-text">Sign in</Text>}
                    </Pressable>
                    <View className="auth-link-row">
                      <Text className="auth-link-copy">New to Recurly?</Text>
                      <Link href="/(auth)/signUp" className="auth-link">Create an account</Link>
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