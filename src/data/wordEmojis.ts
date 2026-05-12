/** Emoji mapping for each word — used as a visual hint on the learning card */
const WORD_EMOJIS: Record<string, string> = {
  // days
  day: '📅', today: '📆', month: '🗓️', week: '📅', year: '🎆',
  yesterday: '⏪', tomorrow: '⏩', weekend: '🎉', holiday: '🏖️',
  morning: '🌅', evening: '🌇', date: '📅',

  // numbers
  one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣',
  six: '6️⃣', seven: '7️⃣', eight: '8️⃣', nine: '9️⃣', ten: '🔟',
  eleven: '1️⃣1️⃣', twelve: '1️⃣2️⃣', twenty: '2️⃣0️⃣', thirty: '3️⃣0️⃣',
  forty: '4️⃣0️⃣', fifty: '5️⃣0️⃣', sixty: '6️⃣0️⃣', seventy: '7️⃣0️⃣',
  eighty: '8️⃣0️⃣', ninety: '9️⃣0️⃣', hundred: '💯',

  // seasons
  fall: '🍂', winter: '❄️', summer: '☀️', spring: '🌸',

  // verbs
  play: '🎮', eat: '🍽️', drink: '🥤', sit: '🪑', talk: '💬',
  watch: '👀', sing: '🎤', feel: '💗', know: '🧠', do: '✅',
  understand: '💡', check: '✔️', walk: '🚶', go: '🏃',
  'look for': '🔍', search: '🔎', want: '🙏', open: '📂',
  travel: '✈️', see: '👁️', use: '🔧', send: '📤',
  come: '👋', write: '✍️', worry: '😟', disappear: '💨',
  leave: '🚪', run: '🏃', jump: '🦘', read: '📖',
  laugh: '😂', cry: '😢', dance: '💃', sleep: '😴',
  live: '🏠', dig: '⛏️',

  // feelings
  love: '❤️', scared: '😨', afraid: '😰', shy: '🙈',
  hurt: '🤕', happy: '😊', sad: '😢', excited: '🤩',
  angry: '😠', tired: '😴', surprised: '😲',

  // family
  sister: '👧', brother: '👦', mother: '👩', father: '👨',
  aunt: '👩', uncle: '👨', cousin: '🧑', grandfather: '👴',
  grandmother: '👵', nephew: '👦', niece: '👧',
  grandparents: '👴👵', parents: '👨👩', twins: '👯',

  // world
  map: '🗺️', country: '🏳️', world: '🌍', continent: '🌎',

  // space
  sun: '☀️', moon: '🌙', stars: '⭐',

  // weather
  sky: '🌤️', clouds: '☁️', rainbow: '🌈', sunny: '☀️',
  cloudy: '🌥️', warm: '🌡️', cold: '🥶', snow: '❄️',
  snowy: '🌨️', storm: '⛈️', stormy: '🌩️', fog: '🌫️', foggy: '🌫️',

  // nature
  flower: '🌸', tree: '🌳', land: '🏞️', sea: '🌊',
  beach: '🏖️', forest: '🌲', woods: '🌳', log: '🪵',
  bush: '🌿', mountain: '⛰️', river: '🏞️', lake: '💧',
  desert: '🏜️', volcano: '🌋', valley: '🏔️',

  // school
  teacher: '👩‍🏫', board: '📋', pupil: '👨‍🎓', principal: '🏫',
  'high school': '🏫', student: '🎓', pen: '🖊️', pencil: '✏️',
  bag: '🎒', 'pencil case': '✏️', eraser: '🧹', glue: '🧴',
  test: '📝', exam: '📝', homework: '📚', notebook: '📓',
  book: '📖', classroom: '🏫', lesson: '📖',

  // colors
  blue: '🔵', grey: '🩶', green: '🟢', red: '🔴',
  black: '⚫', white: '⚪', silver: '🪙', gold: '🥇',
  pink: '🩷', purple: '🟣', yellow: '🟡', orange: '🟠',
  brown: '🟤', beige: '🟤', navy: '🔵', peach: '🍑',

  // house
  home: '🏠', house: '🏡', bedroom: '🛏️', bed: '🛏️',
  wall: '🧱', room: '🚪', kitchen: '🍳', sofa: '🛋️',
  door: '🚪', bathroom: '🛁', toilet: '🚽',
  'living room': '🛋️', window: '🪟', floor: '🏠',

  // animals
  lion: '🦁', giraffe: '🦒', elephant: '🐘', tiger: '🐯',
  monkey: '🐒', dog: '🐕', cat: '🐱', zebra: '🦓',
  cow: '🐄', sheep: '🐑', horse: '🐴', duck: '🦆',
  frog: '🐸', rabbit: '🐰', fox: '🦊', turtle: '🐢',
  mouse: '🐭', snake: '🐍', pig: '🐷',

  // body parts
  head: '🧑', eyes: '👀', ears: '👂', mouth: '👄',
  nose: '👃', shoulders: '💪', toe: '🦶', hand: '✋',
  finger: '👆', leg: '🦵', knee: '🦵', nails: '💅', eyebrows: '🤨',

  // clothes
  shirt: '👕', pants: '👖', shorts: '🩳', shoes: '👟',
  scarf: '🧣', coat: '🧥', boots: '👢', hat: '🧢',

  // sports
  ball: '⚽', soccer: '⚽', basketball: '🏀', tennis: '🎾',
  swim: '🏊', goal: '🥅', team: '👥', win: '🏆',
  lose: '😞', coach: '📋', score: '🏆', medal: '🏅',

  // music
  song: '🎵', guitar: '🎸', piano: '🎹', drums: '🥁',
  listen: '🎧', note: '🎶', loud: '🔊', soft: '🔉',
  band: '🎤', rhythm: '🎶', instrument: '🎷',

  // dance
  turn: '🔄', step: '👣', stage: '🎭', move: '🕺',
  fast: '⚡', slow: '🐌', ballet: '🩰',
};

/** Fallback emojis by category for words without a specific match */
const CATEGORY_FALLBACK_EMOJIS: Record<string, string> = {
  days: '📅', numbers: '🔢', seasons: '🗓️', verbs: '🎬',
  feelings: '💭', family: '👪', world: '🌍', space: '🌌',
  wheather: '🌤️', nature: '🌿', school: '📚', colors: '🎨',
  house: '🏠', animals: '🐾', 'body parts': '🧍', clothes: '👕',
  sports: '⚽', music: '🎵', dance: '💃',
};

export function getEmojiForWord(word: string, category: string): string {
  return WORD_EMOJIS[word] || CATEGORY_FALLBACK_EMOJIS[category] || '📝';
}
