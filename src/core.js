import { tokenize } from './tokenizer.js';

/**
 * InvertedIndex maps tokens to the documents and positions where they occur.
 *
 * The class stores postings as a Map from token to a Map from document id
 * to an array of integer positions. Positions are zero-based token indices
 * within the original text as produced by the tokenizer.
 */
export class InvertedIndex {
  constructor() {
    /** @type {Map<string, Map<string, number[]>>} */
    this._postings = new Map();
    /** @type {Map<string, string>} */
    this._documents = new Map();
  }

  /**
   * Add a document to the index.
   *
   * @param {string} docId - Unique identifier for the document.
   * @param {string} text - The text to index.
   * @throws {TypeError} If docId is not a non-empty string.
   * @throws {Error} If docId already exists in the index.
   */
  addDocument(docId, text) {
    if (typeof docId !== 'string' || docId.length === 0) {
      throw new TypeError('docId must be a non-empty string');
    }
    if (this._documents.has(docId)) {
      throw new Error(`document already exists: ${docId}`);
    }
    const tokens = tokenize(text);
    this._documents.set(docId, text);
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      let postingsForToken = this._postings.get(token);
      if (!postingsForToken) {
        postingsForToken = new Map();
        this._postings.set(token, postingsForToken);
      }
      let positions = postingsForToken.get(docId);
      if (!positions) {
        positions = [];
        postingsForToken.set(docId, positions);
      }
      positions.push(i);
    }
  }

  /**
   * Look up the postings for a token.
   *
   * @param {string} token - The token to look up.
   * @returns {Array<{docId: string, positions: number[]}>} A new array of
   *   posting objects. Each posting contains the document id and a copy of
   *   the positions array. Returns an empty array if the token is not present.
   */
  getPostings(token) {
    const postingsForToken = this._postings.get(token);
    if (!postingsForToken) {
      return [];
    }
    const result = [];
    for (const [docId, positions] of postingsForToken) {
      result.push({ docId, positions: positions.slice() });
    }
    return result;
  }

  /**
   * Remove a document from the index.
   *
   * @param {string} docId - The document id to remove.
   * @returns {boolean} True if the document was removed, false if it was not
   *   present.
   */
  removeDocument(docId) {
    if (!this._documents.has(docId)) {
      return false;
    }
    this._documents.delete(docId);
    for (const [token, postingsForToken] of this._postings) {
      postingsForToken.delete(docId);
      if (postingsForToken.size === 0) {
        this._postings.delete(token);
      }
    }
    return true;
  }

  /**
   * Return the number of unique tokens in the index.
   *
   * @returns {number}
   */
  tokenCount() {
    return this._postings.size;
  }

  /**
   * Return the number of documents in the index.
   *
   * @returns {number}
   */
  documentCount() {
    return this._documents.size;
  }
}
