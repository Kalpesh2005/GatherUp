import { useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable } from 'react-native';
import { useLocalSearchParams, Link, useRouter } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { EventsAPI, PurchasesAPI } from '@/lib/api';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader, CardFooter } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { Button } from '@/ui/Button';
import { useAuthContext } from '@/context/AuthContext';
import { showSuccess, showError } from '@/ui/Toast';
import { validateFields } from '@/lib/validation';
import { rw } from '@/ui/responsive';

export default function Checkout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = (params as any).id as string;
  const ticketId = (params as any).ticketId as string;
  const { user } = useAuthContext();
  const { data: event } = useQuery({ queryKey: ['event', id], queryFn: () => EventsAPI.get(id!), enabled: !!id });
  const { data: tickets } = useQuery({ queryKey: ['tickets', id], queryFn: () => EventsAPI.listTickets(id!), enabled: !!id });

  const [quantities, setQuantities] = useState<Record<string, string>>(ticketId ? { [ticketId]: '1' } : {});
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'phonepe' | 'gpay'>('upi');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    upiId: '',
  });

  const serviceFee = 10;
  const ticketTotal = useMemo(() => {
    if (!tickets) return 0;
    return tickets.reduce((sum: number, t: any) => {
      const q = Number(quantities[t._id] ?? '1') || 0;
      return sum + q * Number(t.price || 0);
    }, 0);
  }, [tickets, quantities]);
  const total = ticketTotal + serviceFee;

  const mutation = useMutation({
    mutationFn: async () => {
      console.log('Starting purchase...');
      // Build items from tickets list to ensure defaults are applied for any ticket without explicit quantity
      const items = (tickets || []).map((t: any) => {
        const qtyStr = quantities[t._id] ?? '1';
        return { ticketId: t._id, quantity: Number(qtyStr) || 0 };
      }).filter((i: any) => i.quantity > 0);

      console.log('Purchase items payload:', items);
      console.log('Items to purchase:', items);

      if (items.length === 0) {
        showError('No Tickets Selected', 'Please select at least one ticket to purchase.');
        throw new Error('Please select at least one ticket');
      }

      try {
        const result = await PurchasesAPI.purchase(items);
        console.log('Purchase result:', result);
        return result;
      } catch (error: any) {
        console.error('Purchase error (detailed):', error?.response?.data || error?.message || error);
        // surface backend message if available
        const serverMsg = error?.response?.data?.message;
        if (serverMsg) {
          showError('Purchase Failed', serverMsg);
        }
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('Purchase successful:', data);
      showSuccess('Payment Successful!', 'Your ticket has been confirmed. Check your email for details.');
      // If we have a purchase and at least one item, navigate to the ticket detail for the first item.
      try {
        const purchase = data as any;
        const item0 = purchase?.items?.[0];
        if (purchase?._id) {
          if (item0) {
            // If the item has its own id use that, otherwise use purchaseId-index format
            const targetId = item0._id || `${purchase._id}-0`;
            router.replace(`/ticket/${targetId}`);
            return;
          }
        }
      } catch (e) {
        console.error('Redirect after purchase failed', e);
      }
      // fallback
      setTimeout(() => {
        router.replace('/my-tickets');
      }, 1500);
    },
    onError: (e: any) => {
      console.error('Purchase mutation error:', e);
      const errorMessage = e?.response?.data?.message || e?.message || 'Unable to process payment. Please try again.';
      showError('Payment Failed', errorMessage);
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateCheckout = () => {
    const baseFields: Record<string, any> = {
      firstName: { value: formData.firstName, rules: ['required'] },
      lastName: { value: formData.lastName, rules: ['required'] },
      email: { value: formData.email, rules: ['required', 'email'] },
      phone: { value: formData.phone, rules: ['required', 'phone'] },
    };

    // payment-specific: require card details for card payments only.
    // For demo UPI/PhonePe/GPay flows we allow empty UPI id (demo processor doesn't need it).
    if (paymentMethod === 'card') {
      baseFields.cardNumber = { value: formData.cardNumber, rules: ['required'] };
      baseFields.expiryDate = { value: formData.expiryDate, rules: ['required'] };
      baseFields.cvv = { value: formData.cvv, rules: ['required'] };
    }

    const errs = validateFields(baseFields);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing(1) }}>Login Required</Text>
        <Text style={{ color: colors.textMuted, marginBottom: spacing(2), textAlign: 'center' }}>
          Please log in to purchase tickets
        </Text>
        <Button title="Go to Login" onPress={() => router.push('/login')} />
      </View>
    );
  }

  if (!event || !tickets)
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 16 }}>Loading checkout...</Text>
      </View>
    );

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, padding: spacing(2) }}>
        <View style={{ width: rw(95), maxWidth: 960, alignSelf: 'center', gap: spacing(2) }}>
          {/* Header */}
          <View style={{ marginBottom: spacing(1) }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>Checkout</Text>
            <Text style={{ fontSize: 16, color: colors.textMuted }}>Complete your ticket purchase</Text>
          </View>

          {/* Contact Information */}
          <Card>
            <CardHeader title="Contact Information" />
            <View style={{ gap: spacing(1.5) }}>
              <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>First Name *</Text>
                  <TextInput
                    value={formData.firstName}
                    onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                  {errors.firstName && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.firstName}</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>Last Name *</Text>
                  <TextInput
                    value={formData.lastName}
                    onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                  {errors.lastName && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.lastName}</Text>}
                </View>
              </View>
              <View>
                <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 14 }}>Email *</Text>
                <TextInput
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  keyboardType="email-address"
                  style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                />
                {errors.email && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.email}</Text>}
              </View>
              <View>
                <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 14 }}>Phone Number *</Text>
                <TextInput
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  keyboardType="phone-pad"
                  style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                />
                {errors.phone && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.phone}</Text>}
              </View>
            </View>
          </Card>

          {/* Ticket Selection */}
          <Card>
            <CardHeader title="Select Tickets" />
            <View style={{ gap: spacing(1.5) }}>
              {tickets.map((t: any) => (
                <View key={t._id} style={{ padding: spacing(1.5), backgroundColor: colors.surfaceAlt, borderRadius: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing(0.5) }}>
                    <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{t.name}</Text>
                    <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>₹{t.price}</Text>
                  </View>
                  {t.description && (
                    <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: spacing(1) }}>{t.description}</Text>
                  )}
                  <View>
                    <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>Quantity</Text>
                    <TextInput
                      placeholder="0"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="numeric"
                      value={quantities[t._id] || ''}
                      onChangeText={(val) => setQuantities((q) => ({ ...q, [t._id]: val }))}
                      style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                    />
                  </View>
                </View>
              ))}
            </View>
          </Card>

          {/* Payment Method Selection */}
          <Card>
            <CardHeader title="Payment Method" subtitle="Choose your preferred payment method" />
            <View style={{ gap: spacing(1.5) }}>
              {/* Payment Options */}
              <View style={{ flexDirection: 'row', gap: spacing(1), flexWrap: 'wrap' }}>
                <Pressable
                  onPress={() => setPaymentMethod('upi')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    padding: spacing(2),
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: paymentMethod === 'upi' ? colors.primary : colors.border,
                    backgroundColor: paymentMethod === 'upi' ? colors.primary + '10' : colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 32, marginBottom: spacing(0.5) }}>💳</Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>UPI</Text>
                </Pressable>
                <Pressable
                  onPress={() => setPaymentMethod('phonepe')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    padding: spacing(2),
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: paymentMethod === 'phonepe' ? colors.primary : colors.border,
                    backgroundColor: paymentMethod === 'phonepe' ? colors.primary + '10' : colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 32, marginBottom: spacing(0.5) }}>📱</Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>PhonePe</Text>
                </Pressable>
                <Pressable
                  onPress={() => setPaymentMethod('gpay')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    padding: spacing(2),
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: paymentMethod === 'gpay' ? colors.primary : colors.border,
                    backgroundColor: paymentMethod === 'gpay' ? colors.primary + '10' : colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 32, marginBottom: spacing(0.5) }}>🔷</Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>Google Pay</Text>
                </Pressable>
                <Pressable
                  onPress={() => setPaymentMethod('card')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    padding: spacing(2),
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: paymentMethod === 'card' ? colors.primary : colors.border,
                    backgroundColor: paymentMethod === 'card' ? colors.primary + '10' : colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 32, marginBottom: spacing(0.5) }}>💳</Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.text }}>Card</Text>
                </Pressable>
              </View>

              {/* UPI Payment */}
              {(paymentMethod === 'upi' || paymentMethod === 'phonepe' || paymentMethod === 'gpay') && (
                <View style={{ marginTop: spacing(1) }}>
                  <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>UPI ID *</Text>
                  <TextInput
                    placeholder="yourname@upi"
                    placeholderTextColor={colors.textMuted}
                    value={formData.upiId}
                    onChangeText={(text) => setFormData({ ...formData, upiId: text })}
                    style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                  />
                  {errors.upiId && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.upiId}</Text>}
                  <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: spacing(0.5) }}>
                    {paymentMethod === 'phonepe' && 'Enter your PhonePe UPI ID'}
                    {paymentMethod === 'gpay' && 'Enter your Google Pay UPI ID'}
                    {paymentMethod === 'upi' && 'Enter your UPI ID (works with any UPI app)'}
                  </Text>
                </View>
              )}

              {/* Card Payment */}
              {paymentMethod === 'card' && (
                <View style={{ gap: spacing(1.5), marginTop: spacing(1) }}>
                  <View>
                    <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>Card Number *</Text>
                    <TextInput
                      placeholder="4242 4242 4242 4242"
                      placeholderTextColor={colors.textMuted}
                      value={formData.cardNumber}
                      onChangeText={(text) => setFormData({ ...formData, cardNumber: text })}
                      keyboardType="numeric"
                      style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                    />
                    {errors.cardNumber && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.cardNumber}</Text>}
                  </View>
                  <View style={{ flexDirection: 'row', gap: spacing(1) }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>Expiry Date *</Text>
                      <TextInput
                        placeholder="MM/YY"
                        placeholderTextColor={colors.textMuted}
                        value={formData.expiryDate}
                        onChangeText={(text) => setFormData({ ...formData, expiryDate: text })}
                        style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                      />
                      {errors.expiryDate && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.expiryDate}</Text>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '600', marginBottom: spacing(0.5), fontSize: 16 }}>CVV *</Text>
                      <TextInput
                        placeholder="123"
                        placeholderTextColor={colors.textMuted}
                        value={formData.cvv}
                        onChangeText={(text) => setFormData({ ...formData, cvv: text })}
                        keyboardType="numeric"
                        secureTextEntry
                        style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing(1.5), color: colors.text, fontSize: 16 }}
                      />
                      {errors.cvv && <Text style={{ color: 'crimson', marginTop: spacing(0.5) }}>{errors.cvv}</Text>}
                    </View>
                  </View>
                </View>
              )}

              {/* Demo Notice */}
              <View style={{ backgroundColor: colors.surfaceAlt, padding: spacing(1.5), borderRadius: 8, marginTop: spacing(1) }}>
                <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center' }}>
                  ℹ️ This is a demo payment. No actual charges will be made.
                </Text>
              </View>
            </View>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader title="Order Summary" />
            <View style={{ gap: spacing(1) }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing(0.5) }}>{event.title}</Text>
              {event.startDate && (
                <Text style={{ fontSize: 14, color: colors.textMuted }}>{new Date(event.startDate).toLocaleDateString()}</Text>
              )}
              {event.location && (
                <Text style={{ fontSize: 14, color: colors.textMuted }}>
                  {typeof event.location === 'string' ? event.location : event.location.address || 'Location TBA'}
                </Text>
              )}
              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.textMuted }}>Ticket Price</Text>
                <Text style={{ color: colors.text, fontWeight: '600' }}>₹{ticketTotal.toFixed(2)}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.textMuted }}>Service Fee</Text>
                <Text style={{ color: colors.text, fontWeight: '600' }}>₹{serviceFee}</Text>
              </View>
              <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>Total</Text>
                <Text style={{ fontSize: 22, fontWeight: '800', color: colors.primary }}>₹{total.toFixed(2)}</Text>
              </View>
            </View>
            <CardFooter>
              <View style={{ width: '100%', gap: spacing(1) }}>
                <Button
                  title={mutation.isPending ? 'Processing...' : `Pay ₹${total.toFixed(2)}`}
                  onPress={() => {
                    const ok = validateCheckout();
                    if (!ok) {
                      showError('Validation failed', 'Please correct the highlighted fields.');
                      return;
                    }
                    mutation.mutate();
                  }}
                  disabled={mutation.isPending || ticketTotal === 0}
                />
                <Link href={`/event/${id}`} asChild>
                  <Button variant="outline" title="Back to Event" />
                </Link>
              </View>
            </CardFooter>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}
