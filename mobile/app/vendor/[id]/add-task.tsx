import { useState } from 'react';
import { View, Text, ScrollView, Alert, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VendorsAPI, EventsAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';

export default function AddTask() {
  const params = useLocalSearchParams();
  const { id } = params as { id: string };
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: vendor } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => VendorsAPI.get(id),
    enabled: !!id,
  });

  const { data: events } = useQuery({
    queryKey: ['events'],
    queryFn: () => EventsAPI.list(),
  });

  const [eventId, setEventId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  const assignMutation = useMutation({
    mutationFn: (data: any) => VendorsAPI.assignTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendor-tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['vendor', id] });
      Alert.alert('Success', 'Task assigned successfully');
      console.log('✅ Navigating to vendor tasks page for vendorId:', id);
      router.push(`/vendor/${id}/tasks`);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to assign task');
    },
  });

  const handleSubmit = () => {
    if (!eventId || !title.trim() || !description.trim() || !dueDate) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    assignMutation.mutate({
      eventId,
      title: title.trim(),
      description: description.trim(),
      dueDate: new Date(dueDate).toISOString(),
    });
  };

  const myEvents = events?.filter((e: any) => e.organizer === vendor?.organizer?._id || e.organizer === vendor?.organizer) || [];

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: '100%', maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          <Card>
            <CardHeader
              title="Assign Task"
              subtitle={`Assign a new task to ${vendor?.name}`}
            />

            <View style={{ gap: spacing(2) }}>
              <View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Event *
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: spacing(1) }}
                >
                  <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                    {myEvents.map((event: any) => (
                      <Button
                        key={event._id}
                        variant={eventId === event._id ? 'primary' : 'outline'}
                        title={event.title}
                        onPress={() => setEventId(event._id)}
                        style={{ minWidth: 150 }}
                      />
                    ))}
                  </View>
                </ScrollView>
                {myEvents.length === 0 && (
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                    No events available. Create an event first.
                  </Text>
                )}
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Task Title *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                  }}
                  placeholder="Enter task title"
                  placeholderTextColor={colors.textMuted}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Description *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                    minHeight: 100,
                    textAlignVertical: 'top',
                  }}
                  placeholder="Enter task description"
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: spacing(0.5) }}>
                  Due Date *
                </Text>
                <TextInput
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing(1.5),
                    color: colors.text,
                    fontSize: 16,
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  value={dueDate}
                  onChangeText={setDueDate}
                />
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: spacing(0.5) }}>
                  Format: YYYY-MM-DD (e.g., 2024-12-31)
                </Text>
              </View>

              <View style={{ flexDirection: 'row', gap: spacing(1), marginTop: spacing(1) }}>
                <Button
                  variant="outline"
                  title="Cancel"
                  onPress={() => router.back()}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Assign Task"
                  onPress={handleSubmit}
                  disabled={assignMutation.isPending || myEvents.length === 0}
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

