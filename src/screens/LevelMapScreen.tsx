import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Modal,
  Animated,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '../theme/colors';
import { LevelNode, LevelProgress, GameMode } from '../types';
import WordImage from '../components/WordImage';
import { useUserProfile } from '../context/UserProfileContext';
import {
  loadLevelProgress,
  generateLevelNodes,
  getTotalStars,
} from '../services/LevelService';

type RootStackParamList = {
  Onboarding: undefined;
  LevelMap: undefined;
  GameSession: { levelId: number; difficulty: 1 | 2 | 3; gameMode: GameMode };
};

type Props = NativeStackScreenProps<RootStackParamList, 'LevelMap'>;

/** Position nodes in a zigzag pattern */
function getNodeAlignment(index: number): 'flex-start' | 'center' | 'flex-end' {
  const positions = ['flex-start', 'center', 'flex-end', 'center'] as const;
  return positions[index % 4];
}

export default function LevelMapScreen({ navigation }: Props) {
  const { profile, clearProfile } = useUserProfile();
  const [progress, setProgress] = useState<LevelProgress | null>(null);
  const [levels, setLevels] = useState<LevelNode[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LevelNode | null>(null);
  const [showModePicker, setShowModePicker] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulsing animation for current level
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // Load level progress on mount + when screen re-focuses
  useEffect(() => {
    const loadData = async () => {
      const lp = await loadLevelProgress();
      setProgress(lp);
      if (profile) {
        setLevels(generateLevelNodes(profile.selectedInterests, lp));
      }
    };

    loadData();

    // Re-load when navigating back to this screen
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation, profile]);

  // Scroll to bottom on initial load (level 1 at bottom)
  useEffect(() => {
    if (levels.length > 0) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  }, [levels.length]);

  const handleLevelTap = (level: LevelNode) => {
    if (level.status === 'locked') return;
    setSelectedLevel(level);
    setShowModePicker(true);
  };

  const handleModeSelect = (mode: GameMode) => {
    if (!selectedLevel) return;
    setShowModePicker(false);
    navigation.navigate('GameSession', {
      levelId: selectedLevel.id,
      difficulty: selectedLevel.difficulty,
      gameMode: mode,
    });
  };

  const handleResetProfile = async () => {
    await clearProfile();
    setTimeout(() => navigation.replace('Onboarding'), 100);
  };

  const totalStars = progress ? getTotalStars(progress) : 0;

  const renderNode = (level: LevelNode, index: number) => {
    const isCompleted = level.status === 'completed';
    const isCurrent = level.status === 'current';
    const isLocked = level.status === 'locked';
    const stars = progress?.starsByLevel[level.id] ?? 0;

    const nodeContent = (
      <View
        style={[
          styles.node,
          isCompleted && styles.nodeCompleted,
          isCurrent && styles.nodeCurrent,
          isLocked && styles.nodeLocked,
        ]}
      >
        {isLocked ? (
          <Text style={styles.lockIcon}>🔒</Text>
        ) : isCompleted ? (
          <Text style={styles.checkIcon}>✓</Text>
        ) : (
          <Text style={styles.nodeNumber}>{level.id}</Text>
        )}
      </View>
    );

    return (
      <View key={level.id} style={styles.nodeRow}>
        <View style={[styles.nodeContainer, { alignItems: getNodeAlignment(index) }]}>
          {/* Connector line (not for last item which is visually first = level 1) */}
          {index < levels.length - 1 && (
            <View
              style={[
                styles.connector,
                isLocked && styles.connectorLocked,
              ]}
            />
          )}

          <TouchableOpacity
            onPress={() => handleLevelTap(level)}
            disabled={isLocked}
            activeOpacity={0.7}
          >
            {isCurrent ? (
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                {nodeContent}
                <Text style={styles.playLabel}>PLAY!</Text>
              </Animated.View>
            ) : (
              <>
                {nodeContent}
                {/* Stars below completed levels */}
                {isCompleted && (
                  <View style={styles.starsRow}>
                    {[1, 2, 3].map((s) => (
                      <Text key={s} style={styles.starIcon}>
                        {s <= stars ? '⭐' : '☆'}
                      </Text>
                    ))}
                  </View>
                )}
              </>
            )}
          </TouchableOpacity>

          {/* Level label */}
          <Text style={[styles.levelLabel, isLocked && styles.levelLabelLocked]}>
            {level.title}
          </Text>
        </View>
      </View>
    );
  };

  if (!profile || !progress) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingEmoji}>📚</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {profile.name}! 🦸</Text>
          <Text style={styles.greetingSubtext}>Your Adventure Map</Text>
        </View>
        <TouchableOpacity onPress={handleResetProfile} style={styles.starsBadge}>
          <Text style={styles.starsText}>⭐ {totalStars}</Text>
        </TouchableOpacity>
      </View>

      {/* Level Map ScrollView (reversed — level 1 at bottom) */}
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Render levels in reverse order so level 1 is at bottom */}
        {[...levels].reverse().map((level, index) => renderNode(level, index))}
      </ScrollView>

      {/* Mode Picker Modal */}
      <Modal
        visible={showModePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {selectedLevel?.title ?? 'Choose Mode'}
            </Text>
            <Text style={styles.modalSubtitle}>How do you want to play?</Text>

            <TouchableOpacity
              style={styles.modeButton}
              onPress={() => handleModeSelect('quiz')}
              activeOpacity={0.7}
            >
              <WordImage word="quiz" category="gamemode" size="thumbnail" style={styles.modeImage} />
              <View style={styles.modeTextArea}>
                <Text style={styles.modeTitle}>Word Quiz</Text>
                <Text style={styles.modeDesc}>Translate words to Hebrew</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeButton, styles.modeButtonAlt]}
              onPress={() => handleModeSelect('adventure')}
              activeOpacity={0.7}
            >
              <WordImage word="adventure" category="gamemode" size="thumbnail" style={styles.modeImage} />
              <View style={styles.modeTextArea}>
                <Text style={styles.modeTitle}>Word Adventure</Text>
                <Text style={styles.modeDesc}>Fill in the missing word!</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setShowModePicker(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingEmoji: {
    fontSize: 64,
  },

  // ─── Header ────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  greetingSubtext: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
  },
  starsBadge: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  starsText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.starFilled,
  },

  // ─── Scroll / Map ──────────────────────────────────────
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 32,
    paddingHorizontal: 40,
  },

  // ─── Node rows ─────────────────────────────────────────
  nodeRow: {
    marginBottom: 16,
  },
  nodeContainer: {
    width: '100%',
    alignItems: 'center',
  },
  connector: {
    position: 'absolute',
    top: -20,
    width: 4,
    height: 20,
    backgroundColor: Colors.accent,
    borderRadius: 2,
    alignSelf: 'center',
  },
  connectorLocked: {
    backgroundColor: Colors.locked,
  },

  // ─── Nodes ─────────────────────────────────────────────
  node: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  nodeCompleted: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accentDark,
  },
  nodeCurrent: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    width: 78,
    height: 78,
    borderRadius: 39,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  nodeLocked: {
    backgroundColor: Colors.locked,
    borderColor: '#3A3A5A',
  },
  nodeNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textOnAccent,
  },
  checkIcon: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textOnAccent,
  },
  lockIcon: {
    fontSize: 24,
  },
  playLabel: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
    color: Colors.accent,
    marginTop: 4,
    letterSpacing: 1,
  },
  levelLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  levelLabelLocked: {
    color: Colors.lockedText,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
    gap: 2,
  },
  starIcon: {
    fontSize: 14,
  },

  // ─── Mode Picker Modal ─────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 28,
    padding: 28,
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryDark,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  modeButtonAlt: {
    borderColor: Colors.accent,
  },
  modeImage: {
    width: 44,
    height: 44,
    borderRadius: 12,
    marginRight: 14,
  },
  modeTextArea: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  modeDesc: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  modalCancel: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textMuted,
  },
});
