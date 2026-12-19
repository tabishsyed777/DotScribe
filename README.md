# DotScribe

Decode a sequence of six-dot Braille cells against a vocabulary you supply. DotScribe returns a word when it has a unique closest match within one flipped dot across the entire word. When it cannot choose confidently under that rule, it shows the nearest candidates.

## Decode the sample

From the repository root, run with Python 3.12 or 3.13. Only the standard library is required.

```sh
python3 app.py < example.json
```

The [sample](example.json) contains `["100001", "110000"]` and a vocabulary of `["ab", "ba", "zz"]`. The first cell differs from the encoding for `a` by one dot. The second matches `b` exactly.

```json
{"word": "ab", "distance": 1, "nearest": ["ab"]}
```

## Supply cells and a vocabulary

- `cells` takes 1–64 six-character binary strings, one per letter. The bits run left to right in dot-number order 1 through 6. A `1` marks a raised dot.
- `words` takes 1–4,096 words of 1–64 lowercase ASCII letters each. Candidates must have the same length as the cell sequence.

The [decoder](app.py) counts differing bits across all paired cells and letters, then ranks words by that total (Hamming distance). Duplicate vocabulary entries count once.

| Result | Meaning |
| --- | --- |
| A word at distance 0 or 1 | Exactly one closest candidate qualified. |
| `word: null` with a numeric distance | Several words tied, or even the closest word was more than one dot away. `nearest` lists all words at that distance. |
| `word: null` and `distance: null` | The vocabulary contained no word of the required length. |

Input starts with segmented, uncontracted lowercase English Braille. Image capture, cell segmentation and contracted Braille are outside the decoder’s scope.

## Run the tests

```sh
python3 -m unittest discover -v
```

The [decoder tests](test_app.py) exercise clean inputs, ties and rejection. The [quality tests](test_quality.py) cover all six single-dot flips in a controlled case and a 4,096-word vocabulary. The CLI accepts one JSON request up to 64 KiB. Invalid input produces a JSON error on standard error and exit code 2.

---

## Architecture & Repository Map

```mermaid
flowchart TD
    root["DotScribe"]
    root --> n0["app.py: Application entrypoint"]
    root --> n1["example.json: Structured JSON data / confi"]
    root --> n2["test_app.py: Automated test module"]
    root --> n3["test_quality.py: Automated test module"]
    root --> tests["Tests & Verification"]
```
