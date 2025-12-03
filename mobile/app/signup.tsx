import { useState } from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { showSuccess, showError } from '@/ui/Toast';
import { validateFields } from '@/lib/validation';
import { rw, rf } from '@/ui/responsive';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'organizer' | 'attendee'>('attendee');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { signUp } = useAuthContext();

  const onSubmit = async () => {
    const errs = validateFields({
      name: { value: name, rules: ['required'] },
      email: { value: email, rules: ['required', 'email'] },
      password: { value: password, rules: ['required'] },
    });
    if (Object.keys(errs).length > 0) {
      showError('Validation error', 'Please fill required fields correctly');
      return;
    }
    try {
      setLoading(true);
      await signUp({ name, email, password, role });
      showSuccess('Account Created', 'Your account has been created successfully! Welcome to EventHub.');
      setTimeout(() => {
        router.replace('/');
      }, 1500);
    } catch (e: any) {
      showError('Signup Failed', e?.response?.data?.message || 'Please check your details and try again.');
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
              Create account
            </Text>
            <Text style={{ fontSize: rf(16), color: colors.textMuted, textAlign: 'center' }}>
              Join EventHub to discover and organize events
            </Text>
          </View>

          {/* Signup Form */}
          <View style={{ gap: spacing(2) }}>
            <Input label="Name" placeholder="Your name" value={name} onChangeText={setName} />
            <Input label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <Input label="Password" placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />
            <View style={{ gap: spacing(0.75) }}>
              <Text style={{ color: colors.text, fontSize: rf(16), fontWeight: '600' }}>Role</Text>
              <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                <Button
                  title="Attendee"
                  variant={role === 'attendee' ? 'primary' : 'outline'}
                  onPress={() => setRole('attendee')}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Organizer"
                  variant={role === 'organizer' ? 'primary' : 'outline'}
                  onPress={() => setRole('organizer')}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </View>

          {/* Button Section */}
          <View style={{ marginTop: spacing(3), gap: spacing(1.5) }}>
            <Button title={loading ? 'Creating account...' : 'Sign up'} onPress={onSubmit} disabled={loading} />
            <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
              Already have an account?{' '}
              <Text onPress={() => router.push('/login')} style={{ color: colors.primary, fontWeight: '700' }}>Sign in</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
