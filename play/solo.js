// Playing the computer ("the phone") in the browser: noughts & crosses, book cricket, dots &
// boxes and hangman / Bollywood / Hollywood. The games are the same ones used in live rooms
// (room.js, live.js); here the room is a pretend one, and the other player is a small brain that
// answers in the same messages a friend's phone would send. Its play follows the app's phone
// (NoughtsCrosses.swift, DotsBoxes.swift on medium): it never misses its own win, now and then
// plays carelessly, and in dots & boxes avoids handing over boxes.
(function (root) {
  const P = root.Play, H = root.Hangman;
  const BOT = "THE PHONE";
  const later = (f, ms) => setTimeout(f, ms);
  const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- noughts & crosses (the phone is ✗, you start the first round) ----------
  function noughtsBrain(say) {
    let b = ".........", starter = "t";
    const put = (s, i, m) => s.slice(0, i) + m + s.slice(i + 1);
    const free = (s) => [...s].map((c, i) => (c === "." ? i : -1)).filter((i) => i >= 0);
    const winner = (s) => { const w = P.winLine(s); return w ? s[w[0]] : null; };
    function minimax(s, toMove, me, depth) {
      const w = winner(s);
      if (w) return w === me ? 10 - depth : depth - 10;
      if (!s.includes(".")) return 0;
      const next = toMove === "t" ? "x" : "t";
      const scores = free(s).map((i) => minimax(put(s, i, toMove), next, me, depth + 1));
      return toMove === me ? Math.max(...scores) : Math.min(...scores);
    }
    function choose() {
      const me = "x", them = "t", f = free(b);
      const wins = f.filter((i) => winner(put(b, i, me)) === me);
      if (wins.length) return pickOne(wins);
      if (Math.random() < 0.15) return pickOne(f);   // a careless one, so it can be beaten
      let best = [], top = -Infinity;
      for (const i of f) { const sc = minimax(put(b, i, me), them, me, 1); if (sc > top) { top = sc; best = [i]; } else if (sc === top) best.push(i); }
      return pickOne(best);
    }
    function maybeMove() {
      if (P.ncOver(b) || P.toMove(b, starter) !== "x") return;
      later(() => { const i = choose(); b = put(b, i, "x"); say({ mark: { _0: i } }); }, 550);
    }
    return {
      hear(m) {
        if (m.mark) { b = put(b, m.mark._0, P.toMove(b, starter)); maybeMove(); }
        else if (m.again) { starter = starter === "t" ? "x" : "t"; b = "........."; maybeMove(); }
      },
    };
  }

  // ---------- book cricket (you bat first, then the phone chases) ----------
  function cricketBrain(say) {
    let p = [], batting = false;
    const page = () => (Math.floor(Math.random() * 100) + 1) * 2;
    function chase() {
      batting = true;
      const q = [], target = P.innings(p).runs + 1;
      say({ chase: {} });
      const next = () => {
        if (P.innings(q, target).over) return;
        const pg = page(); q.push(pg); say({ page: { _0: pg } });
        later(next, 2100);   // about as long as the book takes to riffle and land
      };
      later(next, 1200);
    }
    return {
      hear(m) {
        if (m.page && !batting) { p.push(m.page._0); if (P.innings(p).over) later(chase, 1200); }
      },
    };
  }

  // ---------- dots & boxes, 4 boxes a side (you go first in the first round) ----------
  function dotsBrain(say) {
    const N = 4, total = 2 * N * (N + 1);
    let lines = {}, toMove = "first", starter = "first";
    const key = (a, r, c) => `${a ? 1 : 0}:${r}:${c}`;
    const has = (a, r, c) => !!lines[key(a, r, c)];
    const sides = (r, c) => [has(1, r, c), has(1, r + 1, c), has(0, r, c), has(0, r, c + 1)].filter(Boolean).length;
    const beside = (a, r, c) => a ? [[r - 1, c], [r, c]].filter(([br]) => br >= 0 && br < N) : [[r, c - 1], [r, c]].filter(([, bc]) => bc >= 0 && bc < N);
    const freeEdges = () => {
      const out = [];
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) if (!has(1, r, c)) out.push([1, r, c]);
      for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) if (!has(0, r, c)) out.push([0, r, c]);
      return out;
    };
    function play(a, r, c) {
      lines[key(a, r, c)] = toMove;
      const closed = beside(a, r, c).filter(([br, bc]) => sides(br, bc) === 4).length;
      if (!closed) toMove = toMove === "first" ? "second" : "first";
    }
    function choose() {
      const free = freeEdges();
      const closing = free.filter(([a, r, c]) => beside(a, r, c).some(([br, bc]) => sides(br, bc) === 3));
      if (closing.length && Math.random() >= 0.1) return pickOne(closing);
      if (Math.random() < 0.2) return pickOne(free);
      const gifts = ([a, r, c]) => beside(a, r, c).filter(([br, bc]) => sides(br, bc) === 2).length;
      const fewest = Math.min(...free.map(gifts));
      return pickOne(free.filter((e) => gifts(e) === fewest));
    }
    function maybeMove() {
      if (Object.keys(lines).length === total || toMove !== "second") return;
      later(() => {
        const [a, r, c] = choose();
        play(a, r, c);
        say({ line: { across: !!a, row: r, col: c } });
        maybeMove();   // took a box: goes again
      }, 600);
    }
    return {
      hear(m) {
        if (m.line) { play(m.line.across ? 1 : 0, m.line.row, m.line.col); maybeMove(); }
        else if (m.again) { starter = starter === "first" ? "second" : "first"; lines = {}; toMove = starter; maybeMove(); }
      },
    };
  }

  // ---------- hangman / Bollywood / Hollywood: the phone sets one, then guesses yours ----------
  // The same words and films as the app (HangmanWords.swift, FilmWords.swift).
  // General and India words, then every word trail theme (as the app).
  const WORDS = [
    ["animal", [
      "ELEPHANT", "GIRAFFE", "MONKEY", "TIGER", "PARROT", "RABBIT", "DOLPHIN", "PENGUIN", "ZEBRA",
      "KANGAROO", "LION", "LEOPARD", "CHEETAH", "HIPPO", "RHINO", "CAMEL", "DONKEY", "HORSE",
      "SQUIRREL", "HEDGEHOG", "TORTOISE", "TURTLE", "CROCODILE", "ALLIGATOR", "OCTOPUS", "JELLYFISH",
      "STARFISH", "BUTTERFLY", "CATERPILLAR", "SPIDER", "BEAVER", "BADGER", "OTTER", "PANDA", "KOALA",
      "GORILLA", "CHIMPANZEE", "HAMSTER", "WALRUS", "SEAL"]],
    ["bird", [
      "EAGLE", "OWL", "PEACOCK", "SPARROW", "PIGEON", "CROW", "PARROT", "FLAMINGO", "OSTRICH",
      "PELICAN", "SWAN", "DUCK", "GOOSE", "ROBIN", "WOODPECKER", "HUMMINGBIRD", "VULTURE", "FALCON",
      "KINGFISHER", "SEAGULL", "CUCKOO", "HERON", "CANARY", "TOUCAN", "MAGPIE"]],
    ["fruit", [
      "MANGO", "BANANA", "ORANGE", "PAPAYA", "CHERRY", "GRAPES", "LEMON", "PINEAPPLE", "WATERMELON",
      "APPLE", "PEAR", "PEACH", "PLUM", "APRICOT", "KIWI", "COCONUT", "GUAVA", "LYCHEE", "POMEGRANATE",
      "STRAWBERRY", "BLUEBERRY", "RASPBERRY", "BLACKBERRY", "MELON", "FIG", "DATES", "TANGERINE",
      "GRAPEFRUIT", "AVOCADO", "JACKFRUIT"]],
    ["vegetable", [
      "POTATO", "TOMATO", "ONION", "CARROT", "CABBAGE", "CAULIFLOWER", "BROCCOLI", "SPINACH", "PEAS",
      "BEANS", "CUCUMBER", "PUMPKIN", "RADISH", "BEETROOT", "GARLIC", "GINGER", "CAPSICUM", "BRINJAL",
      "OKRA", "LETTUCE", "CELERY", "MUSHROOM", "SWEETCORN", "TURNIP", "ZUCCHINI"]],
    ["thing", [
      "PENCIL", "UMBRELLA", "BICYCLE", "KITE", "CANDLE", "BALLOON", "TORCH", "LADDER", "BUCKET",
      "SCISSORS", "TELEPHONE", "TELEVISION", "COMPUTER", "CAMERA", "BOTTLE", "BLANKET", "PILLOW",
      "MIRROR", "WINDOW", "KETTLE", "SPOON", "BASKET", "HAMMER", "GLOVES", "SANDALS", "WALLET",
      "SUITCASE", "CALENDAR", "NEWSPAPER", "TOOTHBRUSH"]],
    ["sport", [
      "CRICKET", "FOOTBALL", "HOCKEY", "TENNIS", "BADMINTON", "BASKETBALL", "VOLLEYBALL", "SWIMMING",
      "CYCLING", "BOXING", "WRESTLING", "ARCHERY", "CHESS", "CARROM", "KABADDI", "GOLF", "RUGBY",
      "BASEBALL", "SKATING", "SKIING", "ATHLETICS", "MARATHON", "GYMNASTICS", "SQUASH"]],
    ["colour", [
      "RED", "BLUE", "GREEN", "YELLOW", "ORANGE", "PURPLE", "PINK", "BROWN", "BLACK", "WHITE", "GREY",
      "SILVER", "GOLDEN", "MAROON", "VIOLET", "INDIGO", "TURQUOISE", "LAVENDER", "CRIMSON", "SCARLET",
      "BEIGE", "NAVY", "MAGENTA", "OLIVE", "CREAM"]],
    ["body", [
      "ELBOW", "SHOULDER", "KNEE", "ANKLE", "WRIST", "THUMB", "FINGER", "TOOTH", "TONGUE", "EYEBROW",
      "EYELASH", "FOREHEAD", "CHIN", "CHEEK", "NOSTRIL", "STOMACH", "HEART", "LUNGS", "KIDNEY",
      "SKELETON", "MUSCLE"]],
    ["job", [
      "DOCTOR", "TEACHER", "FARMER", "PILOT", "NURSE", "ENGINEER", "POSTMAN", "DENTIST", "CARPENTER",
      "PLUMBER", "TAILOR", "BARBER", "BAKER", "BUTCHER", "CHEF", "DRIVER", "SOLDIER", "POLICEMAN",
      "FIREFIGHTER", "SCIENTIST", "LAWYER", "JUDGE", "ARTIST", "SINGER", "DANCER", "ACTOR", "MAGICIAN",
      "ASTRONAUT", "SAILOR", "JOURNALIST"]],
    ["vehicle", [
      "BICYCLE", "SCOOTER", "MOTORBIKE", "RICKSHAW", "TRACTOR", "TRUCK", "LORRY", "TRAIN", "TRAM",
      "BUS", "TAXI", "AMBULANCE", "HELICOPTER", "AEROPLANE", "ROCKET", "SUBMARINE", "SHIP", "FERRY",
      "CANOE", "YACHT", "BULLDOZER", "JEEP", "CARAVAN", "SKATEBOARD"]],
    ["instrument", [
      "GUITAR", "VIOLIN", "PIANO", "FLUTE", "DRUMS", "TRUMPET", "HARMONIUM", "TABLA", "SITAR", "VEENA",
      "SAXOPHONE", "CLARINET", "TRIANGLE", "TAMBOURINE", "XYLOPHONE", "HARMONICA", "UKULELE", "CELLO",
      "BAGPIPES", "ACCORDION"]],
    ["nature", [
      "MOUNTAIN", "RIVER", "VOLCANO", "DESERT", "FOREST", "JUNGLE", "OCEAN", "ISLAND", "WATERFALL",
      "RAINBOW", "THUNDER", "LIGHTNING", "CLOUD", "MONSOON", "GLACIER", "VALLEY", "MEADOW", "CANYON",
      "SUNSHINE", "SNOWFLAKE"]],
    ["country", [
      "INDIA", "JAPAN", "CHINA", "FRANCE", "GERMANY", "ITALY", "SPAIN", "BRAZIL", "CANADA", "MEXICO",
      "EGYPT", "KENYA", "RUSSIA", "NEPAL", "BHUTAN", "AUSTRALIA", "ARGENTINA", "PORTUGAL", "GREECE",
      "THAILAND", "SINGAPORE", "MALAYSIA", "SWEDEN", "NORWAY", "ENGLAND", "SCOTLAND", "IRELAND"]],
    ["food", [
      "SAMOSA", "JALEBI", "KULFI", "PAKORA", "BIRYANI", "DOSA", "IDLI", "LADOO", "PARATHA", "GOLGAPPA",
      "KHICHDI", "RAJMA", "CHOLE", "PANEER", "POHA", "UPMA", "VADA", "UTTAPAM", "DHOKLA", "KACHORI",
      "CHAPATI", "NAAN", "RASGULLA", "HALWA", "LASSI", "CHAAT", "BHELPURI", "PAVBHAJI", "MOMOS",
      "SAMBAR", "RASAM", "PAYASAM", "KHEER"]],
    ["cricketer", [
      "SACHIN", "DHONI", "KOHLI", "DRAVID", "KUMBLE", "GANGULY", "SEHWAG", "BUMRAH", "KAPIL",
      "GAVASKAR", "YUVRAJ", "ROHIT", "ASHWIN", "JADEJA", "ZAHEER", "LAXMAN", "HARBHAJAN", "SHAMI",
      "PANT", "GILL", "PUJARA", "SRINATH", "TENDULKAR", "GAMBHIR", "RAINA"]],
    ["city", [
      "MUMBAI", "DELHI", "CHENNAI", "KOLKATA", "JAIPUR", "PUNE", "LUCKNOW", "BENGALURU", "HYDERABAD",
      "AHMEDABAD", "CHANDIGARH", "AMRITSAR", "VARANASI", "AGRA", "KOCHI", "MYSURU", "SHIMLA",
      "DARJEELING", "UDAIPUR", "INDORE", "BHOPAL", "PATNA", "NAGPUR", "SURAT", "GUWAHATI"]],
    ["school", [
      "TIFFIN", "CHALK", "DUSTER", "MONITOR", "SHARPENER", "PRINCIPAL", "UNIFORM", "ASSEMBLY",
      "BLACKBOARD", "NOTEBOOK", "HOMEWORK", "EXAMS", "RECESS", "GEOMETRY", "COMPASS", "PROTRACTOR",
      "ATLAS", "DICTIONARY", "LIBRARY", "TIMETABLE", "CANTEEN", "PRAYER", "HOLIDAY"]],
    ["festival", [
      "DIWALI", "HOLI", "EID", "CHRISTMAS", "DUSSEHRA", "NAVRATRI", "PONGAL", "ONAM", "BAISAKHI",
      "LOHRI", "RAKHI", "JANMASHTAMI", "GURPURAB"]],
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
  const FILMS = {
    b: [
      "SHOLAY", "DEEWAAR", "LAGAAN", "DEVDAS", "DANGAL", "BARFI", "QUEEN", "KAHAANI", "ANDHADHUN",
      "SWADES", "TAARE ZAMEEN PAR", "CHAK DE INDIA", "MOTHER INDIA", "DIL CHAHTA HAI",
      "RANG DE BASANTI", "KUCH KUCH HOTA HAI", "HUM AAPKE HAIN KOUN", "MOHABBATEIN",
      "KABHI KHUSHI KABHIE GHAM", "ZINDAGI NA MILEGI DOBARA", "DILWALE DULHANIA LE JAYENGE",
      "ANDAZ APNA APNA", "JO JEETA WOHI SIKANDAR", "HERA PHERI", "GOLMAAL", "KARAN ARJUN", "BAAZIGAR",
      "BORDER", "GADAR", "KOI MIL GAYA", "KRRISH", "DHOOM", "ANAND", "PATHAAN", "JAWAN", "3 IDIOTS",
      "ZANJEER", "DON", "AMAR AKBAR ANTHONY", "CHUPKE CHUPKE", "MR INDIA", "CHANDNI",
      "QAYAMAT SE QAYAMAT TAK", "MAINE PYAR KIYA", "DARR", "DIL TO PAGAL HAI", "TAAL",
      "MUNNA BHAI MBBS", "LAGE RAHO MUNNA BHAI", "JAB WE MET", "OM SHANTI OM", "GHAJINI",
      "WAKE UP SID", "PEEPLI LIVE", "BAND BAAJA BAARAAT", "DELHI BELLY", "ROCKSTAR", "VICKY DONOR",
      "ENGLISH VINGLISH", "KAI PO CHE", "YEH JAWAANI HAI DEEWANI", "CHENNAI EXPRESS",
      "BHAAG MILKHA BHAAG", "HIGHWAY", "PK", "PIKU", "BAJRANGI BHAIJAAN", "BAAHUBALI", "SULTAN",
      "PINK", "HINDI MEDIUM", "STREE", "BADHAAI HO", "GULLY BOY", "SUPER 30", "CHHICHHORE", "TANHAJI",
      "SHERSHAAH", "DRISHYAM", "VEER ZAARA", "KAL HO NAA HO", "MAIN HOON NA", "DIL SE", "SATYA",
      "COMPANY", "TUMBBAD", "ARTICLE 15", "URI", "RAAZI", "PADMAAVAT", "BAJIRAO MASTANI",
      "JODHAA AKBAR", "GURU", "DOSTANA", "NO ENTRY", "WELCOME", "HOUSEFULL", "DHAMAAL",
      "BHOOL BHULAIYAA", "WAR", "DUNKI", "RRR", "KGF", "PUSHPA", "12TH FAIL", "LAAPATAA LADIES",
      "JAANE TU YA JAANE NA", "KABHI HAAN KABHI NAA", "KABHI ALVIDA NAA KEHNA", "PARDES",
      "RAJA HINDUSTANI", "DIL", "SAAJAN", "HUM DIL DE CHUKE SANAM", "KAHO NAA PYAAR HAI", "DEV D",
      "UDAAN", "PAA", "BLACK", "IQBAL", "MASAAN", "NEERJA", "AIRLIFT", "MARY KOM", "SECRET SUPERSTAR",
      "PADMAN", "HAIDER", "OMKARA", "TALAASH", "DABANGG", "SINGHAM", "WANTED", "READY", "KICK",
      "EK THA TIGER", "CHALTI KA NAAM GAADI", "PADOSAN", "GUIDE", "AWAARA", "SHREE 420", "NAYA DAUR",
      "MUGHAL E AZAM", "PYAASA", "NAMAK HALAAL", "SILSILA", "SHAAN", "NASEEB", "COOLIE", "MARD",
      "TRISHUL", "KALA PATTHAR", "ABHIMAAN", "BAWARCHI", "GOLMAAL RETURNS", "BUNTY AUR BABLI",
      "DIL DHADAKNE DO", "TAMASHA"],
    y: [
      "TITANIC", "JAWS", "ROCKY", "GREASE", "ALIEN", "AVATAR", "FROZEN", "SHREK", "TOY STORY",
      "JURASSIC PARK", "HOME ALONE", "BACK TO THE FUTURE", "THE LION KING", "STAR WARS",
      "GHOSTBUSTERS", "GLADIATOR", "INCEPTION", "THE MATRIX", "FINDING NEMO", "CASABLANCA", "BATMAN",
      "SUPERMAN", "JUMANJI", "MARY POPPINS", "THE GODFATHER", "FORREST GUMP", "TOP GUN", "BEETLEJUICE",
      "HOOK", "THE WIZARD OF OZ", "THE TERMINATOR", "ALIENS", "PREDATOR", "ROBOCOP", "DIE HARD",
      "SPEED", "TWISTER", "INDEPENDENCE DAY", "MEN IN BLACK", "THE MASK", "MRS DOUBTFIRE",
      "MONSTERS INC", "THE INCREDIBLES", "CARS", "RATATOUILLE", "UP", "WALL E", "INSIDE OUT", "COCO",
      "MOANA", "TANGLED", "ALADDIN", "THE LITTLE MERMAID", "BEAUTY AND THE BEAST", "MULAN", "HERCULES",
      "TARZAN", "CINDERELLA", "PINOCCHIO", "DUMBO", "BAMBI", "THE JUNGLE BOOK", "KUNG FU PANDA",
      "MADAGASCAR", "ICE AGE", "DESPICABLE ME", "MINIONS", "ZOOTOPIA", "HAPPY FEET", "CHICKEN RUN",
      "HARRY POTTER", "THE LORD OF THE RINGS", "THE HOBBIT", "PIRATES OF THE CARIBBEAN", "SPIDER MAN",
      "IRON MAN", "THE AVENGERS", "BLACK PANTHER", "CAPTAIN AMERICA", "THOR", "WONDER WOMAN",
      "AQUAMAN", "THE DARK KNIGHT", "THE TERMINAL", "CAST AWAY", "THE GREEN MILE",
      "SAVING PRIVATE RYAN", "PULP FICTION", "RAMBO", "THE KARATE KID", "DIRTY DANCING", "FOOTLOOSE",
      "PRETTY WOMAN", "NOTTING HILL", "LOVE ACTUALLY", "THE NOTEBOOK", "LA LA LAND", "MAMMA MIA",
      "THE SOUND OF MUSIC", "WEST SIDE STORY", "THE GREATEST SHOWMAN", "BOHEMIAN RHAPSODY",
      "OPPENHEIMER", "BARBIE", "DUNE", "INTERSTELLAR", "GRAVITY", "THE MARTIAN", "APOLLO 13",
      "KING KONG", "GODZILLA", "GHOST", "PSYCHO", "GREMLINS", "THE GOONIES", "BIG", "MATILDA",
      "CHARLIE AND THE CHOCOLATE FACTORY", "NIGHT AT THE MUSEUM", "PADDINGTON", "SPACE JAM",
      "STUART LITTLE", "BABE", "FREE WILLY", "BEETHOVEN", "ELF", "THE GRINCH", "HOME ALONE 2",
      "TOY STORY 3", "FROZEN 2", "MISSION IMPOSSIBLE", "TRANSFORMERS", "STAR TREK",
      "THE SHAWSHANK REDEMPTION", "GONE WITH THE WIND", "CITIZEN KANE", "BEN HUR",
      "LAWRENCE OF ARABIA", "SKYFALL", "GOLDFINGER", "THE SIXTH SENSE", "JERRY MAGUIRE",
      "GOOD WILL HUNTING", "THE PRINCESS BRIDE", "STAND BY ME", "THE BREAKFAST CLUB", "GROUNDHOG DAY",
      "BRAVEHEART", "TOP GUN MAVERICK", "WICKED", "ENCANTO", "BRAVE", "SOUL", "LUCA", "ELEMENTAL",
      "ONWARD", "BOLT", "RIO", "HOTEL TRANSYLVANIA", "THE LEGO MOVIE", "THE SECRET LIFE OF PETS",
      "SING", "TROLLS", "CORALINE", "THE POLAR EXPRESS", "THE IRON GIANT", "HOW TO TRAIN YOUR DRAGON"],
  };
  // Letters in the order a person tends to try them (vowels first when they aren't given).
  // Numbers come last: few titles have one.
  const ORDER = { h: "EAIOTRNSLCUDPMHGBYFKWVXZJQ1234567890", b: "RNHTDLKSMGBYJPCVWFZXQ1234567890", y: "RTNSLHDGMCBPKWYFVJXZQ1234567890" };

  function hangmanBrain(say, mode) {
    let phoneSets = true, mirror = null, used = new Set();
    function setOne() {
      if (mode === "h") { const [cat, words] = pickOne(WORDS); say({ secret: { word: pickOne(words), hint: cat } }); }
      else say({ secret: { word: pickOne(FILMS[mode]), hint: null } });
    }
    function guessNext() {
      if (!mirror || mirror.over()) return;
      let left = [...ORDER[mode]].filter((L) => !used.has(L) && !mirror.given.has(L));
      if (!left.length) return;
      // A one-character word still blank ("_ IDIOTS", "RACE _") is most likely a number.
      const words = mirror.revealed().map((c) => c ?? "_").join("").split(" ");
      if (words.some((w) => w === "_")) left = [..."2314567890"].filter((L) => left.includes(L)).concat(left.filter((L) => !/[0-9]/.test(L)));
      // Mostly the likely letter, sometimes a hunch, so it isn't unbeatable.
      const letters = left.filter((c) => /[A-Z]/.test(c));
      const L = /[0-9]/.test(left[0]) || !letters.length || Math.random() >= 0.25 ? left[0] : pickOne(letters);
      used.add(L); mirror.guess(L); say({ guess: { _0: L } });
      later(guessNext, 1000);
    }
    later(setOne, 500);
    return {
      hear(m) {
        if (m.secret && !phoneSets) { mirror = H.game(m.secret.word, mode); used = new Set(); later(guessNext, 1200); }
        else if (m.again) { phoneSets = !phoneSets; mirror = null; if (phoneSets) later(setOne, 500); }
      },
    };
  }

  // ---------- the pretend room ----------
  // You are always the one in charge except in hangman, where the phone sets the first word.
  let current = 0;
  function start(el, kind, name, restart) {
    let onMessage = null;
    const game = ++current;   // a new game silences the old one, whose phone may still be mid-move
    const say = (m) => game === current && onMessage && onMessage(m, BOT);
    const hangMode = kind === "bollywood" ? "b" : kind === "hollywood" ? "y" : kind === "hangman" ? "h" : null;
    const brain = kind === "noughtsCrosses" ? noughtsBrain(say) : kind === "bookCricket" ? cricketBrain(say)
      : kind === "dotsBoxes" ? dotsBrain(say) : hangMode ? hangmanBrain(say, hangMode) : null;
    if (!brain) { el.innerHTML = `<p class="status">This one needs friends: invite them instead.</p>`; return; }
    const ctx = {
      me: name, host: hangMode ? BOT : name, members: [name, BOT], name,
      them: () => BOT, note: () => {}, ended() {}, restart,
      on(message) { onMessage = message; },
      send(m) { setTimeout(() => game === current && brain.hear(m), 0); },
    };
    const games = Object.assign({}, root.Room.games, root.Live);
    games[kind](el, ctx);
  }
  root.Solo = { start, BOT };
})(window);
