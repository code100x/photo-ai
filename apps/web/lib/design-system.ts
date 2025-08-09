/**
 * PhotoAI Design System
 * 
 * This file contains the design tokens and utilities for maintaining 
 * consistent UI across the application. Updated to match artful-pix design.
 */

// Color Palette - PhotoAI.com inspired
export const colors = {
  primary: '#f47353', // Coral/orange accent from photoai.com
  secondary: 'hsl(280 100% 70%)', // Purple/magenta for gradients
  accent: '#f47353', // Orange accent matching photoai.com
  gradient: {
    primary: 'linear-gradient(135deg, #f47353 0%, #ff6b9d 50%, #c471f5 100%)',
    secondary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    dark: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 100%)'
  },
  background: {
    light: 'hsl(0 0% 100%)',
    dark: 'hsl(0 0% 3%)', // Deeper black like photoai.com
    card: 'hsl(0 0% 6%)' // Dark card background
  },
  border: {
    light: 'hsl(0 0% 90%)',
    dark: 'hsl(0 0% 15%)'
  }
} as const;

// Typography Scale
export const typography = {
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem'
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700'
  }
} as const;

// Spacing Scale
export const spacing = {
  px: '1px',
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem'
} as const;

// Border Radius - PhotoAI.com style (12px)
export const borderRadius = {
  none: '0',
  sm: '8px',
  brand: '12px', // PhotoAI.com standard
  lg: '16px',
  xl: '20px',
  full: '9999px'
} as const;

// Shadows
export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  brand: '0 4px 14px 0 rgba(236, 72, 153, 0.25)',
  glow: '0 0 20px var(--brand-glow)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -2px rgb(0 0 0 / 0.05)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 10px 10px -5px rgb(0 0 0 / 0.04)'
} as const;

// Transitions
export const transitions = {
  smooth: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  fast: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
  slow: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
} as const;

// Component Variants
export const componentStyles = {
  button: {
    sizes: {
      sm: 'h-9 px-3 text-sm',
      default: 'h-10 px-4 py-2',
      lg: 'h-11 px-8 text-base'
    },
    variants: {
      default: 'bg-primary text-primary-foreground shadow-glow hover:bg-primary/90',
      gradient: 'bg-gradient-primary text-white hover:scale-105 hover:shadow-glow font-bold',
      hero: 'bg-accent text-accent-foreground hover:bg-accent/90 hover:scale-105 font-bold text-lg shadow-glow',
      outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
    }
  },
  card: {
    default: 'rounded-lg border bg-card text-card-foreground shadow-sm'
  }
} as const;

// Animation presets - PhotoAI.com style
export const animations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.3 }
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.3 }
  },
  rotateIn: {
    initial: { opacity: 0, rotate: -10 },
    animate: { opacity: 1, rotate: 0 },
    transition: { duration: 0.6 }
  },
  hoverScale: {
    whileHover: { scale: 1.05 },
    transition: { type: 'spring', stiffness: 300, damping: 30 }
  }
} as const;

// Utility class combinations
export const utils = {
  // Glass morphism effect
  glass: 'backdrop-blur-xl bg-background/80 border border-border/50',
  
  // Interactive states
  interactive: 'transition-smooth hover:bg-accent/80 active:scale-95',
  
  // Hover lift effect
  hoverLift: 'transition-smooth hover:scale-[1.02] hover:shadow-brand',
  
  // Brand gradient text
  gradientText: 'bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent',
  
  // Focus ring
  focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
} as const;