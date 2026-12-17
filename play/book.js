// Book cricket's book: a hardbound school textbook (the same as the app's FlipBook.swift).
// It sits shut beside the score until the first flip opens it out where it lies: the cover swings
// open, a run of printed pages riffles over, and it lands open with the page number printed in the
// corner (the left one circled in red pen). It stays open there; each flip riffles on from it.
// Tap the book while it's riffling to skip to the page.
// Used by every way of playing: the computer, a friend live (room.js), and turns by link (page.js).
(function (root) {
  const COVER = 320, LEAF_START = 220, LEAVES = 7, STEP = 60, TURN = 360;   // ms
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

  // The open book, as it lies once it's fallen open at `page`: the spread, the left number
  // ringed in red. It stays like that until the next flip.
  function spread(page) {
    return `<span class="tb-board tb-board-r"></span><span class="tb-board tb-board-l"></span>
      <span class="tb-spread">${printed("left", page, page)}${printed("right", page + 1, page + 1)}</span>`;
  }
  // Beside the score: the book, shut until the first flip, then open at the page it fell open at.
  // Shut by hand ("shut the book"): it stays shut, showing the page it was open at, until the next flip.
  let shut = false;
  const closedBook = (label) => `<span class="tb-closed" id="flip" role="button" tabindex="0" aria-label="${label || "flip the book"}">
        <span class="tb-block"></span><span class="tb-cover"><b>SCIENCE</b><i></i><small>Class VII</small></span>
      </span>`;
  function html(page, label) {
    if (page == null) { shut = false; return closedBook(label); }
    if (shut) return closedBook(label) + `<span class="tb-landed">page ${page}</span>`;
    return `<span class="tb-wrap" id="flip" role="button" tabindex="0" aria-label="${label || `open at page ${page}: flip again`}">
      <span class="tb-open tb-landed-now tb-rest" aria-hidden="true">${spread(page)}</span></span>
      <button type="button" class="tb-shut">shut the book</button>`;
  }

  // The book is drawn at its own size and scaled to fit the row (the narrowest phones too).
  function fit(wrap) {
    const row = wrap.parentElement;
    const s = Math.min(1.25, ((row && row.clientWidth) || 320) / 312);
    wrap.style.setProperty("--s", s);
  }

  // Flip: the shut book opens out where it lies (cover over, pages riffling), or the open one
  // riffles on from where it is; either way it lands on `page` and stays open. Resolves once
  // it's landed and the number's ringed.
  async function riffle(scope, page) {
    scope = scope || document;
    let wrap = scope.querySelector(".tb-wrap");
    const closed = scope.querySelector(".tb-closed");
    if (still() || page == null) {   // no animation: the numbers change a few times and land
      const nums = wrap ? wrap.querySelectorAll(".tb-spread .tb-num") : [];
      if (nums.length) for (let i = 0; i < 4; i++) { const n = even(); nums[0].textContent = n; nums[1].textContent = n + 1; await wait(70); }
      return;
    }
    shut = false;
    const opening = !wrap;
    let leaves = "";
    const start = opening ? LEAF_START : 0;
    for (let i = 0; i < LEAVES; i++) {
      leaves += `<span class="tb-leaf" style="animation-delay:${start + i * STEP}ms;animation-duration:${TURN}ms;z-index:${100 - i}">
        <span class="tb-face tb-front">${printed("right", "", i * 11 + 3)}</span><span class="tb-face tb-back">${printed("left", "", i * 7 + 5)}</span></span>`;
    }
    if (opening) {
      // The shut book opens out in its place.
      wrap = document.createElement("span");
      wrap.className = "tb-wrap"; wrap.id = "flip";
      wrap.innerHTML = `<span class="tb-open tb-opening" aria-hidden="true"><span class="tb-board tb-board-r"></span><span class="tb-board tb-board-l" style="animation-delay:${COVER / 2}ms"></span>
        <span class="tb-spread" style="--reveal:${COVER / 2}ms">${printed("left", "", page)}${printed("right", "", page + 1)}</span>
        ${leaves}<span class="tb-front-cover" style="animation-duration:${COVER}ms"><b>SCIENCE</b><i></i><small>Class VII</small></span></span>`;
      if (!closed) return;
      closed.replaceWith(wrap);
      fit(wrap);
    } else {
      // Already open: a run of pages goes over from the right.
      const book = wrap.querySelector(".tb-open");
      book.classList.remove("tb-landed-now", "tb-rest");
      book.querySelectorAll(".tb-leaf").forEach((l) => l.remove());
      book.insertAdjacentHTML("beforeend", leaves);
    }
    const book = wrap.querySelector(".tb-open");
    const lands = start + (LEAVES - 1) * STEP + TURN;
    let skipped = false;
    wrap.addEventListener("click", () => { skipped = true; }, { once: true });
    const t0 = performance.now();
    const nums = book.querySelectorAll(".tb-spread .tb-num");
    // The page numbers whirr past under the turning pages, then land.
    while (performance.now() - t0 < lands && !skipped) {
      const n = even(); nums[0].textContent = n; nums[1].textContent = n + 1;
      await wait(70);
    }
    nums[0].textContent = page; nums[1].textContent = page + 1;
    book.classList.add("tb-landed-now");   // stops anything still turning and rings the number
    await wait(skipped ? 150 : 420);
  }

  // Tapping or pressing Enter/Space on the book (shut or open) flips it.
  function onFlip(scope, fn) {
    const book = (scope || document).querySelector(".tb-closed, .tb-wrap");
    if (!book) return;
    if (book.classList.contains("tb-wrap")) fit(book);
    book.addEventListener("click", fn);
    book.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
    // "shut the book": it closes where it is, the page it was open at noted beside it.
    const close = book.parentElement && book.parentElement.querySelector(".tb-shut");
    if (close) close.addEventListener("click", () => {
      const page = +(book.querySelector(".tb-spread .tb-left .tb-num") || {}).textContent;
      shut = true;
      close.remove();
      book.insertAdjacentHTML("afterend", closedBook() + (page ? `<span class="tb-landed">page ${page}</span>` : ""));
      book.remove();
      onFlip(scope, fn);
    });
  }

  root.Book = { html, riffle, onFlip };
})(window);
