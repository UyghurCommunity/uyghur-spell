export interface WordList {
  words: string[];
  frequencies: Map<string, number>;
}
/** URL of the bundled "word<TAB>count" file. */
export const wordListUrl: URL;
export function parseWordList(text: string): WordList;
/** Load the word list: from disk in Node.js, with fetch in the browser. */
export function loadWikiWordList(options?: { url?: string | URL; fetchImpl?: typeof fetch }): Promise<WordList>;
