// The installed app's home: the iPhone app's last page, in a browser. Ticks off today's puzzles,
// swaps "create a family group" for "family board" once you're in one, and shows the same
// three-step tour as the app the first time.
(function () {
  const $ = (id) => document.getElementById(id);
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  // Today's puzzles: the same day count as the puzzle pages (days since 1 Nov 2026, local midnight).
  const now = new Date();
  const day = Math.max(0, Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 10, 1)) / 86400000));
  function puzzles() {
    const items = [...$("puzzles").querySelectorAll("a[data-key]")];
    let all = true;
    for (const a of items) {
      const done = !!get(a.dataset.key + day);
      all = all && done;
      a.textContent = (done ? "✓ " : "☐ ") + a.dataset.title;
      a.classList.toggle("done", done);
      a.setAttribute("aria-label", `Today's ${a.dataset.title}, ${done ? "done" : "not done yet"}`);
    }
    $("puzzlesTitle").textContent = all ? "all done today!!" : "today’s puzzles";
  }

  // Families live in this browser (homework.js keeps them under lp.families).
  const inFamily = () => { try { return JSON.parse(get("lp.families") || "[]").length > 0; } catch { return false; } };
  function familyLink() {
    const a = $("familyLink");
    if (inFamily()) { a.textContent = "family board →"; a.href = "/board/"; }
    else { a.textContent = "create a family group →"; a.href = "/homework/#start"; }
  }

  // "more games →": every game on a sheet over the page, like the app (the website's list stays the fallback).
  const sheet = $("gamesSheet");
  if (sheet.showModal) {
    $("moreGames").addEventListener("click", (e) => { e.preventDefault(); sheet.showModal(); });
    $("putAway").addEventListener("click", () => sheet.close());
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });   // the wash around it
  }

  function refresh() { puzzles(); familyLink(); }
  refresh();
  // Coming back from a game or a puzzle (the page may come back from the cache as it was).
  addEventListener("pageshow", () => { if (sheet.open) sheet.close(); refresh(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });

  // ---------- the tour: three steps, the same words as the app ----------
  const DONE = "lp.tour.lastPage";
  const steps = () => [
    { el: $("doodles"), text: "Every doodle on this page is a game. Tap one to play: against the phone, passing the phone, or with a friend on their own phone." },
    { el: $("puzzles"), text: "Three new puzzles every day, the same for everyone. Tick them off and keep your streak going." },
    inFamily()
      ? { el: $("familyLink"), text: "Your family board: everyone’s puzzle times side by side, challenges, and games with each other in one tap." }
      : { el: $("familyLink"), text: "Create a family group: see everyone’s puzzle times side by side, send challenges, and start games with each other in one tap.",
          action: ["create one →", () => { location.href = "/homework/#start"; }] },
  ];
  const tour = $("tour"), ring = $("ring"), card = $("card");
  let list = [], at = 0;

  function place() {
    const s = list[at];
    s.el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = s.el.getBoundingClientRect(), pad = 8;
    Object.assign(ring.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
    // The card goes on whichever side of the ring has more room.
    const below = innerHeight - r.bottom > r.top;
    card.style.top = below ? Math.min(r.bottom + 22, innerHeight - card.offsetHeight - 12) + "px" : Math.max(12, r.top - 22 - card.offsetHeight) + "px";
  }
  function show() {
    const s = list[at];
    $("tourText").textContent = s.text;
    $("tourCount").textContent = `${at + 1} of ${list.length}`;
    $("tourNext").textContent = at === list.length - 1 ? "got it ✓" : "next →";
    const act = $("tourAction");
    act.hidden = !s.action;
    if (s.action) act.textContent = s.action[0];
    place();
    $("tourNext").focus();
  }
  function start() { list = steps(); at = 0; tour.hidden = false; document.body.classList.add("touring"); show(); }
  function end() { set(DONE, "1"); tour.hidden = true; document.body.classList.remove("touring"); }

  $("tourNext").addEventListener("click", () => { if (at < list.length - 1) { at++; show(); } else end(); });
  $("tourSkip").addEventListener("click", end);
  $("tourAction").addEventListener("click", () => { const s = list[at]; end(); s.action[1](); });
  addEventListener("keydown", (e) => { if (!tour.hidden && e.key === "Escape") end(); });
  addEventListener("resize", () => { if (!tour.hidden) place(); });
  $("tourAgain").addEventListener("click", () => { scrollTo(0, 0); start(); });

  // The first time, once the fonts have drawn the page (so the ring lands in the right place).
  if (!get(DONE)) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 700));
})();
