export const STONES = {
  fire: { id: 'fire', name: 'Piedra Fuego', emoji: '🔥' },
  water: { id: 'water', name: 'Piedra Agua', emoji: '💧' },
  leaf: { id: 'leaf', name: 'Piedra Hoja', emoji: '🍃' },
  thunder: { id: 'thunder', name: 'Piedra Trueno', emoji: '⚡' },
  moon: { id: 'moon', name: 'Piedra Lunar', emoji: '🌙' },
  mystic: { id: 'mystic', name: 'Piedra Mística', emoji: '💎' },
};

export const ALL_STONES_LIST = Object.values(STONES);

export const STONE_PRICE = 500;

export const SHOP_ITEMS = [
  {
    id: 'golden_berry',
    name: 'Baya Dorada',
    emoji: '🌟',
    price: 150,
    desc: 'Hambre y Amistad al 100%',
  },
  {
    id: 'energy_potion',
    name: 'Poción Energía',
    emoji: '⚡',
    price: 120,
    desc: 'Restaura Energía al 100%',
  },
  {
    id: 'rare_candy',
    name: 'Caramelo Raro',
    emoji: '🍬',
    price: 300,
    desc: 'Sube +1 nivel al instante',
  },
  {
    id: 'incense_fire',
    name: 'Incienso Fuego',
    emoji: '🔥',
    price: 250,
    desc: 'Tu próximo huevo será de tipo Fuego',
    incenseType: 'fire',
  },
  {
    id: 'incense_water',
    name: 'Incienso Agua',
    emoji: '💧',
    price: 250,
    desc: 'Tu próximo huevo será de Agua o Hielo',
    incenseType: 'water',
  },
  {
    id: 'incense_electric',
    name: 'Incienso Eléctrico',
    emoji: '⚡',
    price: 250,
    desc: 'Tu próximo huevo será Eléctrico',
    incenseType: 'electric',
  },
];

export const HABITATS = {
  meadow: { id: 'meadow', name: 'Pradera', emoji: '🌿', price: 0 },
  beach: { id: 'beach', name: 'Playa Tropical', emoji: '🏖️', price: 600 },
  forest: { id: 'forest', name: 'Bosque Místico', emoji: '🌲', price: 750 },
  cave: { id: 'cave', name: 'Cueva Cristalina', emoji: '🪨', price: 900 },
  snow: { id: 'snow', name: 'Cumbre Nevada', emoji: '❄️', price: 1050 },
  space: { id: 'space', name: 'Espacio Estelar', emoji: '🌌', price: 1500 },
  league_summit: {
    id: 'league_summit',
    name: 'El Valle del Campeón',
    emoji: '👑',
    price: 0,
    leagueExclusive: true,
  },
};

export const ALL_HABITATS_LIST = Object.values(HABITATS);

export const PERSONALITIES = {
  alegre: {
    id: 'alegre',
    name: 'Alegre',
    emoji: '😊',
    desc: '+20% EXP en todas las acciones',
  },
  energico: {
    id: 'energico',
    name: 'Enérgico',
    emoji: '⚡',
    desc: '+25% Pokécuartos al cuidar, explorar y entrenar',
  },
  gloton: {
    id: 'gloton',
    name: 'Glotón',
    emoji: '🍓',
    desc: 'Las bayas restauran mucha más hambre y amistad',
  },
  dormilon: {
    id: 'dormilon',
    name: 'Dormilón',
    emoji: '😴',
    desc: 'Recupera energía el doble de rápido y gasta menos al entrenar',
  },
  curioso: {
    id: 'curioso',
    name: 'Curioso',
    emoji: '🔍',
    desc: 'Más probabilidad de encontrar Piedras al explorar',
  },
};

export const ALL_PERSONALITIES_LIST = Object.values(PERSONALITIES);

export const TROPHY_RULES = {
  articuno: {
    kind: 'farewell',
    farewellType: 'water',
    reqFarewells: 6,
    reqBadges: 0,
    hint: 'Envia a la Pokédex a 6 Pokémon de tipo Agua o Hielo.',
  },
  zapdos: {
    kind: 'farewell',
    farewellType: 'electric',
    reqFarewells: 5,
    reqBadges: 3,
    hint: 'Envia a la Pokédex a 5 Pokémon de tipo Eléctrico y derrota a 3 Líderes de Gimnasio.',
  },
  moltres: {
    kind: 'farewell',
    farewellType: 'fire',
    reqFarewells: 6,
    reqBadges: 0,
    hint: 'Envia a la Pokédex a 6 Pokémon de tipo Fuego.',
  },
  mewtwo: {
    kind: 'gym',
    reqGym: 7,
    hint: 'Derrota al 7.º Líder de Gimnasio (Blaine) para conseguir este trofeo.',
  },
  mew: {
    kind: 'gym',
    reqGym: 8,
    hint: 'Derrota al 8.º Líder de Gimnasio (Giovanni) para conseguir este trofeo.',
  },
};

export const SPECIES = {
  // #001 - #009 Iniciales
  bulbasaur: { id: 'bulbasaur', dexId: 1, name: 'Bulbasaur', type: 'grass', emoji: '🌿', nextId: 'ivysaur', reqLevel: 20 },
  ivysaur: { id: 'ivysaur', dexId: 2, name: 'Ivysaur', type: 'grass', emoji: '🌿', nextId: 'venusaur', reqLevel: 50, reqStone: 'leaf' },
  venusaur: { id: 'venusaur', dexId: 3, name: 'Venusaur', type: 'grass', emoji: '🌺', nextId: null, reqLevel: null },

  charmander: { id: 'charmander', dexId: 4, name: 'Charmander', type: 'fire', emoji: '🔥', nextId: 'charmeleon', reqLevel: 20 },
  charmeleon: { id: 'charmeleon', dexId: 5, name: 'Charmeleon', type: 'fire', emoji: '🔥', nextId: 'charizard', reqLevel: 50, reqStone: 'fire' },
  charizard: { id: 'charizard', dexId: 6, name: 'Charizard', type: 'fire', emoji: '🐉', nextId: null, reqLevel: null },

  squirtle: { id: 'squirtle', dexId: 7, name: 'Squirtle', type: 'water', emoji: '💧', nextId: 'wartortle', reqLevel: 20 },
  wartortle: { id: 'wartortle', dexId: 8, name: 'Wartortle', type: 'water', emoji: '💧', nextId: 'blastoise', reqLevel: 50, reqStone: 'water' },
  blastoise: { id: 'blastoise', dexId: 9, name: 'Blastoise', type: 'water', emoji: '🐢', nextId: null, reqLevel: null },

  // #010 - #024
  caterpie: { id: 'caterpie', dexId: 10, name: 'Caterpie', type: 'bug', emoji: '🐛', nextId: 'metapod', reqLevel: 20 },
  metapod: { id: 'metapod', dexId: 11, name: 'Metapod', type: 'bug', emoji: '🟢', nextId: 'butterfree', reqLevel: 50, reqStone: 'leaf' },
  butterfree: { id: 'butterfree', dexId: 12, name: 'Butterfree', type: 'bug', emoji: '🦋', nextId: null, reqLevel: null },

  weedle: { id: 'weedle', dexId: 13, name: 'Weedle', type: 'bug', emoji: '🐛', nextId: 'kakuna', reqLevel: 20 },
  kakuna: { id: 'kakuna', dexId: 14, name: 'Kakuna', type: 'bug', emoji: '🟡', nextId: 'beedrill', reqLevel: 50, reqStone: 'leaf' },
  beedrill: { id: 'beedrill', dexId: 15, name: 'Beedrill', type: 'bug', emoji: '🐝', nextId: null, reqLevel: null },

  pidgey: { id: 'pidgey', dexId: 16, name: 'Pidgey', type: 'normal', emoji: '🐦', nextId: 'pidgeotto', reqLevel: 20 },
  pidgeotto: { id: 'pidgeotto', dexId: 17, name: 'Pidgeotto', type: 'normal', emoji: '🦅', nextId: 'pidgeot', reqLevel: 50, reqStone: 'moon' },
  pidgeot: { id: 'pidgeot', dexId: 18, name: 'Pidgeot', type: 'normal', emoji: '🦅', nextId: null, reqLevel: null },

  rattata: { id: 'rattata', dexId: 19, name: 'Rattata', type: 'normal', emoji: '🐭', nextId: 'raticate', reqLevel: 30 },
  raticate: { id: 'raticate', dexId: 20, name: 'Raticate', type: 'normal', emoji: '🐭', nextId: null, reqLevel: null },

  spearow: { id: 'spearow', dexId: 21, name: 'Spearow', type: 'normal', emoji: '🐦', nextId: 'fearow', reqLevel: 30 },
  fearow: { id: 'fearow', dexId: 22, name: 'Fearow', type: 'normal', emoji: '🦅', nextId: null, reqLevel: null },

  ekans: { id: 'ekans', dexId: 23, name: 'Ekans', type: 'poison', emoji: '🐍', nextId: 'arbok', reqLevel: 30 },
  arbok: { id: 'arbok', dexId: 24, name: 'Arbok', type: 'poison', emoji: '🐍', nextId: null, reqLevel: null },

  // #025 - #042
  pikachu: { id: 'pikachu', dexId: 25, name: 'Pikachu', type: 'electric', emoji: '⚡', nextId: 'raichu', reqLevel: 30 },
  raichu: { id: 'raichu', dexId: 26, name: 'Raichu', type: 'electric', emoji: '⚡', nextId: null, reqLevel: null },

  sandshrew: { id: 'sandshrew', dexId: 27, name: 'Sandshrew', type: 'ground', emoji: '🏜️', nextId: 'sandslash', reqLevel: 30 },
  sandslash: { id: 'sandslash', dexId: 28, name: 'Sandslash', type: 'ground', emoji: '🏜️', nextId: null, reqLevel: null },

  nidoranf: { id: 'nidoranf', dexId: 29, name: 'Nidoran♀', type: 'poison', emoji: '🩵', nextId: 'nidorina', reqLevel: 20 },
  nidorina: { id: 'nidorina', dexId: 30, name: 'Nidorina', type: 'poison', emoji: '🩵', nextId: 'nidoqueen', reqLevel: 50, reqStone: 'moon' },
  nidoqueen: { id: 'nidoqueen', dexId: 31, name: 'Nidoqueen', type: 'poison', emoji: '👑', nextId: null, reqLevel: null },

  nidoranm: { id: 'nidoranm', dexId: 32, name: 'Nidoran♂', type: 'poison', emoji: '🟣', nextId: 'nidorino', reqLevel: 20 },
  nidorino: { id: 'nidorino', dexId: 33, name: 'Nidorino', type: 'poison', emoji: '🟣', nextId: 'nidoking', reqLevel: 50, reqStone: 'moon' },
  nidoking: { id: 'nidoking', dexId: 34, name: 'Nidoking', type: 'poison', emoji: '👑', nextId: null, reqLevel: null },

  clefairy: { id: 'clefairy', dexId: 35, name: 'Clefairy', type: 'normal', emoji: '🌙', nextId: 'clefable', reqLevel: 30 },
  clefable: { id: 'clefable', dexId: 36, name: 'Clefable', type: 'normal', emoji: '✨', nextId: null, reqLevel: null },

  vulpix: { id: 'vulpix', dexId: 37, name: 'Vulpix', type: 'fire', emoji: '🦊', nextId: 'ninetales', reqLevel: 30 },
  ninetales: { id: 'ninetales', dexId: 38, name: 'Ninetales', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null },

  jigglypuff: { id: 'jigglypuff', dexId: 39, name: 'Jigglypuff', type: 'normal', emoji: '🎤', nextId: 'wigglytuff', reqLevel: 30 },
  wigglytuff: { id: 'wigglytuff', dexId: 40, name: 'Wigglytuff', type: 'normal', emoji: '🎀', nextId: null, reqLevel: null },

  zubat: { id: 'zubat', dexId: 41, name: 'Zubat', type: 'poison', emoji: '🦇', nextId: 'golbat', reqLevel: 30 },
  golbat: { id: 'golbat', dexId: 42, name: 'Golbat', type: 'poison', emoji: '🦇', nextId: null, reqLevel: null },

  // #043 - #062
  oddish: { id: 'oddish', dexId: 43, name: 'Oddish', type: 'grass', emoji: '🌱', nextId: 'gloom', reqLevel: 20 },
  gloom: { id: 'gloom', dexId: 44, name: 'Gloom', type: 'grass', emoji: '🌿', nextId: 'vileplume', reqLevel: 50, reqStone: 'leaf' },
  vileplume: { id: 'vileplume', dexId: 45, name: 'Vileplume', type: 'grass', emoji: '🌺', nextId: null, reqLevel: null },

  paras: { id: 'paras', dexId: 46, name: 'Paras', type: 'bug', emoji: '🍄', nextId: 'parasect', reqLevel: 30 },
  parasect: { id: 'parasect', dexId: 47, name: 'Parasect', type: 'bug', emoji: '🍄', nextId: null, reqLevel: null },

  venonat: { id: 'venonat', dexId: 48, name: 'Venonat', type: 'bug', emoji: '🟣', nextId: 'venomoth', reqLevel: 30 },
  venomoth: { id: 'venomoth', dexId: 49, name: 'Venomoth', type: 'bug', emoji: '🦋', nextId: null, reqLevel: null },

  diglett: { id: 'diglett', dexId: 50, name: 'Diglett', type: 'ground', emoji: '🕳️', nextId: 'dugtrio', reqLevel: 30 },
  dugtrio: { id: 'dugtrio', dexId: 51, name: 'Dugtrio', type: 'ground', emoji: '🕳️', nextId: null, reqLevel: null },

  meowth: { id: 'meowth', dexId: 52, name: 'Meowth', type: 'normal', emoji: '🪙', nextId: 'persian', reqLevel: 30 },
  persian: { id: 'persian', dexId: 53, name: 'Persian', type: 'normal', emoji: '🐱', nextId: null, reqLevel: null },

  psyduck: { id: 'psyduck', dexId: 54, name: 'Psyduck', type: 'water', emoji: '🦆', nextId: 'golduck', reqLevel: 30 },
  golduck: { id: 'golduck', dexId: 55, name: 'Golduck', type: 'water', emoji: '💧', nextId: null, reqLevel: null },

  mankey: { id: 'mankey', dexId: 56, name: 'Mankey', type: 'fighting', emoji: '🐒', nextId: 'primeape', reqLevel: 30 },
  primeape: { id: 'primeape', dexId: 57, name: 'Primeape', type: 'fighting', emoji: '🥊', nextId: null, reqLevel: null },

  growlithe: { id: 'growlithe', dexId: 58, name: 'Growlithe', type: 'fire', emoji: '🐶', nextId: 'arcanine', reqLevel: 30 },
  arcanine: { id: 'arcanine', dexId: 59, name: 'Arcanine', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null },

  poliwag: { id: 'poliwag', dexId: 60, name: 'Poliwag', type: 'water', emoji: '🌀', nextId: 'poliwhirl', reqLevel: 20 },
  poliwhirl: { id: 'poliwhirl', dexId: 61, name: 'Poliwhirl', type: 'water', emoji: '🌀', nextId: 'poliwrath', reqLevel: 50, reqStone: 'water' },
  poliwrath: { id: 'poliwrath', dexId: 62, name: 'Poliwrath', type: 'water', emoji: '🥊', nextId: null, reqLevel: null },

  // #063 - #083
  abra: { id: 'abra', dexId: 63, name: 'Abra', type: 'psychic', emoji: '🔮', nextId: 'kadabra', reqLevel: 20 },
  kadabra: { id: 'kadabra', dexId: 64, name: 'Kadabra', type: 'psychic', emoji: '🥄', nextId: 'alakazam', reqLevel: 50, reqStone: 'mystic' },
  alakazam: { id: 'alakazam', dexId: 65, name: 'Alakazam', type: 'psychic', emoji: '✨', nextId: null, reqLevel: null },

  machop: { id: 'machop', dexId: 66, name: 'Machop', type: 'fighting', emoji: '💪', nextId: 'machoke', reqLevel: 20 },
  machoke: { id: 'machoke', dexId: 67, name: 'Machoke', type: 'fighting', emoji: '💪', nextId: 'machamp', reqLevel: 50, reqStone: 'mystic' },
  machamp: { id: 'machamp', dexId: 68, name: 'Machamp', type: 'fighting', emoji: '🏆', nextId: null, reqLevel: null },

  bellsprout: { id: 'bellsprout', dexId: 69, name: 'Bellsprout', type: 'grass', emoji: '🌱', nextId: 'weepinbell', reqLevel: 20 },
  weepinbell: { id: 'weepinbell', dexId: 70, name: 'Weepinbell', type: 'grass', emoji: '🌿', nextId: 'victreebel', reqLevel: 50, reqStone: 'leaf' },
  victreebel: { id: 'victreebel', dexId: 71, name: 'Victreebel', type: 'grass', emoji: '🪴', nextId: null, reqLevel: null },

  tentacool: { id: 'tentacool', dexId: 72, name: 'Tentacool', type: 'water', emoji: '🪼', nextId: 'tentacruel', reqLevel: 30 },
  tentacruel: { id: 'tentacruel', dexId: 73, name: 'Tentacruel', type: 'water', emoji: '🪼', nextId: null, reqLevel: null },

  geodude: { id: 'geodude', dexId: 74, name: 'Geodude', type: 'rock', emoji: '🪨', nextId: 'graveler', reqLevel: 20 },
  graveler: { id: 'graveler', dexId: 75, name: 'Graveler', type: 'rock', emoji: '🪨', nextId: 'golem', reqLevel: 50, reqStone: 'mystic' },
  golem: { id: 'golem', dexId: 76, name: 'Golem', type: 'rock', emoji: '🌋', nextId: null, reqLevel: null },

  ponyta: { id: 'ponyta', dexId: 77, name: 'Ponyta', type: 'fire', emoji: '🐎', nextId: 'rapidash', reqLevel: 30 },
  rapidash: { id: 'rapidash', dexId: 78, name: 'Rapidash', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null },

  slowpoke: { id: 'slowpoke', dexId: 79, name: 'Slowpoke', type: 'water', emoji: '🩷', nextId: 'slowbro', reqLevel: 30 },
  slowbro: { id: 'slowbro', dexId: 80, name: 'Slowbro', type: 'water', emoji: '🐚', nextId: null, reqLevel: null },

  magnemite: { id: 'magnemite', dexId: 81, name: 'Magnemite', type: 'electric', emoji: '🧲', nextId: 'magneton', reqLevel: 30 },
  magneton: { id: 'magneton', dexId: 82, name: 'Magneton', type: 'electric', emoji: '🧲', nextId: null, reqLevel: null },

  farfetchd: { id: 'farfetchd', dexId: 83, name: "Farfetch'd", type: 'normal', emoji: '🦆', nextId: null, reqLevel: null },

  // #084 - #105
  doduo: { id: 'doduo', dexId: 84, name: 'Doduo', type: 'normal', emoji: '🐦', nextId: 'dodrio', reqLevel: 30 },
  dodrio: { id: 'dodrio', dexId: 85, name: 'Dodrio', type: 'normal', emoji: '🐦', nextId: null, reqLevel: null },

  seel: { id: 'seel', dexId: 86, name: 'Seel', type: 'water', emoji: '🦭', nextId: 'dewgong', reqLevel: 30 },
  dewgong: { id: 'dewgong', dexId: 87, name: 'Dewgong', type: 'water', emoji: '❄️', nextId: null, reqLevel: null },

  grimer: { id: 'grimer', dexId: 88, name: 'Grimer', type: 'poison', emoji: '🟣', nextId: 'muk', reqLevel: 30 },
  muk: { id: 'muk', dexId: 89, name: 'Muk', type: 'poison', emoji: '🟣', nextId: null, reqLevel: null },

  shellder: { id: 'shellder', dexId: 90, name: 'Shellder', type: 'water', emoji: '🦪', nextId: 'cloyster', reqLevel: 30 },
  cloyster: { id: 'cloyster', dexId: 91, name: 'Cloyster', type: 'water', emoji: '🦪', nextId: null, reqLevel: null },

  gastly: { id: 'gastly', dexId: 92, name: 'Gastly', type: 'ghost', emoji: '👻', nextId: 'haunter', reqLevel: 20 },
  haunter: { id: 'haunter', dexId: 93, name: 'Haunter', type: 'ghost', emoji: '👻', nextId: 'gengar', reqLevel: 50, reqStone: 'moon' },
  gengar: { id: 'gengar', dexId: 94, name: 'Gengar', type: 'ghost', emoji: '😈', nextId: null, reqLevel: null },

  onix: { id: 'onix', dexId: 95, name: 'Onix', type: 'rock', emoji: '🪨', nextId: null, reqLevel: null },

  drowzee: { id: 'drowzee', dexId: 96, name: 'Drowzee', type: 'psychic', emoji: '🔮', nextId: 'hypno', reqLevel: 30 },
  hypno: { id: 'hypno', dexId: 97, name: 'Hypno', type: 'psychic', emoji: '🔮', nextId: null, reqLevel: null },

  krabby: { id: 'krabby', dexId: 98, name: 'Krabby', type: 'water', emoji: '🦀', nextId: 'kingler', reqLevel: 30 },
  kingler: { id: 'kingler', dexId: 99, name: 'Kingler', type: 'water', emoji: '🦀', nextId: null, reqLevel: null },

  voltorb: { id: 'voltorb', dexId: 100, name: 'Voltorb', type: 'electric', emoji: '⚡', nextId: 'electrode', reqLevel: 30 },
  electrode: { id: 'electrode', dexId: 101, name: 'Electrode', type: 'electric', emoji: '⚡', nextId: null, reqLevel: null },

  exeggcute: { id: 'exeggcute', dexId: 102, name: 'Exeggcute', type: 'grass', emoji: '🥚', nextId: 'exeggutor', reqLevel: 30 },
  exeggutor: { id: 'exeggutor', dexId: 103, name: 'Exeggutor', type: 'grass', emoji: '🌴', nextId: null, reqLevel: null },

  cubone: { id: 'cubone', dexId: 104, name: 'Cubone', type: 'ground', emoji: '🦴', nextId: 'marowak', reqLevel: 30 },
  marowak: { id: 'marowak', dexId: 105, name: 'Marowak', type: 'ground', emoji: '🦴', nextId: null, reqLevel: null },

  // #106 - #132
  hitmonlee: { id: 'hitmonlee', dexId: 106, name: 'Hitmonlee', type: 'fighting', emoji: '🦵', nextId: null, reqLevel: null },
  hitmonchan: { id: 'hitmonchan', dexId: 107, name: 'Hitmonchan', type: 'fighting', emoji: '🥊', nextId: null, reqLevel: null },
  lickitung: { id: 'lickitung', dexId: 108, name: 'Lickitung', type: 'normal', emoji: '👅', nextId: null, reqLevel: null },

  koffing: { id: 'koffing', dexId: 109, name: 'Koffing', type: 'poison', emoji: '☁️', nextId: 'weezing', reqLevel: 30 },
  weezing: { id: 'weezing', dexId: 110, name: 'Weezing', type: 'poison', emoji: '☁️', nextId: null, reqLevel: null },

  rhyhorn: { id: 'rhyhorn', dexId: 111, name: 'Rhyhorn', type: 'ground', emoji: '🦏', nextId: 'rhydon', reqLevel: 30 },
  rhydon: { id: 'rhydon', dexId: 112, name: 'Rhydon', type: 'ground', emoji: '🦏', nextId: null, reqLevel: null },

  chansey: { id: 'chansey', dexId: 113, name: 'Chansey', type: 'normal', emoji: '🥚', nextId: null, reqLevel: null },
  tangela: { id: 'tangela', dexId: 114, name: 'Tangela', type: 'grass', emoji: '🌿', nextId: null, reqLevel: null },
  kangaskhan: { id: 'kangaskhan', dexId: 115, name: 'Kangaskhan', type: 'normal', emoji: '🦘', nextId: null, reqLevel: null },

  horsea: { id: 'horsea', dexId: 116, name: 'Horsea', type: 'water', emoji: '🌊', nextId: 'seadra', reqLevel: 30 },
  seadra: { id: 'seadra', dexId: 117, name: 'Seadra', type: 'water', emoji: '🌊', nextId: null, reqLevel: null },

  goldeen: { id: 'goldeen', dexId: 118, name: 'Goldeen', type: 'water', emoji: '🐟', nextId: 'seaking', reqLevel: 30 },
  seaking: { id: 'seaking', dexId: 119, name: 'Seaking', type: 'water', emoji: '🐟', nextId: null, reqLevel: null },

  staryu: { id: 'staryu', dexId: 120, name: 'Staryu', type: 'water', emoji: '⭐', nextId: 'starmie', reqLevel: 30 },
  starmie: { id: 'starmie', dexId: 121, name: 'Starmie', type: 'water', emoji: '🌟', nextId: null, reqLevel: null },

  mrmime: { id: 'mrmime', dexId: 122, name: 'Mr. Mime', type: 'psychic', emoji: '🎭', nextId: null, reqLevel: null },
  scyther: { id: 'scyther', dexId: 123, name: 'Scyther', type: 'bug', emoji: '🦗', nextId: null, reqLevel: null },
  jynx: { id: 'jynx', dexId: 124, name: 'Jynx', type: 'ice', emoji: '❄️', nextId: null, reqLevel: null },
  electabuzz: { id: 'electabuzz', dexId: 125, name: 'Electabuzz', type: 'electric', emoji: '⚡', nextId: null, reqLevel: null },
  magmar: { id: 'magmar', dexId: 126, name: 'Magmar', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null },
  pinsir: { id: 'pinsir', dexId: 127, name: 'Pinsir', type: 'bug', emoji: '🪲', nextId: null, reqLevel: null },
  tauros: { id: 'tauros', dexId: 128, name: 'Tauros', type: 'normal', emoji: '🐂', nextId: null, reqLevel: null },

  magikarp: { id: 'magikarp', dexId: 129, name: 'Magikarp', type: 'water', emoji: '🐟', nextId: 'gyarados', reqLevel: 30 },
  gyarados: { id: 'gyarados', dexId: 130, name: 'Gyarados', type: 'water', emoji: '🐉', nextId: null, reqLevel: null },

  lapras: { id: 'lapras', dexId: 131, name: 'Lapras', type: 'water', emoji: '🌊', nextId: null, reqLevel: null },
  ditto: { id: 'ditto', dexId: 132, name: 'Ditto', type: 'normal', emoji: '🟣', nextId: null, reqLevel: null },

  // #133 - #151 Eevee, Fósiles, Dragones y Legendarios Trofeo
  eevee: {
    id: 'eevee',
    dexId: 133,
    name: 'Eevee',
    type: 'normal',
    emoji: '🦊',
    nextIds: ['vaporeon', 'jolteon', 'flareon'],
    reqLevel: 30,
  },
  vaporeon: { id: 'vaporeon', dexId: 134, name: 'Vaporeon', type: 'water', emoji: '💧', nextId: null, reqLevel: null },
  jolteon: { id: 'jolteon', dexId: 135, name: 'Jolteon', type: 'electric', emoji: '⚡', nextId: null, reqLevel: null },
  flareon: { id: 'flareon', dexId: 136, name: 'Flareon', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null },

  porygon: { id: 'porygon', dexId: 137, name: 'Porygon', type: 'normal', emoji: '🔷', nextId: null, reqLevel: null },

  omanyte: { id: 'omanyte', dexId: 138, name: 'Omanyte', type: 'water', emoji: '🐚', nextId: 'omastar', reqLevel: 30 },
  omastar: { id: 'omastar', dexId: 139, name: 'Omastar', type: 'water', emoji: '🐚', nextId: null, reqLevel: null },

  kabuto: { id: 'kabuto', dexId: 140, name: 'Kabuto', type: 'water', emoji: '🪨', nextId: 'kabutops', reqLevel: 30 },
  kabutops: { id: 'kabutops', dexId: 141, name: 'Kabutops', type: 'water', emoji: '⚔️', nextId: null, reqLevel: null },

  aerodactyl: { id: 'aerodactyl', dexId: 142, name: 'Aerodactyl', type: 'rock', emoji: '🦖', nextId: null, reqLevel: null },
  snorlax: { id: 'snorlax', dexId: 143, name: 'Snorlax', type: 'normal', emoji: '😴', nextId: null, reqLevel: null },

  articuno: { id: 'articuno', dexId: 144, name: 'Articuno', type: 'ice', emoji: '❄️', nextId: null, reqLevel: null, isTrophy: true },
  zapdos: { id: 'zapdos', dexId: 145, name: 'Zapdos', type: 'electric', emoji: '⚡', nextId: null, reqLevel: null, isTrophy: true },
  moltres: { id: 'moltres', dexId: 146, name: 'Moltres', type: 'fire', emoji: '🔥', nextId: null, reqLevel: null, isTrophy: true },

  dratini: { id: 'dratini', dexId: 147, name: 'Dratini', type: 'dragon', emoji: '🐲', nextId: 'dragonair', reqLevel: 20 },
  dragonair: { id: 'dragonair', dexId: 148, name: 'Dragonair', type: 'dragon', emoji: '🐲', nextId: 'dragonite', reqLevel: 50, reqStone: 'mystic' },
  dragonite: { id: 'dragonite', dexId: 149, name: 'Dragonite', type: 'dragon', emoji: '🐉', nextId: null, reqLevel: null },

  mewtwo: { id: 'mewtwo', dexId: 150, name: 'Mewtwo', type: 'psychic', emoji: '🧬', nextId: null, reqLevel: null, isTrophy: true },
  mew: { id: 'mew', dexId: 151, name: 'Mew', type: 'psychic', emoji: '✨', nextId: null, reqLevel: null, isTrophy: true },
};

export const ALL_SPECIES_LIST = Object.values(SPECIES);

const EVOLVED_IDS = new Set();
ALL_SPECIES_LIST.forEach((sp) => {
  if (sp.nextId) EVOLVED_IDS.add(sp.nextId);
  if (Array.isArray(sp.nextIds)) sp.nextIds.forEach((id) => EVOLVED_IDS.add(id));
});

export const STARTER_IDS = ALL_SPECIES_LIST
  .filter((sp) => !sp.isTrophy && !EVOLVED_IDS.has(sp.id))
  .map((sp) => sp.id);

export function getSpriteUrl(dexId, isShiny = false) {
  const shinyPath = isShiny ? 'shiny/' : '';
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${shinyPath}${dexId}.gif`;
}

export function getBackSpriteUrl(dexId, isShiny = false) {
  const shinyPath = isShiny ? 'shiny/' : '';
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/back/${shinyPath}${dexId}.gif`;
}

export function getFallbackSpriteUrl(dexId, isShiny = false) {
  const shinyPath = isShiny ? 'shiny/' : '';
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${shinyPath}${dexId}.png`;
}
