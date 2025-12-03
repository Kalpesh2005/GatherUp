import { View, Text, ScrollView, Pressable, TextInput } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import { EventsAPI } from '@/lib/api';
import { router } from 'expo-router';
import { colors, spacing } from '@/ui/theme';
import { rw } from '@/ui/responsive';

export default function Events() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => EventsAPI.list({}),
  });

  // Filter events based on search query
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) {
      return data || [];
    }

    const query = searchQuery.toLowerCase();
    return (data || []).filter((event: any) => {
      const titleMatch = event.title?.toLowerCase().includes(query);
      const descriptionMatch = event.description?.toLowerCase().includes(query);
      const categoryMatch = event.category?.toLowerCase().includes(query);
      const locationMatch =
        (typeof event.location === 'string' && event.location.toLowerCase().includes(query)) ||
        (event.location?.address?.toLowerCase().includes(query)) ||
        (event.venue?.toLowerCase().includes(query));

      return titleMatch || descriptionMatch || categoryMatch || locationMatch;
    });
  }, [data, searchQuery]);

  if (isLoading)
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 16 }}>Loading events...</Text>
      </View>
    );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: spacing(2), width: '100%', maxWidth: 1024, alignSelf: 'center' }}>
        {/* Header */}
        <View style={{ marginBottom: spacing(2) }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
            Discover Events
          </Text>
          <Text style={{ fontSize: 16, color: colors.textMuted }}>
            Find and book tickets to amazing events
          </Text>
        </View>

        {/* Search Input */}
        <View style={{ marginBottom: spacing(2) }}>
          <TextInput
            placeholder="Search events by title, category, location..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 12,
              padding: spacing(2),
              color: colors.text,
              fontSize: 16,
            }}
          />
          {searchQuery.trim() && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: spacing(2),
                top: spacing(2),
                padding: spacing(0.5),
              }}
            >
              <Text style={{ color: colors.textMuted, fontSize: 18 }}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Events Count */}
        <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(2) }}>
          {searchQuery.trim()
            ? `Found ${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''}`
            : `${(data || []).length} events available`
          }
        </Text>

        {/* Events List */}
        <View style={{ gap: spacing(2) }}>
          {filteredEvents.length > 0 ? (
            filteredEvents.map((item: any) => (
              <Pressable
                key={item._id}
                onPress={() => router.push(`/event/${item._id}`)}
                style={{ backgroundColor: colors.surface, borderRadius: 12, padding: spacing(2), borderWidth: 1, borderColor: colors.border }}
              >
                {/* Category Badge */}
                {item.category && (
                  <View style={{ backgroundColor: colors.primary, paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.5), borderRadius: 6, alignSelf: 'flex-start', marginBottom: spacing(1) }}>
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '700' }}>{item.category}</Text>
                  </View>
                )}

                {/* Event Title */}
                <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>{item.title}</Text>

                {/* Event Description */}
                {item.description && (
                  <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(1) }} numberOfLines={2}>
                    {item.description}
                  </Text>
                )}

                {/* Event Details */}
                <View style={{ gap: spacing(0.5) }}>
                  {item.startDate && (
                    <Text style={{ fontSize: 14, color: colors.textMuted }}>
                      📅 {new Date(item.startDate).toLocaleDateString()}
                    </Text>
                  )}
                  {item.location && (
                    <Text style={{ fontSize: 14, color: colors.textMuted }}>
                      📍 {typeof item.location === 'string' ? item.location : item.location.address || 'Location TBA'}
                    </Text>
                  )}
                </View>

                {/* View Details Button */}
                <View style={{ marginTop: spacing(1.5) }}>
                  <View style={{ backgroundColor: colors.primary, paddingVertical: spacing(1), paddingHorizontal: spacing(2), borderRadius: 8, alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontWeight: '700' }}>View Details</Text>
                  </View>
                </View>
              </Pressable>
            ))
          ) : (
            <View style={{ padding: spacing(4), alignItems: 'center' }}>
              <Text style={{ fontSize: 48, marginBottom: spacing(2) }}>🔍</Text>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing(1) }}>
                No events found
              </Text>
              <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: 'center' }}>
                {searchQuery.trim()
                  ? `No events match "${searchQuery}". Try a different search.`
                  : 'No events available at the moment'
                }
              </Text>
              {searchQuery.trim() && (
                <Pressable
                  onPress={() => setSearchQuery('')}
                  style={{
                    marginTop: spacing(2),
                    backgroundColor: colors.primary,
                    paddingHorizontal: spacing(3),
                    paddingVertical: spacing(1.5),
                    borderRadius: 8,
                  }}
                >
                  <Text style={{ color: 'white', fontWeight: '700' }}>Clear Search</Text>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
