import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Interest } from '../types';
import { getAllInterests } from '../services/WordService';
import WordImage from './WordImage';
import { Colors } from '../theme/colors';

interface InterestPickerProps {
  onSelect: (interests: Interest[]) => void;
  previousSelections?: Interest[];
  embedded?: boolean;       // true = skip container/title (parent provides them)
  confirmLabel?: string;    // custom button text
}

export default function InterestPicker({
  onSelect,
  previousSelections,
  embedded = false,
  confirmLabel,
}: InterestPickerProps) {
  const interests = getAllInterests();
  const [selected, setSelected] = useState<Set<Interest>>(
    new Set(previousSelections ?? [])
  );

  const toggleInterest = (interest: Interest) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(interest)) {
        next.delete(interest);
      } else {
        next.add(interest);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    if (selected.size === 0) return;
    onSelect(Array.from(selected));
  };

  const defaultLabel = selected.size === 0
    ? 'Pick a topic!'
    : `Let's Go! (${selected.size} topic${selected.size > 1 ? 's' : ''}) 🚀`;

  const content = (
    <>
      <View style={styles.grid}>
        {interests.map((interest) => {
          const isSelected = selected.has(interest);
          return (
            <TouchableOpacity
              key={interest}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => toggleInterest(interest)}
              activeOpacity={0.7}
            >
              {isSelected && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
              <WordImage word={interest} category="interest" size="thumbnail" />
              <Text style={[styles.label, isSelected && styles.labelSelected]}>
                {interest}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.confirmButton, selected.size === 0 && styles.confirmDisabled]}
        onPress={handleConfirm}
        disabled={selected.size === 0}
        activeOpacity={0.7}
      >
        <Text style={styles.confirmText}>
          {confirmLabel ?? defaultLabel}
        </Text>
      </TouchableOpacity>
    </>
  );

  // Embedded mode: just the grid + button, no container/title
  if (embedded) {
    return <View style={styles.embeddedWrap}>{content}</View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What do you like?</Text>
      <Text style={styles.subtitle}>Pick one or more topics!</Text>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 16,
    backgroundColor: Colors.backgroundDark,
  },
  embeddedWrap: {
    width: '100%',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  card: {
    width: '29%',
    aspectRatio: 1,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 3,
    borderColor: 'transparent',
    position: 'relative',
  },
  cardSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.primaryLight,
  },
  checkmark: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: Colors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  cardImage: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  labelSelected: {
    color: Colors.accent,
  },
  confirmButton: {
    marginTop: 24,
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmDisabled: {
    backgroundColor: Colors.locked,
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmText: {
    color: Colors.textOnAccent,
    fontSize: 20,
    fontWeight: '800',
  },
});
