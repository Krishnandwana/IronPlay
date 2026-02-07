/**
 * IronPlay Theme Configuration
 * Cyberpunk fitness aesthetic inspired by existing UI components
 */

export const theme = {
  colors: {
    primary: '#00e677',
    primaryDim: 'rgba(0, 230, 119, 0.6)',
    primaryVeryDim: 'rgba(0, 230, 119, 0.2)',
    
    background: {
      light: '#f5f8f7',
      dark: '#0f2319',
      cyberDark: '#050a08',
      cardDark: '#173627',
      hudDark: '#0A1811',
      cyberPanel: '#142920',
    },
    
    accent: {
      warning: '#FFAA00',
      error: '#FF4444',
      success: '#00e677',
      info: '#00B4D8',
    },
    
    text: {
      primary: '#FFFFFF',
      secondary: 'rgba(255, 255, 255, 0.6)',
      tertiary: 'rgba(255, 255, 255, 0.4)',
    },
  },
  
  fonts: {
    regular: 'SpaceGrotesk-Regular',
    medium: 'SpaceGrotesk-Medium',
    bold: 'SpaceGrotesk-Bold',
  },
  
  fontSizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 18,
    xl: 24,
    xxl: 32,
    xxxl: 48,
    display: 72,
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    full: 9999,
  },
  
  shadows: {
    neon: {
      shadowColor: '#00e677',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 15,
      elevation: 8,
    },
    neonIntense: {
      shadowColor: '#00e677',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 25,
      elevation: 12,
    },
    card: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
  },
  
  animations: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
};

export type Theme = typeof theme;
