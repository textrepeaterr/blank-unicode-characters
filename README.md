# Blank Unicode characters

A tested list of Unicode characters that look empty, with small JavaScript and Python helpers to find them, clean them out of text, and check whether a value only *looks* blank.

Useful when:

- copied text (from a PDF, a website or an AI chat) breaks a password, a JSON file or a spreadsheet lookup for no visible reason;
- you need to reject "blank" form input that `trim()` does not catch;
- you want to know why apps delete a message made of spaces but keep one made of Hangul Filler.

## Which blank characters survive trim

Checked with Node.js 22 (`String.prototype.trim`) and Python 3 (`str.strip`, Unicode 15.1.0). The same data is in [`characters.json`](characters.json).

| Code | Name | Category | Removed by JS `trim()` | Removed by Python `strip()` |
|---|---|---|---|---|
| U+0020 | Space | Zs | yes | yes |
| U+00A0 | No-Break Space | Zs | yes | yes |
| U+1680 | Ogham Space Mark | Zs | yes | yes |
| U+2000 | En Quad | Zs | yes | yes |
| U+2001 | Em Quad | Zs | yes | yes |
| U+2002 | En Space | Zs | yes | yes |
| U+2003 | Em Space | Zs | yes | yes |
| U+2004 | Three-Per-Em Space | Zs | yes | yes |
| U+2005 | Four-Per-Em Space | Zs | yes | yes |
| U+2006 | Six-Per-Em Space | Zs | yes | yes |
| U+2007 | Figure Space | Zs | yes | yes |
| U+2008 | Punctuation Space | Zs | yes | yes |
| U+2009 | Thin Space | Zs | yes | yes |
| U+200A | Hair Space | Zs | yes | yes |
| U+202F | Narrow No-Break Space | Zs | yes | yes |
| U+205F | Medium Mathematical Space | Zs | yes | yes |
| U+3000 | Ideographic Space | Zs | yes | yes |
| U+200B | Zero Width Space | Cf | **no** | **no** |
| U+200C | Zero Width Non-Joiner | Cf | **no** | **no** |
| U+200D | Zero Width Joiner | Cf | **no** | **no** |
| U+2060 | Word Joiner | Cf | **no** | **no** |
| U+FEFF | Zero Width No-Break Space | Cf | yes | **no** |
| U+180E | Mongolian Vowel Separator | Cf | **no** | **no** |
| U+115F | Hangul Choseong Filler | Lo | **no** | **no** |
| U+1160 | Hangul Jungseong Filler | Lo | **no** | **no** |
| U+3164 | Hangul Filler | Lo | **no** | **no** |
| U+FFA0 | Halfwidth Hangul Filler | Lo | **no** | **no** |
| U+2800 | Braille Pattern Blank | So | **no** | **no** |
| U+034F | Combining Grapheme Joiner | Mn | **no** | **no** |
| U+00AD | Soft Hyphen | Cf | **no** | **no** |
| U+2061 | Function Application | Cf | **no** | **no** |
| U+2062 | Invisible Times | Cf | **no** | **no** |
| U+2063 | Invisible Separator | Cf | **no** | **no** |
| U+2064 | Invisible Plus | Cf | **no** | **no** |
| U+17B4 | Khmer Vowel Inherent Aq | Mn | **no** | **no** |
| U+17B5 | Khmer Vowel Inherent Aa | Mn | **no** | **no** |
| U+1D159 | Musical Symbol Null Notehead | So | **no** | **no** |
| U+1D173 | Musical Symbol Begin Beam | Cf | **no** | **no** |

Two things worth knowing:

- **U+FEFF** (the byte order mark) is removed by JavaScript `trim()` but **not** by Python `strip()`.
- Every other character from U+200B down survives both. Hangul Filler (U+3164) is a letter and Braille Pattern Blank (U+2800) is a symbol, so to the app they count as real content, yet they render blank.

## JavaScript

```js
const { findInvisible, clean, looksBlank } = require('./invisible');

findInvisible('pass\u200Bword');
// [ { index: 4, codePoint: 'U+200B', name: 'ZERO WIDTH SPACE' } ]

clean('pass\u200Bword');        // 'password'
clean('10\u202F000');           // '10 000'  (space-like characters become a normal space)

looksBlank('\u3164');           // true
looksBlank('hi\u3164');         // false
```

`clean()` keeps the zero width joiner and variation selector inside emoji sequences such as 👨‍👩‍👧 and ❤️ by default, so cleaning text does not break emoji. Pass `{ keepEmojiJoiners: false }` to remove them anyway.

## Python

```python
from invisible import find_invisible, clean, looks_blank

find_invisible("pass\u200bword")
# [{'index': 4, 'code_point': 'U+200B', 'name': 'ZERO WIDTH SPACE'}]

clean("pass\u200bword")   # 'password'
looks_blank("\u2800\n\u2800")   # True
```

From the command line:

```sh
python3 invisible.py < copied.txt
```

prints the position, code point and name of every invisible character in the file.

## Tests

```sh
node test.js
python3 test_invisible.py
```

## Notes and cautions

- Use `looksBlank` / `looks_blank` to test a **whole field**. Don't use it to strip characters from real text: U+200C and U+200D are a normal part of several scripts, not only emoji.
- Hangul fillers are legitimate Korean characters. Blocking a field made of nothing else is a product decision; blocking them inside text breaks real input.
- Apps change their input rules without notice. Which character works in a given app today may not work next month.

## No-code version

If you'd rather paste text into a page than run code, the same checks run in the browser at [TextRepeaterr's invisible character page](https://textrepeaterr.com/invisible-character/): it highlights hidden characters, removes them in one click, and gives a blank character for WhatsApp, Discord or an Instagram bio.

## License

MIT
