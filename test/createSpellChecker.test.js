import { describe, it, expect } from 'vitest';
import { createSpellChecker, UserDictionary, normalize, getLexicon, resetLexicon } from '../src/index.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
}

describe('createSpellChecker', () => {
  it('recognises seed roots and their inflected forms', () => {
    const spell = createSpellChecker();
    expect(spell.isKnown('كىتاب')).toBe(true);
    expect(spell.isKnown('كىتابلار')).toBe(true);
  });

  it('flags an unknown word with ranked suggestions and exact offsets', () => {
    const spell = createSpellChecker({ words: ['مەكتەپ'] });
    const text = 'مەن مەكتەت';
    const result = spell.check(text);
    const issue = result.issues.find((i) => i.type === 'unknown-word');
    expect(issue).toBeDefined();
    expect(text.slice(issue.start, issue.end)).toBe(issue.original);
    expect(issue.suggestions[0].text).toBe('مەكتەپ');
  });

  it('never rewrites the text it checks', () => {
    const spell = createSpellChecker();
    const text = 'مەكتەت كىتاب';
    expect(spell.check(text).text).toBe(text);
  });

  it('keeps checkers independent of each other and of the global lexicon', () => {
    resetLexicon();
    const a = createSpellChecker({ words: ['ئالماسخان'] });
    const b = createSpellChecker();
    expect(a.isKnown('ئالماسخان')).toBe(true);
    expect(b.isKnown('ئالماسخان')).toBe(false);
    expect(getLexicon().has('ئالماسخان')).toBe(false);
  });

  it('applies words learned through the dictionary to its own lexicon', () => {
    const dictionary = new UserDictionary({ storage: memoryStorage() });
    const spell = createSpellChecker({ dictionary });
    expect(spell.isKnown('توختىنياز')).toBe(false);
    spell.learn('توختىنياز');
    expect(spell.isKnown('توختىنياز')).toBe(true);
    dictionary.forget('توختىنياز');
    expect(spell.isKnown('توختىنياز')).toBe(false);
  });

  it('learns words without a dictionary too', () => {
    const spell = createSpellChecker();
    spell.learn(['قاغىلىق']);
    expect(spell.isKnown('قاغىلىق')).toBe(true);
  });

  it('dictionaries are in memory unless storage is given, and nothing runs on import', () => {
    const d = new UserDictionary();
    expect(d.storage).toBe(null);
    d.learn('سىناق');
    expect(new UserDictionary().list()).toEqual([]);
  });

  it('normalize folds presentation forms losslessly', () => {
    expect(normalize('كىتاب')).toBe('كىتاب');
  });
});

describe('with the full Wikipedia word list', () => {
  it('recognises common words the seed list lacks and still flags misspellings', async () => {
    const { loadWikiWordList } = await import('../packages/lexicon-wiki/index.js');
    const { words, frequencies } = await loadWikiWordList();
    const spell = createSpellChecker({ words, frequencies, name: 'ug-wiki' });
    expect(spell.lexicon.size).toBeGreaterThan(50000);
    expect(spell.isKnown('ھۆكۈمەت')).toBe(true);
    const result = spell.check('ئۇيغۇر تىلى ۋە مەدەنىيىتى');
    expect(result.issues.filter((i) => i.type === 'unknown-word')).toEqual([]);
    const [typo] = spell.check('مەكتەت').issues;
    expect(typo.type).toBe('unknown-word');
    expect(typo.suggestions[0].text).toBe('مەكتەپ');
    const [other] = spell.check('ھۆكۈمەد').issues;
    expect(other.suggestions.slice(0, 3).map((s) => s.text)).toContain('ھۆكۈمەت');
  });
});
