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
      "PEACH", "BERRY", "BANANA", "CHERRY", "ORANGE", "PAPAYA", "LYCHEE", "QUINCE", "APRICOT",
      "COCONUT", "AVOCADO", "SATSUMA", "KUMQUAT", "MULBERRY", "MANDARIN", "TAMARIND", "PLANTAIN"]],
    ["animals", [
      "LION", "BEAR", "GOAT", "DEER", "FROG", "WOLF", "MOLE", "SEAL", "TIGER", "HORSE", "CAMEL",
      "ZEBRA", "SNAKE", "SHEEP", "MOUSE", "OTTER", "PANDA", "MONKEY", "RABBIT", "DONKEY", "TURTLE",
      "BEAVER", "JAGUAR", "WALRUS", "BADGER", "GIRAFFE", "PENGUIN", "DOLPHIN", "HAMSTER", "LEOPARD",
      "CHEETAH", "GORILLA", "BUFFALO", "ELEPHANT", "KANGAROO", "TORTOISE", "SQUIRREL", "ANTELOPE",
      "HEDGEHOG", "CHIPMUNK"]],
    ["in class", [
      "DESK", "BOOK", "BELL", "QUIZ", "NOTE", "TEST", "CHALK", "RULER", "BOARD", "MARKS", "PAPER",
      "GRADE", "PENCIL", "ERASER", "SCHOOL", "LESSON", "RECESS", "TIFFIN", "DUSTER", "TEACHER",
      "HISTORY", "SCIENCE", "LIBRARY", "UNIFORM", "PROJECT", "HOMEWORK", "NOTEBOOK", "ASSEMBLY",
      "GEOMETRY", "SPELLING", "REGISTER"]],
    ["colours", [
      "BLUE", "PINK", "GOLD", "GREY", "NAVY", "TEAL", "RUBY", "GREEN", "BLACK", "WHITE", "BROWN",
      "CORAL", "IVORY", "OLIVE", "LILAC", "YELLOW", "ORANGE", "PURPLE", "SILVER", "MAROON", "INDIGO",
      "VIOLET", "SALMON", "CRIMSON", "SCARLET", "MAGENTA", "EMERALD", "SAFFRON", "LAVENDER",
      "BURGUNDY", "MAHOGANY", "CHESTNUT"]],
    ["food", [
      "RICE", "CAKE", "SOUP", "MILK", "DOSA", "IDLI", "ROTI", "BREAD", "PIZZA", "SALAD", "HONEY",
      "PASTA", "CURRY", "KHEER", "MUFFIN", "BUTTER", "CHEESE", "BURGER", "COOKIE", "SAMOSA", "PAKORA",
      "JALEBI", "BIRYANI", "PANCAKE", "NOODLES", "PARATHA", "KACHORI", "CHAPATI", "SANDWICH",
      "OMELETTE", "DUMPLING", "PORRIDGE"]],
    ["sport", [
      "BALL", "GOAL", "KICK", "TEAM", "SWIM", "GOLF", "CHESS", "MATCH", "SCORE", "RUGBY", "PITCH",
      "CATCH", "TENNIS", "HOCKEY", "SOCCER", "RACKET", "BOWLER", "WICKET", "BOXING", "CRICKET",
      "CYCLING", "SKATING", "ARCHERY", "STADIUM", "KABADDI", "FOOTBALL", "BASEBALL", "SWIMMING",
      "MARATHON", "BOUNDARY"]],
    ["weather", [
      "RAIN", "SNOW", "WIND", "HAIL", "MIST", "GUST", "CLOUD", "STORM", "FROST", "SUNNY", "FOGGY",
      "RAINY", "BREEZE", "SHOWER", "SUNSET", "CLOUDY", "STORMY", "THUNDER", "RAINBOW", "MONSOON",
      "DRIZZLE", "CYCLONE", "TYPHOON", "SUNSHINE", "SNOWFALL", "BLIZZARD", "TWILIGHT", "RAINDROP"]],
    ["at home", [
      "DOOR", "SOFA", "LAMP", "ROOF", "BATH", "SINK", "CHAIR", "TABLE", "CLOCK", "SHELF", "STAIR",
      "TOWEL", "CARPET", "MIRROR", "PILLOW", "WINDOW", "KETTLE", "GARAGE", "KITCHEN", "BALCONY",
      "CURTAIN", "BEDROOM", "CUSHION", "DOORMAT", "CUPBOARD", "BATHROOM", "DOORBELL", "BOOKCASE"]],
    ["the body", [
      "HAND", "FOOT", "KNEE", "NOSE", "NECK", "CHIN", "ELBOW", "THUMB", "TOOTH", "WRIST", "ANKLE",
      "HEART", "FINGER", "TONGUE", "THROAT", "KIDNEY", "EYEBROW", "STOMACH", "EYELASH", "KNUCKLE",
      "NOSTRIL", "SHOULDER", "FOREHEAD", "BACKBONE", "SKELETON"]],
    ["getting about", [
      "SHIP", "TAXI", "TRAM", "BOAT", "BIKE", "TRAIN", "PLANE", "TRUCK", "FERRY", "METRO", "LORRY",
      "ROCKET", "SUBWAY", "GLIDER", "BICYCLE", "SCOOTER", "TRACTOR", "AIRSHIP", "RICKSHAW", "AIRPLANE",
      "CARRIAGE"]],
    ["music", [
      "DRUM", "SONG", "BAND", "HARP", "TUNE", "PIANO", "FLUTE", "CHOIR", "TABLA", "SITAR", "BANJO",
      "GUITAR", "VIOLIN", "SINGER", "RHYTHM", "TRUMPET", "CONCERT", "HARMONY", "UKULELE", "KEYBOARD",
      "CLARINET", "MANDOLIN", "BAGPIPES"]],
    ["in the garden", [
      "ROSE", "LILY", "TREE", "SEED", "LEAF", "WORM", "DAISY", "TULIP", "GRASS", "LOTUS", "HEDGE",
      "FLOWER", "ORCHID", "SPROUT", "BLOSSOM", "JASMINE", "SAPLING", "MARIGOLD", "HIBISCUS",
      "SEEDLING"]],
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
    ["birds", [
      "CROW", "DUCK", "SWAN", "DOVE", "KITE", "EAGLE", "ROBIN", "STORK", "RAVEN", "HERON", "PIGEON",
      "PARROT", "TOUCAN", "CANARY", "FALCON", "MAGPIE", "PEACOCK", "SPARROW", "OSTRICH", "PELICAN",
      "VULTURE", "SEAGULL", "FLAMINGO", "HORNBILL", "STARLING"]],
    ["vegetables", [
      "BEAN", "CORN", "LEEK", "KALE", "OKRA", "ONION", "GOURD", "MAIZE", "CHARD", "POTATO", "TOMATO",
      "CARROT", "RADISH", "TURNIP", "GARLIC", "GINGER", "CABBAGE", "SPINACH", "LETTUCE", "PUMPKIN",
      "BRINJAL", "BROCCOLI", "CAPSICUM", "CUCUMBER", "BEETROOT", "MUSHROOM"]],
    ["space", [
      "STAR", "MOON", "MARS", "NOVA", "EARTH", "VENUS", "COMET", "ORBIT", "ALIEN", "PLANET", "SATURN",
      "URANUS", "GALAXY", "ROCKET", "COSMOS", "MERCURY", "NEPTUNE", "JUPITER", "ECLIPSE", "ASTEROID",
      "UNIVERSE", "SPACEMAN", "STARDUST"]],
    ["toys and games", [
      "KITE", "BALL", "DOLL", "LUDO", "GAME", "CARDS", "BLOCK", "CHESS", "TEDDY", "ROBOT", "PUZZLE",
      "MARBLE", "CARROM", "RATTLE", "JIGSAW", "SEESAW", "BALLOON", "SANDPIT", "SPINNER", "CRAYONS",
      "SNOOKER", "DOMINOES", "SKIPPING", "TRICYCLE"]],
    ["clothes", [
      "COAT", "SHOE", "SOCK", "BELT", "VEST", "SHIRT", "SKIRT", "DRESS", "SCARF", "JEANS", "SAREE",
      "KURTA", "JACKET", "JUMPER", "GLOVES", "SHORTS", "BLAZER", "SWEATER", "PYJAMAS", "SANDALS",
      "DUPATTA", "CARDIGAN", "RAINCOAT", "OVERCOAT", "SLIPPERS"]],
    ["countries", [
      "PERU", "CUBA", "IRAN", "OMAN", "FIJI", "MALI", "INDIA", "JAPAN", "CHINA", "NEPAL", "EGYPT",
      "ITALY", "SPAIN", "KENYA", "FRANCE", "BRAZIL", "CANADA", "MEXICO", "BHUTAN", "RUSSIA", "GREECE",
      "GERMANY", "ENGLAND", "IRELAND", "AUSTRIA", "BELGIUM", "VIETNAM", "THAILAND", "PORTUGAL",
      "SCOTLAND", "MALAYSIA"]],
    ["cities", [
      "PUNE", "AGRA", "ROME", "OSLO", "LIMA", "DELHI", "PARIS", "SURAT", "PATNA", "TOKYO", "DUBAI",
      "MUMBAI", "JAIPUR", "LONDON", "MADRID", "INDORE", "BHOPAL", "CHENNAI", "KOLKATA", "LUCKNOW",
      "BANGKOK", "VARANASI", "AMRITSAR", "ISTANBUL", "SHILLONG"]],
    ["nature", [
      "HILL", "LAKE", "CAVE", "POND", "ROCK", "RIVER", "OCEAN", "BEACH", "CLIFF", "FIELD", "FOREST",
      "JUNGLE", "DESERT", "ISLAND", "VALLEY", "CANYON", "MEADOW", "VOLCANO", "GLACIER", "HILLTOP",
      "SEASIDE", "MOUNTAIN", "SEASHORE", "HILLSIDE"]],
    ["cricket", [
      "BAIL", "OVER", "WIDE", "SPIN", "RUNS", "SWING", "SLIPS", "EXTRA", "FOURS", "SIXER", "UMPIRE",
      "WICKET", "CREASE", "BOWLER", "BATTER", "YORKER", "BOUNCER", "INNINGS", "CENTURY", "CAPTAIN",
      "FIELDER", "BOUNDARY", "STUMPING", "PAVILION"]],
    ["the farm", [
      "BARN", "GOAT", "CROP", "SEED", "MILK", "SHEEP", "HORSE", "WHEAT", "FIELD", "FENCE", "FARMER",
      "CATTLE", "PLOUGH", "DONKEY", "TRACTOR", "HARVEST", "CHICKEN", "ORCHARD", "STABLES", "HAYSTACK",
      "FARMYARD", "SHEEPDOG"]],
    ["maths", [
      "PLUS", "ZERO", "SUMS", "HALF", "MINUS", "TIMES", "ANGLE", "EQUAL", "PRISM", "DIVIDE", "NUMBER",
      "SQUARE", "CIRCLE", "SPHERE", "HEXAGON", "PERCENT", "DECIMAL", "PYRAMID", "FRACTION", "TRIANGLE",
      "MULTIPLY", "CYLINDER"]],
    ["stationery", [
      "PENS", "GLUE", "TAPE", "CLIP", "FILE", "RULER", "PAPER", "CHALK", "STAMP", "DIARY", "PENCIL",
      "ERASER", "CRAYON", "FOLDER", "STAPLER", "MARKERS", "COMPASS", "SCISSORS", "NOTEBOOK",
      "ENVELOPE"]],
    ["feelings", [
      "GLAD", "CALM", "KIND", "BOLD", "HAPPY", "ANGRY", "PROUD", "BRAVE", "SCARED", "LONELY", "GRUMPY",
      "SLEEPY", "EXCITED", "NERVOUS", "CURIOUS", "JEALOUS", "HOPEFUL", "GRATEFUL", "CHEERFUL",
      "THANKFUL", "PEACEFUL"]],
    ["hobbies", [
      "SING", "READ", "DRAW", "SWIM", "CODE", "DANCE", "PAINT", "GAMES", "CHESS", "CODING", "BAKING",
      "HIKING", "ACTING", "SKETCH", "READING", "DRAWING", "SINGING", "DANCING", "CYCLING", "CRAFTING",
      "PAINTING", "CLIMBING", "KNITTING"]],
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
