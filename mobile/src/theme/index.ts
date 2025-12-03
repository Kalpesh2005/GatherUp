import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1976D2',
    primaryLight: '#63A4FF',
    primaryDark: '#004BA0',
    secondary: '#FF4081',
    secondaryLight: '#FF79B0',
    secondaryDark: '#C60055',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    error: '#D32F2F',
    errorLight: '#FF6659',
    text: '#212121',
    textSecondary: '#757575',
    textLight: '#BDBDBD',
    border: '#E0E0E0',
    success: '#388E3C',
    warning: '#F57C00',
    info: '#0288D1',
    white: '#FFFFFF',
    black: '#000000',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    circle: 9999,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: 'bold',
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '600',
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      lineHeight: 28,
    },
    body1: {
      fontSize: 16,
      lineHeight: 24,
    },
    body2: {
      fontSize: 14,
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '500',
      textTransform: 'uppercase',
    },
  },
  shadows: {
    xs: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 1,
      elevation: 1,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 8,
    },
  },
};

export type Theme = typeof theme;

declare module 'react-native-paper' {
  interface ThemeColors {
    primaryLight: string;
    primaryDark: string;
    secondaryLight: string;
    secondaryDark: string;
    textSecondary: string;
    textLight: string;
    border: string;
    success: string;
    warning: string;
    info: string;
    white: string;
    black: string;
  }

  interface ThemeSpacing {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  }

  interface ThemeBorderRadius {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    circle: number;
  }

  interface ThemeTypography {
    h1: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    h2: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    h3: {
      fontSize: number;
      fontWeight: string;
      lineHeight: number;
    };
    body1: {
      fontSize: number;
      lineHeight: number;
    };
    body2: {
      fontSize: number;
      lineHeight: number;
    };
    caption: {
      fontSize: number;
      lineHeight: number;
    };
    button: {
      fontSize: number;
      fontWeight: string;
      textTransform: string;
    };
  }

  interface ThemeShadows {
    xs: any;
    sm: any;
    md: any;
    lg: any;
  }

  interface Theme {
    spacing: ThemeSpacing;
    borderRadius: ThemeBorderRadius;
    typography: ThemeTypography;
    shadows: ThemeShadows;
  }
}
