"""Nearest-codeword decoding for uncontracted lowercase English Braille."""

# Positions are Braille dot numbers, in ascending order down each column.
DOTS = "1 12 14 145 15 124 1245 125 24 245 13 123 134 1345 135 1234 12345 1235 234 2345 136 1236 2456 1346 13456 1356".split()
MASK = {chr(97+i): sum(1 << (6-int(d)) for d in dots)
        for i, dots in enumerate(DOTS)}

def solve(data):
    if not isinstance(data, dict):
        raise ValueError("Expected an object with cells and words")
    cells, words = data.get("cells"), data.get("words")
    if not isinstance(cells, list) or not 1 <= len(cells) <= 64 or any(
        not isinstance(c, str) or len(c) != 6 or set(c) - set("01") for c in cells
    ):
        raise ValueError("Supply 1 to 64 six-bit cells in dot order 1 through 6")
    if not isinstance(words, list) or not 1 <= len(words) <= 4096 or any(
        not isinstance(w, str) or not 1 <= len(w) <= 64 or any(c not in MASK for c in w)
        for w in words
    ):
        raise ValueError("Supply up to 4096 lowercase ASCII words of length 1 to 64")
    observed = [int(c, 2) for c in cells]
    ranked = sorted((sum((bits ^ MASK[ch]).bit_count() for bits, ch in zip(observed, w)), w)
                    for w in set(words) if len(w) == len(cells))
    distance = ranked[0][0] if ranked else None
    candidates = [w for score, w in ranked if score == distance]
    accepted = len(candidates) == 1 and distance <= 1
    return {"word": candidates[0] if accepted else None, "distance": distance,
            "nearest": candidates}

if __name__ == "__main__":
    import json
    import sys

    try:
        raw = sys.stdin.buffer.read(65537)
        if len(raw) > 65536:
            raise ValueError("Input exceeds 64 KiB")
        result = solve(json.loads(raw))
    except (ValueError, RecursionError) as error:
        print(json.dumps({"error": str(error)}), file=sys.stderr)
        sys.exit(2)
    print(json.dumps(result))
