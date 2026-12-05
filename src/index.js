/**
 * @uyghurcommunity/spell — Uyghur spell-checking and correction.
 *
 * Two capabilities, kept apart because they carry very different risk:
 *
 *   normalize(text)   Lossless encoding fixes: presentation forms folded to base
 *                     letters, ک → ك, tatweel and zero-width characters removed.
 *                     Safe to apply automatically.
 *
 *   check(text)       Everything that involves a judgement: characters that are
 *                     not Uyghur but whose replacement depends on the word, and
 *                     words the lexicon does not recognise. Returns suggestions
 *                     with spans; it never rewrites text.
 *
 * Start with `createSpellChecker()`. The lower-level modules are exported too.
 */

import { Lexicon } from './lexicon.js';
import { SEED_EXCEPTIONS, SEED_ROOTS } from './data/roots.js';
import { analyze, suggestFor } from './suggest.js';
import { normalize } from './normalize.js';

/**
 * Create an independent spell checker.
 *
 * Without `words` it uses the small built-in seed list (a few hundred roots),
 * which recognises inflected forms through morphology but flags most other
 * words. For real text, pass a full word list such as the one in
 * `@uyghurcommunity/spell-lexicon-wiki`.
 *
 * @param {object} [options]
 * @param {Iterable<string>} [options.words]        extra known words
 * @param {Map<string, number>|Record<string, number>} [options.frequencies]
 *                                                   corpus counts, used for ranking
 * @param {boolean} [options.includeSeed=true]      also include the built-in seed list
 * @param {string} [options.name]                   label for the lexicon
 * @param {import('./userDictionary.js').UserDictionary} [options.dictionary]
 *                                                   personal words to treat as known
 */
export function createSpellChecker({ words, frequencies, includeSeed = true, name, dictionary } = {}) {
  const list = [...(includeSeed ? [...SEED_ROOTS, ...SEED_EXCEPTIONS] : []), ...(words ?? [])];
  const lexicon = new Lexicon(list, { name: name ?? (words ? 'custom' : 'seed'), frequencies });
  dictionary?.apply(lexicon);

  return {
    lexicon,
    /** Find issues in text. Offsets refer to the original text. */
    check: (text, options = {}) => analyze(text, { ...options, lexicon }),
    /** Ranked correction candidates for one word. */
    suggest: (word) => suggestFor(word, lexicon),
    /** Whether a word is recognised, directly or through its suffixes. */
    isKnown: (word) => lexicon.analyze(normalize(String(word ?? '').trim())).known,
    /** Treat words as known from now on (and save them, if a dictionary was given). */
    learn: (input) => (dictionary ? dictionary.learn(input) : void [].concat(input).forEach((w) => lexicon.add(w))),
  };
}

export { normalize, describeNormalization, findAmbiguousCharacters } from './normalize.js';
export { analyze, suggestFor, applyCorrections, applyTopSuggestions } from './suggest.js';
export { Lexicon, getLexicon, loadLexicon, resetLexicon, addLexiconInitializer } from './lexicon.js';
export { parseLexiconTsv, parseWordList, ensureFullLexicon, DEFAULT_LEXICON_URL } from './lexiconLoader.js';
export { segment, candidateStems, reattach } from './morphology.js';
export { tokenize, words, applyEdits, isArabicScript, isNumeric } from './tokenize.js';
export { editDistance, similarity } from './distance.js';
export { CONFUSION_GROUPS, substitutionCost, areConfusable, explainDifference } from './confusions.js';
export { UserDictionary } from './userDictionary.js';
export { SEED_ROOTS, SEED_EXCEPTIONS } from './data/roots.js';
