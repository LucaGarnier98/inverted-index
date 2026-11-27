import test from 'node:test';
import assert from 'node:assert/strict';
import { InvertedIndex } from '../src/index.js';

test('addDocument indexes tokens and positions', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'Hello world hello');
  const postings = idx.getPostings('hello');
  assert.equal(postings.length, 1);
  assert.equal(postings[0].docId, 'doc1');
  assert.deepEqual(postings[0].positions, [0, 2]);
});

test('getPostings returns empty array for unknown token', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'alpha beta');
  assert.deepEqual(idx.getPostings('gamma'), []);
});

test('addDocument rejects duplicate document ids', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'one');
  assert.throws(() => idx.addDocument('doc1', 'two'), /document already exists/);
});

test('addDocument rejects empty document id', () => {
  const idx = new InvertedIndex();
  assert.throws(() => idx.addDocument('', 'text'), TypeError);
});

test('tokenizer handles punctuation and case', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'Hello, world! HELLO.');
  const postings = idx.getPostings('hello');
  assert.equal(postings.length, 1);
  assert.deepEqual(postings[0].positions, [0, 2]);
});

test('tokenizer handles empty and whitespace-only text', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', '');
  idx.addDocument('doc2', '   ');
  assert.equal(idx.documentCount(), 2);
  assert.equal(idx.tokenCount(), 0);
  assert.deepEqual(idx.getPostings('anything'), []);
});

test('removeDocument removes postings and document', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'alpha beta');
  idx.addDocument('doc2', 'alpha gamma');
  assert.equal(idx.removeDocument('doc1'), true);
  assert.equal(idx.documentCount(), 1);
  assert.deepEqual(idx.getPostings('beta'), []);
  const alphaPostings = idx.getPostings('alpha');
  assert.equal(alphaPostings.length, 1);
  assert.equal(alphaPostings[0].docId, 'doc2');
});

test('removeDocument returns false for unknown document', () => {
  const idx = new InvertedIndex();
  assert.equal(idx.removeDocument('missing'), false);
});

test('removeDocument removes token entry when last document removed', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'unique');
  assert.equal(idx.tokenCount(), 1);
  idx.removeDocument('doc1');
  assert.equal(idx.tokenCount(), 0);
});

test('getPostings returns copies of positions', () => {
  const idx = new InvertedIndex();
  idx.addDocument('doc1', 'x y x');
  const first = idx.getPostings('x');
  first[0].positions.push(999);
  const second = idx.getPostings('x');
  assert.deepEqual(second[0].positions, [0, 2]);
});

test('multiple documents and tokens', () => {
  const idx = new InvertedIndex();
  idx.addDocument('a', 'the quick brown fox');
  idx.addDocument('b', 'the lazy dog');
  const the = idx.getPostings('the');
  assert.equal(the.length, 2);
  assert.deepEqual(the.map((p) => p.docId).sort(), ['a', 'b']);
  assert.deepEqual(the.find((p) => p.docId === 'a').positions, [0]);
  assert.deepEqual(the.find((p) => p.docId === 'b').positions, [0]);
});

test('tokenCount and documentCount', () => {
  const idx = new InvertedIndex();
  assert.equal(idx.tokenCount(), 0);
  assert.equal(idx.documentCount(), 0);
  idx.addDocument('d1', 'one two');
  idx.addDocument('d2', 'two three');
  assert.equal(idx.documentCount(), 2);
  assert.equal(idx.tokenCount(), 3);
});

test('tokenizer rejects non-string input', () => {
  const idx = new InvertedIndex();
  assert.throws(() => idx.addDocument('doc1', 42), TypeError);
});
