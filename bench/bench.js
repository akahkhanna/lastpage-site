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
    <nav class="bench-links" id="benchLinks" aria-label="Pages"><a href="/board/">Family board</a></nav>`;
  scene.after(top);
})();
