import { useEffect } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { AdminAPI, UsersAPI, EventsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing, radius } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import { getSocket } from '@/lib/socket';

import { rw } from '@/ui/responsive';

export default function Admin() {
  const { user } = useAuthContext();

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') {
      Alert.alert('Restricted', 'Admin only');
    }
  }, [user]);

  const { data: stats, refetch } = useQuery({ queryKey: ['admin-stats'], queryFn: () => AdminAPI.stats(), enabled: !!user && user.role === 'admin' });
  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    const socket = getSocket();
    if (!socket) return;
    const handler = (payload: any) => {
      try { refetch(); } catch { }
    };
    socket.on('purchase:created', handler);
    return () => {
      try { socket.off('purchase:created', handler); } catch { }
    };
  }, [user, refetch]);
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: () => UsersAPI.list(), enabled: !!user && user.role === 'admin' });
  const { data: events } = useQuery({ queryKey: ['events-admin'], queryFn: () => EventsAPI.list(), enabled: !!user && user.role === 'admin' });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2), alignItems: 'center' }}>
        <View style={{ width: rw(95), maxWidth: 1024, gap: spacing(2) }}>
          <Card>
            <CardHeader title="Admin Dashboard" subtitle="System overview" />
            <View style={{ flexDirection: 'row', gap: spacing(1.5), alignItems: 'flex-start' }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing(1.5), flex: 1 }}>
                <StatCard label="Users" value={stats?.users ?? 0} />
                <StatCard label="Events" value={stats?.events ?? 0} />
                <StatCard label="Tickets Sold" value={stats?.ticketsSold ?? 0} />
                <StatCard label="Total Revenue" value={`₹${Number(stats?.sales?.total ?? 0).toLocaleString('en-IN')}`} />
                <StatCard label="Platform Revenue" value={`₹${Number(stats?.sales?.adminTotal ?? 0).toLocaleString('en-IN')}`} />
                <StatCard label="Organizer Revenue" value={`₹${Number(stats?.sales?.organizerTotal ?? 0).toLocaleString('en-IN')}`} />
              </View>
              <View style={{ marginLeft: spacing(2) }}>
                <Button variant="outline" title="Refresh" onPress={() => refetch()} />
              </View>
            </View>
          </Card>

          {/* Listen for global purchase events to auto-refresh stats */}
          {user?.role === 'admin' && (
            <View>
              {/* hook into socket events */}
              {/** The useEffect below will attach to socket and call refetch on purchase events. */}
            </View>
          )}

          <Card>
            <CardHeader title="Users" />
            <View>
              {(users || []).map((item: any) => (
                <View key={item._id} style={{ paddingVertical: spacing(1), borderBottomWidth: 1, borderColor: colors.border }}>
                  <Text style={{ color: colors.text, fontWeight: '700' }}>{item.name} ({item.role})</Text>
                  <Text style={{ color: colors.textMuted }}>{item.email}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card>
            <CardHeader title="Events" />
            <View>
              {(events || []).map((item: any) => (
                <View key={item._id} style={{ paddingVertical: spacing(1), borderBottomWidth: 1, borderColor: colors.border }}>
                  <Text style={{ color: colors.text, fontWeight: '700' }}>{item.title}</Text>
                  {item.startDate ? (
                    <Text style={{ color: colors.textMuted }}>{new Date(item.startDate).toLocaleString('en-IN')}</Text>
                  ) : null}
                </View>
              ))}
            </View>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}

function StatCard({ label, value, accentColor }: { label: string; value: any; accentColor?: string }) {
  const bg = colors.surface;
  const accent = accentColor || colors.primaryLight;
  return (
    <TouchableOpacity activeOpacity={0.9} style={{
      flexGrow: 1,
      minWidth: 160,
      borderRadius: radius.md,
      overflow: 'hidden',
      backgroundColor: bg,
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing(1.25),
      borderWidth: 1,
      borderColor: colors.border,
    }}>
      <View style={{ width: 6, height: 48, borderRadius: 6, backgroundColor: accent, marginRight: spacing(1) }} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.textMuted, fontSize: 13 }}>{label}</Text>
        <Text numberOfLines={1} style={{ color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 6 }}>{String(value)}</Text>
      </View>
    </TouchableOpacity>
  );
}
