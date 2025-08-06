/**
 * 100xPhotos Design System
 * 
 * This file contains the design tokens and utilities for maintaining 
 * consistent UI across the application.
 */

// Color Palette
export const colors = {
  primary: 'hsl(316 73% 52%)', // Pink/Magenta
  secondary: 'hsl(270 90% 60%)', // Purple accent
  background: {
    light: 'hsl(0 0% 100%)',
    dark: 'hsl(0 0% 3.9%)'
  },
  card: {
    light: 'hsl(0 0% 100%)',
    dark: 'hsl(0 0% 6%)'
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

// Border Radius
export const borderRadius = {
  none: '0',
  sm: 'calc(var(--radius) - 4px)',
  brand: 'var(--radius)', // 0.75rem
  lg: 'var(--radius)',
  xl: 'calc(var(--radius) + 4px)',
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
      sm: 'h-8 px-4 text-xs',
      default: 'h-10 px-6 py-2',
      lg: 'h-12 px-8 text-base'
    },
    variants: {
      default: 'gradient-brand text-primary-foreground shadow-brand hover:shadow-glow',
      outline: 'border border-input bg-background hover:bg-accent',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
    }
  },
  card: {
    default: 'rounded-brand border bg-card text-card-foreground shadow-sm hover-lift'
  }
} as const;

// Animation presets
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