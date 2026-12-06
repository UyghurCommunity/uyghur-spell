# Changelog

## spell-lexicon-wiki 0.1.1

- The word list leaves out the Chinese administrative name for East Turkistan (شەرقىي تۈركىستان) and its inflected forms: 9 entries, now 59,842 words. The build and clean scripts apply the same exclusion (`scripts/excluded-words.mjs`), and a test checks it.

## 0.1.0

First release, extracted from the correction engine in [uyghur-ocr](https://github.com/WarisWorks/uyghur-ocr) (`src/correction/`).

- `createSpellChecker()`: independent checkers with `check`, `suggest`, `isKnown` and `learn`.
- Morphology-aware recognition: case, possessive, plural and derivational suffixes, vowel harmony, verb endings and particles.
- Ranked suggestions using a Uyghur letter-confusion model; offsets always refer to the original text, and nothing is rewritten automatically.
- `normalize()`: lossless encoding fixes (presentation forms, ک → ك, tatweel, zero-width characters).
- `UserDictionary`: personal words, in memory by default, with optional storage such as `localStorage`. Unlike the app version, nothing runs on import.
- A seed list of a few hundred roots built in; the 60,000-word Wikipedia list is published separately as `@uyghurcommunity/spell-lexicon-wiki` (CC BY-SA 4.0).
- TypeScript declarations.
