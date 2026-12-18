/* Çocuk söz varlığı için eksik kartları hazır ikon setlerinden tamamlar */
const fs = require('fs');
const SET = [
  ['noto', require('/tmp/setler/node_modules/@iconify-json/noto/icons.json')],
  ['fluent-emoji', require('/tmp/setler/node_modules/@iconify-json/fluent-emoji/icons.json')],
  ['openmoji', require('/tmp/setler/node_modules/@iconify-json/openmoji/icons.json')],
  ['twemoji', require('/tmp/setler/node_modules/@iconify-json/twemoji/icons.json')]
];
const AD = {
  apricot: 'peach', apron: 'cook', bandage: 'adhesive-bandage', barn: 'house',
  bun: 'bread', cabbage: 'leafy-green', cauliflower: 'broccoli', color: 'artist-palette',
  cream: 'soft-ice-cream', dark: 'crescent-moon', donut: 'doughnut', hay: 'sheaf-of-rice',
  hose: 'potable-water', kiwi: 'kiwi-fruit', lettuce: 'leafy-green', mat: 'prayer-beads',
  net: 'goal-net', plum: 'peach', pumpkin: 'jack-o-lantern', pyjamas: 'tshirt',
  raisin: 'grapes', raspberry: 'strawberry', sausage: 'hot-dog', slipper: 'thong-sandal',
  spinach: 'leafy-green', stairs: 'stairway', straw: 'sheaf-of-rice', tire: 'wheel',
  toy: 'teddy-bear', wheelchair: 'manual-wheelchair', whistle: 'goal-net', yogurt: 'glass-of-milk',
  grape: 'grapes', corn: 'ear-of-corn', doll: 'teddy-bear', whistle: 'goal-net',
  pea: 'pea-pod', zucchini: 'cucumber', radish: 'carrot', celery: 'leafy-green',
  blocks: 'brick', marbles: 'crystal-ball', top: 'carousel-horse',
  'ice-cream': 'ice-cream', 'teddy-bear': 'teddy-bear', 'french-fries': 'french-fries',
  'police-car': 'police-car', 'pencil-case': 'pencil', 'light-bulb': 'light-bulb',
  'police-officer': 'police-officer', 't-shirt': 't-shirt',
  chalk: 'crayon', paintbrush: 'paintbrush', toolbox: 'toolbox', wrench: 'wrench',
  screw: 'screw', nail: 'nail-polish', saw: 'carpentry-saw', broom: 'broom',
  cushion: 'couch-and-lamp', pillow: 'bed', shelf: 'books', wardrobe: 'coat',
  curtain: 'window', carpet: 'framed-picture', radiator: 'thermometer',
  eraser: 'pencil', glue: 'adhesive-bandage', calculator: 'abacus',
  pyjamas: 't-shirt', sandal: 'thong-sandal', sweater: 'coat', trousers: 'jeans',
  skateboard: 'skateboard', scooter: 'kick-scooter', 'yo-yo': 'yo-yo',
  harp: 'musical-keyboard', note: 'musical-note', headphones: 'headphone',
  medal: 'sports-medal', trophy: 'trophy', mask: 'performing-arts',
  suitcase: 'luggage', coin: 'coin', bell: 'bell', ticket: 'ticket',
  storm: 'cloud-with-lightning', wave: 'water-wave', volcano: 'volcano',
  forest: 'deciduous-tree', desert: 'desert', cave: 'mountain', island: 'desert-island',
  rock: 'rock', sand: 'desert', grass: 'herb', ice: 'ice', fire: 'fire',
  circle: 'red-circle', square: 'red-square', triangle: 'warning', rectangle: 'blue-square',
  diamond: 'gem-stone', oval: 'egg', heart: 'red-heart',
  red: 'red-circle', blue: 'blue-circle', yellow: 'yellow-circle', green: 'green-circle',
  orange: 'orange-circle', purple: 'purple-circle', pink: 'pink-heart', brown: 'brown-circle',
  black: 'black-circle', white: 'white-circle', grey: 'white-circle',
  one: 'keycap-1', two: 'keycap-2', three: 'keycap-3', four: 'keycap-4', five: 'keycap-5',
  six: 'keycap-6', seven: 'keycap-7', eight: 'keycap-8', nine: 'keycap-9', ten: 'keycap-10',
  chef: 'cook', waiter: 'person-in-tuxedo', judge: 'judge', soldier: 'soldier', sailor: 'anchor',
  painter: 'artist', writer: 'writing-hand', scientist: 'scientist', astronaut: 'astronaut',
  mechanic: 'mechanic', barber: 'barber-pole', singer: 'singer', dancer: 'dancer',
  'police-officer': 'police-officer', firefighter: 'firefighter', farmer: 'farmer',
  baker: 'cook', pilot: 'pilot', driver: 'bus', doctor: 'health-worker', nurse: 'health-worker',
  teacher: 'teacher', football: 'soccer-ball', basketball: 'basketball', tennis: 'tennis',
  volleyball: 'volleyball', swimming: 'person-swimming', running: 'person-running',
  cycling: 'person-biking', skiing: 'skier', skating: 'ice-skate', boxing: 'boxing-glove',
  chess: 'chess-pawn', gift: 'wrapped-gift', birthday: 'birthday-cake', party: 'party-popper',
  hamburger: 'hamburger', doughnut: 'doughnut', pretzel: 'pretzel', waffle: 'waffle',
  croissant: 'croissant', pancake: 'pancakes', noodles: 'steaming-bowl', pasta: 'spaghetti',
  yogurt: 'glass-of-milk', soup: 'pot-of-food', salad: 'green-salad', sandwich: 'sandwich',
  popcorn: 'popcorn', jam: 'honey-pot', flour: 'wheat', sugar: 'candy', salt: 'salt',
  olive: 'olive', butter: 'butter', cheese: 'cheese-wedge', bread: 'bread',
  rooster: 'rooster', hen: 'chicken', puppy: 'dog-face', kitten: 'cat-face',
  lamb: 'ewe', seal: 'seal', worm: 'worm', snail: 'snail', beetle: 'beetle',
  fly: 'fly', bat: 'bat', hedgehog: 'hedgehog', hamster: 'hamster',
  crocodile: 'crocodile', dolphin: 'dolphin', donkey: 'donkey', eagle: 'eagle',
  goose: 'goose', kangaroo: 'kangaroo', lizard: 'lizard', octopus: 'octopus',
  panda: 'panda', parrot: 'parrot', peacock: 'peacock', penguin: 'penguin',
  pigeon: 'bird', spider: 'spider', squirrel: 'chipmunk', swan: 'swan', turkey: 'turkey',
  arm: 'flexed-biceps', ear: 'ear', eye: 'eye', face: 'smiling-face', finger: 'index-pointing-up',
  foot: 'foot', hair: 'person', hand: 'raised-hand', head: 'person', knee: 'leg',
  leg: 'leg', lip: 'mouth', mouth: 'mouth', nose: 'nose', shoulder: 'person',
  tooth: 'tooth', tongue: 'tongue', brain: 'brain', bone: 'bone',
  telescope: 'telescope', microscope: 'microscope', globe: 'globe-showing-europe-africa',
  computer: 'laptop', keyboard: 'keyboard', printer: 'printer', telephone: 'telephone',
  camera: 'camera', radio: 'radio', fan: 'ring', candle: 'candle', soap: 'soap',
  toothbrush: 'toothbrush', comb: 'barber-pole', towel: 'roll-of-paper', shower: 'shower',
  bathtub: 'bathtub', toilet: 'toilet', sink: 'bathtub', mirror: 'mirror',
  magnet: 'magnet', battery: 'battery', ladder: 'ladder', rope: 'chains', paint: 'artist-palette',
  ball: 'soccer-ball', tree: 'deciduous-tree', car: 'automobile', board: 'bulletin-board',
  bag: 'shopping-bags', bee: 'honeybee', belt: 'jeans', blanket: 'bed',
  block: 'brick', boat: 'sailboat', boot: 'womans-boot', bottle: 'bottle-with-popping-cork',
  bow: 'ribbon', bowl: 'bowl-with-spoon', box: 'package', bridge: 'bridge-at-night',
  brush: 'paintbrush', button: 'radio-button', cap: 'billed-cap', card: 'index-card',
  chocolate: 'chocolate-bar', clock: 'alarm-clock', coffee: 'hot-beverage', comb: 'barber-pole',
  cone: 'ice-cream', cup: 'teacup-without-handle', dancer: 'woman-dancing', 
  drink: 'cup-with-straw', flag: 'triangular-flag', 
  flower: 'cherry-blossom', fork: 'fork-and-knife', frame: 'framed-picture', 
  friend: 'people-holding-hands', gate: 'door', glass: 'glass-of-milk',
  goal: 'goal-net', gold: 'money-bag', hat: 'top-hat', helmet: 'rescue-workers-helmet',
  honey: 'honey-pot', jacket: 'coat', juice: 'cup-with-straw',
  kettle: 'teapot', knife: 'kitchen-knife', 
  leaf: 'fallen-leaf', letter: 'envelope', light: 'light-bulb', 
  machine: 'gear', magazine: 'newspaper', map: 'world-map', meat: 'cut-of-meat',
  medicine: 'pill', menu: 'page-facing-up', metal: 'nut-and-bolt', 
  milk: 'glass-of-milk', money: 'money-bag', moon: 'crescent-moon', music: 'musical-notes',
  needle: 'sewing-needle', nest: 'bird', nut: 'peanuts', oil: 'olive', 
  pan: 'shallow-pan-of-food', paper: 'page-facing-up', passport: 'passport-control',
  path: 'motorway', people: 'busts-in-silhouette', phone: 'mobile-phone', piano: 'musical-keyboard',
  plane: 'airplane', planet: 'ringed-planet', plant: 'potted-plant', plate: 'fork-and-knife-with-plate',
  police: 'police-car', pot: 'pot-of-food', puzzle: 'puzzle-piece', rain: 'cloud-with-rain',
  rice: 'cooked-rice', road: 'motorway', rope: 'chains', ruler: 'straight-ruler',
  screen: 'desktop-computer', screw: 'nut-and-bolt', sea: 'water-wave', seed: 'seedling',
  sheep: 'ewe', shell: 'spiral-shell', shirt: 't-shirt', shoe: 'running-shoe', shop: 'convenience-store',
  sign: 'no-entry', skirt: 'womans-clothes', sky: 'sun-behind-cloud', slide: 'playground-slide',
  snow: 'snowflake', sofa: 'couch-and-lamp', soil: 'seedling',
  soldier: 'military-helmet', stage: 'performing-arts', stamp: 'envelope', statue: 'moai',
  stone: 'rock', swing: 'playground-slide', sword: 'crossed-swords', 
  target: 'bullseye', tea: 'teacup-without-handle', truck: 'delivery-truck', wall: 'brick',
  water: 'droplet', wheat: 'sheaf-of-rice', worker: 'construction-worker', arrow: 'bow-and-arrow',
  badge: 'name-badge', book: 'closed-book'
};
const ATLA = new Set(['flour','table','desk','fridge','lake','river','microwave','oven','fruit','fig','blackberry','dust','iron','line','lamp','smoke','bench','carpet','hair','head','shoulder','color','dark']);
const hedef = fs.readFileSync('/tmp/hedef.txt', 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const src = fs.readFileSync('src/kelime_kart.js', 'utf8');
const KK = new Function(src + '; return KK;')();
function bul(w) {
  const adaylar = [];
  if (AD[w]) adaylar.push(AD[w]);
  adaylar.push(w, w.replace(/ /g, '-'), w + 's', w.replace(/y$/, 'ies'), w + '-face', w.replace(/-/g, ' '));
  for (const [sn, s] of SET) for (const a of adaylar) if (s.icons[a]) return [sn, s, a];
  for (const [sn, s] of SET) {                                        /* jeton eşleşmesi: en kısa ad kazanır */
    let en = null;
    for (const k of Object.keys(s.icons)) {
      const jet = k.split('-');
      if (jet.indexOf(w) >= 0 && (!en || k.length < en.length)) en = k;
    }
    if (en) return [sn, s, en];
  }
  return null;
}
const bulunan = {}, yok = [];
const HEPSI = process.argv.indexOf('--hepsi') >= 0;
for (const w of hedef) {
  if (ATLA.has(w)) continue;
  if (!HEPSI && KK[w]) continue;
  const r = bul(w);
  if (r) bulunan[w] = [r[0], r[2]]; else yok.push(w);
}
console.log('hedef:', hedef.length, '| kartı olan:', hedef.filter(w => KK[w]).length,
  '| yeni bulunan:', Object.keys(bulunan).length, '| bulunamayan:', yok.length);
console.log('bulunamayan:', yok.join(' '));
fs.writeFileSync(HEPSI ? '/tmp/kart_sahne.json' : '/tmp/kart_yeni.json', JSON.stringify(bulunan));
