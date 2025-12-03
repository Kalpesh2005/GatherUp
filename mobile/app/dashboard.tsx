import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, Pressable } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { EventsAPI, PurchasesAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { rw, rf } from '@/ui/responsive';

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuthContext();
  const [activeTab, setActiveTab] = useState<'events' | 'bookings'>('events');

  useEffect(() => {
    if (!user) return;
    if (!(user.role === 'organizer' || user.role === 'admin')) {
      Alert.alert('Restricted', 'Only organizers or admins can access dashboard.');
      router.replace('/');
    }
  }, [user]);

  const { data: events } = useQuery({ queryKey: ['events'], queryFn: () => EventsAPI.list() });
  const { data: purchases, refetch: refetchPurchases } = useQuery({
    queryKey: ['organizer-purchases'],
    queryFn: () => PurchasesAPI.organizer(),
    enabled: !!user
  });

  // listen for purchase events (emitted server-side) and refresh organizer purchases
  useEffect(() => {
    try {
      const { getSocket } = require('@/lib/socket');
      const socket = getSocket();
      if (!socket) return;
      const handler = () => {
        try { refetchPurchases(); } catch (e) { }
      };
      socket.on('purchase:created', handler);
      return () => { try { socket.off('purchase:created', handler); } catch (e) { } };
    } catch (e) { }
  }, [refetchPurchases]);

  const myEvents = (events || []).filter((e: any) => `${e.organizer}` === user?._id);
  const myEventIds = myEvents.map((e: any) => e._id);

  // Calculate real stats from purchases
  const myPurchases = (purchases || []).filter((p: any) => {
    // Check if any item in the purchase is for one of my events
    return p.items?.some((item: any) => {
      const eventId = item.ticket?.event?._id || item.ticket?.event;
      return myEventIds.includes(eventId);
    });
  });

  const totalTicketsSold = myPurchases.reduce((sum: number, p: any) => {
    const myItems = p.items?.filter((item: any) => {
      const eventId = item.ticket?.event?._id || item.ticket?.event;
      return myEventIds.includes(eventId);
    }) || [];
    return sum + myItems.reduce((itemSum: number, item: any) => itemSum + (item.quantity || 0), 0);
  }, 0);

  const totalRevenue = myPurchases.reduce((sum: number, p: any) => {
    const myItems = p.items?.filter((item: any) => {
      const eventId = item.ticket?.event?._id || item.ticket?.event;
      return myEventIds.includes(eventId);
    }) || [];
    return sum + myItems.reduce((itemSum: number, item: any) => {
      return itemSum + ((item.ticket?.price || 0) * (item.quantity || 0));
    }, 0);
  }, 0);

  const stats = {
    totalEvents: myEvents.length,
    totalTicketsSold,
    totalRevenue,
    upcomingEvents: myEvents.filter((e: any) => new Date(e.startDate) > new Date()).length,
  };

  // Recent bookings from my events
  const recentBookings = myPurchases.slice(0, 10).map((p: any) => {
    const attendeeName = p.purchaser?.name || p.user?.name || p.purchaser?.email || 'Unknown';
    return {
      id: p._id,
      attendee: attendeeName,
      eventTitle: p.items?.[0]?.ticket?.event?.title || 'Event',
      amount: p.totalAmount || 0,
      date: new Date(p.createdAt).toLocaleDateString(),
    };
  });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing(1) }}>
            <View>
              <Text style={{ fontSize: rf(32), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>Dashboard</Text>
              <Text style={{ fontSize: rf(16), color: colors.textMuted }}>Manage your events and track performance</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
            <Link href="/create-event" asChild>
              <Button title="+ Create Event" />
            </Link>
            <Link href="/manage-vendors" asChild>
              <Button variant="outline" title="Manage Vendors" />
            </Link>
          </View>

          {/* Stats Cards */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2) }}>

            <View style={{ flex: 1, flexBasis: '30%', minWidth: 140, backgroundColor: 'white', borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: rf(12), color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Events</Text>
              <Text style={{ fontSize: rf(28), fontWeight: '800', color: colors.text }} numberOfLines={1} adjustsFontSizeToFit>{stats.totalEvents}</Text>
              <Text style={{ fontSize: rf(11), color: colors.textMuted, marginTop: spacing(0.5) }}>{stats.upcomingEvents} upcoming</Text>
            </View>
            <View style={{ flex: 1, flexBasis: '30%', minWidth: 140, backgroundColor: 'white', borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: rf(12), color: colors.textMuted, marginBottom: spacing(0.5) }}>Tickets Sold</Text>
              <Text style={{ fontSize: rf(28), fontWeight: '800', color: colors.text }} numberOfLines={1} adjustsFontSizeToFit>{stats.totalTicketsSold}</Text>
              <Text style={{ fontSize: rf(11), color: colors.textMuted, marginTop: spacing(0.5) }}>Across all events</Text>
            </View>
            <View style={{ flex: 1, flexBasis: '30%', minWidth: 140, backgroundColor: 'white', borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: rf(12), color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Revenue</Text>
              <Text style={{ fontSize: rf(28), fontWeight: '800', color: colors.text }} numberOfLines={1} adjustsFontSizeToFit>₹{stats.totalRevenue.toLocaleString()}</Text>
              <Text style={{ fontSize: rf(11), color: colors.textMuted, marginTop: spacing(0.5) }}>All time</Text>
            </View>
          </View>

          {/* Tabs */}
          <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1) }}>
            <Button
              variant={activeTab === 'events' ? 'primary' : 'outline'}
              title="My Events"
              onPress={() => setActiveTab('events')}
              style={{ flex: 1 }}
            />
            <Button
              variant={activeTab === 'bookings' ? 'primary' : 'outline'}
              title="Recent Bookings"
              onPress={() => setActiveTab('bookings')}
              style={{ flex: 1 }}
            />
          </View>

          {/* Events Tab */}
          {activeTab === 'events' && (
            <View style={{ gap: spacing(2) }}>
              {myEvents.length > 0 ? (
                myEvents.map((item: any) => (
                  <Card key={item._id}>
                    <View style={{ gap: spacing(1) }}>
                      <Text style={{ color: colors.text, fontWeight: '800', fontSize: rf(18) }}>{item.title}</Text>
                      {item.startDate && (
                        <Text style={{ color: colors.textMuted, fontSize: rf(14) }}>
                          📅 {new Date(item.startDate).toLocaleDateString()}
                        </Text>
                      )}
                      {item.location && (
                        <Text style={{ color: colors.textMuted, fontSize: rf(14) }}>
                          📍 {typeof item.location === 'object' ? item.location.address || 'Location TBA' : item.location}
                        </Text>
                      )}
                      <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1), flexWrap: 'wrap' }}>
                        <Link href={`/event/${item._id}`} asChild>
                          <Button variant="outline" title="View Details" style={{ flex: 1, minWidth: 100 }} />
                        </Link>
                        <Link href={`/event/${item._id}/edit`} asChild>
                          <Button variant="outline" title="Edit" style={{ flex: 1, minWidth: 100 }} />
                        </Link>
                        <Link href={`/event/${item._id}/manage-tickets`} asChild>
                          <Button variant="outline" title="Tickets" style={{ flex: 1, minWidth: 100 }} />
                        </Link>
                      </View>
                    </View>
                  </Card>
                ))
              ) : (
                <Card>
                  <View style={{ padding: spacing(2), alignItems: 'center' }}>
                    <Text style={{ color: colors.textMuted, marginBottom: spacing(2) }}>No events yet. Create your first event!</Text>
                    <Link href="/create-event" asChild>
                      <Button title="Create Event" />
                    </Link>
                  </View>
                </Card>
              )}
            </View>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <Card>
              <CardHeader title="Recent Bookings" subtitle="Latest ticket purchases" />
              {recentBookings.length > 0 ? (
                <View style={{ gap: spacing(0) }}>
                  {recentBookings.map((item: any) => (
                    <View key={item.id} style={{ paddingVertical: spacing(1.5), borderBottomWidth: 1, borderColor: colors.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ flex: 1, paddingRight: spacing(1) }}>
                        <Text style={{ color: colors.text, fontWeight: '600' }} numberOfLines={1}>{item.attendee}</Text>
                        <Text style={{ color: colors.textMuted, fontSize: 12 }} numberOfLines={1}>{item.eventTitle}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', minWidth: 80 }}>
                        <Text style={{ color: colors.text, fontWeight: '700' }}>₹{item.amount}</Text>
                        <Text style={{ color: colors.textMuted, fontSize: 12 }}>{item.date}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={{ padding: spacing(2) }}>
                  <Text style={{ color: colors.textMuted, textAlign: 'center' }}>No bookings yet</Text>
                </View>
              )}
            </Card>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
