import React from 'react';
import {
  Pressable,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
  PressableProps,
  GestureResponderEvent,
  PressableStateCallbackType,
} from 'react-native';
import { colors, radius, spacing } from './theme';
import { rf } from './responsive';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  title: string;
  variant?: 'primary' | 'outline' | 'ghost' | 'success' | 'danger';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export const Button = React.forwardRef<React.ElementRef<typeof Pressable>, ButtonProps>(
  ({ title, onPress, disabled, variant = 'primary', style, textStyle, ...rest }, ref) => {
    const base: ViewStyle = {
      paddingVertical: spacing(1.5),
      paddingHorizontal: spacing(2),
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'transparent',
    };

    const variants: Record<string, ViewStyle> = {
      primary: { backgroundColor: colors.primary },
      outline: { backgroundColor: 'transparent', borderColor: colors.border },
      ghost: { backgroundColor: 'transparent' },
      success: { backgroundColor: colors.success },
      danger: { backgroundColor: colors.danger },
    };

    const labelBase: TextStyle = { color: colors.text, fontWeight: '700', fontSize: rf(15) };
    const labelVariant: Record<string, TextStyle> = {
      primary: { color: 'white' },
      outline: { color: colors.text },
      ghost: { color: colors.text },
      success: { color: 'white' },
      danger: { color: 'white' },
    };

    const handlePress = (event: GestureResponderEvent) => {
      if (!onPress) return;
      try {
        const result = onPress(event);
        const maybePromise: any = result;
        if (maybePromise && typeof maybePromise.then === 'function') {
          (maybePromise as Promise<void>).catch((error: any) => console.error('Button onPress error:', error));
        }
      } catch (error) {
        console.error('Button onPress error:', error);
      }
    };

    const pressableStyle = ({ pressed }: PressableStateCallbackType): StyleProp<ViewStyle> => [
      base,
      variants[variant],
      { opacity: disabled ? 0.6 : pressed ? 0.9 : 1 },
      style,
    ];

    return (
      <Pressable
        ref={ref as any}
        onPress={handlePress}
        disabled={disabled}
        style={pressableStyle}
        {...rest}
      >
        <Text style={[labelBase, labelVariant[variant], textStyle]}>{title}</Text>
      </Pressable>
    );
  }
);
Button.displayName = 'Button';
