/**
 * Tokenize a string into lowercase word tokens.
 *
 * The rule is: a token is a maximal run of Unicode letters and digits
 * (as determined by the regular expression /[\p{L}\p{N}]+/u).
 * Everything else is a separator. This keeps the tokenizer predictable
 * and avoids locale-specific case folding beyond toLowerCase().
 *
 * @param {string} text - The input text.
 * @returns {string[]} Array of tokens in order of appearance.
 * @throws {TypeError} If text is not a string.
 */
export function tokenize(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  const matches = text.match(/[\p{L}\p{N}]+/gu);
  if (!matches) {
    return [];
  }
  return matches.map((token) => token.toLowerCase());
}
