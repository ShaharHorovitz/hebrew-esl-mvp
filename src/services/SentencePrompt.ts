/**
 * LLM Prompt Builder for sentence generation.
 *
 * Generates a prompt that asks an LLM to create a simple,
 * engaging sentence for a learner, personalized to their interest.
 */

import { UserProfile } from '../types';

export function buildSentencePrompt(
  word: string,
  interest: string,
  difficulty: 1 | 2 | 3
): string {
  const ageGuidance =
    difficulty === 1
      ? 'ages 8-10 (use 4-6 word sentences, simple vocabulary)'
      : difficulty === 2
        ? 'ages 11-13 (use 6-10 word sentences, moderate vocabulary)'
        : 'ages 14-17 (use 8-14 word sentences, richer vocabulary)';

  return `You are a friendly English tutor for students learning ESL (English as a Second Language).

Create ONE simple, fun sentence using the word "${word}" in the context of ${interest}.

Rules:
- The sentence should be appropriate for ${ageGuidance}.
- Use present tense.
- The sentence should be fun, visual, and easy to understand.
- Do NOT use any complex grammar or idioms.
- Bold the target word in the sentence using **word**.

Respond with ONLY the sentence, nothing else.`;
}

// ─── Personalized prompt (uses UserProfile) ──────────────

export function buildPersonalizedSentencePrompt(
  word: string,
  profile: UserProfile
): string {
  const interest =
    profile.selectedInterests[
      Math.floor(Math.random() * profile.selectedInterests.length)
    ];

  const difficultyGuide =
    profile.difficulty === 1
      ? 'use 4-6 word sentences, simple vocabulary appropriate for ages 8-10'
      : profile.difficulty === 2
        ? 'use 6-10 word sentences, moderate vocabulary appropriate for ages 11-13'
        : 'use 8-14 word sentences, richer vocabulary appropriate for ages 14-17';

  const genderContext = profile.gender === 'other'
    ? ''
    : ` (${profile.gender})`;

  return `You are a friendly English tutor for students learning ESL (English as a Second Language).

Create ONE simple, fun sentence using the word "${word}" in the context of ${interest} for a ${profile.age}-year-old${genderContext} named ${profile.name}.

Rules:
- Difficulty level ${profile.difficulty}: ${difficultyGuide}.
- You may use ${profile.name}'s name in the sentence to personalize it.
- Use present tense.
- The sentence should be fun, visual, and easy to understand.
- Do NOT use any complex grammar or idioms.
- Bold the target word in the sentence using **word**.

Respond with ONLY the sentence, nothing else.`;
}
