import { View, Text, FlatList, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { PurchasesAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card } from '@/ui/Card';
import { router } from 'expo-router';

import { rw } from '@/ui/responsive';

export default function MyTickets() {
  const { data, isLoading } = useQuery({ queryKey: ['purchases'], queryFn: () => PurchasesAPI.my() });
  if (isLoading)
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2) }}>
        <Text style={{ color: colors.text }}>Loading...</Text>
      </View>

    );
  const rows = (data || []).flatMap((p: any, pIndex: number) =>
    (p.items || []).map((it: any, itIndex: number) => ({
      id: `${p._id}:${it.ticket?._id || it.ticket}`,
      itemId: it._id || `${p._id}-${itIndex}`,
      purchaseId: p._id,
      itemIndex: itIndex,
      title: it.ticket?.name || 'Ticket',
      quantity: it.quantity,
      price: (it.ticket?.price || 0) * (it.quantity || 1),
      purchaseDate: p.createdAt,
      eventTitle: it.ticket?.event?.title || 'Event',
      eventDate: it.ticket?.event?.startDate,
      location: it.ticket?.event?.location,
    }))
  );

  console.log('My Tickets - First row:', rows[0]);
  console.log('Sample ticket data:', data?.[0]?.items?.[0]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2) }}>
      <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', flex: 1 }}>
        <FlatList
          contentContainerStyle={{ gap: spacing(1.5) }}
          data={rows}
          keyExtractor={(item: any) => item.id}
          renderItem={({ item }: any) => (
            <Pressable onPress={() => router.push(`/ticket/${item.itemId}`)}>
              <Card>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '800', fontSize: 18, marginBottom: spacing(0.5) }}>
                      {item.eventTitle || 'Event'}
                    </Text>
                    <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 14, marginBottom: spacing(1) }}>
                      {item.title}
                    </Text>
                    {item.eventDate && (
                      <Text style={{ color: colors.textMuted, fontSize: 14, marginBottom: spacing(0.5) }}>
                        📅 {new Date(item.eventDate).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </Text>
                    )}
                    {item.location && (
                      <Text style={{ color: colors.textMuted, fontSize: 14, marginBottom: spacing(0.5) }}>
                        📍 {typeof item.location === 'string' ? item.location : item.location.address || 'Location TBA'}
                      </Text>
                    )}
                    <Text style={{ color: colors.textMuted, fontSize: 14 }}>
                      Qty: {item.quantity} • ₹{item.price}
                    </Text>
                  </View>
                  <View style={{
                    backgroundColor: colors.primary,
                    paddingHorizontal: spacing(1.5),
                    paddingVertical: spacing(0.75),
                    borderRadius: 8,
                  }}>
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '700' }}>View</Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          )}
        />
      </View>
    </View>

  );
}

