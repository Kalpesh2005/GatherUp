import { View, Text, ScrollView, Alert, Pressable, Platform } from 'react-native';
import { useLocalSearchParams, Link, useRouter } from 'expo-router';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { EventsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { useState, useEffect, useCallback } from 'react';
import { getSocket } from '@/lib/socket';
import { rw } from '@/ui/responsive';

export default function EventDetails() {
  const params = useLocalSearchParams();
  const id = (params as any).id as string;
  const router = useRouter();
  const { user } = useAuthContext();
  const { data } = useQuery({ queryKey: ['event', id], queryFn: () => EventsAPI.get(id!) });
  const { data: tickets } = useQuery({ queryKey: ['tickets', id], queryFn: () => EventsAPI.listTickets(id!), enabled: !!id });
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const deleteEventMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error('Missing event id');
      return EventsAPI.remove(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.removeQueries({ queryKey: ['event', id] });
      queryClient.removeQueries({ queryKey: ['tickets', id] });
      Alert.alert('Deleted', 'Event has been deleted');
      router.replace('/dashboard');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.response?.data?.message || error?.message || 'Failed to delete event');
    },
  });
  const confirmAndDelete = useCallback(() => {
    if (deleteEventMutation.isPending) return;
    const performDelete = () => deleteEventMutation.mutate();
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        const confirmed = window.confirm('Are you sure you want to delete this event?');
        if (confirmed) {
          performDelete();
        }
      } else {
        performDelete();
      }
      return;
    }

    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: performDelete },
    ]);
  }, [deleteEventMutation, Platform.OS]);
  const selectedTicket = tickets?.find((t: any) => t._id === selectedTicketId);

  useEffect(() => {
    if (!id) return;
    const socket = getSocket();
    if (!socket) return;
    const handler = (payload: any) => {
      try {
        queryClient.invalidateQueries({ queryKey: ['tickets', id] });
        queryClient.invalidateQueries({ queryKey: ['event', id] });
      } catch (e) { }
    };
    socket.on('purchase:created', handler);
    return () => {
      try {
        socket.off('purchase:created', handler);
      } catch (e) { }
    };
  }, [id, queryClient]);

  if (!data)
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 16 }}>Loading event...</Text>
      </View>
    );

  const serviceFee = 10;

  // Mock features and schedule - in production, these would come from backend
  const features = [
    'Full access to all sessions',
    'Networking opportunities',
    'Lunch and refreshments included',
    'Certificate of attendance',
    'Exclusive swag bag',
  ];

  const schedule = [
    { time: '09:00 AM', activity: 'Registration & Breakfast' },
    { time: '10:00 AM', activity: 'Opening Keynote' },
    { time: '11:30 AM', activity: 'Workshop Sessions' },
    { time: '01:00 PM', activity: 'Networking Lunch' },
    { time: '02:30 PM', activity: 'Panel Discussions' },
    { time: '04:00 PM', activity: 'Closing Keynote' },
  ];

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Hero Section */}
          <View style={{ backgroundColor: colors.primary, borderRadius: 16, padding: spacing(3), marginBottom: spacing(1) }}>
            {data.category && (
              <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.5), borderRadius: 6, alignSelf: 'flex-start', marginBottom: spacing(1) }}>
                <Text style={{ color: 'white', fontSize: 12, fontWeight: '700' }}>{data.category}</Text>
              </View>
            )}
            <Text style={{ fontSize: 28, fontWeight: '800', color: 'white', marginBottom: spacing(1) }}>{data.title}</Text>
            {data.organizer && (
              <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.9)' }}>
                Organized by {typeof data.organizer === 'string' ? data.organizer : data.organizer.name || 'Event Organizer'}
              </Text>
            )}
          </View>

          {/* Event Info Card */}
          <Card>
            <View style={{ gap: spacing(1.5) }}>
              {data.startDate && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1) }}>
                  <Text style={{ fontSize: 16, color: colors.textMuted }}>📅</Text>
                  <Text style={{ fontSize: 16, color: colors.text }}>{new Date(data.startDate).toLocaleDateString()}</Text>
                </View>
              )}
              {data.location && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1) }}>
                  <Text style={{ fontSize: 16, color: colors.textMuted }}>📍</Text>
                  <Text style={{ fontSize: 16, color: colors.text, flex: 1, flexWrap: 'wrap' }}>
                    {typeof data.location === 'string' ? data.location : data.location.address || 'Location TBA'}
                  </Text>
                </View>
              )}
            </View>
          </Card>

          {/* About Section */}
          <Card>
            <CardHeader title="About this event" />
            {data.description && (
              <Text style={{ color: colors.textMuted, fontSize: 15, lineHeight: 22 }}>{data.description}</Text>
            )}
          </Card>

          {/* What's Included */}
          <Card>
            <CardHeader title="What's included" />
            <View style={{ gap: spacing(1) }}>
              {features.map((feature, index) => (
                <View key={index} style={{ flexDirection: 'row', gap: spacing(1), alignItems: 'flex-start' }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 8 }} />
                  <Text style={{ flex: 1, color: colors.textMuted, fontSize: 14 }}>{feature}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Event Schedule */}
          <Card>
            <CardHeader title="Event Schedule" />
            <View style={{ gap: spacing(1.5) }}>
              {schedule.map((item, index) => (
                <View key={index} style={{ flexDirection: 'row', gap: spacing(2) }}>
                  <Text style={{ fontWeight: '700', color: colors.primary, minWidth: 80, fontSize: 14 }}>{item.time}</Text>
                  <Text style={{ flex: 1, color: colors.textMuted, fontSize: 14 }}>{item.activity}</Text>
                </View>
              ))}
            </View>
          </Card>

          {/* Tickets Section */}
          <Card>
            <CardHeader title="Get Tickets" />
            <View style={{ gap: spacing(1.5) }}>
              {(tickets || []).map((t: any) => (
                <Pressable
                  key={t._id}
                  onPress={() => setSelectedTicketId(t._id)}
                  disabled={(t.quantity - (t.sold || 0)) <= 0}
                  style={{
                    padding: spacing(2),
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: selectedTicketId === t._id ? colors.primary : colors.border,
                    backgroundColor: selectedTicketId === t._id ? colors.primary + '10' : colors.surface,
                    opacity: t.quantity <= 0 ? 0.5 : 1,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing(0.5) }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{t.name}</Text>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: colors.primary }}>₹{t.price}</Text>
                  </View>
                  {t.description && (
                    <Text style={{ fontSize: 13, color: colors.textMuted, marginBottom: spacing(0.5) }}>{t.description}</Text>
                  )}
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>
                    {((t.quantity || 0) - (t.sold || 0)) > 0 ? `${(t.quantity || 0) - (t.sold || 0)} available` : 'Sold out'}
                  </Text>
                </Pressable>
              ))}
              {(!tickets || tickets.length === 0) && (
                <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: spacing(2) }}>No tickets available yet.</Text>
              )}
            </View>

            {/* Price Summary */}
            {selectedTicket && ((selectedTicket.quantity || 0) - (selectedTicket.sold || 0)) > 0 && (
              <View style={{ marginTop: spacing(2), padding: spacing(2), backgroundColor: colors.surfaceAlt, borderRadius: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(0.5) }}>
                  <Text style={{ fontSize: 14, color: colors.textMuted }}>Ticket Price</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>₹{selectedTicket.price}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(1) }}>
                  <Text style={{ fontSize: 14, color: colors.textMuted }}>Service Fee</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>₹{serviceFee}</Text>
                </View>
                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>Total</Text>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primary }}>₹{selectedTicket.price + serviceFee}</Text>
                </View>
              </View>
            )}

            <CardFooter>
              {!user ? (
                <View>
                  <Text style={{ color: colors.textMuted, fontSize: 14, marginBottom: spacing(1), textAlign: 'center' }}>
                    Please login to purchase tickets
                  </Text>
                  <Button
                    title="Login to Book"
                    onPress={() => router.push('/login')}
                  />
                </View>
              ) : selectedTicket && ((selectedTicket.quantity || 0) - (selectedTicket.sold || 0)) > 0 ? (
                <Link href={`/checkout/${id}?ticketId=${selectedTicketId}`} asChild>
                  <Button title="Purchase Ticket" />
                </Link>
              ) : (
                <Button title="Select a ticket" disabled />
              )}
            </CardFooter>
          </Card>

          {/* Refresh tickets when purchases occur so availability updates live */}
          {typeof window !== 'undefined' && (
            <></>
          )}

          {/* Organizer Actions */}
          {user && (user.role === 'admin' || String(data.organizer) === user._id) && (
            <Card>
              <CardHeader title="Organizer Actions" />
              <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
                <Link href={`/event/${id}/edit`} asChild>
                  <Button variant="outline" title="Edit Event" style={{ flex: 1, minWidth: 100 }} />
                </Link>
                <Link href={`/event/${id}/manage-tickets`} asChild>
                  <Button variant="outline" title="Manage Tickets" style={{ flex: 1, minWidth: 120 }} />
                </Link>
                <Button
                  variant="danger"
                  title={deleteEventMutation.isPending ? 'Deleting...' : 'Delete Event'}
                  style={{ flex: 1, minWidth: 100 }}
                  disabled={deleteEventMutation.isPending}
                  onPress={confirmAndDelete}
                />
              </View>
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

