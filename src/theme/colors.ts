/**
 * Gaming Color Theme — Deep Purple + Neon Green
 *
 * Centralized color constants for the entire app.
 * All components should import from here instead of hardcoding colors.
 */

export const Colors = {
  // Primary palette
  primary: '#4A148C',         // deep purple — main brand
  primaryLight: '#7B1FA2',    // lighter purple
  primaryDark: '#1A0033',     // very dark purple — backgrounds

  // Accent — neon green
  accent: '#00E676',          // neon green — CTAs, highlights
  accentDark: '#00C853',      // darker green for pressed states

  // Backgrounds
  backgroundDark: '#1A0033',  // dark purple backgrounds
  backgroundLight: '#F3E5F5', // light purple backgrounds
  backgroundCard: '#FFFFFF',  // white card surfaces

  // Surfaces
  surface: '#2D1B4E',        // purple surface (dark bg cards)
  surfaceLight: '#EDE7F6',   // very light purple

  // Text
  textPrimary: '#FFFFFF',    // white on dark
  textDark: '#1A0033',       // dark on light
  textMuted: '#B39DDB',      // muted purple
  textOnAccent: '#1A0033',   // dark on neon green

  // Feedback
  correct: '#00E676',        // neon green
  incorrect: '#FF5252',      // red
  warning: '#FFD740',        // amber

  // Level map
  locked: '#4A4A6A',         // greyed-out
  lockedText: '#7A7A9A',     // muted text on locked
  border: '#7C4DFF',         // purple border
  shadow: '#000000',

  // Stars
  starFilled: '#FFD740',     // gold star
  starEmpty: '#4A4A6A',      // empty star

  // Gradients (for use with expo-linear-gradient)
  gradientStart: '#4A148C',      // deep purple
  gradientEnd: '#7C4DFF',        // lighter purple
  gradientAccentStart: '#00E676', // neon green
  gradientAccentEnd: '#00C853',   // darker neon green

  // Onboarding-specific
  onboardingCard: '#2D1B4E',     // dark purple card
  onboardingInput: '#3D2B5E',    // slightly lighter input bg
};
