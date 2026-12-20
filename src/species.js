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
];

export const HABITATS = {
  meadow: { id: 'meadow', name: 'Pradera', emoji: '🌿', price: 0 },
  beach: { id: 'beach', name: 'Playa Tropical', emoji: '🏖️', price: 600 },
  forest: { id: 'forest', name: 'Bosque Místico', emoji: '🌲', price: 750 },
  cave: { id: 'cave', name: 'Cueva Cristalina', emoji: '🪨', price: 900 },
  snow: { id: 'snow', name: 'Cumbre Nevada', emoji: '❄️', price: 1050 },
  space: { id: 'space', name: 'Espacio Estelar', emoji: '🌌', price: 1500 },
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

export const STARTER_IDS = [
  'bulbasaur',
  'charmander',
  'squirtle',
  'caterpie',
  'pidgey',
  'pichu',
  'nidoranm',
  'vulpix',
  'jigglypuff',
  'meowth',
  'psyduck',
  'growlithe',
  'poliwag',
  'abra',
  'machop',
  'geodude',
  'gastly',
  'cubone',
  'magikarp',
  'eevee',
  'dratini',
];

export const SPECIES = {
  // 1. Bulbasaur (3 fases)
  bulbasaur: { id: 'bulbasaur', dexId: 1, name: 'Bulbasaur', emoji: '🌿', nextId: 'ivysaur', reqLevel: 20 },
  ivysaur: { id: 'ivysaur', dexId: 2, name: 'Ivysaur', emoji: '🌿', nextId: 'venusaur', reqLevel: 50, reqStone: 'leaf' },
  venusaur: { id: 'venusaur', dexId: 3, name: 'Venusaur', emoji: '🌺', nextId: null, reqLevel: null },

  // 2. Charmander (3 fases)
  charmander: { id: 'charmander', dexId: 4, name: 'Charmander', emoji: '🔥', nextId: 'charmeleon', reqLevel: 20 },
  charmeleon: { id: 'charmeleon', dexId: 5, name: 'Charmeleon', emoji: '🔥', nextId: 'charizard', reqLevel: 50, reqStone: 'fire' },
  charizard: { id: 'charizard', dexId: 6, name: 'Charizard', emoji: '🐉', nextId: null, reqLevel: null },

  // 3. Squirtle (3 fases)
  squirtle: { id: 'squirtle', dexId: 7, name: 'Squirtle', emoji: '💧', nextId: 'wartortle', reqLevel: 20 },
  wartortle: { id: 'wartortle', dexId: 8, name: 'Wartortle', emoji: '💧', nextId: 'blastoise', reqLevel: 50, reqStone: 'water' },
  blastoise: { id: 'blastoise', dexId: 9, name: 'Blastoise', emoji: '🐢', nextId: null, reqLevel: null },

  // 4. Caterpie (3 fases)
  caterpie: { id: 'caterpie', dexId: 10, name: 'Caterpie', emoji: '🐛', nextId: 'metapod', reqLevel: 20 },
  metapod: { id: 'metapod', dexId: 11, name: 'Metapod', emoji: '🟢', nextId: 'butterfree', reqLevel: 50, reqStone: 'leaf' },
  butterfree: { id: 'butterfree', dexId: 12, name: 'Butterfree', emoji: '🦋', nextId: null, reqLevel: null },

  // 5. Pidgey (3 fases)
  pidgey: { id: 'pidgey', dexId: 16, name: 'Pidgey', emoji: '🐦', nextId: 'pidgeotto', reqLevel: 20 },
  pidgeotto: { id: 'pidgeotto', dexId: 17, name: 'Pidgeotto', emoji: '🦅', nextId: 'pidgeot', reqLevel: 50, reqStone: 'moon' },
  pidgeot: { id: 'pidgeot', dexId: 18, name: 'Pidgeot', emoji: '🦅', nextId: null, reqLevel: null },

  // 6. Pichu / Pikachu (3 fases, sin piedra)
  pichu: { id: 'pichu', dexId: 172, name: 'Pichu', emoji: '⚡', nextId: 'pikachu', reqLevel: 20 },
  pikachu: { id: 'pikachu', dexId: 25, name: 'Pikachu', emoji: '⚡', nextId: 'raichu', reqLevel: 50 },
  raichu: { id: 'raichu', dexId: 26, name: 'Raichu', emoji: '⚡', nextId: null, reqLevel: null },

  // 7. Nidoran♂ (3 fases)
  nidoranm: { id: 'nidoranm', dexId: 32, name: 'Nidoran♂', emoji: '🟣', nextId: 'nidorino', reqLevel: 20 },
  nidorino: { id: 'nidorino', dexId: 33, name: 'Nidorino', emoji: '🟣', nextId: 'nidoking', reqLevel: 50, reqStone: 'moon' },
  nidoking: { id: 'nidoking', dexId: 34, name: 'Nidoking', emoji: '👑', nextId: null, reqLevel: null },

  // 8. Vulpix (2 fases)
  vulpix: { id: 'vulpix', dexId: 37, name: 'Vulpix', emoji: '🦊', nextId: 'ninetales', reqLevel: 30 },
  ninetales: { id: 'ninetales', dexId: 38, name: 'Ninetales', emoji: '🔥', nextId: null, reqLevel: null },

  // 9. Jigglypuff (2 fases)
  jigglypuff: { id: 'jigglypuff', dexId: 39, name: 'Jigglypuff', emoji: '🎤', nextId: 'wigglytuff', reqLevel: 30 },
  wigglytuff: { id: 'wigglytuff', dexId: 40, name: 'Wigglytuff', emoji: '🎀', nextId: null, reqLevel: null },

  // 10. Meowth (2 fases)
  meowth: { id: 'meowth', dexId: 52, name: 'Meowth', emoji: '🪙', nextId: 'persian', reqLevel: 30 },
  persian: { id: 'persian', dexId: 53, name: 'Persian', emoji: '🐱', nextId: null, reqLevel: null },

  // 11. Psyduck (2 fases)
  psyduck: { id: 'psyduck', dexId: 54, name: 'Psyduck', emoji: '🦆', nextId: 'golduck', reqLevel: 30 },
  golduck: { id: 'golduck', dexId: 55, name: 'Golduck', emoji: '💧', nextId: null, reqLevel: null },

  // 12. Growlithe (2 fases)
  growlithe: { id: 'growlithe', dexId: 58, name: 'Growlithe', emoji: '🐶', nextId: 'arcanine', reqLevel: 30 },
  arcanine: { id: 'arcanine', dexId: 59, name: 'Arcanine', emoji: '🔥', nextId: null, reqLevel: null },

  // 13. Poliwag (3 fases)
  poliwag: { id: 'poliwag', dexId: 60, name: 'Poliwag', emoji: '🌀', nextId: 'poliwhirl', reqLevel: 20 },
  poliwhirl: { id: 'poliwhirl', dexId: 61, name: 'Poliwhirl', emoji: '🌀', nextId: 'poliwrath', reqLevel: 50, reqStone: 'water' },
  poliwrath: { id: 'poliwrath', dexId: 62, name: 'Poliwrath', emoji: '🥊', nextId: null, reqLevel: null },

  // 14. Abra (3 fases)
  abra: { id: 'abra', dexId: 63, name: 'Abra', emoji: '🔮', nextId: 'kadabra', reqLevel: 20 },
  kadabra: { id: 'kadabra', dexId: 64, name: 'Kadabra', emoji: '🥄', nextId: 'alakazam', reqLevel: 50, reqStone: 'mystic' },
  alakazam: { id: 'alakazam', dexId: 65, name: 'Alakazam', emoji: '✨', nextId: null, reqLevel: null },

  // 15. Machop (3 fases)
  machop: { id: 'machop', dexId: 66, name: 'Machop', emoji: '💪', nextId: 'machoke', reqLevel: 20 },
  machoke: { id: 'machoke', dexId: 67, name: 'Machoke', emoji: '💪', nextId: 'machamp', reqLevel: 50, reqStone: 'mystic' },
  machamp: { id: 'machamp', dexId: 68, name: 'Machamp', emoji: '🏆', nextId: null, reqLevel: null },

  // 16. Geodude (3 fases)
  geodude: { id: 'geodude', dexId: 74, name: 'Geodude', emoji: '🪨', nextId: 'graveler', reqLevel: 20 },
  graveler: { id: 'graveler', dexId: 75, name: 'Graveler', emoji: '🪨', nextId: 'golem', reqLevel: 50, reqStone: 'mystic' },
  golem: { id: 'golem', dexId: 76, name: 'Golem', emoji: '🌋', nextId: null, reqLevel: null },

  // 17. Gastly (3 fases)
  gastly: { id: 'gastly', dexId: 92, name: 'Gastly', emoji: '👻', nextId: 'haunter', reqLevel: 20 },
  haunter: { id: 'haunter', dexId: 93, name: 'Haunter', emoji: '👻', nextId: 'gengar', reqLevel: 50, reqStone: 'moon' },
  gengar: { id: 'gengar', dexId: 94, name: 'Gengar', emoji: '😈', nextId: null, reqLevel: null },

  // 18. Cubone (2 fases)
  cubone: { id: 'cubone', dexId: 104, name: 'Cubone', emoji: '🦴', nextId: 'marowak', reqLevel: 30 },
  marowak: { id: 'marowak', dexId: 105, name: 'Marowak', emoji: '🦴', nextId: null, reqLevel: null },

  // 19. Magikarp (2 fases)
  magikarp: { id: 'magikarp', dexId: 129, name: 'Magikarp', emoji: '🐟', nextId: 'gyarados', reqLevel: 30 },
  gyarados: { id: 'gyarados', dexId: 130, name: 'Gyarados', emoji: '🐉', nextId: null, reqLevel: null },

  // 20. Eevee y sus 8 evoluciones (2 fases)
  eevee: {
    id: 'eevee',
    dexId: 133,
    name: 'Eevee',
    emoji: '🦊',
    nextIds: ['vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon'],
    reqLevel: 30,
  },
  vaporeon: { id: 'vaporeon', dexId: 134, name: 'Vaporeon', emoji: '💧', nextId: null, reqLevel: null },
  jolteon: { id: 'jolteon', dexId: 135, name: 'Jolteon', emoji: '⚡', nextId: null, reqLevel: null },
  flareon: { id: 'flareon', dexId: 136, name: 'Flareon', emoji: '🔥', nextId: null, reqLevel: null },
  espeon: { id: 'espeon', dexId: 196, name: 'Espeon', emoji: '🔮', nextId: null, reqLevel: null },
  umbreon: { id: 'umbreon', dexId: 197, name: 'Umbreon', emoji: '🌙', nextId: null, reqLevel: null },
  leafeon: { id: 'leafeon', dexId: 470, name: 'Leafeon', emoji: '🍃', nextId: null, reqLevel: null },
  glaceon: { id: 'glaceon', dexId: 471, name: 'Glaceon', emoji: '❄️', nextId: null, reqLevel: null },
  sylveon: { id: 'sylveon', dexId: 700, name: 'Sylveon', emoji: '🎀', nextId: null, reqLevel: null },

  // 21. Dratini (3 fases)
  dratini: { id: 'dratini', dexId: 147, name: 'Dratini', emoji: '🐲', nextId: 'dragonair', reqLevel: 20 },
  dragonair: { id: 'dragonair', dexId: 148, name: 'Dragonair', emoji: '🐲', nextId: 'dragonite', reqLevel: 50, reqStone: 'mystic' },
  dragonite: { id: 'dragonite', dexId: 149, name: 'Dragonite', emoji: '🐉', nextId: null, reqLevel: null },
};

export const ALL_SPECIES_LIST = Object.values(SPECIES);

export function getSpriteUrl(dexId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${dexId}.gif`;
}

export function getFallbackSpriteUrl(dexId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexId}.png`;
}
