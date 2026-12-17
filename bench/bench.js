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

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // The timetable pinned on the wall, today's row ringed in red pen (Sunday: no school).
  const DAYS = [["Mon", "Eng", "Maths", "Hindi", "Sci", "SST", "Art"], ["Tue", "Maths", "Eng", "Sci", "SST", "Hindi", "P.T."],
    ["Wed", "Hindi", "Maths", "Eng", "Sci", "Comp.", "Library"], ["Thu", "Sci", "Eng", "Maths", "SST", "Hindi", "Music"],
    ["Fri", "Maths", "Sci", "Eng", "Hindi", "SST", "Games"], ["Sat", "Eng", "Maths", "G.K.", "Moral", "—", "—"]];
  const today = d.getDay() - 1;   // 0 = Monday … 5 = Saturday, -1 = Sunday
  const table = `<div class="bench-tt"><b>TIME TABLE · VII-B</b><table>${DAYS.map((r, i) =>
    `<tr${i === today ? ' class="tt-today"' : ""}>${r.map((c, j) => j ? `<td>${c}</td>` : `<th>${c}</th>`).join("")}</tr>`).join("")}</table></div>`;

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
      ${table}
      <div class="bench-teacher" id="benchMrsT"><img src="/bench/art/mrs-t-board.avif" alt="" decoding="async"></div>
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

  // The home page's two asks (put it on your home screen; turn on notifications), filled in
  // by installed.js and push.js. Top of the first page on a phone; the right page on a spread.
  if (book && document.body.dataset.page === "home") {
    const asks = document.createElement("div");
    asks.className = "home-asks";
    const spread = matchMedia("(min-width: 900px) and (min-aspect-ratio: 5/4)").matches;
    (book.querySelector(spread ? ".bk-right" : ".bk-left") || book).prepend(asks);
  }

  // On a phone (one page, scrolling): once you pick how to play, the game comes up into view.
  if (book) document.addEventListener("click", (e) => {
    if (!matchMedia("(max-aspect-ratio: 1/1)").matches || !e.target.closest("[data-act]:not([data-act=link])")) return;
    if (root.classList.contains("bk-open")) { book.scrollLeft = 0; return; }   // opened up: already on the game's page
    setTimeout(() => book.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }), 80);
  });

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
    // Shut: the notebook closes and lies on the desk, cover up. Tap it to open it again.
    // Your Science notebook (the lesson on the board), name on the label as you'd have written it.
    let myName = "";
    try { myName = (localStorage.getItem("lp.name") || localStorage.getItem("lp.from") || "").trim(); } catch (e) {}
    myName = myName ? myName.charAt(0).toUpperCase() + myName.slice(1).toLowerCase() : "";
    const closed = document.createElement("button");
    closed.type = "button"; closed.className = "bk-closed"; closed.setAttribute("aria-label", "Open the notebook");
    closed.innerHTML = `<img src="/bench/art/notebook-closed.avif" alt="" width="640" height="520" loading="lazy"><span class="bk-label"><span><i>Name</i> ${esc(myName)}</span><span><i>Subject</i> Science</span><span><i>Class</i> VII-B</span></span><span class="bk-open-say">tap to open</span>`;
    top.after(closed);
    tools.querySelector("[data-shut]").addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setFull(false);
      root.classList.add("bk-shut");
      closed.focus({ preventScroll: true });
    });
    closed.addEventListener("click", () => root.classList.remove("bk-shut"));
  }

  let openUp = () => {};
  // On a phone, tap the notebook and it fills the screen, like the sheet in the app: no
  // classroom round it, the page scrolls inside. "back to the desk" puts it down again.
  // It stays open as you go from page to page (this visit only).
  if (book) {
    const phone = matchMedia("(max-aspect-ratio: 1/1)");
    const back = document.createElement("button");
    back.type = "button"; back.className = "bk-back"; back.textContent = "⤡ back to the desk";
    book.prepend(back);
    const setOpen = (on) => {
      root.classList.toggle("bk-open", on);
      try { sessionStorage.setItem("lp.open", on ? "1" : "0"); } catch (e) {}
    };
    // Open by default on a phone, as in the app (unless you put it down this visit). The very
    // first time, the bag comes first; the notebook opens up as it comes out (shutInBag).
    let putDown = false, inBag = false;
    try {
      putDown = sessionStorage.getItem("lp.open") === "0";
      inBag = document.body.dataset.page === "home" && !(localStorage.getItem("lp.bag") || sessionStorage.getItem("lp.bag"));
    } catch (e) {}
    if (phone.matches && !putDown && !inBag) root.classList.add("bk-open");
    openUp = () => { if (phone.matches && !putDown) root.classList.add("bk-open"); };
    book.addEventListener("click", (e) => {
      if (!phone.matches || root.classList.contains("bk-open") || e.target.closest(".bk-back")) return;
      setOpen(true);
    });
    back.addEventListener("click", () => { if (window.lpTrack) lpTrack("Notebook put down", { page: location.pathname }); setOpen(false); book.scrollTop = 0; book.scrollLeft = 0; });
    // Open, it's two pages you turn sideways (swipe, or the tab at the bottom): the game on
    // the first, how it works and the rest on the next. No long scroll.
    const turn = document.createElement("button");
    turn.type = "button"; turn.className = "bk-turn";
    book.append(turn);
    const onPage = () => Math.round(book.scrollLeft / Math.max(book.clientWidth, 1));
    const label = () => { turn.textContent = onPage() ? "← turn back" : "turn the page →"; };
    book.addEventListener("scroll", () => requestAnimationFrame(label), { passive: true });
    turn.addEventListener("click", () => book.scrollTo({ left: onPage() ? 0 : book.clientWidth, behavior: still ? "auto" : "smooth" }));
    label();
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
        <img class="bag-book" src="/bench/art/notebook-closed.avif" alt="" loading="lazy">
      </button>
      <p class="bag-say">Open your bag<small>your notebook is inside</small></p>`;
    top.after(bag);
    const warm = () => { new Image().src = "/bench/art/schoolbag-open.avif"; new Image().src = "/bench/art/notebook-closed.avif"; };
    bag.addEventListener("pointerover", warm, { once: true }); bag.addEventListener("touchstart", warm, { once: true, passive: true });
    addEventListener("load", () => setTimeout(warm, 2500), { once: true });
    bag.querySelector("button").addEventListener("click", async () => {
      if (bag.classList.contains("opening")) return;
      try { localStorage.setItem("lp.bag", "1"); } catch (e) {}
      if (window.lpTrack) lpTrack("Bag opened");
      bag.classList.add("opening");
      bag.querySelector(".bag-img").src = "/bench/art/schoolbag-open.avif";
      await wait(420);
      bag.classList.add("book-out");
      await wait(560);
      root.classList.remove("bag-shut");
      openUp();
      bag.classList.add("gone");
      await wait(600);
      bag.remove();
    });
  }
  // Once, the first time you come (after that the notebook's already out on the desk).
  let bagSeen = true;
  try { bagSeen = !!(localStorage.getItem("lp.bag") || sessionStorage.getItem("lp.bag")); } catch (e) {}
  if (isHome && !bagSeen) shutInBag();

  // ---------- passing the chit ----------
  // Every "send it to a friend" on these pages (the games, FLAMES, the puzzles) goes through
  // navigator.share; here that's your benchmate turning round for the chit. On it, your
  // message; pass it on WhatsApp, copy the link, or (where there is one) the share sheet.
  const nativeShare = navigator.share ? navigator.share.bind(navigator) : null;
  const passChit = (data) => new Promise((resolve, reject) => {
    const text = data.text || data.title || "", url = data.url || "";
    const whole = url ? `${text} ${url}` : text;
    const dlg = document.createElement("dialog");
    dlg.className = "chit-dlg";
    dlg.innerHTML = `<img class="chit-mate" src="/bench/art/benchmate-chit.avif" alt="" width="641" height="700">
      <div class="chit-note"><button type="button" class="chit-x" aria-label="Keep it">×</button>
        <h2>Pass the chit</h2><p class="chit-msg">${esc(text)}</p>${url ? `<p class="chit-url">${esc(url.replace(/^https?:\/\//, ""))}</p>` : ""}
        <div class="chit-ways"><a class="button primary" data-wa target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(whole)}">Pass it on WhatsApp</a>
          <button type="button" class="button" data-copy>Copy the link</button>${nativeShare ? '<button type="button" class="text-button" data-more>other apps…</button>' : ""}</div>
        <p class="chit-done" hidden></p></div>`;
    document.body.append(dlg);
    let done = false;
    const finish = (ok) => { if (done) return; done = true; dlg.close(); dlg.remove(); ok ? resolve() : reject(new DOMException("Kept the chit", "AbortError")); };
    dlg.addEventListener("cancel", (e) => { e.preventDefault(); finish(false); });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) finish(false); });
    dlg.querySelector(".chit-x").addEventListener("click", () => finish(false));
    const passed = (via) => { if (window.lpTrack) lpTrack("Chit passed", { page: location.pathname, via }); };
    dlg.querySelector("[data-wa]").addEventListener("click", () => { passed("whatsapp"); setTimeout(() => finish(true), 300); });
    dlg.querySelector("[data-copy]").addEventListener("click", async (e) => {
      passed("copy");
      try { await navigator.clipboard.writeText(whole); } catch { prompt("Copy this:", whole); }
      const note = dlg.querySelector(".chit-done"); note.hidden = false; note.textContent = "Copied! Paste it in the chat.";
      e.currentTarget.textContent = "Copied ✓";
      setTimeout(() => finish(true), 1100);
    });
    const more = dlg.querySelector("[data-more]");
    if (more) more.addEventListener("click", async () => {
      try { await nativeShare(data); passed("other app"); finish(true); } catch (err) { if (err && err.name !== "AbortError") dlg.querySelector("[data-copy]").click(); }
    });
    dlg.showModal();
  });
  try { Object.defineProperty(navigator, "share", { value: passChit, configurable: true }); } catch (e) { navigator.share = passChit; }
})();
