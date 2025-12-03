import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { EventsAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { rw } from '@/ui/responsive';

export default function EditEvent() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = (params as any).id as string;
  const { user } = useAuthContext();

  const { data: event, isLoading } = useQuery({ queryKey: ['event', id], queryFn: () => EventsAPI.get(id!), enabled: !!id });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState('');
  const [image, setImage] = useState('');

  useEffect(() => {
    if (!user) return;
    if (!(user.role === 'organizer' || user.role === 'admin')) {
      Alert.alert('Restricted', 'Only organizers or admins can edit events.');
      router.replace('/');
    }
  }, [user]);

  useEffect(() => {
    if (!event) return;
    setTitle(event.title || '');
    setDescription(event.description || '');
    setCategory((event as any).category || '');
    setVenue(event.venue || '');
    const addr = (event.location && (event.location as any).address) || '';
    setLocation(addr);
    setCapacity(event.capacity ? String(event.capacity) : '');
    setImage((event as any).image || '');
    if (event.startDate) {
      const d = new Date(event.startDate);
      setDate(d.toISOString().slice(0, 10));
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      setTime(`${hh}:${mm}`);
    }
  }, [event]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!title || !date || !time) throw new Error('Please fill title, date and time');
      const startDate = new Date(`${date}T${time}:00`);
      const payload: any = {
        title,
        description,
        startDate,
        venue,
        capacity: capacity ? Number(capacity) : undefined,
        location: location ? { address: location } : undefined,
        image,
        category,
      };
      return EventsAPI.update(id!, payload);
    },
    onSuccess: () => {
      Alert.alert('Saved', 'Event updated successfully');
      router.replace(`/event/${id}`);
    },
    onError: (e: any) => Alert.alert('Error', e?.response?.data?.message || 'Failed to update event')
  });

  if (isLoading || !event) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2) }}>
        <Text style={{ color: colors.text }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2), alignItems: 'center' }}>
        <View style={{ width: rw(95), maxWidth: 720, gap: spacing(2) }}>
          <Card>
            <CardHeader title="Edit Event" subtitle="Update your event details" />
            <View style={{ gap: spacing(1.5) }}>
              <Input label="Event Title *" value={title} onChangeText={setTitle} placeholder="Event title" />
              <Input label="Description *" value={description} onChangeText={setDescription} placeholder="Describe your event..." multiline />
              <Input label="Category" value={category} onChangeText={setCategory} placeholder="Conference, Workshop..." />
              <Input label="Total Capacity" value={capacity} onChangeText={setCapacity} placeholder="500" keyboardType="numeric" />
              <Input label="Event Image URL" value={image} onChangeText={setImage} placeholder="https://example.com/image.jpg" />
            </View>
          </Card>

          <Card>
            <CardHeader title="Date & Location" />
            <View style={{ gap: spacing(1.5) }}>
              <Input label="Event Date *" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" />
              <Input label="Event Time *" value={time} onChangeText={setTime} placeholder="HH:mm" />
              <Input label="Venue Name *" value={venue} onChangeText={setVenue} placeholder="Venue" />
              <Input label="Full Address *" value={location} onChangeText={setLocation} placeholder="Full address" />
            </View>
          </Card>

          <Card>
            <CardFooter>
              <View style={{ gap: spacing(1.5) }}>
                <Button title={mutation.isPending ? 'Saving...' : 'Save Changes'} onPress={() => mutation.mutate()} disabled={mutation.isPending} />
                <Button variant="outline" title="Cancel" onPress={() => router.replace(`/event/${id}`)} />
              </View>
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
