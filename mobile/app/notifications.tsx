import { View, Text, ScrollView, FlatList } from 'react-native';
import { useNotifications } from '@/context/NotificationsContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Button } from '@/ui/Button';

import { rw } from '@/ui/responsive';

export default function Notifications() {
  const { notifications, clear } = useNotifications();

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2), alignItems: 'center' }}>
        <View style={{ width: rw(95), maxWidth: 720, gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Notifications
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              Real-time updates
            </Text>
          </View>

          <Card>
            {notifications.length > 0 ? (
              <FlatList
                data={notifications}
                keyExtractor={(n) => n.id}
                renderItem={({ item }) => (
                  <View style={{ paddingVertical: spacing(1), borderBottomWidth: 1, borderColor: colors.border }}>
                    <Text style={{ color: colors.text, fontWeight: '700' }}>{item.title}</Text>
                    {item.body ? (
                      <Text style={{ color: colors.textMuted, marginTop: 4 }}>{item.body}</Text>
                    ) : null}
                    <Text style={{ color: colors.textMuted, marginTop: 4 }}>{new Date(item.ts).toLocaleString()}</Text>
                  </View>
                )}
              />
            ) : (
              <View style={{ padding: spacing(1) }}>
                <Text style={{ color: colors.textMuted }}>No notifications yet.</Text>
              </View>
            )}
            <CardFooter>
              <Button variant="outline" title="Clear All" onPress={clear} />
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
