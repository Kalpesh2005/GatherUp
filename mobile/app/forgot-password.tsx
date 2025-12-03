import { useState } from 'react';
import { View, Text, Alert, ScrollView, Platform } from 'react-native';
import { AuthAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { rw } from '@/ui/responsive';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    try {
      setLoading(true);
      await AuthAPI.requestPasswordReset(email);
      Alert.alert('Email sent', 'Check your inbox for reset instructions');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: spacing(2), paddingVertical: spacing(4), alignItems: 'center' }}>
        <View style={{
          width: '100%',
          maxWidth: 480,
          gap: spacing(2),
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
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Forgot Password
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              Enter your email to receive a reset link
            </Text>
          </View>

          {/* Form - No Card */}
          <View style={{ gap: spacing(1.5) }}>
            <Input label="Email" placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          </View>

          {/* Button Section */}
          <View style={{ marginTop: spacing(2) }}>
            <Button title={loading ? 'Sending...' : 'Send reset link'} onPress={onSubmit} disabled={loading} />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
