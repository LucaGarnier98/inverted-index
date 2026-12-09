# inverted-index

A dependency-free inverted index that maps tokens to the documents and positions where they occur, for fast text search lookup.

## Usage

```js
import { InvertedIndex } from './src/index.js';

const idx = new InvertedIndex();
idx.addDocument('doc1', 'The quick brown fox');
idx.addDocument('doc2', 'The lazy dog');

console.log(idx.getPostings('the'));
// [
//   { docId: 'doc1', positions: [0] },
//   { docId: 'doc2', positions: [0] }
// ]

console.log(idx.getPostings('fox'));
// [ { docId: 'doc1', positions: [3] } ]

idx.removeDocument('doc1');
console.log(idx.documentCount()); // 1
```

## Why this library exists

Full-text search often needs to know not only whether a term appears in a document, but where it appears. This library keeps that positional information in memory with a simple two-level map: token to document id to positions. The trade-off is that it stores every position, which uses more memory than a boolean index, but it enables phrase and proximity queries without a second pass over the text.

## Edge cases

- Tokenization is Unicode-aware and case-insensitive: a token is a maximal run of Unicode letters and digits, lowercased. Punctuation, whitespace, and symbols are separators.
- Document ids must be unique and non-empty. Adding a duplicate id throws.
- `getPostings` returns an empty array for an unknown token and always returns fresh arrays so callers cannot mutate the index.
- Removing a document that is not present returns `false` and leaves the index unchanged.
- Empty or whitespace-only documents are accepted and contribute no tokens.

## API

### `new InvertedIndex()`

Creates an empty index.

### `addDocument(docId, text)`

Indexes `text` under the unique string `docId`. Throws `TypeError` if `docId` is not a non-empty string or if `text` is not a string. Throws `Error` if `docId` already exists.

### `getPostings(token)`

Returns an array of `{ docId, positions }` objects, where `positions` is an array of zero-based token indices in the order they appear. Returns `[]` if the token is not indexed.

### `removeDocument(docId)`

Removes the document and all its postings. Returns `true` if the document was present, `false` otherwise.

### `tokenCount()`

Returns the number of unique tokens in the index.

### `documentCount()`

Returns the number of documents in the index.

## Design notes

The window stores values eagerly rather than keeping running aggregates. Running
sums drift with floating point over long streams, and recomputing from a small
buffer is cheap enough that the drift is not worth the speed.

