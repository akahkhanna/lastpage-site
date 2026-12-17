// Two small things for the installed app (Android, or "Add to home screen"):
//  - opened from the home screen, the header goes back to the last page (/app/), not the website's list;
//  - in a browser that can install it (Chrome on Android), the games list and family board offer to.
(function () {
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  if (installed) {
    // Game pages without the website bits: the write-up for Google underneath, and links to the iPhone app.
    document.documentElement.classList.add("installed");
    const swap = () => document.querySelectorAll(".site-header a.wordmark, .site-nav a[href$='/games/'], .page-footer a[href$='/games/']").forEach((a) => {
      a.href = "/app/";
      if (!a.classList.contains("wordmark")) a.textContent = "Last page";
    });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", swap); else swap();
    return;
  }

  // Only where it can't get in the way of a game.
  const here = location.pathname;
  if (here !== "/games/" && here !== "/" && here !== "/board/") return;
  const NO = "lp.install.no";
  try { if (Date.now() - (+localStorage.getItem(NO) || 0) < 14 * 86400000) return; } catch {}

  // iPhone Safari never offers to install: say how (it's also how notifications work there).
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
    const put = () => {
      const box = document.querySelector(".home-asks");
      if (!box) return;
      const p = document.createElement("p");
      p.className = "install-line";
      p.innerHTML = '<span>📲 Put it on your home screen: tap <b>Share</b> <span aria-hidden="true">⎋</span>, then <b>Add to Home Screen</b>. Then you can turn on notifications too.</span>'
        + ' <button type="button" class="install-no" data-no aria-label="Not now">×</button>';
      box.prepend(p);
      p.querySelector("[data-no]").addEventListener("click", () => { p.remove(); try { localStorage.setItem(NO, String(Date.now())); } catch {} });
    };
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", put); else put();
    return;
  }

  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    const main = document.querySelector(".home-asks") || document.querySelector("main .bk-left") || document.querySelector("main .content, main .wrap, main");
    if (!main) return;
    const p = document.createElement("p");
    p.className = "install-line";
    p.innerHTML = '<button type="button" class="text-button" data-add>Put That Last Page on your home screen <span aria-hidden="true">→</span></button>'
      + ' <button type="button" class="install-no" data-no aria-label="Not now">×</button>';
    main.prepend(p);
    p.querySelector("[data-add]").addEventListener("click", async () => {
      p.remove();
      if (window.lpTrack) lpTrack("Install tapped");
      e.prompt();
      try { const c = await e.userChoice; if (c.outcome !== "accepted") localStorage.setItem(NO, String(Date.now())); } catch {}
    });
    p.querySelector("[data-no]").addEventListener("click", () => { p.remove(); try { localStorage.setItem(NO, String(Date.now())); } catch {} });
  });
})();
