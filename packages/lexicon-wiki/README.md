# @uyghurcommunity/spell-lexicon-wiki

A 60,000-word Uyghur word-frequency list built from the Uyghur Wikipedia articles dump (2026-12-04), for [`@uyghurcommunity/spell`](https://github.com/UyghurCommunity/uyghur-spell).

```js
import { createSpellChecker } from '@uyghurcommunity/spell';
import { loadWikiWordList } from '@uyghurcommunity/spell-lexicon-wiki';

const { words, frequencies } = await loadWikiWordList(); // fs in Node, fetch in the browser
const spell = createSpellChecker({ words, frequencies });
```

- **Format:** `ug-wiki.tsv` holds `word<TAB>count` lines, most frequent first, about 1.2 MB. Bundlers such as Vite and webpack emit it as a static asset through `new URL('./ug-wiki.tsv', import.meta.url)`. You can also serve the file yourself and pass `{ url }`.
- **Excluded words:** the project uses شەرقىي تۈركىستان (East Turkistan), so the Chinese administrative name for the region and its forms are left out (`scripts/excluded-words.mjs`).
- **Quality:** the list hasn't been reviewed by a native speaker. Wikipedia contains typos, and a minimum count filters rare forms but can't guarantee correctness.
- **Rebuilding:** `node scripts/build-lexicon.mjs ugwiki-latest-pages-articles.xml.bz2` regenerates the list. The script is in the repository, not in the npm package.

## Licence

The data is derived from Uyghur Wikipedia and licensed **[CC BY-SA 4.0](LICENSE)** by Wikipedia contributors (see `ATTRIBUTION.txt`). You can use it in any project, including commercial ones. If you redistribute the list or a modified version, keep the attribution and share it under the same licence. ShareAlike is generally understood to cover the list and changes to it, not software that merely loads it, but check the licence for your own case.
