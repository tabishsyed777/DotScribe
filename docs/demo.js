(() => {
  const DOTS = [
    "1", "12", "14", "145", "15", "124", "1245", "125", "24", "245",
    "13", "123", "134", "1345", "135", "1234", "12345", "1235", "234", "2345",
    "136", "1236", "2456", "1346", "13456", "1356"
  ];

  function bitsForLetter(ch) {
    const idx = ch.charCodeAt(0) - 97;
    const d = DOTS[idx];
    return [1, 2, 3, 4, 5, 6].map((n) => (d.includes(String(n)) ? "1" : "0")).join("");
  }

  let cellsState = ["100001", "110000"];

  const cellsEl = document.getElementById("cells");
  const wordsInput = document.getElementById("wordsInput");
  const resultBox = document.getElementById("resultBox");
  const rankingBody = document.getElementById("rankingBody");
  const jsonOutput = document.getElementById("jsonOutput");
  const alphaGrid = document.getElementById("alphaGrid");

  function decode() {
    const rawWords = wordsInput.value.trim().split(/[\s,]+/).filter(Boolean);
    const vocab = Array.from(new Set(rawWords));
    if (vocab.length === 0 || vocab.some((w) => !/^[a-z]+$/.test(w))) {
      resultBox.className = "result-box is-warn";
      resultBox.innerHTML = `<span class="pill pill-warn">input error</span><strong>Invalid vocabulary</strong><p style="font-size:13.5px">Enter lowercase ASCII words (a–z) separated by commas or spaces.</p>`;
      rankingBody.innerHTML = `<tr><td colspan="3" style="color:var(--muted);text-align:center">Waiting for valid vocabulary</td></tr>`;
      jsonOutput.textContent = JSON.stringify({ error: "Expected lowercase ASCII words" }, null, 2);
      return;
    }

    const sameLen = vocab.filter((w) => w.length === cellsState.length);
    const ranked = sameLen
      .map((w) => {
        let dist = 0;
        for (let i = 0; i < w.length; i += 1) {
          const target = bitsForLetter(w[i]);
          for (let b = 0; b < 6; b += 1) {
            if (cellsState[i][b] !== target[b]) dist += 1;
          }
        }
        return { word: w, distance: dist };
      })
      .sort((a, b) => a.distance - b.distance || a.word.localeCompare(b.word));

    const minDist = ranked.length ? ranked[0].distance : null;
    const nearest = ranked.filter((r) => r.distance === minDist).map((r) => r.word);
    const accepted = nearest.length === 1 && minDist !== null && minDist <= 1;
    const payload = { word: accepted ? nearest[0] : null, distance: minDist, nearest };

    jsonOutput.textContent = JSON.stringify(payload, null, 2);

    if (minDist === null) {
      resultBox.className = "result-box is-warn";
      resultBox.innerHTML = `<span class="pill pill-warn">no candidates</span><strong>No ${cellsState.length}-letter words</strong><p style="font-size:13.5px">Add at least one word of length ${cellsState.length} to the vocabulary above.</p>`;
    } else if (accepted) {
      resultBox.className = "result-box is-ok";
      resultBox.innerHTML = `<span class="pill pill-ok">accepted</span><strong>Decoded: ${nearest[0]}</strong><p style="font-size:13.5px">Unique closest match at Hamming distance <code>${minDist}</code> dot${minDist === 1 ? "" : "s"}.</p>`;
    } else if (nearest.length > 1) {
      resultBox.className = "result-box is-warn";
      resultBox.innerHTML = `<span class="pill pill-warn">tie</span><strong>Tied candidates</strong><p style="font-size:13.5px">${nearest.join(", ")} are all ${minDist} dot${minDist === 1 ? "" : "s"} away.</p>`;
    } else {
      resultBox.className = "result-box is-warn";
      resultBox.innerHTML = `<span class="pill pill-warn">rejected</span><strong>No close match</strong><p style="font-size:13.5px">Closest candidate <code>${nearest[0]}</code> is ${minDist} dots away (exceeds margin of 1).</p>`;
    }

    if (ranked.length === 0) {
      rankingBody.innerHTML = `<tr><td colspan="3" style="color:var(--muted);text-align:center">No words of length ${cellsState.length} in vocabulary</td></tr>`;
    } else {
      rankingBody.innerHTML = ranked
        .map((r) => {
          const isBest = r.distance === minDist;
          const badge = isBest
            ? accepted
              ? `<span class="pill pill-ok">Winner</span>`
              : `<span class="pill pill-warn">${nearest.length > 1 ? "Tie" : ">1 flip"}</span>`
            : `<span style="color:var(--muted);font-size:12px">Runner-up</span>`;
          return `<tr><td><code>${r.word}</code></td><td>${r.distance} dot${r.distance === 1 ? "" : "s"}</td><td>${badge}</td></tr>`;
        })
        .join("");
    }
  }

  function renderCells() {
    cellsEl.replaceChildren();
    cellsState.forEach((bits, i) => {
      const card = document.createElement("div");
      card.className = "braille-cell-card";
      const title = document.createElement("div");
      title.className = "cell-title";
      title.textContent = `Cell ${i + 1}`;
      const grid = document.createElement("div");
      grid.className = "cell-grid";
      [...bits].forEach((bit, j) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dot-btn";
        btn.textContent = String(j + 1);
        btn.setAttribute("aria-label", `Cell ${i + 1}, dot ${j + 1}`);
        btn.setAttribute("aria-pressed", String(bit === "1"));
        btn.addEventListener("click", () => {
          const arr = [...cellsState[i]];
          arr[j] = arr[j] === "1" ? "0" : "1";
          cellsState[i] = arr.join("");
          renderCells();
          decode();
        });
        grid.appendChild(btn);
      });
      const readout = document.createElement("div");
      readout.className = "cell-bits";
      readout.textContent = bits;
      card.append(title, grid, readout);
      cellsEl.appendChild(card);
    });
  }

  function renderAlphabet() {
    alphaGrid.replaceChildren();
    for (let i = 0; i < 26; i += 1) {
      const ch = String.fromCharCode(97 + i);
      const bits = bitsForLetter(ch);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "alpha-card";
      btn.title = `Load '${ch}' (${bits}) into decoder`;
      const dotsHtml = [...bits].map((b) => `<i class="${b === "1" ? "on" : ""}"></i>`).join("");
      btn.innerHTML = `<div class="alpha-dots">${dotsHtml}</div><b>${ch}</b><small>${DOTS[i]}</small>`;
      btn.addEventListener("click", () => {
        if (cellsState.length < 6) cellsState.push(bits);
        else cellsState[cellsState.length - 1] = bits;
        renderCells();
        decode();
      });
      alphaGrid.appendChild(btn);
    }
  }

  document.getElementById("addCell").addEventListener("click", () => {
    if (cellsState.length < 8) {
      cellsState.push("100000");
      renderCells();
      decode();
    }
  });
  document.getElementById("removeCell").addEventListener("click", () => {
    if (cellsState.length > 1) {
      cellsState.pop();
      renderCells();
      decode();
    }
  });
  document.getElementById("resetBtn").addEventListener("click", () => {
    cellsState = ["100001", "110000"];
    wordsInput.value = "ab, ba, zz";
    renderCells();
    decode();
  });

  const PRESETS = {
    ab: { cells: ["100001", "110000"], words: "ab, ba, zz" },
    tie: { cells: ["100000", "110000"], words: "aa, bb" },
    cat: { cells: [bitsForLetter("c"), bitsForLetter("a"), bitsForLetter("t")], words: "cat, bat, cot, dog" },
    help: { cells: [bitsForLetter("h"), bitsForLetter("e"), bitsForLetter("l"), "111101"], words: "help, held, hero, calm" }
  };
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS[btn.dataset.preset];
      cellsState = [...p.cells];
      wordsInput.value = p.words;
      renderCells();
      decode();
    });
  });

  wordsInput.addEventListener("input", decode);

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      navigator.clipboard?.writeText(target.textContent.trim()).then(() => {
        const old = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => { btn.textContent = old; }, 1400);
      });
    });
  });

  renderCells();
  renderAlphabet();
  decode();
})();
