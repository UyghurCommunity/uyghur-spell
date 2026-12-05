/**
 * @uyghurcommunity/spell-lexicon-wiki — a 60,000-word Uyghur word-frequency
 * list derived from Uyghur Wikipedia, for @uyghurcommunity/spell.
 *
 * Data licence: CC BY-SA 4.0 (Wikipedia contributors). See ATTRIBUTION.txt.
 */

/** URL of the bundled "word<TAB>count" file. Bundlers (Vite, webpack) emit it as an asset. */
export const wordListUrl = new URL('./ug-wiki.tsv', import.meta.url);

/**
 * Parse "word<TAB>count" lines; lines starting with # are comments.
 * @param {string} text
 * @returns {{words: string[], frequencies: Map<string, number>}}
 */
export function parseWordList(text) {
  const words = [];
  const frequencies = new Map();
  for (const line of String(text ?? '').split('\n')) {
    const [word, count] = line.split('\t');
    const w = word?.trim();
    if (!w || w.startsWith('#')) continue;
    words.push(w);
    const n = Number(count);
    if (Number.isFinite(n) && n > 0) frequencies.set(w, n);
  }
  return { words, frequencies };
}

/**
 * Load the word list: from disk in Node.js, with fetch in the browser.
 * Pass the result straight to `createSpellChecker` from @uyghurcommunity/spell.
 *
 * @param {{url?: string | URL, fetchImpl?: typeof fetch}} [options]
 * @returns {Promise<{words: string[], frequencies: Map<string, number>}>}
 */
export async function loadWikiWordList({ url = wordListUrl, fetchImpl = globalThis.fetch } = {}) {
  const target = new URL(url, typeof location !== 'undefined' ? location.href : undefined);
  let text;
  if (target.protocol === 'file:') {
    const { readFile } = await import('node:fs/promises');
    text = await readFile(target, 'utf8');
  } else {
    const response = await fetchImpl(target);
    if (!response.ok) throw new Error(`Could not load the Uyghur word list (HTTP ${response.status}).`);
    text = await response.text();
  }
  return parseWordList(text);
}
