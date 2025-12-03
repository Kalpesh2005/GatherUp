import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, Pressable, RefreshControl } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI, EventsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { MaterialIcons } from '@expo/vector-icons';
import { Vendor, VendorType } from '../src/types/vendor.types';
import { rw, rf, rSize } from '@/ui/responsive';

export default function ManageVendors() {
  const router = useRouter();
  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedType, setSelectedType] = useState<VendorType | 'all'>('all');

  useEffect(() => {
    if (!user) return;
    if (!(user.role === 'organizer' || user.role === 'admin')) {
      Alert.alert('Restricted', 'Only organizers can manage vendors.');
      router.replace('/dashboard');
    }
  }, [user]);

  const { data: vendors, isLoading, error: vendorsError } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => VendorsAPI.list(),
    enabled: !!user,
    retry: 2,
  });

  const { data: events } = useQuery({
    queryKey: ['events'],
    queryFn: () => EventsAPI.list(),
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => VendorsAPI.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      Alert.alert('Success', 'Vendor deleted successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || error?.response?.data?.message || error?.message || 'Failed to delete vendor';
      Alert.alert('Error', errorMessage);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['vendors'] });
    setRefreshing(false);
  };

  const filteredVendors = vendors?.filter((v: Vendor) => {
    if (selectedType === 'all') return true;
    return v.type === selectedType;
  }) || [];

  const getVendorIcon = (type: VendorType) => {
    switch (type) {
      case 'food':
        return 'restaurant';
      case 'decoration':
        return 'palette';
      case 'security':
        return 'security';
      case 'media':
        return 'photo-camera';
      default:
        return 'person';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'inactive':
        return colors.danger;
      case 'pending':
        return colors.warning;
      default:
        return colors.textMuted;
    }
  };

  const normalizeId = (value?: any) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'object' && typeof value.toString === 'function') return value.toString();
    return '';
  };

  const handleDelete = (vendor: Vendor) => {
    console.log('🗑️ Delete pressed for vendor:', vendor);
    const vendorId = normalizeId(vendor._id || vendor.id);
    if (!vendorId) {
      Alert.alert('Error', 'Vendor ID missing. Please refresh and try again.');
      return;
    }
    console.log('✅ Deleting vendorId:', vendorId);
    deleteMutation.mutate(vendorId);
  };

  if (isLoading) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.textMuted }}>Loading vendors...</Text>
        </View>
      </ScrollView>
    );
  }

  if (vendorsError) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1, padding: spacing(2), justifyContent: 'center', alignItems: 'center', gap: spacing(2) }}>
          <Text style={{ color: colors.danger, fontSize: rf(16), fontWeight: '600' }}>Error loading vendors</Text>
          <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
            {(vendorsError as any)?.response?.data?.error || (vendorsError as any)?.message || 'Unknown error'}
          </Text>
          <Button title="Retry" onPress={() => queryClient.invalidateQueries({ queryKey: ['vendors'] })} />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing(1) }}>
            <View>
              <Text style={{ fontSize: rf(32), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
                Manage Vendors
              </Text>
              <Text style={{ fontSize: rf(16), color: colors.textMuted }}>
                Add and manage your event vendors
              </Text>
            </View>
          </View>

          <Link href="/add-vendor" asChild>
            <Button title="+ Add Vendor" />
          </Link>

          {/* Filter Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing(1), paddingVertical: 2 }}>
            {(['all', 'food', 'decoration', 'security', 'media'] as const).map((type) => (
              <Button
                key={type}
                variant={selectedType === type ? 'primary' : 'outline'}
                title={type.charAt(0).toUpperCase() + type.slice(1)}
                onPress={() => setSelectedType(type)}
                style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 }}
                textStyle={{ fontSize: 13, fontWeight: '600' }}
              />
            ))}
          </ScrollView>

          {/* Vendor List */}
          {filteredVendors.length > 0 ? (
            <View style={{ gap: spacing(2) }}>
              {filteredVendors.map((vendor: Vendor) => {
                const vendorId = normalizeId(vendor._id || vendor.id);
                const hasVendorId = Boolean(vendorId);
                return (
                  <Card key={vendorId}>
                    <View style={{ gap: spacing(1.5) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1.5), flex: 1 }}>
                          <View
                            style={{
                              width: rSize(48),
                              height: rSize(48),
                              borderRadius: rSize(24),
                              backgroundColor: colors.surfaceLight,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}
                          >
                            <MaterialIcons
                              name={getVendorIcon(vendor.type) as any}
                              size={rSize(24)}
                              color={colors.primary}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: colors.text, fontWeight: '800', fontSize: rf(18) }} numberOfLines={1} adjustsFontSizeToFit>
                              {vendor.name}
                            </Text>
                            <Text style={{ color: colors.textMuted, fontSize: rf(14), marginTop: spacing(0.25) }}>
                              {vendor.type.charAt(0).toUpperCase() + vendor.type.slice(1)} Vendor
                            </Text>
                            <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(0.5), flexWrap: 'wrap' }}>
                              <Text style={{ color: colors.textMuted, fontSize: rf(12) }}>
                                📧 {vendor.contact.email}
                              </Text>
                              <Text style={{ color: colors.textMuted, fontSize: rf(12) }}>
                                📞 {vendor.contact.phone}
                              </Text>
                            </View>
                          </View>
                        </View>
                        <View
                          style={{
                            backgroundColor: getStatusColor(vendor.status),
                            paddingHorizontal: spacing(1),
                            paddingVertical: spacing(0.5),
                            borderRadius: 8,
                          }}
                        >
                          <Text style={{ color: 'white', fontSize: rf(12), fontWeight: '600' }}>
                            {vendor.status.toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      {vendor.performance && (
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-around',
                            paddingVertical: spacing(1.5),
                            borderTopWidth: 1,
                            borderBottomWidth: 1,
                            borderColor: colors.border,
                            marginTop: spacing(1),
                          }}
                        >
                          <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: rf(18), fontWeight: '700', color: colors.primary }}>
                              {vendor.performance.tasksCompleted || 0}
                            </Text>
                            <Text style={{ fontSize: rf(12), color: colors.textMuted }}>Tasks</Text>
                          </View>
                          <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: rf(18), fontWeight: '700', color: colors.primary }}>
                              {vendor.performance.averageRating?.toFixed(1) || '0.0'}
                            </Text>
                            <Text style={{ fontSize: rf(12), color: colors.textMuted }}>Rating</Text>
                          </View>
                          <View style={{ alignItems: 'center' }}>
                            <Text style={{ fontSize: rf(18), fontWeight: '700', color: colors.primary }}>
                              {vendor.performance.completionRate || 0}%
                            </Text>
                            <Text style={{ fontSize: rf(12), color: colors.textMuted }}>Complete</Text>
                          </View>
                        </View>
                      )}

                      <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1.5), flexWrap: 'wrap' }}>
                        <Button
                          variant="outline"
                          title="View"
                          onPress={() => hasVendorId ? router.push(`/vendor/${vendorId}`) : Alert.alert('Missing vendor ID')}
                          style={{ flexGrow: 1, flexBasis: '40%', paddingVertical: 8 }}
                          textStyle={{ fontSize: 13 }}
                          disabled={!hasVendorId}
                        />
                        <Button
                          variant="outline"
                          title="Tasks"
                          onPress={() => hasVendorId ? router.push(`/vendor/${vendorId}/tasks`) : Alert.alert('Missing vendor ID')}
                          style={{ flexGrow: 1, flexBasis: '40%', paddingVertical: 8 }}
                          textStyle={{ fontSize: 13 }}
                          disabled={!hasVendorId}
                        />
                        <Button
                          variant="outline"
                          title="Edit"
                          onPress={() => hasVendorId ? router.push(`/vendor/${vendorId}/edit`) : Alert.alert('Missing vendor ID')}
                          style={{ flexGrow: 1, flexBasis: '40%', paddingVertical: 8 }}
                          textStyle={{ fontSize: 13 }}
                          disabled={!hasVendorId}
                        />
                        <Button
                          variant="danger"
                          title={deleteMutation.isPending ? "..." : "Delete"}
                          onPress={() => {
                            handleDelete(vendor);
                          }}
                          disabled={deleteMutation.isPending}
                          style={{ flexGrow: 1, flexBasis: '40%', paddingVertical: 8 }}
                          textStyle={{ fontSize: 13 }}
                        />
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          ) : (
            <Card>
              <View style={{ padding: spacing(2), alignItems: 'center' }}>
                <MaterialIcons name="store" size={rSize(48)} color={colors.textMuted} style={{ marginBottom: spacing(1) }} />
                <Text style={{ color: colors.textMuted, marginBottom: spacing(2), textAlign: 'center' }}>
                  {selectedType === 'all'
                    ? 'No vendors yet. Add your first vendor!'
                    : `No ${selectedType} vendors found.`}
                </Text>
                <Link href="/add-vendor" asChild>
                  <Button title="Add Vendor" />
                </Link>
              </View>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
