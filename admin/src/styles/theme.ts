export const darkTheme = {
  colors: {
    primary: '#D4AF37', // Luxe Gold
    primaryDark: '#AA8417',
    secondary: '#0C0A09', // Deep dark obsidian for active menu text/contrast on gold
    background: '#0C0A09', // Clean dark obsidian background
    surface: '#161413', // Deep matte stone gray for card surfaces
    text: '#F5F5F4', // Warm silk off-white text
    textMuted: '#A8A29E', // Muted warm stone gray text
    white: '#FFFFFF',
    border: '#2E2A24', // Subtle antique bronze/gold border
    danger: '#EF4444',
    success: '#10B981',
    glass: 'rgba(22, 20, 19, 0.75)', // Elegant dark glass
    glassBorder: 'rgba(212, 175, 55, 0.1)',
    topBarBg: 'rgba(18, 18, 20, 0.8)',
    inputBg: 'rgba(255, 255, 255, 0.02)',
    inputBorder: '#2E2A24',
    tableHeaderBg: 'rgba(255, 255, 255, 0.02)',
    badgeBg: 'rgba(255, 255, 255, 0.05)',
    badgeBorder: 'rgba(255, 255, 255, 0.1)',
    hoverBg: 'rgba(255, 255, 255, 0.01)',
  },
  fonts: {
    main: 'var(--font-poppins)',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  borderRadius: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '24px',
    full: '9999px',
  },
  shadows: {
    sm: '0 2px 8px rgba(0,0,0,0.4)',
    md: '0 8px 16px rgba(0,0,0,0.5)',
    lg: '0 12px 32px rgba(0,0,0,0.6)',
    glow: '0 0 20px rgba(212, 175, 55, 0.15)', // Custom gold glow
  },
  transitions: {
    fast: '0.15s ease-in-out',
    normal: '0.25s ease-in-out',
    slow: '0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  }
};

export const lightTheme: typeof darkTheme = {
  ...darkTheme,
  colors: {
    ...darkTheme.colors,
    secondary: '#0C0A09', // Keep dark text on the gold buttons/badges for readability
    background: '#FAF9F6', // Luxury warm soft alabaster/off-white background
    surface: '#FFFFFF', // Clean pure white surface for cards
    text: '#1C1917', // Rich obsidian/charcoal gray body text
    textMuted: '#78716C', // Soft slate gray for muted text
    white: '#1C1917', // Map white color to dark text for headers in light theme
    border: '#E7E5E4', // Soft warm-gray border
    glass: 'rgba(255, 255, 255, 0.75)', // Elegant light glass
    glassBorder: 'rgba(212, 175, 55, 0.15)',
    topBarBg: 'rgba(250, 249, 246, 0.8)',
    inputBg: 'rgba(0, 0, 0, 0.02)',
    inputBorder: '#E7E5E4',
    tableHeaderBg: 'rgba(0, 0, 0, 0.02)',
    badgeBg: 'rgba(0, 0, 0, 0.03)',
    badgeBorder: 'rgba(0, 0, 0, 0.06)',
    hoverBg: 'rgba(0, 0, 0, 0.01)',
  },
  shadows: {
    sm: '0 2px 8px rgba(0,0,0,0.05)',
    md: '0 8px 16px rgba(0,0,0,0.06)',
    lg: '0 12px 32px rgba(0,0,0,0.08)',
    glow: '0 0 20px rgba(212, 175, 55, 0.12)',
  }
};

export const theme = darkTheme;
export type ThemeType = typeof darkTheme;

