// Mrs T. on the website: the app's teacher (TeacherPatrol.swift, TeacherWarning.swift,
// ConfiscatedView.swift, LinesView.swift), with a classroom to stand in.
//
// Above every game page: the class, with Mrs T. at the blackboard, her back to you. While
// you're playing (the computer, or a game by link) she turns round now and then and walks up
// to your desk: five footsteps, the room going dark, her getting bigger. "Back to notes!"
// (or Esc, or switching tabs) lays your science notes over the game in time. Too slow and
// she takes the last page: write lines to get it back, or wait 10 minutes.
// Live games with friends are left alone, as the app does by default.
// The first time ever, she only warns you.
(function () {
  const app = document.getElementById("app");
  if (!app) return;
  const page = app.closest(".game-page") || app.parentElement;

  // ---------- settings ----------
  const K = { freq: "lp.teacher.freq", sound: "lp.teacher.sound", met: "lp.teacher.met", until: "lp.teacher.until", lines: "lp.teacher.lines" };
  const get = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
  const FREQ = {
    off: { title: "Off", about: "She stays at the board.", gap: null },
    sometimes: { title: "Sometimes", about: "Every few minutes.", gap: [60, 240] },
    strict: { title: "Strict", about: "She keeps coming back.", gap: [30, 90] },
  };
  // For trying it out: ?teacherSoon makes her come in 6 to 10 seconds.
  const soon = new URLSearchParams(location.search).has("teacherSoon");
  let freq = FREQ[get(K.freq)] ? get(K.freq) : "sometimes";
  const sound = () => get(K.sound, "on") !== "off";
  const met = () => get(K.met) === "1";

  const WARN = 2600;                               // ms from the first footstep to her reaching you
  const STEPS = [0, 620, 1120, 1520, 1840];        // her footsteps, closer together as she nears
  const RISKY = 800;                               // hidden with less than this left: "that was close"
  const WAIT = 10 * 60 * 1000;                     // or sit it out
  const LINE = "I will not play in class.", LINES = 10;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the classroom ----------
  const scene = `<svg class="tl-scene" viewBox="0 0 1200 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="tlWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e5bd"/><stop offset="1" stop-color="#ebcf98"/></linearGradient>
      <linearGradient id="tlSun" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c8" stop-opacity=".75"/><stop offset=".7" stop-color="#fff4c8" stop-opacity="0"/></linearGradient>
      <linearGradient id="tlShirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8f1"/><stop offset="1" stop-color="#dcd5c7"/></linearGradient>
      <linearGradient id="tlSari" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9a72a"/><stop offset=".5" stop-color="#f0c33c"/><stop offset="1" stop-color="#d29b22"/></linearGradient>
    </defs>
    <rect width="1200" height="250" fill="url(#tlWall)"/>
    <rect y="156" width="1200" height="94" fill="#2f7d78"/><rect y="152" width="1200" height="6" fill="#245f5b"/>
    <!-- a chart on the wall, and the clock -->
    <g transform="translate(70 38) rotate(-2)"><rect width="140" height="98" fill="#fbf6e9" stroke="#c9b48a"/>
      <text x="70" y="17" text-anchor="middle" font-family="Georgia" font-size="10" fill="#7a2e2e" letter-spacing="1">PARTS OF A PLANT</text>
      <path d="M70 88V40M70 60q-22-6-30-22q20-2 30 18M70 52q20-10 30-24q-22 0-30 20" stroke="#3f7d3a" stroke-width="2.4" fill="#6aa85a"/>
      <path d="M70 88q-10 4-18 2M70 88q8 5 16 3M70 88v6" stroke="#8a6a3a" stroke-width="1.6" fill="none"/></g>
    <g transform="translate(262 58)"><circle r="21" fill="#fffdf6" stroke="#6b4a2a" stroke-width="4"/><path d="M0 0V-13M0 0L9 5" stroke="#262e43" stroke-width="2.2" stroke-linecap="round"/></g>
    <!-- the blackboard -->
    <rect x="330" y="26" width="450" height="118" rx="4" fill="#8a5a32"/><rect x="337" y="33" width="436" height="104" fill="#2f4b3c"/>
    <rect x="337" y="33" width="436" height="104" fill="#ffffff" opacity=".04"/>
    <text class="tl-chalk" x="358" y="64" font-size="27" opacity=".92">Science</text><path d="M358 70h84" stroke="#f3efe2" stroke-width="2" opacity=".8"/>
    <text class="tl-chalk" x="360" y="94" font-size="19" opacity=".85">Ch. 6</text>
    <text class="tl-chalk" x="360" y="120" font-size="19" opacity=".85">Life Processes</text>
    <text class="tl-chalk" x="590" y="66" font-size="17" opacity=".8">CO₂ + H₂O → food</text>
    <path d="M626 112q18-34 52-30q-6 30-52 30M630 108q16-12 40-22" stroke="#f3efe2" stroke-width="1.6" fill="none" opacity=".75"/>
    <rect x="340" y="144" width="430" height="6" fill="#6e4526"/><rect x="700" y="140" width="14" height="5" rx="2" fill="#f5f2e8"/>
    <!-- the window, the sun and the gulmohar outside -->
    <rect x="842" y="24" width="160" height="120" fill="#f9d98e"/><circle cx="944" cy="66" r="24" fill="#fff7d4"/>
    <g fill="#d9462f"><circle cx="858" cy="40" r="11"/><circle cx="874" cy="30" r="9"/><circle cx="866" cy="58" r="8"/><circle cx="886" cy="46" r="7"/></g>
    <g fill="#ef8a3a"><circle cx="880" cy="36" r="6"/><circle cx="853" cy="62" r="6"/></g>
    <path d="M842 24h160v120H842zM922 24v120M842 84h160" fill="none" stroke="#8a5a32" stroke-width="7"/>
    <polygon points="842,30 1002,30 760,250 470,250" fill="url(#tlSun)"/>
    <circle class="tl-dust" cx="800" cy="70" r="1.8" fill="#fff"/><circle class="tl-dust" cx="700" cy="40" r="1.4" fill="#fff" style="animation-delay:-3s"/><circle class="tl-dust" cx="900" cy="110" r="1.6" fill="#fff" style="animation-delay:-6s"/>
    <!-- Mrs T. at the board, writing -->
    <g class="tl-back" id="tlBack" transform="translate(560 62)">
      <path d="M-34 70q2-26 34-26q32 0 34 26l10 150h-88z" fill="url(#tlSari)"/>
      <path d="M-44 220l10-150q16 30 4 150z" fill="#d29b22"/>
      <path d="M-36 210h88l2 14h-92z" fill="#8f2135"/>
      <path d="M22 48q-30 40-56 112l-6 0q20-80 52-118z" fill="#8f2135" opacity=".9"/>
      <path d="M-32 66q6-20 32-22q26 2 32 22l-4 14q-28-10-56 0z" fill="#8f2135"/>
      <g class="tl-writing"><path d="M26 58q16-22 26-52" stroke="#8f2135" stroke-width="12" stroke-linecap="round" fill="none"/>
        <path d="M46 14q4-14 8-20" stroke="#c98f68" stroke-width="8" stroke-linecap="round"/><rect x="51" y="-12" width="4" height="9" fill="#fff" transform="rotate(20 53 -8)"/></g>
      <path d="M-26 68q-8 24-10 50" stroke="#c98f68" stroke-width="9" stroke-linecap="round" fill="none"/>
      <rect x="-7" y="30" width="14" height="16" fill="#b9805c"/>
      <circle cy="20" r="19" fill="#1d1715"/><circle cy="27" r="11" fill="#141010"/>
      <path d="M-14 6q14-8 28 0" stroke="#3a302c" stroke-width="2" fill="none"/>
    </g>
    <!-- the class, from the back bench -->
    <rect y="226" width="1200" height="24" fill="#7a4f2c"/><rect y="226" width="1200" height="4" fill="#94653c"/>
    ${[[120, 0], [318, 1], [804, 0], [1000, 1], [-60, 1], [1180, 0]].map(([x, girl]) => `
      <g transform="translate(${x} 0)">
        <path d="M-56 250q2-44 56-46q54 2 56 46z" fill="url(#tlShirt)"/><path d="M-16 206q16 10 32 0" stroke="#c9c1b0" stroke-width="2" fill="none"/>
        <circle cy="176" r="27" fill="#2a201c"/><path d="M-20 160q20-14 40 0" stroke="#3e322d" stroke-width="2.5" fill="none"/>
        ${girl ? `<path d="M-16 186q-6 22-4 44M16 186q6 22 4 44" stroke="#211815" stroke-width="9" stroke-linecap="round" fill="none"/>
          <g fill="#c0392b"><path d="M-30 214l10 6-10 6zM-10 214l-10 6 10 6z"/><path d="M10 214l10 6-10 6zM30 214l-10 6 10 6z"/></g>` : ""}
      </g>`).join("")}
  </svg>
  <button type="button" class="tl-set" id="tlSet" aria-haspopup="dialog"><span class="tl-dot" aria-hidden="true"></span><span id="tlSetText"></span></button>`;

  // On your bench (bench.js) she's already at the board in the real classroom; elsewhere,
  // the drawn one goes above the game.
  const bench = document.querySelector(".bench-scene");
  let room;
  if (bench) {
    room = bench;
    const links = document.getElementById("benchLinks") || document.body;
    links.insertAdjacentHTML("afterbegin", scene.slice(scene.indexOf('<button type="button" class="tl-set"')));
  } else {
    room = document.createElement("div");
    room.className = "tl-class";
    room.innerHTML = scene;
    app.before(room);
  }
  const her = () => room.querySelector("#benchMrsT img, #tlBack");
  app.classList.add("tl-desk");
  const setBtn = document.getElementById("tlSet");
  const showSetting = () => { setBtn.dataset.freq = freq; document.getElementById("tlSetText").textContent = `Mrs T.: ${FREQ[freq].title.toLowerCase()}`; };
  showSetting();

  // An announcement for screen readers.
  const live = document.createElement("p");
  live.className = "visually-hidden"; live.setAttribute("aria-live", "assertive");
  live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)";
  document.body.append(live);
  const say = (t) => { live.textContent = ""; setTimeout(() => (live.textContent = t), 30); };

  // ---------- settings dialog ----------
  const dlg = document.createElement("dialog");
  dlg.className = "tl-dialog";
  dlg.innerHTML = `<h2>Mrs T.</h2><p>She walks round the class while you play. Flip back to your notes before she reaches your desk, or she takes the last page.</p>
    ${Object.entries(FREQ).map(([k, f]) => `<label class="tl-opt"><input type="radio" name="tlFreq" value="${k}"><span><b>${f.title}</b><small>${f.about}</small></span></label>`).join("")}
    <div class="tl-row"><label class="tl-sound"><input type="checkbox" id="tlSound"> Her footsteps (sound)</label><button type="button" class="button primary" id="tlDone">Done</button></div>`;
  document.body.append(dlg);
  setBtn.addEventListener("click", () => {
    dlg.querySelectorAll("[name=tlFreq]").forEach((r) => (r.checked = r.value === freq));
    dlg.querySelector("#tlSound").checked = sound();
    dlg.showModal();
  });
  dlg.addEventListener("change", (e) => {
    if (e.target.name === "tlFreq") { freq = e.target.value; set(K.freq, freq); showSetting(); schedule(); }
    if (e.target.id === "tlSound") set(K.sound, e.target.checked ? "on" : "off");
  });
  dlg.querySelector("#tlDone").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // ---------- when she patrols: only while you're actually playing ----------
  // The computer (#soloGame), or a game by link that's your turn. Not the start screen, not
  // a live game with a friend, not a finished round.
  function playing() {
    if (document.visibilityState !== "visible" || dlg.open || state !== "idle") return false;
    if (app.querySelector(".live-panel, .tl-cover")) return false;
    if (app.querySelector("#again, #newMatch, #new, #next")) return false;
    const solo = app.querySelector("#soloGame");
    if (solo) return solo.children.length > 0;
    const h = location.hash.slice(1);
    if (h && !h.startsWith("r-") && h !== "live") return /your turn|tap the book/i.test(app.textContent);
    return false;
  }

  let state = "idle";   // idle · coming · leaving · caught
  let left = null;      // seconds of play until her next round
  function schedule() {
    const f = FREQ[freq];
    if (!f.gap) { left = null; return; }
    const [a, b] = soon ? [6, 10] : met() ? f.gap : [20, 40];   // the first time, soon after you start
    left = a + Math.random() * (b - a);
  }
  schedule();
  setInterval(() => {
    if (left == null || !playing()) return;
    left -= 0.5;
    if (left <= 0) { left = null; comes(); }
  }, 500);

  // ---------- her footsteps (no sound files: a low thud and a heel click, as the app) ----------
  let audio = null;
  function step(loud) {
    if (!sound()) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const rate = audio.sampleRate, n = Math.floor(rate * 0.22), buf = audio.createBuffer(1, n, rate), d = buf.getChannelData(0);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        ph += 2 * Math.PI * (55 + 70 * Math.exp(-t * 30)) / rate;
        d[i] = (Math.sin(ph) * Math.exp(-t * 22) + (Math.random() * 2 - 1) * Math.exp(-t * 120) * 0.35) * 0.9 * loud;
      }
      const src = audio.createBufferSource(); src.buffer = buf; src.connect(audio.destination); src.start();
    } catch {}
  }

  // ---------- her walk ----------
  const img = new Image();
  img.alt = "";
  img.onerror = () => { img.onerror = null; img.src = "/teacher/mrs-t.png"; };
  // Fetched once the page has loaded (she's never in the first seconds), so the game comes first.
  const fetchHer = () => { if (!img.src) img.src = bench ? "/bench/art/mrs-t-caught.avif" : "/teacher/mrs-t.avif"; };
  if (document.readyState === "complete") setTimeout(fetchHer, 1500); else addEventListener("load", () => setTimeout(fetchHer, 1500));
  const ratio = () => (img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : bench ? 0.667 : 718 / 1515);

  let walker, dim, bubble, hideBox, raf = 0, from, to, p = 0;
  // Where she stands at the board, and where she ends up: right at your desk, filling the screen.
  function spots() {
    const r = her().getBoundingClientRect();
    const h0 = Math.max(60, bench ? r.height : r.height * 1.25);
    from = { x: r.left + r.width / 2, y: r.top + h0, h: h0 };
    const h1 = Math.min(innerHeight * 0.92, 980);
    to = { x: innerWidth / 2 + (innerWidth > 700 ? Math.min(innerWidth * 0.12, 120) : 0), y: innerHeight + h1 * 0.04, h: h1 };
  }
  function place(q, bob = 0) {
    const h = from.h + (to.h - from.h) * q;
    const x = from.x + (to.x - from.x) * q, y = from.y + (to.y - from.y) * q;
    walker.style.height = h + "px";
    walker.style.transform = `translate(${x - h * ratio() / 2}px, ${y - h - bob}px)`;
    dim.style.opacity = String(Math.min(1, q * 1.15));
    p = q;
  }
  function speak(text, ms) {
    if (bubble) bubble.remove();
    bubble = document.createElement("div");
    bubble.className = "tl-say";
    bubble.textContent = text;
    document.body.append(bubble);
    const r = walker.getBoundingClientRect();
    const left = Math.max(10, Math.min(r.left - 30, innerWidth - bubble.offsetWidth - 10));
    bubble.style.left = left + "px";
    bubble.style.top = Math.max(10, r.top + r.height * 0.02 - bubble.offsetHeight - 14) + "px";
    say(text);
    if (ms) setTimeout(() => bubble && bubble.textContent === text && bubble.remove(), ms);
  }

  function comes() {
    if (state !== "idle") return;
    state = "coming";
    spots();
    dim = document.createElement("div"); dim.className = "tl-dim";
    fetchHer();
    walker = document.createElement("div"); walker.className = "tl-walker"; walker.append(img);
    hideBox = document.createElement("div"); hideBox.className = "tl-hide";
    hideBox.innerHTML = `<button type="button" id="tlHideBtn">Back to notes!</button><small>Mrs T. is coming!${matchMedia("(hover: hover)").matches ? " · or press Esc" : ""}</small>`;
    document.body.append(dim, walker, hideBox);
    room.classList.add("tl-away");
    place(0);
    hideBox.querySelector("button").addEventListener("click", hide);
    hideBox.querySelector("button").focus({ preventScroll: true });
    say("Mrs T. is coming! Back to notes!");
    const t0 = performance.now();
    let next = 0;
    const tick = (now) => {
      if (state !== "coming") return;
      const t = now - t0;
      while (next < STEPS.length && t >= STEPS[next]) { step(0.35 + 0.65 * (next / (STEPS.length - 1))); next++; }
      if (t >= 1150 && !bubble) speak("Who is that at the back…?");
      // Getting bigger with each footstep, a little bob as she steps.
      const q = still ? Math.min(1, t / WARN) : Math.pow(Math.min(1, t / WARN), 1.35);
      const sinceStep = next ? t - STEPS[next - 1] : 0;
      place(q, still ? 0 : Math.max(0, Math.sin(Math.min(1, sinceStep / 260) * Math.PI)) * (6 + 14 * q));
      if (t >= WARN) return caught();
      raf = requestAnimationFrame(tick);
      hideBox.dataset.left = String(WARN - t);
    };
    raf = requestAnimationFrame(tick);
  }

  // Back to your notes, in time.
  function hide() {
    if (state !== "coming") return;
    cancelAnimationFrame(raf);
    const close = +(hideBox.dataset.left || WARN) < RISKY;
    state = "leaving";
    hideBox.remove();
    notes();
    flash(close ? "phew!! that was close" : "phew, saved!", close);
    speak(close ? "Hmm. I'm watching you." : "Hmm.", 1100);
    setTimeout(() => goBack(), 1100);
  }

  // She walks back to the board.
  function goBack(after) {
    if (bubble) { bubble.remove(); bubble = null; }
    const start = p, t0 = performance.now(), ms = still ? 1 : 900;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      place(start * (1 - k));
      walker.style.opacity = String(1 - Math.max(0, (k - 0.75) * 4));
      if (k < 1) return (raf = requestAnimationFrame(tick));
      walker.remove(); dim.remove(); walker = dim = null;
      room.classList.remove("tl-away");
      state = "idle";
      schedule();
      after && after();
      const back = app.querySelector(".tl-back-btn"); if (back) { back.hidden = false; back.focus({ preventScroll: true }); }
    };
    raf = requestAnimationFrame(tick);
  }

  function caught() {
    hideBox.remove();
    place(1);
    // The first time ever, she lets it go.
    if (!met()) {
      set(K.met, "1");
      state = "leaving";
      speak("Games in my class?! …I'll let it go this time.", 2400);
      setTimeout(() => goBack(), 2400);
      return;
    }
    state = "caught";
    speak("What is THIS? Give it here.", 1700);
    setTimeout(() => goBack(() => { set(K.until, String(Date.now() + WAIT)); set(K.lines, "0"); confiscated(); }), 1700);
  }
  // Hidden by switching tabs (turning the page over, on a computer) or with Esc.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && state === "coming") hide(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && state === "coming") { e.preventDefault(); hide(); } });

  function flash(text, close) {
    const f = document.createElement("div");
    f.className = "tl-flash" + (close ? " tl-close" : "");
    f.textContent = text;
    document.body.append(f);
    setTimeout(() => f.remove(), 1700);
  }

  // ---------- your notes, over the game ----------
  function cover(html, cls) {
    app.querySelectorAll(".tl-cover").forEach((c) => c.remove());
    const c = document.createElement("div");
    c.className = "tl-cover " + cls + (still ? "" : " tl-in");
    c.innerHTML = html;
    app.append(c);
    return c;
  }
  function uncover() {
    const c = app.querySelector(".tl-cover"); if (!c) return;
    if (still) return c.remove();
    c.classList.remove("tl-in"); c.classList.add("tl-out");
    setTimeout(() => c.remove(), 280);
  }
  function notes() {
    if (!met()) set(K.met, "1");
    const c = cover(`<div class="tl-notes">
      <h3>Science · Ch. 6 Life Processes</h3>
      <p>Q1. What is photosynthesis?</p><p>Ans. Plants make food from <span class="tl-tick">✓</span></p><p>sunlight, water and CO₂.</p>
      <p>Q2. Why do leaves look green?</p><p>Ans. Because of chlorophyll <span class="tl-tick">✓</span></p><p>in the chloroplasts.</p>
      <p>Q3. What are stomata?</p><p>Ans. Tiny pores on leaves. <span class="tl-tick">✓</span></p>
      <p class="tl-good">Good work! ✓</p><p class="tl-sign">— Mrs T.</p>
      <button type="button" class="tl-back-btn" hidden>Back to the last page →</button></div>`, "tl-notes-page");
    c.querySelector(".tl-back-btn").addEventListener("click", uncover);
  }

  // ---------- confiscated: the chit, then lines or the wait ----------
  let clockTimer = 0;
  function confiscated() {
    const until = +get(K.until, 0);
    if (until <= Date.now()) { set(K.until, null); return; }
    const c = cover(`<div class="tl-chit" role="region" aria-label="Confiscated">
        <span class="tl-stamp">CONFISCATED</span>
        <p class="tl-taken">the last page — taken.</p>
        <p class="tl-sign">— Mrs T.</p>
        <div class="tl-ways">
          <button type="button" class="button primary" id="tlLines">Write lines to get it back</button>
          <span class="tl-clock">or wait <b id="tlClock"></b></span>
        </div>
      </div>`, "tl-chit-page");
    const tick = () => {
      const ms = +get(K.until, 0) - Date.now();
      if (ms <= 0) return giveBack("Time's up. You can have it back.");
      const s = Math.ceil(ms / 1000), el = c.querySelector("#tlClock");
      if (el) el.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    };
    clearInterval(clockTimer); clockTimer = setInterval(tick, 1000); tick();
    c.querySelector("#tlLines").addEventListener("click", () => lines(c));
    say("Confiscated. Write lines to get the last page back, or wait.");
  }
  // Ten times, typed out (no pasting), close enough counts: case and punctuation don't matter.
  const norm = (s) => s.toLowerCase().replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim();
  function lines(c) {
    let done = Math.min(LINES, +get(K.lines, 0) || 0);
    c.innerHTML = `<div class="tl-lines"><h3>Write it ${LINES} times:</h3><p>“${LINE}”</p><ol id="tlList"></ol><p class="tl-nope" id="tlNope" aria-live="polite"></p></div>`;
    const list = c.querySelector("#tlList"), nope = c.querySelector("#tlNope");
    const draw = () => {
      list.innerHTML = Array.from({ length: done }, () => `<li>${LINE}</li>`).join("")
        + (done < LINES ? `<li><input id="tlLine" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Line ${done + 1} of ${LINES}" placeholder="${done === 0 ? "type it here, then Enter" : ""}"></li>` : "");
      const input = list.querySelector("#tlLine");
      if (!input) return;
      input.addEventListener("paste", (e) => { e.preventDefault(); nope.textContent = "No copying! Write it out."; });
      input.addEventListener("drop", (e) => e.preventDefault());
      const check = () => {
        if (norm(input.value) !== norm(LINE)) { if (input.value.length >= LINE.length - 2) nope.textContent = "Not quite. Neatly, please."; return; }
        done++; set(K.lines, String(done)); nope.textContent = "";
        if (done >= LINES) return giveBack("Hmm. Don't let me catch you again.");
        draw();
      };
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
      input.addEventListener("input", () => { nope.textContent = ""; if (norm(input.value) === norm(LINE)) check(); });
      input.focus({ preventScroll: true });
    };
    draw();
  }
  function giveBack(words) {
    clearInterval(clockTimer);
    set(K.until, null); set(K.lines, null);
    uncover();
    flash(words, false);
    say(words);
    // A game against the computer is lost: a fresh one. A game by link carries on.
    const fresh = document.getElementById("soloNew");
    if (fresh) fresh.click();
    schedule();
  }
  // Still in her drawer from last time?
  if (+get(K.until, 0) > Date.now()) confiscated();
  // The game redraws itself under the cover: keep the cover on top.
  new MutationObserver(() => {
    const c = app.querySelector(".tl-cover");
    if (c && app.lastElementChild !== c) app.append(c);
    if (!c && +get(K.until, 0) > Date.now() && state === "idle") confiscated();
  }).observe(app, { childList: true });
})();
