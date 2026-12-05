# ئۇيغۇرچە ئىملا · Uyghur Spell

ئۇيغۇرچە ئىملا تەكشۈرۈش ۋە تۈزىتىش قورالى.

Spell-checking and correction for Uyghur in Arabic script. It recognises inflected words through Uyghur morphology, ranks corrections with a model of letters that are easily confused, and never rewrites your text on its own. It runs in the browser and in Node.js, with no runtime dependencies.

```sh
npm install @uyghurcommunity/spell
# optional: the 60,000-word list (CC BY-SA 4.0)
npm install @uyghurcommunity/spell-lexicon-wiki
```

## Quick start

```js
import { createSpellChecker } from '@uyghurcommunity/spell';
import { loadWikiWordList } from '@uyghurcommunity/spell-lexicon-wiki';

const { words, frequencies } = await loadWikiWordList();
const spell = createSpellChecker({ words, frequencies });

const result = spell.check('مەن مەكتەت كە باردىم');
for (const issue of result.issues) {
  console.log(issue.original, issue.start, issue.end, issue.suggestions.map((s) => s.text));
  // مەكتەت 4 10 [ 'مەكتەپ', 'مەكتەب' ]
}

spell.isKnown('كىتابلىرىمىز'); // true: كىتاب + plural + possessive
spell.suggest('ھۆكۈمەد');      // [{ text: 'ھۆكۈمدە', ... }, { text: 'ھۆكۈمەت', ... }, ...]
```

Without a word list, `createSpellChecker()` uses a built-in seed of a few hundred common roots. That's enough to try the API, but it flags most words in real text. Use the full list, or your own, for real work.

## What it does

- **Recognises inflected forms.** Strips case, possessive, plural and derivational suffixes and checks the stem, respecting vowel harmony, verb endings and particles (‑لا، ‑مۇ، ‑چۇ، ‑غۇ). A form that only parses through suffixes, but is one slip away from a very common word, is still flagged (ئۈنىڭ → ئۇنىڭ).
- **Ranks suggestions** with a confusion model of Uyghur letters (ۇ/ۈ، و/ۆ، ك/گ/ق، initial ئ …), word frequency, and your personal dictionary.
- **Reports, never rewrites.** Every issue has exact UTF-16 offsets into the original text. You decide what to apply, with `applyCorrections(text, edits)`.
- **Normalizes safely.** `normalize(text)` makes only lossless fixes: presentation forms to base letters, ک → ك, tatweel, zero-width characters. Characters that need a judgement are reported as `ambiguous-character` issues instead.
- **Learns.** A `UserDictionary` remembers words the user confirms. It lives in memory unless you pass storage:

```js
import { createSpellChecker, UserDictionary } from '@uyghurcommunity/spell';

const dictionary = new UserDictionary({ storage: localStorage }); // optional persistence
const spell = createSpellChecker({ words, frequencies, dictionary });
spell.learn('توختىنياز'); // now known, and saved
```

## Accuracy

The engine was developed and measured in [uyghur-ocr](https://github.com/WarisWorks/uyghur-ocr), on synthetic pages rendered from held-out Uyghur Wikipedia sentences and read back with Tesseract. With the Wikipedia list it caught about **84%** of misspelled words on clean pages and **80%** on degraded ones. About **76%** of what it flagged were real errors, and the right word was the top suggestion about **70%** of the time.

These numbers come from OCR errors on single-font synthetic pages. Typing mistakes and real scans behave differently, so treat them as a baseline. The method is in uyghur-ocr's `bench/README.md`.

## Status and review

- **Not reviewed by a native speaker yet:** the seed list (`src/data/roots.js`), the suffix tables and the confusion model. Corrections from Uyghur speakers are the most valuable contribution.
- **The Wikipedia list contains typos from Wikipedia itself.** A minimum count filters rare forms, but can't guarantee correctness.
- **Tuned for OCR errors.** Ordinary typos are handled through edit distance, but the ranking was optimised for OCR.

## API

| Export | Purpose |
|---|---|
| `createSpellChecker(options)` | An independent checker: `check`, `suggest`, `isKnown`, `learn`, `lexicon` |
| `normalize(text)`, `describeNormalization(text)` | Lossless encoding fixes, and what they would change |
| `analyze(text, { lexicon })`, `suggestFor(word, lexicon)` | The engine behind `check` and `suggest` |
| `applyCorrections(text, edits)` | Apply the corrections you accepted |
| `UserDictionary` | Personal words, optional storage |
| `Lexicon`, `segment`, `tokenize`, `editDistance` … | Lower-level building blocks |

Full types are in `src/index.d.ts`.

## Development

```sh
npm install
npm test                       # engine tests (Vitest)
cd packages/lexicon-wiki && npm test
```

The word list can be rebuilt from a Uyghur Wikipedia dump with `packages/lexicon-wiki/scripts/build-lexicon.mjs`.

## Related

- [@uyghurcommunity/grammar](https://github.com/UyghurCommunity/uyghur-grammar) generates inflected noun forms (plural, possessive, case) with vowel harmony. It was measured against the same Wikipedia word list.
- [All UyghurCommunity projects](https://uyghurcommunity.github.io/)

## License

- **Code:** [MIT](LICENSE).
- **Word list** (`@uyghurcommunity/spell-lexicon-wiki`): derived from Uyghur Wikipedia, licensed [CC BY-SA 4.0](packages/lexicon-wiki/LICENSE) by Wikipedia contributors. If you redistribute it, keep the attribution, and share changes to the list under the same licence.
