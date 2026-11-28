"""Find, clean and test blank-looking Unicode characters.

MIT License. https://textrepeaterr.com/invisible-character/
"""
import unicodedata

# Characters that are hard or impossible to see, but are not ordinary spaces.
INVISIBLE = {
    0x00A0, 0x00AD, 0x034F, 0x115F, 0x1160, 0x17B4, 0x17B5, 0x180E,
    *range(0x2000, 0x200B),          # en quad ... hair space
    0x200B, 0x200C, 0x200D, 0x200E, 0x200F,
    *range(0x202A, 0x202F),          # bidi embeddings and overrides
    0x202F, 0x205F, 0x2060, 0x2061, 0x2062, 0x2063, 0x2064,
    0x2066, 0x2067, 0x2068, 0x2069,
    0x2800, 0x3000, 0x3164, 0xFE0F, 0xFEFF, 0xFFA0,
}

# Part of emoji sequences such as 👨‍👩‍👧 or ❤️. Removing them breaks the emoji.
EMOJI_PARTS = {0x200D, 0xFE0F}


def _name(cp):
    return unicodedata.name(chr(cp), "UNKNOWN")


def find_invisible(text):
    """List every invisible character with its position, code point and name."""
    return [
        {"index": i, "code_point": f"U+{ord(ch):04X}", "name": _name(ord(ch))}
        for i, ch in enumerate(text)
        if ord(ch) in INVISIBLE
    ]


def _is_emoji(ch):
    # Rough check: symbols in the main emoji blocks and the heart.
    if ch is None:
        return False
    cp = ord(ch)
    return 0x1F000 <= cp <= 0x1FAFF or 0x2600 <= cp <= 0x27BF


def clean(text, keep_emoji_joiners=True):
    """Remove invisible characters. Space-like ones become a normal space."""
    out = []
    for i, ch in enumerate(text):
        cp = ord(ch)
        if cp not in INVISIBLE:
            out.append(ch)
            continue
        prev = text[i - 1] if i > 0 else None
        nxt = text[i + 1] if i + 1 < len(text) else None
        if keep_emoji_joiners and cp in EMOJI_PARTS and (_is_emoji(prev) or _is_emoji(nxt)):
            out.append(ch)
            continue
        if unicodedata.category(ch) == "Zs":
            out.append(" ")
    return "".join(out)


def looks_blank(text):
    """True if the whole value only looks empty (str.strip() alone is not enough)."""
    return all(ch.isspace() or ord(ch) in INVISIBLE for ch in text)


if __name__ == "__main__":
    import sys
    data = sys.stdin.read()
    for item in find_invisible(data):
        print(f'{item["index"]}\t{item["code_point"]}\t{item["name"]}')
