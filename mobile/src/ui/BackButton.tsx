import { Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { colors, spacing } from './theme';

interface BackButtonProps {
  title?: string;
  onPress?: () => void;
}

export function BackButton({ title = '← Back', onPress }: BackButtonProps) {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.back();
    }
  };

  return (
    <Pressable 
      onPress={handlePress}
      style={{ 
        marginBottom: spacing(2),
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ 
        color: colors.primary, 
        fontSize: 16, 
        fontWeight: '600' 
      }}>
        {title}
      </Text>
    </Pressable>
  );
}
