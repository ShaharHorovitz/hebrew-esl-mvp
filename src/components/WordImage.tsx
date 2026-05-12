import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import {
  getImageForWord,
  getImageForInterest,
  getImageForConcept,
} from '../services/ImageService';
import { Colors } from '../theme/colors';

/**
 * WordImage — Replaces emojis with Unsplash photography
 *
 * Features:
 * - Three size presets: thumbnail (40×40), card (full-width 16:9), hero (120×120)
 * - Blurhash placeholder during load
 * - Semi-transparent overlay option for text legibility
 * - Category-colored fallback when image unavailable
 * - contentFit="cover" — no distortion
 * - Subtle border-radius + shadow for depth
 */

type ImageSize = 'thumbnail' | 'card' | 'hero';

interface WordImageProps {
  /** The word or concept to show an image for */
  word: string;
  /** Category: word category, 'interest', or 'onboarding' */
  category: string;
  /** Size preset */
  size: ImageSize;
  /** Show dark overlay for text on top of image */
  showOverlay?: boolean;
  /** Additional styles */
  style?: ViewStyle;
}

/** Size presets: dimensions + border radius */
const SIZE_CONFIG: Record<ImageSize, { width: number | '100%'; height: number; borderRadius: number }> = {
  thumbnail: { width: 44, height: 44, borderRadius: 10 },
  card: { width: '100%' as unknown as number, height: 180, borderRadius: 16 },
  hero: { width: 120, height: 120, borderRadius: 16 },
};

/** Category-specific fallback background colors */
const CATEGORY_COLORS: Record<string, string> = {
  days: '#1A237E',
  numbers: '#004D40',
  seasons: '#1B5E20',
  verbs: '#4A148C',
  feelings: '#880E4F',
  family: '#311B92',
  world: '#01579B',
  space: '#0D0D2B',
  wheather: '#1A237E',
  nature: '#1B5E20',
  school: '#E65100',
  colors: '#4A148C',
  house: '#3E2723',
  animals: '#33691E',
  'body parts': '#4E342E',
  clothes: '#880E4F',
  sports: '#B71C1C',
  music: '#4A148C',
  dance: '#AD1457',
  interest: Colors.surface,
  onboarding: Colors.surface,
  gamemode: Colors.surface,
};

/** A soft dark-themed blurhash placeholder */
const PLACEHOLDER_BLURHASH = 'L6Pj0^jE.mfQ~qfQfQfQfQfQfQfQ';

export default function WordImage({
  word,
  category,
  size,
  showOverlay = false,
  style,
}: WordImageProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchImage() {
      let url: string | null = null;

      if (category === 'interest') {
        url = await getImageForInterest(word);
      } else if (category === 'onboarding' || category === 'gamemode') {
        url = await getImageForConcept(word);
      } else {
        url = await getImageForWord(word, category);
      }

      if (!cancelled) {
        setImageUrl(url);
      }
    }

    fetchImage();
    return () => { cancelled = true; };
  }, [word, category]);

  const config = SIZE_CONFIG[size];
  const containerStyle: ViewStyle = {
    width: config.width as number,
    height: config.height,
    borderRadius: config.borderRadius,
  };

  const fallbackColor = CATEGORY_COLORS[category] ?? Colors.surface;

  // ─── Fallback: colored background ─────────────────
  if (!imageUrl || loadFailed) {
    return (
      <View
        style={[
          styles.container,
          containerStyle,
          { backgroundColor: fallbackColor },
          style,
        ]}
      />
    );
  }

  // ─── Image loaded ─────────────────────────────────
  return (
    <View style={[styles.container, containerStyle, style]}>
      <Image
        source={{ uri: imageUrl }}
        style={[styles.image, { borderRadius: config.borderRadius }]}
        contentFit="cover"
        transition={300}
        placeholder={{ blurhash: PLACEHOLDER_BLURHASH }}
        onError={() => setLoadFailed(true)}
      />
      {showOverlay && (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.overlay,
            { borderRadius: config.borderRadius },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    // Subtle shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
});
