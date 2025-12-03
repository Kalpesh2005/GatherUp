import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { VendorType } from '../../../src/types/vendor.types';
import { rw } from '@/ui/responsive';

export default function EditVendor() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: vendor, isLoading, error: vendorError } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => VendorsAPI.get(id as string),
    enabled: !!id,
    retry: 2,
  });

  const [name, setName] = useState('');
  const [type, setType] = useState<VendorType>('food');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive' | 'pending'>('pending');

  useEffect(() => {
    if (vendor) {
      setName(vendor.name);
      setType(vendor.type);
      setEmail(vendor.contact.email);
      setPhone(vendor.contact.phone);
      setStatus(vendor.status);
    }
  }, [vendor]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => VendorsAPI.update(id, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['vendor', id] }),
        queryClient.invalidateQueries({ queryKey: ['vendors'] }),
      ]);
      router.replace(`/vendor/${id}`);
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to update vendor';
      Alert.alert('Error', errorMessage);
    },
  });

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    updateMutation.mutate({
      name: name.trim(),
      type,
      contact: {
        email: email.trim(),
        phone: phone.trim(),
      },
      status,
    });
  };

  if (isLoading) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted }}>Loading vendor details...</Text>
        </View>
      </ScrollView>
    );
  }

  if (vendorError) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center', gap: spacing(2) }}>
          <Text style={{ color: colors.danger, fontSize: 16, fontWeight: '600' }}>Error loading vendor</Text>
          <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
            {(vendorError as any)?.response?.data?.error || (vendorError as any)?.message || 'Unknown error'}
          </Text>
          <Button title="Retry" onPress={() => queryClient.invalidateQueries({ queryKey: ['vendor', id] })} />
        </View>
      </ScrollView>
    );
  }

  if (!vendor) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center', gap: spacing(2) }}>
          <Text style={{ color: colors.textMuted }}>Vendor not found</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Edit Vendor
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              Update vendor information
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
                  Status *
                </Text>
                <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
                  {(['active', 'inactive', 'pending'] as const).map((s) => (
                    <Button
                      key={s}
                      variant={status === s ? 'primary' : 'outline'}
                      title={s.charAt(0).toUpperCase() + s.slice(1)}
                      onPress={() => setStatus(s)}
                      style={{ flexGrow: 1, flexBasis: 110, minWidth: 110, maxWidth: '32%' }}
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
                  title="Update Vendor"
                  onPress={handleSubmit}
                  disabled={updateMutation.isPending}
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

