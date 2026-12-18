/* Kelime → hazır kart eşlemesi: önce Noto, yoksa Fluent Emoji; ad tutmazsa takma adlar ve benzer ad araması */
const fs = require('fs');
const NO = require('/tmp/setler/node_modules/@iconify-json/noto/icons.json');
const FE = require('/tmp/setler/node_modules/@iconify-json/fluent-emoji/icons.json');
const TAKMA = {
  thirteen: 'keycap-13|keycap-1', fourteen: 'keycap-14|keycap-1', fifteen: 'keycap-15|keycap-1', sixteen: 'keycap-16|keycap-1',
  seventeen: 'keycap-17|keycap-1', nineteen: 'keycap-19|keycap-1', twenty: 'keycap-20|keycap-2',
  grandmother: 'older-woman|old-woman|woman', grandfather: 'older-man|old-man|man',
  carpet: 'framed-picture|house-with-garden', schoolbag: 'school-backpack|backpack',
  sweater: 'coat|t-shirt', 'jump rope': 'person-skipping|person-jumping', 'skip rope': 'person-skipping|person-jumping',
  'go to the park': 'national-park|deciduous-tree', evening: 'crescent-moon|night-with-stars',
  'good evening': 'night-with-stars|crescent-moon', 'have breakfast': 'fried-egg|croissant',
  turkish: 'crescent-moon', english: 'books', german: 'books', italian: 'books', spanish: 'books',
  england: 'classical-building', germany: 'classical-building', france: 'classical-building',
  italy: 'classical-building', spain: 'classical-building',
  'good morning': 'sunrise', 'good afternoon': 'sun', 'good evening': 'city-sunset', 'good night': 'crescent-moon',
  hello: 'waving-hand', hi: 'waving-hand', goodbye: 'waving-hand', bye: 'waving-hand', 'see you': 'waving-hand',
  welcome: 'open-hands', please: 'folded-hands', 'thank you': 'folded-hands', sorry: 'pensive-face', yes: 'check-mark-button', no: 'cross-mark',
  'my name is': 'name-badge', 'how are you': 'speech-balloon', 'i am fine': 'smiling-face', 'nice to meet you': 'handshake', 'what is your name': 'speech-balloon',
  aunt: 'woman', uncle: 'man', cousin: 'people-holding-hands', son: 'boy', daughter: 'girl', parents: 'family', home: 'house-with-garden',
  friend: 'people-hugging', neighbour: 'houses', classmate: 'children-crossing',
  kind: 'smiling-face-with-hearts', helpful: 'handshake', funny: 'face-with-tears-of-joy', happy: 'grinning-face',
  hungry: 'drooling-face', thirsty: 'glass-of-milk', afraid: 'fearful-face', excited: 'star-struck', bored: 'yawning-face',
  sick: 'face-with-thermometer', fine: 'slightly-smiling-face', great: 'thumbs-up', surprised: 'astonished-face', calm: 'relieved-face', proud: 'smiling-face-with-sunglasses',
  toy: 'teddy-bear', doll: 'teddy-bear', marble: 'crystal-ball', 'hide and seek': 'detective', 'jump rope': 'person-skipping',
  thirteen: 'keycap-digit-three', fourteen: 'keycap-digit-four', fifteen: 'keycap-digit-five', sixteen: 'keycap-digit-six',
  seventeen: 'keycap-digit-seven', nineteen: 'keycap-digit-nine', twenty: 'keycap-digit-two',
  bathroom: 'bathtub', bedroom: 'bed', 'living room': 'couch-and-lamp', stairs: 'office-building', balcony: 'window',
  city: 'cityscape', library: 'books', market: 'shopping-cart', bakery: 'bread', pharmacy: 'pill', museum: 'classical-building',
  street: 'motorway', restaurant: 'fork-and-knife', zoo: 'elephant', plane: 'airplane', subway: 'metro', 'fire truck': 'fire-engine',
  'on foot': 'person-walking', weather: 'sun-behind-cloud', sunny: 'sun', rainy: 'cloud-with-rain', cloudy: 'cloud',
  snowy: 'cloud-with-snow', windy: 'wind-face', warm: 'thermometer', storm: 'cloud-with-lightning-and-rain',
  spring: 'cherry-blossom', summer: 'sun-with-face', autumn: 'fallen-leaf', winter: 'snowflake',
  nature: 'national-park', grass: 'herb', forest: 'evergreen-tree', river: 'water-wave', sea: 'water-wave', lake: 'water-wave', sky: 'sun-behind-cloud',
  animal: 'paw-prints', listen: 'ear', read: 'open-book', write: 'writing-hand', 'sit down': 'chair', 'stand up': 'person-standing',
  close: 'door', 'come in': 'door', 'be quiet': 'shushing-face', 'raise your hand': 'raised-hand', schoolbag: 'school-backpack',
  turkish: 'flag-turkey', england: 'flag-england', english: 'flag-united-kingdom', germany: 'flag-germany', german: 'flag-germany',
  france: 'flag-france', italy: 'flag-italy', italian: 'flag-italy', spain: 'flag-spain', spanish: 'flag-spain',
  country: 'world-map', language: 'speech-balloon', tall: 'person-standing', short: 'baby', thin: 'pencil', fat: 'hamburger',
  young: 'baby', strong: 'flexed-biceps', weak: 'wilted-flower', clever: 'nerd-face', brave: 'lion', 'long hair': 'woman',
  'play football': 'soccer-ball', 'ride a bike': 'bicycle', 'watch tv': 'television', 'listen to music': 'headphone',
  'read a book': 'open-book', 'draw a picture': 'artist-palette', 'play games': 'video-game', swim: 'person-swimming',
  dance: 'woman-dancing', sing: 'microphone', 'skip rope': 'person-skipping', 'go to the park': 'park', hobby: 'artist-palette',
  'free time': 'hourglass-done', weekend: 'calendar', monday: 'calendar', tuesday: 'calendar', wednesday: 'calendar',
  thursday: 'calendar', friday: 'calendar', saturday: 'calendar', sunday: 'calendar', morning: 'sunrise', afternoon: 'sun',
  evening: 'city-sunset', today: 'spiral-calendar', 'get up': 'alarm-clock', 'have breakfast': 'fried-egg',
  'go to school': 'school', 'do homework': 'memo', 'go to bed': 'bed', 'brush my teeth': 'toothbrush',
  science: 'test-tube', experiment: 'alembic', float: 'sailboat', hard: 'rock', air: 'dashing-away', soil: 'brick',
  grow: 'seedling', mix: 'cooking', melt: 'ice', engineer: 'man-technologist', dentist: 'tooth', waiter: 'man-cook',
  painter: 'artist-palette', tailor: 'sewing-needle', postman: 'postbox', trousers: 'jeans', skirt: 'womans-clothes',
  jacket: 'coat', boots: 'womans-boot', sweater: 'sweater', pyjamas: 'sleeping-face', raincoat: 'umbrella',
  'best friend': 'people-hugging', help: 'handshake', share: 'handshake', 'play together': 'people-holding-hands',
  honest: 'folded-hands', polite: 'folded-hands', friendly: 'smiling-face', team: 'people-holding-hands',
  juice: 'tropical-drink', soup: 'pot-of-food', yoghurt: 'bowl-with-spoon', carpet: 'rug', kelimeler: 'books',
  desk: 'desktop-computer|bookmark-tabs|file-cabinet', table: 'desktop-computer|bookmark-tabs',
  book: 'closed-book|open-book|books', bag: 'school-backpack|backpack|handbag',
  clock: 'alarm-clock|mantelpiece-clock|three-oclock', globe: 'globe-showing-europe-africa|globe-with-meridians',
  lamp: 'light-bulb|candle', sofa: 'couch-and-lamp', towel: 'bath|soap', plant: 'potted-plant|seedling',
  tree: 'deciduous-tree|evergreen-tree', flower: 'cherry-blossom|hibiscus|tulip|rosette|blossom',
  ball: 'soccer-ball|basketball', mother: 'woman|mother-christmas|pregnant-woman', father: 'man|older-man',
  sister: 'girl', brother: 'boy', doctor: 'health-worker|man-health-worker|woman-health-worker',
  nurse: 'woman-health-worker|health-worker', cup: 'teacup-without-handle|cup-with-straw|coffee',
  plate: 'fork-and-knife-with-plate|shallow-pan-of-food', fridge: 'file-cabinet|package',
  pot: 'shallow-pan-of-food|pot-of-food|cooking', sheep: 'ewe|ram', car: 'automobile|oncoming-automobile|sport-utility-vehicle',
  shirt: 't-shirt', shoe: 'mans-shoe|running-shoe|flat-shoe', hat: 'billed-cap|top-hat|womans-hat',
  sock: 'socks', apple: 'red-apple|green-apple', orange: 'tangerine', corn: 'ear-of-corn',
  cheese: 'cheese-wedge', milk: 'glass-of-milk', rice: 'cooked-rice|rice-ball', cake: 'birthday-cake|shortcake',
  pencil: 'pencil|lower-left-pencil|memo', window: 'window', door: 'door', bed: 'bed', mirror: 'mirror',
  television: 'television', spoon: 'spoon', bread: 'bread|baguette-bread', sun: 'sun|sun-with-face',
  cloud: 'cloud|sun-behind-cloud', bird: 'bird|parrot', baby: 'baby', teacher: 'teacher|man-teacher|woman-teacher',
  firefighter: 'firefighter|man-firefighter|woman-firefighter', farmer: 'farmer|man-farmer|woman-farmer',
  vet: 'dog-face|stethoscope', baker: 'cook|man-cook|woman-cook', driver: 'bus|racing-car',
  grandmother: 'older-woman|grandmother', grandfather: 'older-man|grandfather',
  board: 'teacher|memo', carpet: 'rug', bathtub: 'bathtub', sink: 'bathtub|soap',
  toothbrush: 'toothbrush', wardrobe: 'coat|clothing', slide: 'playground-slide', swing: 'playground-slide',
  bench: 'chair', chair: 'chair|seat', globe2: 'globe-showing-europe-africa',
  grandmother: 'woman|girl', grandfather: 'man|boy', 'jump rope': 'person-jumping|person-running',
  'skip rope': 'person-jumping|person-running', carpet: 'framed-picture', schoolbag: 'backpack',
  sweater: 'coat', evening: 'night-with-stars', 'good evening': 'night-with-stars',
  'have breakfast': 'cooking|bacon|pancakes', 'go to the park': 'national-park',
  thirteen: 'keycap-1', fourteen: 'keycap-1', fifteen: 'keycap-1', sixteen: 'keycap-1',
  seventeen: 'keycap-1', nineteen: 'keycap-1', twenty: 'keycap-2',
  turkish: 'crescent-moon', english: 'books', german: 'books', italian: 'books', spanish: 'books',
  england: 'classical-building', germany: 'classical-building', france: 'classical-building',
  italy: 'classical-building', spain: 'classical-building'
};
function bul(kelime) {
  const ham = kelime.toLowerCase().trim(), k = ham.replace(/\s+/g, '-');
  const takma = TAKMA[ham] || TAKMA[k] || '';
  const dene = [k].concat(takma.split('|').filter(Boolean));
  for (const ad of dene) { if (NO.icons[ad]) return { set: 'noto', ad: ad }; if (FE.icons[ad]) return { set: 'fluent', ad: ad }; }
  /* benzer ad: kelimeyi içeren en kısa ad */
  for (const [setAd, J] of [['noto', NO], ['fluent', FE]]) {
    const yakin = Object.keys(J.icons).filter(a => a === k || a.endsWith('-' + k) || a.startsWith(k + '-')).sort((a, b) => a.length - b.length);
    if (yakin.length) return { set: setAd, ad: yakin[0] };
  }
  return null;
}
function svg(s) {
  const J = s.set === 'noto' ? NO : FE, ic = J.icons[s.ad];
  const w = ic.width || J.width || 32, h = ic.height || J.height || 32;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + ic.body + '</svg>';
}
module.exports = { bul, svg };
if (require.main === module) {
  const kelimeler = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  let ok = 0; const eksik = [];
  kelimeler.forEach(k => { const s = bul(k); if (s) ok++; else eksik.push(k); });
  console.log('bulunan: ' + ok + ' / ' + kelimeler.length);
  if (eksik.length) console.log('eksik: ' + eksik.join(', '));
}
