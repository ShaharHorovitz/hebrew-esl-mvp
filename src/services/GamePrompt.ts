/**
 * LLM Prompt Builder for fill-in-the-blank game sentences.
 *
 * Generates a prompt that asks an LLM to create a sentence with a blank
 * where the target word should go, returning structured JSON.
 */

import { UserProfile } from '../types';

export function buildGamePrompt(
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

  return `You are a friendly English tutor for students learning ESL.

Create ONE simple, fun sentence using the word "${word}" in the context of ${interest}.
The sentence should be appropriate for ${ageGuidance}.

Rules:
- Use present tense.
- The sentence should be fun, visual, and easy to understand.
- Do NOT use complex grammar or idioms.
- The word "${word}" must appear exactly once in the sentence.

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{"before":"text before the word","after":"text after the word","sentence":"the complete sentence"}

Example for word "run":
{"before":"I like to","after":"in the park","sentence":"I like to run in the park"}`;
}

// ─── Personalized game prompt (uses UserProfile) ─────────

export function buildPersonalizedGamePrompt(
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

  return `You are a friendly English tutor for students learning ESL.

Create ONE simple, fun sentence using the word "${word}" in the context of ${interest} for a ${profile.age}-year-old${genderContext} named ${profile.name}.
Difficulty level ${profile.difficulty}: ${difficultyGuide}.

Rules:
- Use present tense.
- The sentence should be fun, visual, and easy to understand.
- Do NOT use complex grammar or idioms.
- The word "${word}" must appear exactly once in the sentence.
- You may use ${profile.name}'s name in the sentence.

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{"before":"text before the word","after":"text after the word","sentence":"the complete sentence"}

Example for word "run":
{"before":"I like to","after":"in the park","sentence":"I like to run in the park"}`;
}
