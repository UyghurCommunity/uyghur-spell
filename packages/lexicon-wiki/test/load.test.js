import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWikiWordList, parseWordList, wordListUrl } from '../index.js';

test('loads the bundled list from disk in Node', async () => {
  const { words, frequencies } = await loadWikiWordList();
  assert.ok(words.length > 50000, `expected > 50,000 words, got ${words.length}`);
  assert.equal(words[0], 'ۋە');
  assert.ok(frequencies.get('ۋە') > 1000);
});

test('loads through fetch for http URLs', async () => {
  const fetchImpl = async () => new Response('سۆز\t5\nكىتاب\t3\n');
  const { words } = await loadWikiWordList({ url: 'https://example.test/ug-wiki.tsv', fetchImpl });
  assert.deepEqual(words, ['سۆز', 'كىتاب']);
});

test('reports a failed fetch', async () => {
  const fetchImpl = async () => new Response('', { status: 404 });
  await assert.rejects(loadWikiWordList({ url: 'https://example.test/x.tsv', fetchImpl }), /HTTP 404/);
});

test('parses comments and lines without counts', () => {
  const { words, frequencies } = parseWordList('# h\nۋە\t9\n\nيېڭى\n');
  assert.deepEqual(words, ['ۋە', 'يېڭى']);
  assert.equal(frequencies.get('يېڭى'), undefined);
  assert.equal(wordListUrl.pathname.endsWith('ug-wiki.tsv'), true);
});

test('leaves out the words the project does not use', async () => {
  const { EXCLUDED_PREFIXES } = await import('../scripts/excluded-words.mjs');
  const tsv = (await import('node:fs')).readFileSync(new URL('../ug-wiki.tsv', import.meta.url), 'utf8');
  for (const prefix of EXCLUDED_PREFIXES) assert.ok(!tsv.includes(prefix), prefix);
});
