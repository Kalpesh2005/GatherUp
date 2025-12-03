import { useState } from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { useRouter, Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { showSuccess, showError } from '@/ui/Toast';
import { validateFields } from '@/lib/validation';
import { rw, rf } from '@/ui/responsive';

export default function Login() {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signIn } = useAuthContext();

  const onSubmit = async () => {
    const errs = validateFields({
      email: { value: email, rules: ['required', 'email'] },
      password: { value: password, rules: ['required'] },
    });
    if (Object.keys(errs).length > 0) {
      showError('Validation error', 'Please fill required fields correctly');
      return;
    }
    try {
      setLoading(true);
      await signIn(email, password);
      showSuccess('Login Successful', 'Welcome back! You have been logged in successfully.');
      setTimeout(() => {
        router.replace('/');
      }, 1500);
    } catch (e: any) {
      showError('Login Failed', e?.response?.data?.message || 'Please check your credentials and try again.');
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: spacing(2) }}>
        <View style={{
          width: '100%',
          maxWidth: 480,
          borderWidth: 1.5,
          borderColor: '#D1D1D6',
          borderRadius: 20,
          padding: 20,
          backgroundColor: 'white',
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
            },
            android: {
              elevation: 4,
            },
          }),
        }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(3) }}>
            <Text style={{ fontSize: rf(32), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5), textAlign: 'center' }}>
              Welcome back
            </Text>
            <Text style={{ fontSize: rf(16), color: colors.textMuted, textAlign: 'center' }}>
              Sign in to your account to continue
            </Text>
          </View>

          {/* Login Form */}
          <View style={{ gap: spacing(2) }}>
            <Input label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <Input label="Password" placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />
            <View style={{ alignItems: 'flex-end' }}>
              <Link href="/forgot-password">
                <Text style={{ color: colors.primary }}>Forgot password?</Text>
              </Link>
            </View>
          </View>

          {/* Button Section */}
          <View style={{ marginTop: spacing(3), gap: spacing(1.5) }}>
            <Button title={loading ? 'Signing in...' : 'Sign in'} onPress={onSubmit} disabled={loading} />
            <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
              Don't have an account?{' '}
              <Text onPress={() => router.push('/signup')} style={{ color: colors.primary, fontWeight: '700' }}>Sign up</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
