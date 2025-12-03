import { Link, router } from 'expo-router';
import { View, Text, ScrollView, TextInput, Pressable, RefreshControl, ActivityIndicator } from 'react-native';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Button } from '@/ui/Button';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EventsAPI } from '@/lib/api';
// removed dev-only imports for backend override
import { showError } from '@/ui/Toast';
import { rw, rf } from '@/ui/responsive';

export default function Home() {
  const { user } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch real events from backend
  const { data: events, refetch, isLoading, error } = useQuery({
    queryKey: ['featured-events'],
    queryFn: () => EventsAPI.list(),
    retry: 1,
    retryDelay: 1000,
    onError: (err: any) => {
      console.error('Events fetch error', err?.message || err);
      // Don't show error alert on initial load, just log it
    }
  } as any);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Get first 3 events as featured
  const featuredEvents = (events as any[] | undefined)?.slice(0, 3) || [];



  const features = [
    {
      icon: '📅',
      title: 'Easy Event Booking',
      description: 'Book events in minutes with our intuitive platform',
    },
    {
      icon: '🔒',
      title: 'Secure Payments',
      description: 'Safe and secure payment processing for all transactions',
    },
    {
      icon: '⚡',
      title: 'Instant Tickets',
      description: 'Get your tickets instantly delivered to your email',
    },
  ];

  const handleSearch = () => {
    const q = (searchQuery || '').trim();
    if (!q) {
      try { showError('Please enter a search term'); } catch { }
      return;
    }
    router.push(`/events?q=${encodeURIComponent(q)}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* Hero Section */}
        <View style={{ backgroundColor: colors.primary, paddingVertical: spacing(6), paddingHorizontal: spacing(2) }}>
          <View style={{ maxWidth: 720, alignSelf: 'center', width: '100%' }}>

            <Text style={{ color: 'white', fontSize: rf(32), fontWeight: '800', textAlign: 'center', marginBottom: spacing(2) }}>
              Discover Amazing Events{"\n"}Near You
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: rf(16), textAlign: 'center', marginBottom: spacing(3) }}>
              Find and book tickets for concerts, conferences, workshops, and more.
            </Text>

            {/* Search Bar */}
            <View style={{ backgroundColor: 'white', borderRadius: 12, padding: spacing(1), flexDirection: 'row', gap: spacing(1) }}>
              <TextInput
                placeholder="Search events..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
                style={{ flex: 1, paddingHorizontal: spacing(1.5), paddingVertical: spacing(1), fontSize: rf(16) }}
              />
              <Pressable
                onPress={handleSearch}
                style={{ backgroundColor: colors.primary, paddingHorizontal: spacing(2), paddingVertical: spacing(1.25), borderRadius: 8, justifyContent: 'center' }}
              >
                <Text style={{ color: 'white', fontWeight: '700', fontSize: rf(15) }}>Search</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Featured Events */}
        <View style={{ paddingVertical: spacing(4), paddingHorizontal: spacing(2) }}>
          <View style={{ maxWidth: 720, alignSelf: 'center', width: '100%' }}>
            <Text style={{ fontSize: rf(28), fontWeight: '800', textAlign: 'center', color: colors.text, marginBottom: spacing(1) }}>
              Featured Events
            </Text>
            <Text style={{ fontSize: rf(16), textAlign: 'center', color: colors.textMuted, marginBottom: spacing(3) }}>
              Discover the hottest events happening around you
            </Text>

            <View style={{ gap: spacing(2), marginBottom: spacing(3) }}>
              {isLoading ? (
                <View style={{ padding: spacing(4), alignItems: 'center' }}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={{ marginTop: spacing(2), color: colors.textMuted, fontSize: rf(14) }}>
                    Loading events...
                  </Text>
                </View>
              ) : error ? (
                <View style={{ padding: spacing(4), alignItems: 'center' }}>
                  <Text style={{ fontSize: rf(48), marginBottom: spacing(2) }}>⚠️</Text>
                  <Text style={{ fontSize: rf(18), fontWeight: '700', color: colors.text, marginBottom: spacing(0.5) }}>
                    Connection Error
                  </Text>
                  <Text style={{ fontSize: rf(14), color: colors.textMuted, textAlign: 'center', marginBottom: spacing(2) }}>
                    Could not connect to the server. Make sure the backend is running on port 4000.
                  </Text>
                  <Button variant="outline" title="Retry" onPress={() => refetch()} />
                </View>
              ) : featuredEvents.length > 0 ? (
                featuredEvents.map((event: any) => (
                  <Pressable
                    key={event._id}
                    onPress={() => router.push(`/event/${event._id}`)}
                    style={{ backgroundColor: 'white', borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}
                  >
                    {event.category && (
                      <View style={{ backgroundColor: colors.primary, paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.5), borderRadius: 6, alignSelf: 'flex-start', marginBottom: spacing(1) }}>
                        <Text style={{ color: 'white', fontSize: rf(12), fontWeight: '700' }}>{event.category}</Text>
                      </View>
                    )}
                    <Text style={{ fontSize: rf(18), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>{event.title}</Text>
                    {event.startDate && (
                      <Text style={{ fontSize: rf(14), color: colors.textMuted, marginBottom: spacing(0.5) }}>
                        📅 {new Date(event.startDate).toLocaleDateString()}
                      </Text>
                    )}
                    {event.location && (
                      <Text style={{ fontSize: rf(14), color: colors.textMuted, marginBottom: spacing(1) }}>
                        📍 {typeof event.location === 'string' ? event.location : event.location.address || 'Location TBA'}
                      </Text>
                    )}
                    {event.description && (
                      <Text style={{ fontSize: rf(13), color: colors.textMuted, marginBottom: spacing(1) }} numberOfLines={2}>
                        {event.description}
                      </Text>
                    )}
                  </Pressable>
                ))
              ) : (
                <View style={{ padding: spacing(4), alignItems: 'center' }}>
                  <Text style={{ fontSize: rf(48), marginBottom: spacing(2) }}>🎉</Text>
                  <Text style={{ fontSize: rf(18), fontWeight: '700', color: colors.text, marginBottom: spacing(0.5) }}>No Events Yet</Text>
                  <Text style={{ fontSize: rf(14), color: colors.textMuted, textAlign: 'center' }}>Be the first to create an amazing event!</Text>
                </View>
              )}
            </View>

            <Link href="/events" asChild>
              <Button variant="outline" title="View All Events" />
            </Link>
          </View>
        </View>

        {/* Features */}
        <View style={{ backgroundColor: 'transparent', paddingVertical: spacing(4), paddingHorizontal: spacing(2) }}>
          <View style={{ maxWidth: 720, alignSelf: 'center', width: '100%' }}>
            <Text style={{ fontSize: rf(28), fontWeight: '800', textAlign: 'center', color: colors.text, marginBottom: spacing(1) }}>
              Why Choose EventHub?
            </Text>
            <Text style={{ fontSize: rf(16), textAlign: 'center', color: colors.textMuted, marginBottom: spacing(3) }}>
              The best platform for discovering and managing events
            </Text>

            <View style={{ gap: spacing(2) }}>
              {features.map((feature, index) => (
                <View
                  key={index}
                  style={{ backgroundColor: 'white', borderRadius: 12, padding: spacing(2.5), borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}
                >
                  <Text style={{ fontSize: rf(40), marginBottom: spacing(1) }}>{feature.icon}</Text>
                  <Text style={{ fontSize: rf(18), fontWeight: '800', color: colors.text, marginBottom: spacing(0.5), textAlign: 'center' }}>
                    {feature.title}
                  </Text>
                  <Text style={{ fontSize: rf(14), color: colors.textMuted, textAlign: 'center' }}>
                    {feature.description}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>



        {/* CTA Section - Only for Organizers/Admins or Not Logged In */}
        {(!user || user.role === 'organizer' || user.role === 'admin') && (
          <View style={{ paddingVertical: spacing(4), paddingHorizontal: spacing(2) }}>
            <View style={{ maxWidth: 720, alignSelf: 'center', width: '100%' }}>
              <View style={{ backgroundColor: colors.primary, borderRadius: 16, padding: spacing(3), alignItems: 'center' }}>
                <Text style={{ fontSize: rf(28), fontWeight: '800', color: 'white', marginBottom: spacing(1), textAlign: 'center' }}>
                  {user ? 'Create Your Next Event' : 'Ready to Create Your Event?'}
                </Text>
                <Text style={{ fontSize: rf(16), color: 'rgba(255,255,255,0.9)', marginBottom: spacing(2), textAlign: 'center' }}>
                  {user ? 'Manage and grow your events with ease' : 'Join thousands of event organizers who trust EventHub'}
                </Text>
                {user ? (
                  <Link href="/create-event" asChild>
                    <Button variant="success" title="Create Event" />
                  </Link>
                ) : (
                  <Link href="/signup" asChild>
                    <Button variant="success" title="Get Started" />
                  </Link>
                )}
              </View>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

