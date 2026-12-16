// Book cricket's book: open on the last page flipped, and a riffle of pages turning over
// (right to left, round the spine) every time you flip. Used by every way of playing:
// the computer, a friend live (room.js), and turns by link (page.js).
(function (root) {
  const LEAVES = 7, STEP = 75, TURN = 420;   // pages that turn over, ms between them, ms for one to turn
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The open book. The left page is the one that counts (always even, like the game's rule).
  function html(page, label) {
    const left = page ?? "?", right = page == null ? "" : page + 1;
    return `<span class="book3d" id="flip" role="button" tabindex="0" aria-label="${label || "flip the book"}">
      <span class="bk-page bk-left"><small>Page No.</small><b id="pg">${left}</b></span>
      <span class="bk-page bk-right"><small>Page No.</small><b id="pg2">${right}</b></span>
      <span class="bk-leaves" aria-hidden="true"></span>
    </span>`;
  }

  // Pages turn over one after another while the numbers whirr past; resolves once the book has
  // settled (the caller then draws the page it landed on).
  async function riffle(scope) {
    const book = (scope || document).querySelector(".book3d");
    if (!book) return;
    const pg = book.querySelector("#pg"), pg2 = book.querySelector("#pg2");
    const rand = () => (Math.floor(Math.random() * 100) + 1) * 2;
    if (still()) {   // no turning pages: just the numbers, briefly
      for (let i = 0; i < 4; i++) { const n = rand(); pg.textContent = n; pg2.textContent = n + 1; await wait(70); }
      return;
    }
    const leaves = book.querySelector(".bk-leaves");
    leaves.innerHTML = "";
    for (let i = 0; i < LEAVES; i++) {
      const leaf = document.createElement("span");
      leaf.className = "bk-leaf";
      leaf.style.animationDelay = i * STEP + "ms";
      leaf.style.animationDuration = TURN + "ms";
      leaves.append(leaf);
    }
    book.classList.add("riffling");
    for (let t = 0; t < LEAVES * STEP + TURN; t += STEP) { const n = rand(); pg.textContent = n; pg2.textContent = n + 1; await wait(STEP); }
    book.classList.remove("riffling");
    leaves.innerHTML = "";
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Tapping or pressing Enter/Space on the book flips it.
  function onFlip(scope, fn) {
    const book = (scope || document).querySelector(".book3d");
    if (!book) return;
    book.addEventListener("click", fn);
    book.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  }

  root.Book = { html, riffle, onFlip };
})(window);
