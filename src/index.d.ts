// Type declarations for @uyghurcommunity/spell.

export interface Suggestion {
  /** The proposed replacement, in the original inflected form. */
  text: string;
  /** 0..1 */
  similarity: number;
  /** Why the two were likely confused, when it is a single substitution. */
  reason?: string;
}

export interface Issue {
  type: 'unknown-word' | 'ambiguous-character';
  /** UTF-16 offset into the original text. */
  start: number;
  /** Exclusive UTF-16 offset into the original text. */
  end: number;
  original: string;
  suggestions: Suggestion[];
  note?: string;
}

export interface NormalizationChange {
  type: string;
  from: string;
  to: string;
  count: number;
  note: string;
}

export interface Analysis {
  /** The text that was analysed, unchanged. */
  text: string;
  /** The text with safe normalizations applied. */
  normalized: string;
  /** What `normalize` would change. */
  normalizations: NormalizationChange[];
  issues: Issue[];
  stats: { words: number; known: number; unknown: number };
}

export interface Edit {
  start: number;
  end: number;
  replacement: string;
}

export interface WordAnalysis {
  known: boolean;
  stem: string | null;
  suffixes: object[];
  /** A very common look-alike, when the word is suspicious despite segmenting. */
  shadow?: string;
}

export interface Neighbour {
  word: string;
  distance: number;
  similarity: number;
}

export type Frequencies = Map<string, number> | Record<string, number>;

export class Lexicon {
  constructor(words?: Iterable<string>, meta?: { name?: string; frequencies?: Frequencies });
  readonly name: string;
  readonly size: number;
  /** Exact membership, without morphology. */
  has(word: string): boolean;
  add(word: string): void;
  remove(word: string): boolean;
  prefer(word: string): void;
  isPreferred(word: string): boolean;
  /** 0..1, on a log scale relative to the most frequent word. */
  commonness(word: string): number;
  /** Whether a surface form is recognised, directly or through a reachable stem. */
  analyze(word: string): WordAnalysis;
  neighbours(word: string, options?: { maxDistance?: number; limit?: number }): Neighbour[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class UserDictionary {
  /** In memory unless `storage` is given (for example `localStorage`). */
  constructor(options?: { storage?: StorageLike | null; storageKey?: string });
  readonly size: number;
  has(word: string): boolean;
  list(): string[];
  /** Learn one word, several words, or whitespace-separated text. Returns how many were new. */
  learn(input: string | string[]): number;
  forget(word: string): boolean;
  clear(): void;
  /** One word per line. */
  export(): string;
  /** Add the learned words to a lexicon (the default one if omitted) and keep it in sync. */
  apply(lexicon?: Lexicon): Lexicon;
  subscribe(listener: () => void): () => void;
}

export interface SpellChecker {
  readonly lexicon: Lexicon;
  /** Find issues in text. Offsets refer to the original text; nothing is rewritten. */
  check(text: string, options?: { maxIssues?: number }): Analysis;
  /** Ranked correction candidates for one word. */
  suggest(word: string): Suggestion[];
  /** Whether a word is recognised, directly or through its suffixes. */
  isKnown(word: string): boolean;
  /** Treat words as known from now on (and save them, if a dictionary was given). */
  learn(input: string | string[]): number | void;
}

export interface SpellCheckerOptions {
  /** Extra known words, for example a full word list. */
  words?: Iterable<string>;
  /** Corpus counts, used for ranking only. */
  frequencies?: Frequencies;
  /** Also include the built-in seed list. Default true. */
  includeSeed?: boolean;
  name?: string;
  /** Personal words to treat as known, kept in sync as they change. */
  dictionary?: UserDictionary;
}

export function createSpellChecker(options?: SpellCheckerOptions): SpellChecker;

export function normalize(text: string, options?: { collapseWhitespace?: boolean }): string;
export function describeNormalization(text: string): NormalizationChange[];
export function findAmbiguousCharacters(text: string): Array<{ index: number; char: string; candidates: string[]; note: string }>;

export function analyze(text: string, options?: { lexicon?: Lexicon; maxIssues?: number }): Analysis;
export function suggestFor(word: string, lexicon?: Lexicon): Suggestion[];
export function applyCorrections(text: string, accepted: Edit[]): string;
export function applyTopSuggestions(analysis: Analysis, options?: { types?: Array<Issue['type']>; minSimilarity?: number }): string;

/** The shared default lexicon (seed list unless replaced). Prefer `createSpellChecker` in libraries. */
export function getLexicon(): Lexicon;
export function loadLexicon(words: Iterable<string>, options?: { name?: string; includeSeed?: boolean; frequencies?: Map<string, number> }): Lexicon;
export function resetLexicon(): void;
export function addLexiconInitializer(fn: (lexicon: Lexicon) => void): () => void;

export const DEFAULT_LEXICON_URL: string;
export function parseLexiconTsv(text: string): { words: string[]; frequencies: Map<string, number> };
export const parseWordList: typeof parseLexiconTsv;
/** Fetch a "word<TAB>count" list once and make it the default lexicon. Resolves null on failure. */
export function ensureFullLexicon(options?: { url?: string; fetchImpl?: typeof fetch }): Promise<Lexicon | null>;

export interface Segmentation {
  stem: string;
  suffixes: object[];
  depth: number;
}
export function segment(word: string, options?: { includeDerivational?: boolean; maxDepth?: number }): Segmentation[];
export function candidateStems(word: string): string[];
export function reattach(stem: string, suffixes: Array<{ suffix: string }>): string;

export interface Token {
  text: string;
  start: number;
  end: number;
  isWord: boolean;
}
export function tokenize(text: string): Token[];
export function words(text: string): Token[];
export function applyEdits(text: string, edits: Edit[]): string;
export function isArabicScript(text: string): boolean;
export function isNumeric(text: string): boolean;

export function editDistance(a: string, b: string, maxCost?: number): number;
export function similarity(a: string, b: string, distance?: number): number;

export const CONFUSION_GROUPS: ReadonlyArray<{ letters: string[]; cost: number; note?: string }>;
export function substitutionCost(a: string, b: string): number;
export function areConfusable(a: string, b: string): boolean;
export function explainDifference(a: string, b: string): { from: string; to: string; reason: string } | null;

export const SEED_ROOTS: readonly string[];
export const SEED_EXCEPTIONS: readonly string[];
