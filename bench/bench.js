// Your bench: every game page becomes the classroom seen from your seat. The board with today's
// date (in 1997) and the lesson, Mrs T. writing on it, the class in front of you, and the game
// in the notebook lying open on your desk (bench.css). teacher.js walks her up from here.
(function () {
  const root = document.documentElement;
  root.classList.add("bench");
  const cricket = document.body.dataset.game === "bookCricket";

  // Today in 1997, the way it went on the board: "17-12-1997" and "Wednesday".
  // 29 February (1997 had none) is written up as the 28th.
  const now = new Date();
  const d = new Date(1997, now.getMonth(), now.getMonth() === 1 && now.getDate() === 29 ? 28 : now.getDate());
  const date = `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-1997`;
  const day = d.toLocaleDateString("en-GB", { weekday: "long" });

  const scene = document.createElement("div");
  scene.className = "bench-scene";
  scene.setAttribute("aria-hidden", "true");
  scene.innerHTML = `<div class="bench-stage">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcset="/bench/art/classroom-portrait.avif">
        <img class="bench-bg" src="/bench/art/${cricket ? "cricket-desk-wide" : "classroom-wide"}.avif" alt="" fetchpriority="high">
      </picture>
      <div class="bench-board"><span class="bench-date">${date}<br>${day}</span>
        <span class="bench-lesson"><b>Science</b><br>Ch. 6 Life Processes</span></div>
      <div class="bench-teacher" id="benchMrsT"><img src="/bench/art/mrs-t-board.avif" alt=""></div>
    </div>`;
  document.body.prepend(scene);

  // The name on a scrap of paper (back to the games), and the family board.
  const top = document.createElement("div");
  top.className = "bench-top";
  const home = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true ? "/app/" : "/games/";
  top.innerHTML = `<a class="bench-label" href="${home}"><b>That Last Page</b><small>the last page was for us</small></a>
    <nav class="bench-links site-nav" id="benchLinks" aria-label="Pages"><a href="/board/">Family board</a></nav>`;
  scene.after(top);

  // The notebook lies open on the desk: on a wide window it's a spread, like the app on the
  // Duo held wide. The game on the left page; how to play (and the rest) on the right.
  // On anything narrower the two pages are just one page, one after the other (bench.css).
  const book = document.querySelector("main.sheet > .content");
  if (book) {
    const left = document.createElement("div"), right = document.createElement("div");
    left.className = "bk-page bk-left"; right.className = "bk-page bk-right";
    let onRight = false;
    for (const el of [...book.children]) {
      if (el.matches(".about, [data-right]")) onRight = true;
      (onRight || el.matches(".page-footer") ? right : left).append(el);
    }
    book.append(left, right);
    // A page with nothing of its own for the right (the daily puzzles): today's three there.
    if (![...right.children].some((el) => !el.matches(".page-footer"))) {
      const here = location.pathname;
      const p = (href, name, what) => `<li><a href="${href}"${here === href ? ' aria-current="page"' : ""}><b>${name}</b><small>${what}</small></a></li>`;
      right.insertAdjacentHTML("afterbegin", `<section class="bk-today"><h2>Today's puzzles</h2>
        <p>New every day, the same for everyone. Beat your family's times on the <a href="/board/">family board</a>.</p>
        <ul>${p("/test/sudoku.html", "Mini sudoku", "every row, column and box")}${p("/test/dots.html", "Dot to dot", "one line through every square")}${p("/test/trail.html", "Word trail", "find the words in the letters")}</ul></section>`);
    }
  }

  // The landing: your bag on the desk. Tap it, it opens, the notebook comes out and the games
  // are on its last page. Once a visit (the notebook stays out while you go between pages).
  const isHome = document.body.dataset.page === "home";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

  // On the notebook's top edge: make it fill the window (and the screen, where the browser
  // allows), or shut it and put it back in the bag.
  if (book) {
    const tools = document.createElement("div");
    tools.className = "bk-tools";
    const canFull = !!document.documentElement.requestFullscreen;
    tools.innerHTML = `<button type="button" class="bk-tool" data-full aria-pressed="false">⤢ full screen</button>
      <button type="button" class="bk-tool" data-shut>shut the notebook</button>`;
    book.append(tools);
    const fullBtn = tools.querySelector("[data-full]");
    const setFull = (on) => {
      root.classList.toggle("bk-full", on);
      fullBtn.setAttribute("aria-pressed", on);
      fullBtn.textContent = on ? "⤡ back to the desk" : "⤢ full screen";
    };
    fullBtn.addEventListener("click", () => {
      const on = !root.classList.contains("bk-full");
      setFull(on);
      if (canFull) {
        if (on && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
        if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      }
    });
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && root.classList.contains("bk-full")) setFull(false); });
    tools.querySelector("[data-shut]").addEventListener("click", () => {
      try { sessionStorage.removeItem("lp.bag"); } catch (e) {}
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setFull(false);
      if (isHome) shutInBag(); else location.href = home;
    });
  }

  // The landing: your bag on the desk. Tap it, it opens, the notebook comes out and the games
  // are on its last page. Once a visit (the notebook stays out while you go between pages),
  // and again whenever you shut the notebook.
  function shutInBag() {
    root.classList.add("bag-shut");
    const bag = document.createElement("div");
    bag.className = "bench-bag";
    bag.innerHTML = `<button type="button" class="bag-btn" aria-label="Open your bag">
        <img class="bag-img" src="/bench/art/schoolbag-closed.avif" alt="" width="760" height="507">
        <img class="bag-book" src="/bench/art/notebook-closed.avif" alt="">
      </button>
      <p class="bag-say">Open your bag<small>the last page is inside</small></p>`;
    top.after(bag);
    new Image().src = "/bench/art/schoolbag-open.avif";
    bag.querySelector("button").addEventListener("click", async () => {
      if (bag.classList.contains("opening")) return;
      try { sessionStorage.setItem("lp.bag", "1"); } catch (e) {}
      bag.classList.add("opening");
      bag.querySelector(".bag-img").src = "/bench/art/schoolbag-open.avif";
      await wait(420);
      bag.classList.add("book-out");
      await wait(560);
      root.classList.remove("bag-shut");
      bag.classList.add("gone");
      await wait(600);
      bag.remove();
    });
  }
  if (isHome && !sessionStorage.getItem("lp.bag")) shutInBag();
})();
