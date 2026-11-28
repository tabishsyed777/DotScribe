# DotScribe

Resolve six-bit Braille cells against a supplied vocabulary using nearest-neighbor decoding. Bit positions follow dots 1 through 6. Accept a unique nearest word within one flipped dot across the whole word. Other inputs produce a null word with diagnostic candidates. Input is pre-segmented lowercase English Braille. The synthetic tests cover correction, ambiguity, rejection, and a 4,096-word dictionary. Real scanner accuracy requires separate evaluation.

From this folder, run the demo and test suite with Python 3.12 or 3.13. Both use only the standard library.

```sh
python3 app.py < example.json
python3 -m unittest discover -v
```

The CLI reads JSON on standard input and writes its result as JSON. Invalid input produces a JSON error on standard error and exit status 2. Maximum request size is 64 KiB.
