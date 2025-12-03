import React from 'react';
import { TextInput, View, Text, ViewStyle, TextStyle } from 'react-native';
import { colors, radius, spacing } from './theme';
import { rf } from './responsive';


export type InputProps = React.ComponentProps<typeof TextInput> & {
  label?: string;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
};

export const Input: React.FC<InputProps> = ({ label, containerStyle, labelStyle, style, ...props }) => {
  return (
    <View style={[{ gap: spacing(0.5) }, containerStyle]}>
      {label ? (
        <Text style={[{ color: colors.text, fontSize: rf(16), fontWeight: '600' }, labelStyle]}>{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          {
            backgroundColor: 'transparent',
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: spacing(1.5),
            paddingVertical: spacing(1.25),
            borderRadius: radius.md,
            fontSize: rf(16),
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
};
