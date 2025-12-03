import { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { EventsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { showSuccess, showError } from '@/ui/Toast';
import { validateFields } from '@/lib/validation';
import { rw } from '@/ui/responsive';

export default function CreateEvent() {
  const { user } = useAuthContext();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(''); // YYYY-MM-DD
  const [time, setTime] = useState(''); // HH:mm
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState(''); // full address
  const [capacity, setCapacity] = useState('');
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user || !(user.role === 'organizer' || user.role === 'admin')) {
        showError('Access Restricted', 'Only organizers or admins can create events.');
        router.replace('/');
        return Promise.reject(new Error('restricted'));
      }
      const errs = validateFields({
        title: { value: title, rules: ['required'] },
        date: { value: date, rules: ['required'] },
        time: { value: time, rules: ['required'] },
      });
      if (Object.keys(errs).length > 0) throw new Error('Please fill title, date and time');
      const startDate = new Date(`${date}T${time}:00`);
      const payload: any = {
        title,
        description,
        startDate,
        venue,
        capacity: capacity ? Number(capacity) : undefined,
        location: location ? { address: location } : undefined,
        category,
      };
      return EventsAPI.create(payload);
    },
    onSuccess: (ev: any) => {
      const eventId = ev?._id || ev?.id;
      showSuccess('Event Created', 'Your event has been created successfully! Now add ticket types.');
      if (eventId) {
        try {
          router.replace(`/event/${eventId}/manage-tickets`);
        } catch (e) {
          showError('Navigation Error', 'Unable to navigate to manage tickets.');
        }
      } else {
        showError('Missing Event ID', 'Event was created but ID was not returned.');
      }
    },
    onError: (e: any) => showError('Event Creation Failed', e?.response?.data?.message || 'Failed to create event. Please try again.')
  });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2), alignItems: 'center' }}>
        <View style={{ width: rw(95), maxWidth: 720, gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
              Create Event
            </Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>
              Fill in the details to create your event
            </Text>
          </View>

          <Card>
            <CardHeader title="Event Information" subtitle="Basic details about your event" />
            <View style={{ gap: spacing(1.5) }}>
              <Input label="Event Title *" value={title} onChangeText={setTitle} placeholder="Tech Innovation Summit 2025" />
              <Input label="Description *" value={description} onChangeText={setDescription} placeholder="Describe your event..." multiline />
              <Input label="Category *" value={category} onChangeText={setCategory} placeholder="Conference, Workshop, Music, Sports..." />
              <Input label="Total Capacity *" value={capacity} onChangeText={setCapacity} placeholder="500" keyboardType="numeric" />
            </View>
          </Card>

          <Card>
            <CardHeader title="Date & Location" subtitle="When and where will your event take place?" />
            <View style={{ gap: spacing(1.5) }}>
              <Input label="Event Date *" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD (e.g., 2024-12-25)" />
              <Input label="Event Time *" value={time} onChangeText={setTime} placeholder="HH:mm (e.g., 18:30)" />
              <Input label="Venue Name *" value={venue} onChangeText={setVenue} placeholder="e.g., Taj Hotel, NSCI Dome, Phoenix Marketcity" />
              <Input label="Full Address *" value={location} onChangeText={setLocation} placeholder="e.g., MG Road, Bangalore, Karnataka 560001" />
            </View>
          </Card>

          <Card>
            <CardHeader title="Next step" subtitle="Create the event then add ticket types" />
            <CardFooter>
              <Button title={mutation.isPending ? 'Creating...' : 'Create Event'} onPress={() => mutation.mutate()} disabled={mutation.isPending} />
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
