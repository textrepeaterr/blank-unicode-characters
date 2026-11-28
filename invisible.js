// Find, clean and test blank-looking Unicode characters.
// MIT License. https://textrepeaterr.com/invisible-character/

'use strict';

// Characters that are hard or impossible to see, but are not ordinary spaces.
const INVISIBLE = new Map([
  [0x00A0, 'NO-BREAK SPACE'],
  [0x00AD, 'SOFT HYPHEN'],
  [0x034F, 'COMBINING GRAPHEME JOINER'],
  [0x115F, 'HANGUL CHOSEONG FILLER'],
  [0x1160, 'HANGUL JUNGSEONG FILLER'],
  [0x17B4, 'KHMER VOWEL INHERENT AQ'],
  [0x17B5, 'KHMER VOWEL INHERENT AA'],
  [0x180E, 'MONGOLIAN VOWEL SEPARATOR'],
  [0x2000, 'EN QUAD'], [0x2001, 'EM QUAD'], [0x2002, 'EN SPACE'], [0x2003, 'EM SPACE'],
  [0x2004, 'THREE-PER-EM SPACE'], [0x2005, 'FOUR-PER-EM SPACE'], [0x2006, 'SIX-PER-EM SPACE'],
  [0x2007, 'FIGURE SPACE'], [0x2008, 'PUNCTUATION SPACE'], [0x2009, 'THIN SPACE'],
  [0x200A, 'HAIR SPACE'],
  [0x200B, 'ZERO WIDTH SPACE'],
  [0x200C, 'ZERO WIDTH NON-JOINER'],
  [0x200D, 'ZERO WIDTH JOINER'],
  [0x200E, 'LEFT-TO-RIGHT MARK'],
  [0x200F, 'RIGHT-TO-LEFT MARK'],
  [0x202A, 'LEFT-TO-RIGHT EMBEDDING'], [0x202B, 'RIGHT-TO-LEFT EMBEDDING'],
  [0x202C, 'POP DIRECTIONAL FORMATTING'], [0x202D, 'LEFT-TO-RIGHT OVERRIDE'],
  [0x202E, 'RIGHT-TO-LEFT OVERRIDE'],
  [0x202F, 'NARROW NO-BREAK SPACE'],
  [0x205F, 'MEDIUM MATHEMATICAL SPACE'],
  [0x2060, 'WORD JOINER'],
  [0x2061, 'FUNCTION APPLICATION'], [0x2062, 'INVISIBLE TIMES'],
  [0x2063, 'INVISIBLE SEPARATOR'], [0x2064, 'INVISIBLE PLUS'],
  [0x2066, 'LEFT-TO-RIGHT ISOLATE'], [0x2067, 'RIGHT-TO-LEFT ISOLATE'],
  [0x2068, 'FIRST STRONG ISOLATE'], [0x2069, 'POP DIRECTIONAL ISOLATE'],
  [0x2800, 'BRAILLE PATTERN BLANK'],
  [0x3000, 'IDEOGRAPHIC SPACE'],
  [0x3164, 'HANGUL FILLER'],
  [0xFE0F, 'VARIATION SELECTOR-16'],
  [0xFEFF, 'ZERO WIDTH NO-BREAK SPACE (BOM)'],
  [0xFFA0, 'HALFWIDTH HANGUL FILLER'],
]);

// Part of emoji sequences such as 👨‍👩‍👧 or ❤️. Removing them breaks the emoji.
const EMOJI_PARTS = new Set([0x200D, 0xFE0F]);

const hex = (cp) => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');

/** List every invisible character with its position, code point and name. */
function findInvisible(text) {
  const found = [];
  let index = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (INVISIBLE.has(cp)) found.push({ index, codePoint: hex(cp), name: INVISIBLE.get(cp) });
    index += ch.length;
  }
  return found;
}

/**
 * Remove invisible characters. Space-like ones become a normal space.
 * keepEmojiJoiners (default true) keeps ZWJ and VS16 when they sit next to an emoji.
 */
function clean(text, { keepEmojiJoiners = true } = {}) {
  const chars = Array.from(text);
  const isEmoji = (c) => c !== undefined && /\p{Extended_Pictographic}/u.test(c);
  let out = '';
  chars.forEach((ch, i) => {
    const cp = ch.codePointAt(0);
    if (!INVISIBLE.has(cp)) { out += ch; return; }
    if (keepEmojiJoiners && EMOJI_PARTS.has(cp) && (isEmoji(chars[i - 1]) || isEmoji(chars[i + 1]))) {
      out += ch; return;
    }
    if (/\p{Zs}/u.test(ch)) out += ' ';
  });
  return out;
}

/** True if the whole value only looks empty (trim() alone is not enough). */
function looksBlank(text) {
  return Array.from(text).every((ch) => /\s/u.test(ch) || INVISIBLE.has(ch.codePointAt(0)));
}

module.exports = { findInvisible, clean, looksBlank, INVISIBLE };
