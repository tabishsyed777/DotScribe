# DotScribe

**[Open the interactive demo ↗](https://tabishsyed777.github.io/DotScribe/)** · [Founder](https://tabishsyed777.github.io/DotScribe/#founder) · Python 3.12–3.13 and a browser demo

Decode a sequence of six-dot Braille cells against a vocabulary you supply. DotScribe returns a word when it has a unique closest match within one flipped dot across the entire word. When it cannot choose confidently under that rule, it shows the nearest candidates.

[![DotScribe interactive website preview](preview.jpg)](https://tabishsyed777.github.io/DotScribe/)

## Try it in a minute

Toggle **dot 6 in the first cell** to turn the one-dot correction into an exact match for `ab`. Then enter `aa, bb` as the vocabulary to see a tie. The browser accepts two-letter examples. The CLI below supports longer words.

## Run the website locally

From the repository root, run the command below and open [localhost:8000](http://localhost:8000/). The demo runs in the browser without accounts, API keys or a build step.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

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

## Website files and publishing

The example starts from [example.json](example.json) and uses the dot table in [app.py](app.py). The browser demo is a teaching aid for a limited alphabet. [docs/index.html](docs/index.html) contains the page, [demo.js](docs/demo.js) runs the example and [style.css](docs/style.css) defines its layout. The founder portrait is stored locally in [founder.jpg](docs/founder.jpg).

GitHub Pages serves `main` from `/docs`. When changing the sample data, update the embedded demo and compare its output with the Python example before publishing.

**Tabish Syed** · AI Agent Architect · [LinkedIn](https://www.linkedin.com/in/tabish-syed-52970325b/) · [Email](mailto:tabishsyed05@gmail.com)
