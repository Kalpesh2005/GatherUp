import { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, Link, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EventsAPI, TicketsAPI } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { validateFields } from '@/lib/validation';
import { rw } from '@/ui/responsive';

export default function ManageTickets() {
  const router = useRouter();
  const { user } = useAuthContext();
  const params = useLocalSearchParams();
  const id = (params as any).id as string;
  const qc = useQueryClient();

  useEffect(() => {
    if (!user) return;
    if (!(user.role === 'organizer' || user.role === 'admin')) {
      Alert.alert('Restricted', 'Only organizers or admins can manage tickets.');
      router.replace('/');
    }
  }, [user]);

  const { data: event } = useQuery({ queryKey: ['event', id], queryFn: () => EventsAPI.get(id!), enabled: !!id });
  const { data: tickets } = useQuery({ queryKey: ['tickets', id], queryFn: () => EventsAPI.listTickets(id!), enabled: !!id });

  // listen for purchase events and refresh tickets (so 'sold' counts update)
  useEffect(() => {
    if (!id) return;
    const socket = getSocket();
    if (!socket) return;
    const handler = (payload: any) => {
      try {
        // the purchase payload may include items; we simply invalidate the tickets list for this event
        qc.invalidateQueries({ queryKey: ['tickets', id] });
        qc.invalidateQueries({ queryKey: ['event', id] });
      } catch (e) { }
    };
    socket.on('purchase:created', handler);
    return () => {
      try { socket.off('purchase:created', handler); } catch (e) { }
    };
  }, [id, qc]);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');

  const createMutation = useMutation({
    mutationFn: async () => {
      const errs = validateFields({
        name: { value: name, rules: ['required'] },
        price: { value: price, rules: ['required', 'numeric'] },
        quantity: { value: quantity, rules: ['required', 'numeric'] },
      });
      if (Object.keys(errs).length > 0) throw new Error('Fill all required ticket fields');
      return TicketsAPI.create(id!, { name, description, price: Number(price), quantity: Number(quantity) });
    },
    onSuccess: () => {
      setName(''); setPrice(''); setQuantity(''); setDescription('');
      qc.invalidateQueries({ queryKey: ['tickets', id] });
      Alert.alert('Success', 'Ticket type added');
    },
    onError: (e: any) => Alert.alert('Error', e?.response?.data?.message || 'Failed to add ticket')
  });

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2), alignItems: 'center' }}>
        <View style={{ width: rw(95), maxWidth: 720, gap: spacing(2) }}>
          <Card>
            <CardHeader title={event ? `Manage Tickets • ${event.title}` : 'Manage Tickets'} subtitle="Create and review ticket types for your event" />
            <View style={{ gap: spacing(1) }}>
              {(tickets || []).length > 0 ? (
                <View>
                  {tickets.map((item: any) => (
                    <View key={item._id} style={{ paddingVertical: spacing(1), flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ color: colors.text, fontWeight: '700' }}>{item.name}</Text>
                      <Text style={{ color: colors.textMuted }}>
                        ₹{Number(item.price || 0).toLocaleString('en-IN')} • Qty: {item.quantity ?? 0} • Sold: {item.sold ?? 0}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={{ color: colors.textMuted }}>No tickets yet.</Text>
              )}
            </View>
          </Card>

          <Card>
            <CardHeader title="Add Ticket Type" />
            <View style={{ gap: spacing(1.5) }}>
              <Input label="Name *" value={name} onChangeText={setName} placeholder="General Admission" />
              <Input label="Price (₹) *" value={price} onChangeText={setPrice} placeholder="199" keyboardType="numeric" />
              <Input label="Quantity *" value={quantity} onChangeText={setQuantity} placeholder="100" keyboardType="numeric" />
              <Input label="Description" value={description} onChangeText={setDescription} placeholder="Optional" />
            </View>
            <CardFooter>
              <Button title={createMutation.isPending ? 'Adding...' : 'Add Ticket Type'} onPress={() => createMutation.mutate()} disabled={createMutation.isPending} />
            </CardFooter>
          </Card>

          <Card>
            <CardHeader title="Back to Event" />
            <CardFooter>
              <Link href={`/event/${id}`} asChild>
                <Button variant="outline" title="View Event" />
              </Link>
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
