// Today's dot to dot — kept identical to the app (DotToDot.swift): same random numbers
// (mulberry32 from rules.js order), same path-building steps, same dot placement.
(function (root) {
  // The level by day of the week, as the app (PuzzleLevel): day 0 is Sunday 1 Nov 2026.
  const levelFor = (day) => [ "hard", "easy", "easy", "medium", "medium", "hard", "hard" ][((day % 7) + 7) % 7];
  // Per level: the grid's side, how many numbers, the fewest steps between two (as the app).
  const SPEC = { easy: [6, 9, 3], medium: [7, 8, 4], hard: [7, 6, 5] };
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
      return (t ^ (t >>> 14)) >>> 0;
    };
  }
  function neighbours(cell, SIZE) {
    const r = Math.floor(cell / SIZE), c = cell % SIZE, out = [];
    if (r > 0) out.push(cell - SIZE);
    if (c < SIZE - 1) out.push(cell + 1);
    if (r < SIZE - 1) out.push(cell + SIZE);
    if (c > 0) out.push(cell - 1);
    return out;
  }
  // Same as the app: numbers per puzzle, fewest steps between two, most walls, and the
  // search's step budget.
  const MAX_WALLS = 40, BUDGET = 500000;
  const wallKey = (a, b, SIZE) => Math.min(a, b) * SIZE * SIZE + Math.max(a, b);
  function make(day) {
    const level = levelFor(day), [SIZE, DOTS, MIN_GAP] = SPEC[level];
    let attempt = 0, path = [], next;
    const int = (k) => next() % k;
    while (path.length < SIZE * SIZE) {
      const seed = (((day * 40503 + 977) >>> 0) + Math.imul(attempt, 7919)) >>> 0;
      next = mulberry32(seed);
      const visited = new Set();
      let cell = int(SIZE * SIZE);
      path = [cell]; visited.add(cell);
      while (path.length < SIZE * SIZE) {
        const options = neighbours(cell, SIZE).filter((x) => !visited.has(x));
        if (options.length === 0) break;
        const onward = options.map((o) => neighbours(o, SIZE).filter((x) => !visited.has(x) && x !== o).length);
        const fewest = Math.min(...onward);
        const best = options.map((_, i) => i).filter((i) => onward[i] === fewest);
        cell = options[best[int(best.length)]];
        path.push(cell); visited.add(cell);
      }
      attempt++;
    }
    // Numbers on the start, the end and random squares between, never close together.
    const last = path.length - 1;
    const chosen = [0, last];
    while (chosen.length < DOTS) {
      const free = [];
      for (let i = 1; i < last; i++) if (chosen.every((c) => Math.abs(c - i) >= MIN_GAP)) free.push(i);
      if (!free.length) break;
      chosen.push(free[int(free.length)]);
      chosen.sort((a, b) => a - b);
    }
    const numbered = () => { const d = {}; chosen.forEach((i, k) => (d[path[i]] = k + 1)); return d; };
    // While there's another way through, wall off the step where it first leaves ours; if
    // there are too many ways to search in time, one more number halfway along the longest
    // stretch without one (as the app).
    const walls = new Set();
    let rounds = 0;
    while (walls.size < MAX_WALLS && rounds < 60) {
      rounds++;
      const found = solve(numbered(), SIZE, walls, BUDGET, path);
      const o = found.other;
      let split = -1;
      if (o) for (let i = 1; i < o.length; i++) if (o[i] !== path[i]) { split = i; break; }
      if (o && split >= 0) { walls.add(wallKey(o[split - 1], o[split], SIZE)); continue; }
      if (!found.gaveUp) break;
      let widest = 0;
      for (let i = 1; i < chosen.length - 1; i++) if (chosen[i + 1] - chosen[i] > chosen[widest + 1] - chosen[widest]) widest = i;
      chosen.splice(widest + 1, 0, Math.floor((chosen[widest] + chosen[widest + 1]) / 2));
    }
    const dots = numbered();
    return { number: day + 1, level, size: SIZE, dots, walls, solution: path, count: chosen.length };
  }
  // Looks for a way through that isn't `avoiding`, never crossing a wall (as the app does).
  function solve(dots, SIZE, walls, budget, avoiding) {
    const total = SIZE * SIZE;
    let start = -1, end = -1, top = 0;
    for (const k in dots) { const c = +k; if (dots[k] === 1) start = c; if (dots[k] > top) { top = dots[k]; end = c; } }
    const visited = new Array(total).fill(false), path = [start];
    visited[start] = true;
    let nextDot = 2, steps = 0, gaveUp = false, other = null;
    function allReachable(cell) {
      const seen = new Array(total).fill(false); seen[cell] = true;
      const stack = [cell]; let reached = 0;
      while (stack.length) {
        const c = stack.pop();
        for (const nb of neighbours(c, SIZE)) if (!visited[nb] && !seen[nb] && !walls.has(wallKey(c, nb, SIZE))) { seen[nb] = true; reached++; stack.push(nb); }
      }
      return reached === total - path.length;
    }
    function search(cur) {
      steps++;
      if (steps > budget) { gaveUp = true; return; }
      if (path.length === total) {
        if (cur === end && path.some((c, i) => c !== avoiding[i])) other = path.slice();
        return;
      }
      if (cur === end || !allReachable(cur)) return;
      for (const nb of neighbours(cur, SIZE)) {
        if (visited[nb] || walls.has(wallKey(cur, nb, SIZE))) continue;
        const d = dots[nb];
        if (d !== undefined && d !== nextDot) continue;
        if (nb === end && path.length + 1 !== total) continue;
        path.push(nb); visited[nb] = true;
        if (d !== undefined) nextDot++;
        search(nb);
        if (d !== undefined) nextDot--;
        path.pop(); visited[nb] = false;
        if (other || gaveUp) return;
      }
    }
    search(start);
    return { other, gaveUp };
  }
  // Neighbours with no wall between them: a step the line can take.
  const canStep = (p, a, b) => neighbours(a, p.size).includes(b) && !p.walls.has(wallKey(a, b, p.size));
  function isSolved(p, line) {
    if (line.length !== p.size * p.size || new Set(line).size !== line.length) return false;
    for (let i = 1; i < line.length; i++) if (!canStep(p, line[i - 1], line[i])) return false;
    const seen = line.filter((c) => p.dots[c]).map((c) => p.dots[c]);
    // ...and it ends on the last number.
    return seen.length === p.count && seen.every((v, i) => v === i + 1) && p.dots[line[line.length - 1]] === p.count;
  }
  root.DotToDot = { make, solve, wallKey, canStep, neighbours, isSolved, levelFor };
  if (typeof module !== "undefined") module.exports = root.DotToDot;
})(typeof window !== "undefined" ? window : globalThis);
