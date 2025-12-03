import { View, Text } from 'react-native';
import { Link } from 'expo-router';
import { colors, spacing } from '@/ui/theme';
import { Button } from '@/ui/Button';

export default function NotFound() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing(2) }}>
      <View style={{ width: '100%', maxWidth: 520, alignItems: 'center', gap: spacing(2) }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 28, textAlign: 'center' }}>Page not found</Text>
        <Text style={{ color: colors.textMuted, textAlign: 'center' }}>The page you are looking for doesn't exist or has been moved.</Text>
        <Link href="/" asChild>
          <Button title="Go Home" />
        </Link>
      </View>
    </View>
  );
}
