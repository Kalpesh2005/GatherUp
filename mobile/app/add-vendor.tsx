import { useState } from 'react';
import { View, Text, ScrollView, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { VendorType } from '../src/types/vendor.types';
import { rw } from '@/ui/responsive';

export default function AddVendor() {
  const router = useRouter();
  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [type, setType] = useState<VendorType>('food');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const createMutation = useMutation({
    mutationFn: (data: any) => VendorsAPI.create(data),
    onSuccess: async (vendor) => {
      await queryClient.invalidateQueries({ queryKey: ['vendors'] });
      const vendorId = vendor?._id || vendor?.id;
      if (vendorId) {
        router.replace(`/vendor/${vendorId}`);
      } else {
        router.replace('/manage-vendors');
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to add vendor';
      Alert.alert('Error', errorMessage);
    },
  });

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      type,
      contact: {
        email: email.trim(),
        phone: phone.trim(),
      },
    });
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Add New Vendor
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              Create a new vendor for your events
            </Text>
          </View>

          <Card>
            <View style={{ gap: spacing(2) }}>
              <View>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Vendor Name *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                  }}
                  placeholder="Enter vendor name"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Vendor Type *
                </Text>
                <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
                  {(['food', 'decoration', 'security', 'media'] as VendorType[]).map((t) => (
                    <Button
                      key={t}
                      variant={type === t ? 'primary' : 'outline'}
                      title={t.charAt(0).toUpperCase() + t.slice(1)}
                      onPress={() => setType(t)}
                      style={{ flexGrow: 1, flexBasis: 120, minWidth: 120, maxWidth: '48%' }}
                    />
                  ))}
                </View>
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Email *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                  }}
                  placeholder="vendor@example.com"
                  placeholderTextColor={colors.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Phone *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                  }}
                  placeholder="+1234567890"
                  placeholderTextColor={colors.textMuted}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1) }}>
                <Button
                  variant="outline"
                  title="Cancel"
                  onPress={() => router.back()}
                  style={{ flex: 1 }}
                />
                <Button
                  title={createMutation.isPending ? "Adding..." : "Add Vendor"}
                  onPress={handleSubmit}
                  disabled={createMutation.isPending}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
