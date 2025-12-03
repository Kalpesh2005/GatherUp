import { View, Text, ScrollView, Pressable, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { AdminAPI, EventsAPI, UsersAPI, PurchasesAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { router } from 'expo-router';
import { useState, useMemo } from 'react';
import { rw } from '@/ui/responsive';

export default function AdminDashboard() {
  const { user } = useAuthContext();
  const [refreshing, setRefreshing] = useState(false);

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: AdminAPI.stats,
    enabled: user?.role === 'admin',
  });

  const { data: users, refetch: refetchUsers } = useQuery({
    queryKey: ['admin-users'],
    queryFn: UsersAPI.list,
    enabled: user?.role === 'admin',
  });

  const { data: events, refetch: refetchEvents } = useQuery({
    queryKey: ['admin-events'],
    queryFn: EventsAPI.list,
    enabled: user?.role === 'admin',
  });

  // Fetch all purchases for platform-wide calculations
  const { data: allPurchases, refetch: refetchPurchases } = useQuery({
    queryKey: ['admin-all-purchases'],
    queryFn: async () => {
      // This would need a backend endpoint to get all purchases
      // For now, we'll use the stats data
      return [];
    },
    enabled: user?.role === 'admin',
  });

  // Sort users by most recent (createdAt)
  const recentUsers = useMemo(() => {
    if (!users) return [];
    return [...users].sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [users]);

  // Sort events by most recent (createdAt)
  const recentEvents = useMemo(() => {
    if (!events) return [];
    return [...events].sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  }, [events]);

  // Calculate platform metrics
  const platformMetrics = useMemo(() => {
    const totalRevenue = stats?.totalSales || 0;
    const platformFee = totalRevenue * 0.05; // 5% platform fee
    const organizerRevenue = totalRevenue - platformFee;

    return {
      totalRevenue,
      platformFee,
      organizerRevenue,
    };
  }, [stats]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchStats(), refetchUsers(), refetchEvents(), refetchPurchases()]);
    setRefreshing(false);
  };

  if (user?.role !== 'admin') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing(1) }}>Access Denied</Text>
        <Text style={{ color: colors.textMuted, textAlign: 'center' }}>You need admin privileges to access this page</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={{ padding: spacing(2), width: '100%', maxWidth: 1024, alignSelf: 'center' }}>
        {/* Header */}
        <View style={{ marginBottom: spacing(3) }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>Admin Dashboard</Text>
          <Text style={{ fontSize: 16, color: colors.textMuted }}>Manage your platform and monitor analytics</Text>
        </View>

        {/* Stats Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(2), marginBottom: spacing(2) }}>
          {/* Total Users */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Users</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary, marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              {stats?.totalUsers || 0}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
              <Text style={{ fontSize: 11, color: colors.textMuted }}>
                👥 Attendees: {recentUsers.filter((u: any) => u.role === 'attendee').length}
              </Text>
              <Text style={{ fontSize: 11, color: colors.textMuted }}>
                🎯 Organizers: {recentUsers.filter((u: any) => u.role === 'organizer').length}
              </Text>
            </View>
          </View>

          {/* Total Events */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Events</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary, marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              {stats?.totalEvents || 0}
            </Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              📅 Active: {recentEvents.filter((e: any) => new Date(e.startDate) > new Date()).length}
            </Text>
          </View>

          {/* Tickets Sold */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Tickets Sold</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary, marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              {stats?.totalTicketsSold || 0}
            </Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              📦 Orders: {stats?.totalOrders || 0}
            </Text>
          </View>

          {/* Total Revenue */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Total Revenue</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: '#10b981', marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              ₹{platformMetrics.totalRevenue.toFixed(2)}
            </Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              💰 All ticket sales
            </Text>
          </View>

          {/* Platform Revenue */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Platform Revenue</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: colors.primary, marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              ₹{platformMetrics.platformFee.toFixed(2)}
            </Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              📊 5% platform fee
            </Text>
          </View>

          {/* Organizer Revenue */}
          <View style={{ flexGrow: 1, flexBasis: '30%', minWidth: 150, backgroundColor: colors.surface, padding: spacing(2), borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.5) }}>Organizer Revenue</Text>
            <Text style={{ fontSize: 28, fontWeight: '800', color: '#10b981', marginBottom: spacing(0.5) }} numberOfLines={1} adjustsFontSizeToFit>
              ₹{platformMetrics.organizerRevenue.toFixed(2)}
            </Text>
            <Text style={{ fontSize: 11, color: colors.textMuted }}>
              🎪 95% to organizers
            </Text>
          </View>
        </View>

        {/* Users Section */}
        <Card style={{ marginBottom: spacing(2) }}>
          <CardHeader title="Recent Users" subtitle={`${users?.length || 0} total users • Showing latest registrations`} />
          <View style={{ gap: spacing(1) }}>
            {recentUsers?.slice(0, 10).map((u: any) => (
              <View
                key={u._id}
                style={{
                  padding: spacing(1.5),
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: 8,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing(0.5) }}>
                  <View style={{ flex: 1, paddingRight: spacing(1) }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }} numberOfLines={1}>{u.name}</Text>
                    <Text style={{ fontSize: 13, color: colors.textMuted }} numberOfLines={1}>{u.email}</Text>
                  </View>
                  <View
                    style={{
                      paddingHorizontal: spacing(1.5),
                      paddingVertical: spacing(0.5),
                      borderRadius: 12,
                      backgroundColor: u.role === 'admin' ? '#ef4444' : u.role === 'organizer' ? colors.primary : '#10b981',
                      flexShrink: 0,
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }}>{u.role}</Text>
                  </View>
                </View>
                {u.createdAt && (
                  <Text style={{ fontSize: 12, color: colors.textMuted }}>
                    Joined: {new Date(u.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                )}
              </View>
            ))}
            {!users || users.length === 0 ? (
              <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: spacing(2) }}>No users yet</Text>
            ) : null}
          </View>
        </Card>

        {/* Events Section */}
        <Card>
          <CardHeader title="Recent Events" subtitle={`${events?.length || 0} total events • Showing latest created`} />
          <View style={{ gap: spacing(1.5) }}>
            {recentEvents?.slice(0, 10).map((event: any) => (
              <Pressable
                key={event._id}
                onPress={() => router.push(`/event/${event._id}`)}
                style={{
                  padding: spacing(2),
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {event.category && (
                  <View
                    style={{
                      backgroundColor: colors.primary,
                      paddingHorizontal: spacing(1.5),
                      paddingVertical: spacing(0.5),
                      borderRadius: 6,
                      alignSelf: 'flex-start',
                      marginBottom: spacing(1),
                    }}
                  >
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '700' }}>{event.category}</Text>
                  </View>
                )}
                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>{event.title}</Text>
                {event.description && (
                  <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(1) }} numberOfLines={2}>
                    {event.description}
                  </Text>
                )}
                <View style={{ gap: spacing(0.5) }}>
                  <View style={{ flexDirection: 'row', gap: spacing(2), flexWrap: 'wrap' }}>
                    {event.startDate && (
                      <Text style={{ fontSize: 13, color: colors.textMuted }}>📅 {new Date(event.startDate).toLocaleDateString()}</Text>
                    )}
                    {event.location && (
                      <Text style={{ fontSize: 13, color: colors.textMuted }}>
                        📍 {typeof event.location === 'string' ? event.location : event.location.address || 'Location TBA'}
                      </Text>
                    )}
                    {event.organizer && (
                      <Text style={{ fontSize: 13, color: colors.textMuted }}>
                        👤 {typeof event.organizer === 'string' ? event.organizer : event.organizer.name || 'Organizer'}
                      </Text>
                    )}
                  </View>
                  {event.createdAt && (
                    <Text style={{ fontSize: 12, color: colors.textMuted, fontStyle: 'italic' }}>
                      Created: {new Date(event.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  )}
                </View>
              </Pressable>
            ))}
            {!events || events.length === 0 ? (
              <Text style={{ color: colors.textMuted, textAlign: 'center', paddingVertical: spacing(2) }}>No events yet</Text>
            ) : null}
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}
