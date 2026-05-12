import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors } from '../theme/colors';

interface ProgressBarProps {
  current: number; // 0-10
  total: number;   // 10
  variant?: 'stars' | 'hearts'; // default: 'stars'
}

export default function ProgressBar({ current, total, variant = 'stars' }: ProgressBarProps) {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: current / total,
      duration: 400,
      useNativeDriver: false, // width animation can't use native driver
    }).start();
  }, [current, total]);

  return (
    <View style={styles.container}>
      <View style={styles.barBackground}>
        <Animated.View
          style={[
            styles.barFill,
            variant === 'hearts' && styles.barFillHearts,
            {
              width: animatedWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
        {/* Marker icons for each question */}
        <View style={styles.starsRow}>
          {Array.from({ length: total }).map((_, i) => (
            <Text key={i} style={[styles.star, i < current && styles.starFilled]}>
              {variant === 'hearts'
                ? (i < current ? '❤️' : '🤍')
                : (i < current ? '⭐' : '☆')}
            </Text>
          ))}
        </View>
      </View>
      <Text style={styles.label}>
        {current}/{total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 12,
  },
  barBackground: {
    flex: 1,
    height: 28,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  barFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.accent,
    borderRadius: 14,
  },
  barFillHearts: {
    backgroundColor: '#FF5252',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  star: {
    fontSize: 12,
    opacity: 0.4,
  },
  starFilled: {
    opacity: 1,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
    minWidth: 40,
    textAlign: 'center',
  },
});
