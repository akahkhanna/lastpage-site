// Today's word trail — kept identical to the app (WordTrail.swift): same word lists, same
// random numbers (mulberry32), same order of draws.
(function (root) {
  // The level by day of the week, as the app (PuzzleLevel): day 0 is Sunday 1 Nov 2026.
  const levelFor = (day) => ["hard", "easy", "easy", "medium", "medium", "hard", "hard"][((day % 7) + 7) % 7];
  // Per level: the grid's side and the words' lengths (as the app; hard has no walls).
  const SPEC = { easy: [5, [4, 5, 6, 7]], medium: [6, [4, 5, 6, 7, 8]], hard: [6, [6, 7, 7, 8, 8]] };
  const THEMES = [
    ["fruits", [
      "PEAR", "KIWI", "PLUM", "LIME", "DATE", "MANGO", "APPLE", "GRAPE", "LEMON", "GUAVA", "MELON",
      "PEACH", "BANANA", "CHERRY", "ORANGE", "PAPAYA", "LYCHEE", "APRICOT", "COCONUT", "AVOCADO",
      "MULBERRY", "MANDARIN", "TAMARIND"]],
    ["animals", [
      "LION", "BEAR", "GOAT", "DEER", "FROG", "WOLF", "TIGER", "HORSE", "CAMEL", "ZEBRA", "SNAKE",
      "SHEEP", "MOUSE", "MONKEY", "RABBIT", "PARROT", "DONKEY", "TURTLE", "BEAVER", "GIRAFFE",
      "PENGUIN", "DOLPHIN", "HAMSTER", "LEOPARD", "PEACOCK", "ELEPHANT", "KANGAROO", "TORTOISE",
      "SQUIRREL", "ANTELOPE"]],
    ["in class", [
      "DESK", "BOOK", "BELL", "QUIZ", "NOTE", "CHALK", "RULER", "BOARD", "MARKS", "PAPER", "PENCIL",
      "ERASER", "SCHOOL", "LESSON", "RECESS", "TEACHER", "HISTORY", "SCIENCE", "LIBRARY", "UNIFORM",
      "HOMEWORK", "NOTEBOOK", "ASSEMBLY", "GEOMETRY"]],
    ["colours", [
      "BLUE", "PINK", "GOLD", "GREY", "NAVY", "TEAL", "GREEN", "BLACK", "WHITE", "BROWN", "CORAL",
      "IVORY", "YELLOW", "ORANGE", "PURPLE", "SILVER", "MAROON", "INDIGO", "CRIMSON", "SCARLET",
      "MAGENTA", "EMERALD", "LAVENDER", "BURGUNDY", "MAHOGANY"]],
    ["food", [
      "RICE", "CAKE", "SOUP", "MILK", "DOSA", "IDLI", "ROTI", "BREAD", "PIZZA", "SALAD", "HONEY",
      "PASTA", "CURRY", "MUFFIN", "BUTTER", "CHEESE", "BURGER", "COOKIE", "SAMOSA", "PAKORA",
      "BIRYANI", "PANCAKE", "NOODLES", "PARATHA", "SANDWICH", "OMELETTE", "DUMPLING"]],
    ["sport", [
      "BALL", "GOAL", "KICK", "TEAM", "SWIM", "GOLF", "CHESS", "MATCH", "SCORE", "RUGBY", "PITCH",
      "CATCH", "TENNIS", "HOCKEY", "SOCCER", "RACKET", "BOWLER", "WICKET", "CRICKET", "CYCLING",
      "SKATING", "ARCHERY", "STADIUM", "FOOTBALL", "BASEBALL", "SWIMMING", "MARATHON"]],
    ["weather", [
      "RAIN", "SNOW", "WIND", "HAIL", "MIST", "CLOUD", "STORM", "FROST", "SUNNY", "FOGGY", "BREEZE",
      "SHOWER", "SUNSET", "CLOUDY", "THUNDER", "RAINBOW", "MONSOON", "DRIZZLE", "CYCLONE", "SUNSHINE",
      "SNOWFALL", "BLIZZARD", "TWILIGHT"]],
    ["at home", [
      "DOOR", "SOFA", "LAMP", "ROOF", "BATH", "CHAIR", "TABLE", "CLOCK", "SHELF", "STAIR", "CARPET",
      "MIRROR", "PILLOW", "WINDOW", "KETTLE", "KITCHEN", "BALCONY", "CURTAIN", "BEDROOM", "CUPBOARD",
      "BATHROOM", "DOORBELL"]],
    ["the body", [
      "HAND", "FOOT", "KNEE", "NOSE", "NECK", "CHIN", "ELBOW", "THUMB", "TOOTH", "WRIST", "ANKLE",
      "FINGER", "TONGUE", "THROAT", "KIDNEY", "EYEBROW", "STOMACH", "EYELASH", "KNUCKLE", "SHOULDER",
      "FOREHEAD", "BACKBONE"]],
    ["getting about", [
      "SHIP", "TAXI", "TRAM", "BOAT", "BIKE", "TRAIN", "PLANE", "TRUCK", "FERRY", "METRO", "ROCKET",
      "SUBWAY", "GLIDER", "BICYCLE", "SCOOTER", "TRACTOR", "AIRSHIP", "RICKSHAW", "AIRPLANE",
      "CARRIAGE"]],
    ["music", [
      "DRUM", "SONG", "BAND", "HARP", "PIANO", "FLUTE", "CHOIR", "TABLA", "SITAR", "GUITAR", "VIOLIN",
      "SINGER", "RHYTHM", "TRUMPET", "CONCERT", "HARMONY", "UKULELE", "KEYBOARD", "CLARINET",
      "MANDOLIN"]],
    ["in the garden", [
      "ROSE", "LILY", "TREE", "SEED", "LEAF", "DAISY", "TULIP", "GRASS", "LOTUS", "HEDGE", "FLOWER",
      "ORCHID", "SPROUT", "BLOSSOM", "JASMINE", "SAPLING", "MARIGOLD", "HIBISCUS", "SEEDLING"]],
    ["the sea", [
      "FISH", "SEAL", "CRAB", "WAVE", "REEF", "SHARK", "WHALE", "CORAL", "SHELL", "OTTER", "OYSTER",
      "TURTLE", "ANCHOR", "ISLAND", "DOLPHIN", "LOBSTER", "SEAWEED", "OCTOPUS", "STARFISH", "SEAHORSE",
      "SEASHELL"]],
    ["in the kitchen", [
      "FORK", "BOWL", "OVEN", "SINK", "DISH", "SPOON", "KNIFE", "PLATE", "GLASS", "TONGS", "KETTLE",
      "GRATER", "SAUCER", "TEAPOT", "TOASTER", "BLENDER", "SPATULA", "SKILLET", "TEASPOON", "SAUCEPAN",
      "COLANDER"]],
    ["celebrations", [
      "DIYA", "GIFT", "CAKE", "SONG", "PARTY", "CANDY", "LIGHT", "GAMES", "DIWALI", "CANDLE", "SWEETS",
      "RANGOLI", "PRESENT", "LANTERN", "BALLOON", "BIRTHDAY", "FIREWORK", "HOLIDAYS"]],
    ["jobs", [
      "CHEF", "COOK", "POET", "NURSE", "PILOT", "JUDGE", "BAKER", "DOCTOR", "FARMER", "DRIVER",
      "TAILOR", "SAILOR", "DENTIST", "PLUMBER", "SOLDIER", "TEACHER", "ENGINEER", "MAGICIAN",
      "OPTICIAN"]],
  ];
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
  function make(day) {
    const level = levelFor(day), [SIZE, LENGTHS] = SPEC[level];
    const total = LENGTHS.reduce((a, b) => a + b, 0);
    let attempt = 0, path = [], next;
    const int = (k) => next() % k;
    while (true) {
      next = mulberry32((((day * 69069 + 4242) >>> 0) + Math.imul(attempt, 104729)) >>> 0);
      const visited = new Set();
      let cell = int(SIZE * SIZE);
      path = [cell]; visited.add(cell);
      while (path.length < total) {
        const options = neighbours(cell, SIZE).filter((x) => !visited.has(x));
        if (!options.length) break;
        const onward = options.map((o) => neighbours(o, SIZE).filter((x) => !visited.has(x) && x !== o).length);
        const fewest = Math.min(...onward);
        const best = options.map((_, i) => i).filter((i) => onward[i] === fewest);
        cell = options[best[int(best.length)]];
        path.push(cell); visited.add(cell);
      }
      attempt++;
      if (path.length === total) break;
    }
    const order = LENGTHS.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = int(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    // Themes take turns, every one once before any repeats (as the app).
    const group = THEMES[(day * 7) % THEMES.length];
    const letters = new Array(SIZE * SIZE).fill(null);
    let placed = [], at = 0;
    for (const len of order) {
      // Two words of one length are never the same word.
      const choices = group[1].filter((w) => w.length === len && !placed.some((p) => p[0] === w));
      const word = choices[int(choices.length)];
      const cells = path.slice(at, at + len);
      cells.forEach((c, k) => (letters[c] = word[k]));
      placed.push([word, cells]);
      at += len;
    }
    placed.sort((a, b) => a[0].length - b[0].length);
    return { number: day + 1, level, size: SIZE, theme: group[0], letters, words: placed.map((p) => p[0]), paths: placed.map((p) => p[1]) };
  }
  root.WordTrail = { make, neighbours, levelFor };
  if (typeof module !== "undefined") module.exports = root.WordTrail;
})(typeof window !== "undefined" ? window : globalThis);
