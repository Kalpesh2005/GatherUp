import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { colors, radius, spacing, shadow } from './theme';
import { rf } from './responsive';

export const Card: React.FC<{ style?: ViewStyle; children: React.ReactNode }> = ({ style, children }) => (
  <View style={[{ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing(2) }, style]}>
    {children}
  </View>
);

export const CardHeader: React.FC<{ title?: string; subtitle?: string } & { children?: React.ReactNode }> = ({ title, subtitle, children }) => (
  <View style={{ marginBottom: spacing(1.5) }}>
    {title ? <Text style={{ color: colors.text, fontSize: rf(20), fontWeight: '800' }}>{title}</Text> : null}
    {subtitle ? <Text style={{ color: colors.textMuted, marginTop: spacing(0.5), fontSize: rf(14) }}>{subtitle}</Text> : null}
    {children}
  </View>
);

export const CardFooter: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <View style={{ marginTop: spacing(2) }}>
    {children}
  </View>
);
