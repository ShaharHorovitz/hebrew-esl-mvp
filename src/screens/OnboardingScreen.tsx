import React, { useReducer } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Gender, Interest, PlacementResult, GameMode } from '../types';
import { Colors } from '../theme/colors';

// Step components
import OnboardingProgress from './onboarding/OnboardingProgress';
import NameStep from './onboarding/NameStep';
import AgeStep from './onboarding/AgeStep';
import AvatarStep from './onboarding/AvatarStep';
import InterestsStep from './onboarding/InterestsStep';
import PlacementTestStep from './onboarding/PlacementTestStep';
import SummaryStep from './onboarding/SummaryStep';

/**
 * Onboarding Coordinator — 6-step flow
 *
 * 1. Name  2. Age  3. Avatar  4. Interests  5. Placement Test  6. Summary
 *
 * Uses useReducer to accumulate state across steps.
 * Each sub-component is a self-contained step.
 */

type RootStackParamList = {
  Onboarding: undefined;
  LevelMap: undefined;
  GameSession: { levelId: number; difficulty: 1 | 2 | 3; gameMode: GameMode };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

// ─── State & Actions ─────────────────────────────────────

interface OnboardingState {
  step: number; // 0-5
  name: string;
  age: number | null;
  gender: Gender | null;
  interests: Interest[];
  placementResult: PlacementResult | null;
}

type OnboardingAction =
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_AGE'; age: number }
  | { type: 'SET_GENDER'; gender: Gender }
  | { type: 'SET_INTERESTS'; interests: Interest[] }
  | { type: 'SET_PLACEMENT'; result: PlacementResult }
  | { type: 'BACK' };

function reducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case 'SET_NAME':
      return { ...state, name: action.name, step: 1 };
    case 'SET_AGE':
      return { ...state, age: action.age, step: 2 };
    case 'SET_GENDER':
      return { ...state, gender: action.gender, step: 3 };
    case 'SET_INTERESTS':
      return { ...state, interests: action.interests, step: 4 };
    case 'SET_PLACEMENT':
      return { ...state, placementResult: action.result, step: 5 };
    case 'BACK':
      return { ...state, step: Math.max(0, state.step - 1) };
    default:
      return state;
  }
}

const TOTAL_STEPS = 6;

export default function OnboardingScreen({ navigation }: Props) {
  const [state, dispatch] = useReducer(reducer, {
    step: 0,
    name: '',
    age: null,
    gender: null,
    interests: [],
    placementResult: null,
  });

  const handleComplete = () => {
    navigation.replace('LevelMap');
  };

  const goBack = () => dispatch({ type: 'BACK' });

  return (
    <SafeAreaView style={styles.container}>
      <OnboardingProgress currentStep={state.step} totalSteps={TOTAL_STEPS} />

      {state.step === 0 && (
        <NameStep
          initialName={state.name}
          onNext={(name) => dispatch({ type: 'SET_NAME', name })}
        />
      )}

      {state.step === 1 && (
        <AgeStep
          initialAge={state.age}
          onNext={(age) => dispatch({ type: 'SET_AGE', age })}
          onBack={goBack}
        />
      )}

      {state.step === 2 && (
        <AvatarStep
          initialGender={state.gender}
          onNext={(gender) => dispatch({ type: 'SET_GENDER', gender })}
          onBack={goBack}
        />
      )}

      {state.step === 3 && (
        <InterestsStep
          initialInterests={state.interests}
          onNext={(interests) => dispatch({ type: 'SET_INTERESTS', interests })}
          onBack={goBack}
        />
      )}

      {state.step === 4 && (
        <PlacementTestStep
          onComplete={(result) => dispatch({ type: 'SET_PLACEMENT', result })}
          onBack={goBack}
        />
      )}

      {state.step === 5 && state.age !== null && state.gender !== null && state.placementResult !== null && (
        <SummaryStep
          name={state.name}
          age={state.age}
          gender={state.gender}
          interests={state.interests}
          placementResult={state.placementResult}
          onComplete={handleComplete}
          onBack={goBack}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
});
