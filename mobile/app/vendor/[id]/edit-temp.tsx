import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { Vendor, VendorType } from '@/src/features/vendors/types/vendor.types';

export default function EditVendor() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;
    if (!(user.role === 'organizer' || user.role === 'admin')) {
      Alert.alert('Restricted', 'Only organizers can edit vendors.');
      router.back();
    }
  }, [user, router]);

  const { data: vendor, isLoading, error } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => VendorsAPI.get(id as string),
    enabled: !!id && !!user,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => VendorsAPI.update(id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      queryClient.invalidateQueries({ queryKey: ['vendor', id] });
      Alert.alert('Success', 'Vendor updated successfully');
      router.back();
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to update vendor';
      Alert.alert('Error', errorMessage);
    },
  });

  const handleSubmit = (formData: any) => {
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textMuted, marginTop: spacing(1) }}>Loading vendor...</Text>
        </View>
      </ScrollView>
    );
  }

  if (error || !vendor) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center', gap: spacing(2) }}>
          <MaterialIcons name="error" size={48} color={colors.danger} />
          <Text style={{ color: colors.danger, fontSize: 16, fontWeight: '600' }}>Error loading vendor</Text>
          <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
            {(error as any)?.response?.data?.error || (error as any)?.message || 'Unknown error'}
          </Text>
          <Button title="Go Back" onPress={() => router.back()} />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing(1) }}>
            <View>
              <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
                Edit Vendor
              </Text>
              <Text style={{ fontSize: 16, color: colors.textMuted }}>
                Update vendor information
              </Text>
            </View>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => router.back()}
              disabled={updateMutation.isPending}
            />
          </View>

          <Card>
            <CardHeader
              title="Vendor Details"
              subtitle="Edit the vendor information below"
              icon={<MaterialIcons name="edit" size={24} color={colors.primary} />}
            />
            <View style={{ padding: spacing(2) }}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '600', marginBottom: spacing(1) }}>
                Edit Vendor Form
              </Text>
              <Text style={{ color: colors.textMuted, marginBottom: spacing(2) }}>
                This is a simplified edit form. The full form implementation would include form fields for editing vendor details.
              </Text>
              <Button
                title="Update Vendor"
                onPress={() => handleSubmit(vendor)}
                disabled={updateMutation.isPending}
              />
            </View>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
