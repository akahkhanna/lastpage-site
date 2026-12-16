// Book cricket's book: a hardbound school textbook (the same as the app's FlipBook.swift).
// It sits shut beside the score; every flip opens it out over the game: the cover swings open,
// a run of printed pages riffles over, it lands open with the page number printed in the corner
// (the left one circled in red pen), then it shuts again. Tap the open book to skip to the page.
// Used by every way of playing: the computer, a friend live (room.js), and turns by link (page.js).
(function (root) {
  const COVER = 320, LEAF_START = 220, LEAVES = 7, STEP = 60, TURN = 360;   // ms
  const LANDS = LEAF_START + (LEAVES - 1) * STEP + TURN;   // the last page is down
  const TOTAL = LANDS + 750;                               // long enough to read it and see it circled
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const even = () => (Math.floor(Math.random() * 100) + 1) * 2;

  // A page of print: running head, lines of text (different on every page), sometimes a figure,
  // and the page number in the outside bottom corner.
  function printed(side, number, seed) {
    let lines = "";
    for (let i = 0; i < 21; i++) {
      if (i === 6 && seed % 3 === 0) { lines += `<i class="tb-fig"></i>`; continue; }
      const w = i % 5 === 4 ? 35 + ((seed + i * 13) % 40) : 86 + ((seed * 3 + i * 7) % 14);
      lines += `<i class="tb-line${i % 5 === 0 ? " tb-strong" : ""}" style="width:${w}%"></i>`;
    }
    return `<span class="tb-page tb-${side}"><span class="tb-head">${side === "left" ? "SCIENCE" : "Nutrition in Plants"}</span>
      <span class="tb-lines">${lines}</span><span class="tb-num">${number ?? ""}</span></span>`;
  }

  // Beside the score: the book, shut, and the page it last fell open at.
  function html(page, label) {
    return `<span class="tb-closed" id="flip" role="button" tabindex="0" aria-label="${label || "flip the book"}">
        <span class="tb-block"></span><span class="tb-cover"><b>SCIENCE</b><i></i><small>Class VII</small></span>
      </span>
      ${page == null ? "" : `<span class="tb-landed">page ${page}</span>`}`;
  }

  // The book opened out over the game, landing on `page`. Resolves once it's shut again.
  async function riffle(scope, page) {
    const closed = (scope || document).querySelector(".tb-closed");
    if (!closed) return;
    const row = closed.parentElement;
    const note = row.querySelector(".tb-landed");
    if (still() || page == null) {   // no book opening: the number changes a few times and lands
      if (note) for (let i = 0; i < 4; i++) { note.textContent = "page " + even(); await wait(70); }
      return;
    }
    let leaves = "";
    for (let i = 0; i < LEAVES; i++) {
      leaves += `<span class="tb-leaf" style="animation-delay:${LEAF_START + i * STEP}ms;animation-duration:${TURN}ms;z-index:${100 - i}">
        <span class="tb-face tb-front">${printed("right", "", i * 11 + 3)}</span><span class="tb-face tb-back">${printed("left", "", i * 7 + 5)}</span></span>`;
    }
    const book = document.createElement("div");
    book.className = "tb-open";
    book.setAttribute("aria-hidden", "true");
    book.innerHTML = `<span class="tb-board tb-board-r"></span><span class="tb-board tb-board-l" style="animation-delay:${COVER / 2}ms"></span>
      <span class="tb-spread" style="--reveal:${COVER / 2}ms">${printed("left", "", page)}${printed("right", "", page + 1)}</span>
      ${leaves}
      <span class="tb-front-cover" style="animation-duration:${COVER}ms"><b>SCIENCE</b><i></i><small>Class VII</small></span>`;
    // Fit the narrowest phones.
    const scale = Math.min(1.25, (row.clientWidth || 320) / 316);
    book.style.setProperty("--s", scale);
    row.classList.add("tb-row-open");
    row.append(book);

    let skipped = false;
    book.addEventListener("click", () => { skipped = true; });
    const t0 = performance.now();
    const nums = book.querySelectorAll(".tb-spread .tb-num");
    // The page numbers whirr past under the turning pages, then land.
    while (performance.now() - t0 < LANDS && !skipped) {
      const n = even(); nums[0].textContent = n; nums[1].textContent = n + 1;
      await wait(70);
    }
    nums[0].textContent = page; nums[1].textContent = page + 1;
    book.classList.add("tb-landed-now");   // stops the riffle (if skipped) and draws the red ring
    while (performance.now() - t0 < TOTAL && !skipped) await wait(40);
    book.classList.add("tb-closing");
    await wait(200);
    book.remove();
    row.classList.remove("tb-row-open");
  }

  // Tapping or pressing Enter/Space on the shut book flips it.
  function onFlip(scope, fn) {
    const book = (scope || document).querySelector(".tb-closed");
    if (!book) return;
    book.addEventListener("click", fn);
    book.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  }

  root.Book = { html, riffle, onFlip };
})(window);
