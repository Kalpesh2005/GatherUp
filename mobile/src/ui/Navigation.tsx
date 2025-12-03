import { View, Text, Pressable, ScrollView } from 'react-native';
import { Link, usePathname } from 'expo-router';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from './theme';
import { useRouter } from 'expo-router';
import { rf, rSize } from './responsive';

export function Navigation() {
  const { user, signOut } = useAuthContext();
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Events', href: '/events' },
    { label: 'My Tickets', href: '/my-tickets', roles: ['attendee', 'organizer'] },
    { label: 'My Bookings', href: '/my-bookings', roles: ['attendee'] },
    { label: 'Dashboard', href: '/dashboard', roles: ['organizer', 'admin'] },
    { label: 'Admin', href: '/admin', roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.role);
  });

  const renderNavButton = (item: { label: string; href: string }) => {
    const active = isActive(item.href);
    return (
      <Link key={item.href} href={item.href} asChild>
        <Pressable
          style={{
            paddingHorizontal: spacing(2.5),
            paddingVertical: spacing(1.25),
            borderRadius: 24,
            backgroundColor: active ? colors.primary : 'transparent',
            borderWidth: active ? 0 : 1,
            borderColor: active ? 'transparent' : colors.border,
          }}
        >
          <Text
            style={{
              color: active ? 'white' : colors.text,
              fontSize: rf(15),
              fontWeight: active ? '700' : '600',
              letterSpacing: 0.3,
            }}
          >
            {item.label}
          </Text>
        </Pressable>
      </Link>
    );
  };

  return (
    <View style={{ backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      {/* Top Bar */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing(2),
        paddingVertical: spacing(1.5),
        backgroundColor: colors.primary,
        gap: spacing(2),
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minWidth: rSize(60) }}>
          {/* Back button removed */}
        </View>

        <View style={{ flex: 1, alignItems: 'center' }}>
          <Link href="/" asChild>
            <Pressable>
              <Text style={{ fontSize: rf(20), fontWeight: '800', color: 'white' }} numberOfLines={1}>EventHub</Text>
            </Pressable>
          </Link>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', minWidth: rSize(60) }}>
          {user ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing(1) }}>
              <Link href="/profile" asChild>
                <Pressable style={{
                  width: rSize(36),
                  height: rSize(36),
                  borderRadius: rSize(18),
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <Text style={{ color: 'white', fontSize: rf(16), fontWeight: '700' }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </Text>
                </Pressable>
              </Link>
              <Pressable
                onPress={signOut}
                style={{
                  paddingHorizontal: spacing(1.5),
                  paddingVertical: spacing(0.75),
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  borderRadius: 6,
                }}
              >
                <Text style={{ color: 'white', fontSize: rf(14), fontWeight: '600' }}>Logout</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', gap: spacing(1) }}>
              <Link href="/login" asChild>
                <Pressable style={{
                  paddingHorizontal: spacing(1.5),
                  paddingVertical: spacing(0.75),
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  borderRadius: 6,
                }}>
                  <Text style={{ color: 'white', fontSize: rf(14), fontWeight: '600' }}>Login</Text>
                </Pressable>
              </Link>
              <Link href="/signup" asChild>
                <Pressable style={{
                  paddingHorizontal: spacing(1.5),
                  paddingVertical: spacing(0.75),
                  backgroundColor: 'white',
                  borderRadius: 6,
                }}>
                  <Text style={{ color: colors.primary, fontSize: rf(14), fontWeight: '700' }}>Sign Up</Text>
                </Pressable>
              </Link>
            </View>
          )}
        </View>
      </View>

      {/* Navigation Links */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing(2),
          paddingVertical: spacing(1),
          gap: spacing(1),
          alignItems: 'center',
        }}
      >
        {renderNavButton({ label: 'Home', href: '/' })}
        {renderNavButton({ label: 'Events', href: '/events' })}
        {user && filteredNavItems.slice(2).map(renderNavButton)}
        {!user && null}
      </ScrollView>
    </View>
  );
}
