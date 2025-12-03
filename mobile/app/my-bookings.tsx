import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { PurchasesAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { router } from 'expo-router';
import { useState } from 'react';

import { rw } from '@/ui/responsive';

export default function MyBookings() {
  const { user } = useAuthContext();
  const [refreshing, setRefreshing] = useState(false);

  const { data: purchases, refetch } = useQuery({
    queryKey: ['my-purchases'],
    queryFn: PurchasesAPI.my,
    enabled: !!user,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Calculate stats
  const totalSpent = purchases?.reduce((sum: number, p: any) => {
    // Calculate from items if totalPrice is not available
    const purchaseTotal = p.totalPrice || p.totalAmount ||
      p.items?.reduce((itemSum: number, item: any) => {
        return itemSum + ((item.ticket?.price || 0) * (item.quantity || 0));
      }, 0) || 0;
    return sum + purchaseTotal;
  }, 0) || 0;

  const totalTickets = purchases?.reduce((sum: number, p: any) => {
    const ticketCount = p.items?.reduce((count: number, item: any) => count + (item.quantity || 0), 0) || 0;
    return sum + ticketCount;
  }, 0) || 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center' }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(3) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>My Bookings</Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>View all your event tickets and bookings</Text>
          </View>

          {/* Stats Cards */}
          <View style={{ flexDirection: 'row', gap: spacing(2), marginBottom: spacing(2) }}>
            <View style={{ flex: 1, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Bookings</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary }}>{purchases?.length || 0}</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Tickets</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary }}>{totalTickets}</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Spent</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: '#10b981' }}>₹{totalSpent}</Text>
            </View>
          </View>

          {/* Bookings List */}
          <Card>
            <CardHeader title="Your Bookings" subtitle={`${purchases?.length || 0} orders`} />
            <View style={{ gap: spacing(1.5) }}>
              {purchases && purchases.length > 0 ? (
                purchases.map((purchase: any) => (
                  <View
                    key={purchase._id}
                    style={{
                      padding: spacing(2),
                      backgroundColor: colors.surfaceAlt,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    {/* Order ID and Date */}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(1) }}>
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>Order #{purchase._id.slice(-8)}</Text>
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </Text>
                    </View>

                    {/* Tickets */}
                    <View style={{ gap: spacing(1), marginBottom: spacing(1) }}>
                      {purchase.items?.map((item: any, idx: number) => (
                        <Pressable
                          key={idx}
                          onPress={() => item.ticket?.event?._id && router.push(`/event/${item.ticket.event._id}`)}
                          style={{ gap: spacing(0.5) }}
                        >
                          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>
                            {item.ticket?.event?.title || 'Event'}
                          </Text>
                          <Text style={{ fontSize: 14, color: colors.textMuted }}>
                            {item.ticket?.name} × {item.quantity}
                          </Text>
                          {item.ticket?.event?.startDate && (
                            <Text style={{ fontSize: 13, color: colors.textMuted }}>
                              📅 {new Date(item.ticket.event.startDate).toLocaleDateString()}
                            </Text>
                          )}
                          {item.ticket?.event?.location && (
                            <Text style={{ fontSize: 13, color: colors.textMuted }}>
                              📍 {typeof item.ticket.event.location === 'string' ? item.ticket.event.location : item.ticket.event.location.address || 'Location TBA'}
                            </Text>
                          )}
                        </Pressable>
                      ))}
                    </View>

                    {/* Total */}
                    <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing(1), marginTop: spacing(0.5) }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>Total Paid</Text>
                        <Text style={{ fontSize: 16, fontWeight: '800', color: colors.primary }}>
                          ₹{purchase.totalPrice || purchase.totalAmount ||
                            purchase.items?.reduce((sum: number, item: any) =>
                              sum + ((item.ticket?.price || 0) * (item.quantity || 0)), 0
                            ) || 0}
                        </Text>
                      </View>
                    </View>

                    {/* Status Badge */}
                    <View style={{ marginTop: spacing(1) }}>
                      <View
                        style={{
                          backgroundColor: purchase.status === 'completed' ? '#10b981' : colors.primary,
                          paddingHorizontal: spacing(1.5),
                          paddingVertical: spacing(0.5),
                          borderRadius: 6,
                          alignSelf: 'flex-start',
                        }}
                      >
                        <Text style={{ color: 'white', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }}>
                          {purchase.status || 'Confirmed'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View style={{ padding: spacing(4), alignItems: 'center' }}>
                  <Text style={{ fontSize: 48, marginBottom: spacing(2) }}>🎫</Text>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing(0.5) }}>
                    No bookings yet
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: spacing(2) }}>
                    Start exploring events and book your first ticket!
                  </Text>
                  <Pressable
                    onPress={() => router.push('/events')}
                    style={{
                      backgroundColor: colors.primary,
                      paddingHorizontal: spacing(3),
                      paddingVertical: spacing(1.5),
                      borderRadius: 8,
                    }}
                  >
                    <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>Browse Events</Text>
                  </Pressable>
                </View>
              )}
            </View>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
