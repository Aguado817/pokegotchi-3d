export const STONES = {
  fire: { id: 'fire', name: 'Piedra Fuego', emoji: '🔥' },
  water: { id: 'water', name: 'Piedra Agua', emoji: '💧' },
  leaf: { id: 'leaf', name: 'Piedra Hoja', emoji: '🍃' },
  thunder: { id: 'thunder', name: 'Piedra Trueno', emoji: '⚡' },
  moon: { id: 'moon', name: 'Piedra Lunar', emoji: '🌙' },
  mystic: { id: 'mystic', name: 'Piedra Mística', emoji: '💎' },
};

export const ALL_STONES_LIST = Object.values(STONES);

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
  // 1. Bulbasaur
  bulbasaur: { id: 'bulbasaur', dexId: 1, name: 'Bulbasaur', emoji: '🌿', nextId: 'ivysaur', reqAgeHours: 8 },
  ivysaur: { id: 'ivysaur', dexId: 2, name: 'Ivysaur', emoji: '🌿', nextId: 'venusaur', reqAgeHours: 18, reqStone: 'leaf' },
  venusaur: { id: 'venusaur', dexId: 3, name: 'Venusaur', emoji: '🌺', nextId: null, reqAgeHours: null },

  // 2. Charmander
  charmander: { id: 'charmander', dexId: 4, name: 'Charmander', emoji: '🔥', nextId: 'charmeleon', reqAgeHours: 8 },
  charmeleon: { id: 'charmeleon', dexId: 5, name: 'Charmeleon', emoji: '🔥', nextId: 'charizard', reqAgeHours: 18, reqStone: 'fire' },
  charizard: { id: 'charizard', dexId: 6, name: 'Charizard', emoji: '🐉', nextId: null, reqAgeHours: null },

  // 3. Squirtle
  squirtle: { id: 'squirtle', dexId: 7, name: 'Squirtle', emoji: '💧', nextId: 'wartortle', reqAgeHours: 8 },
  wartortle: { id: 'wartortle', dexId: 8, name: 'Wartortle', emoji: '💧', nextId: 'blastoise', reqAgeHours: 18, reqStone: 'water' },
  blastoise: { id: 'blastoise', dexId: 9, name: 'Blastoise', emoji: '🐢', nextId: null, reqAgeHours: null },

  // 4. Caterpie
  caterpie: { id: 'caterpie', dexId: 10, name: 'Caterpie', emoji: '🐛', nextId: 'metapod', reqAgeHours: 4 },
  metapod: { id: 'metapod', dexId: 11, name: 'Metapod', emoji: '🟢', nextId: 'butterfree', reqAgeHours: 10, reqStone: 'leaf' },
  butterfree: { id: 'butterfree', dexId: 12, name: 'Butterfree', emoji: '🦋', nextId: null, reqAgeHours: null },

  // 5. Pidgey
  pidgey: { id: 'pidgey', dexId: 16, name: 'Pidgey', emoji: '🐦', nextId: 'pidgeotto', reqAgeHours: 6 },
  pidgeotto: { id: 'pidgeotto', dexId: 17, name: 'Pidgeotto', emoji: '🦅', nextId: 'pidgeot', reqAgeHours: 16, reqStone: 'moon' },
  pidgeot: { id: 'pidgeot', dexId: 18, name: 'Pidgeot', emoji: '🦅', nextId: null, reqAgeHours: null },

  // 6. Pikachu (evoluciona a Raichu directamente, sin piedra)
  pichu: { id: 'pichu', dexId: 172, name: 'Pichu', emoji: '⚡', nextId: 'pikachu', reqAgeHours: 8 },
  pikachu: { id: 'pikachu', dexId: 25, name: 'Pikachu', emoji: '⚡', nextId: 'raichu', reqAgeHours: 18 },
  raichu: { id: 'raichu', dexId: 26, name: 'Raichu', emoji: '⚡', nextId: null, reqAgeHours: null },

  // 7. Nidoran♂
  nidoranm: { id: 'nidoranm', dexId: 32, name: 'Nidoran♂', emoji: '🟣', nextId: 'nidorino', reqAgeHours: 8 },
  nidorino: { id: 'nidorino', dexId: 33, name: 'Nidorino', emoji: '🟣', nextId: 'nidoking', reqAgeHours: 18, reqStone: 'moon' },
  nidoking: { id: 'nidoking', dexId: 34, name: 'Nidoking', emoji: '👑', nextId: null, reqAgeHours: null },

  // 8. Vulpix (2 fases)
  vulpix: { id: 'vulpix', dexId: 37, name: 'Vulpix', emoji: '🦊', nextId: 'ninetales', reqAgeHours: 14 },
  ninetales: { id: 'ninetales', dexId: 38, name: 'Ninetales', emoji: '🔥', nextId: null, reqAgeHours: null },

  // 9. Jigglypuff (2 fases)
  jigglypuff: { id: 'jigglypuff', dexId: 39, name: 'Jigglypuff', emoji: '🎤', nextId: 'wigglytuff', reqAgeHours: 12 },
  wigglytuff: { id: 'wigglytuff', dexId: 40, name: 'Wigglytuff', emoji: '🎀', nextId: null, reqAgeHours: null },

  // 10. Meowth (2 fases)
  meowth: { id: 'meowth', dexId: 52, name: 'Meowth', emoji: '🪙', nextId: 'persian', reqAgeHours: 12 },
  persian: { id: 'persian', dexId: 53, name: 'Persian', emoji: '🐱', nextId: null, reqAgeHours: null },

  // 11. Psyduck (2 fases)
  psyduck: { id: 'psyduck', dexId: 54, name: 'Psyduck', emoji: '🦆', nextId: 'golduck', reqAgeHours: 14 },
  golduck: { id: 'golduck', dexId: 55, name: 'Golduck', emoji: '💧', nextId: null, reqAgeHours: null },

  // 12. Growlithe (2 fases)
  growlithe: { id: 'growlithe', dexId: 58, name: 'Growlithe', emoji: '🐶', nextId: 'arcanine', reqAgeHours: 16 },
  arcanine: { id: 'arcanine', dexId: 59, name: 'Arcanine', emoji: '🔥', nextId: null, reqAgeHours: null },

  // 13. Poliwag
  poliwag: { id: 'poliwag', dexId: 60, name: 'Poliwag', emoji: '🌀', nextId: 'poliwhirl', reqAgeHours: 8 },
  poliwhirl: { id: 'poliwhirl', dexId: 61, name: 'Poliwhirl', emoji: '🌀', nextId: 'poliwrath', reqAgeHours: 18, reqStone: 'water' },
  poliwrath: { id: 'poliwrath', dexId: 62, name: 'Poliwrath', emoji: '🥊', nextId: null, reqAgeHours: null },

  // 14. Abra
  abra: { id: 'abra', dexId: 63, name: 'Abra', emoji: '🔮', nextId: 'kadabra', reqAgeHours: 8 },
  kadabra: { id: 'kadabra', dexId: 64, name: 'Kadabra', emoji: '🥄', nextId: 'alakazam', reqAgeHours: 18, reqStone: 'mystic' },
  alakazam: { id: 'alakazam', dexId: 65, name: 'Alakazam', emoji: '✨', nextId: null, reqAgeHours: null },

  // 15. Machop
  machop: { id: 'machop', dexId: 66, name: 'Machop', emoji: '💪', nextId: 'machoke', reqAgeHours: 8 },
  machoke: { id: 'machoke', dexId: 67, name: 'Machoke', emoji: '💪', nextId: 'machamp', reqAgeHours: 18, reqStone: 'mystic' },
  machamp: { id: 'machamp', dexId: 68, name: 'Machamp', emoji: '🏆', nextId: null, reqAgeHours: null },

  // 16. Geodude
  geodude: { id: 'geodude', dexId: 74, name: 'Geodude', emoji: '🪨', nextId: 'graveler', reqAgeHours: 8 },
  graveler: { id: 'graveler', dexId: 75, name: 'Graveler', emoji: '🪨', nextId: 'golem', reqAgeHours: 18, reqStone: 'mystic' },
  golem: { id: 'golem', dexId: 76, name: 'Golem', emoji: '🌋', nextId: null, reqAgeHours: null },

  // 17. Gastly
  gastly: { id: 'gastly', dexId: 92, name: 'Gastly', emoji: '👻', nextId: 'haunter', reqAgeHours: 8 },
  haunter: { id: 'haunter', dexId: 93, name: 'Haunter', emoji: '👻', nextId: 'gengar', reqAgeHours: 18, reqStone: 'moon' },
  gengar: { id: 'gengar', dexId: 94, name: 'Gengar', emoji: '😈', nextId: null, reqAgeHours: null },

  // 18. Cubone (2 fases)
  cubone: { id: 'cubone', dexId: 104, name: 'Cubone', emoji: '🦴', nextId: 'marowak', reqAgeHours: 14 },
  marowak: { id: 'marowak', dexId: 105, name: 'Marowak', emoji: '🦴', nextId: null, reqAgeHours: null },

  // 19. Magikarp (2 fases)
  magikarp: { id: 'magikarp', dexId: 129, name: 'Magikarp', emoji: '🐟', nextId: 'gyarados', reqAgeHours: 18 },
  gyarados: { id: 'gyarados', dexId: 130, name: 'Gyarados', emoji: '🐉', nextId: null, reqAgeHours: null },

  // 20. Eevee y sus 8 evoluciones
  eevee: {
    id: 'eevee',
    dexId: 133,
    name: 'Eevee',
    emoji: '🦊',
    nextIds: ['vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon'],
    reqAgeHours: 14,
  },
  vaporeon: { id: 'vaporeon', dexId: 134, name: 'Vaporeon', emoji: '💧', nextId: null, reqAgeHours: null },
  jolteon: { id: 'jolteon', dexId: 135, name: 'Jolteon', emoji: '⚡', nextId: null, reqAgeHours: null },
  flareon: { id: 'flareon', dexId: 136, name: 'Flareon', emoji: '🔥', nextId: null, reqAgeHours: null },
  espeon: { id: 'espeon', dexId: 196, name: 'Espeon', emoji: '🔮', nextId: null, reqAgeHours: null },
  umbreon: { id: 'umbreon', dexId: 197, name: 'Umbreon', emoji: '🌙', nextId: null, reqAgeHours: null },
  leafeon: { id: 'leafeon', dexId: 470, name: 'Leafeon', emoji: '🍃', nextId: null, reqAgeHours: null },
  glaceon: { id: 'glaceon', dexId: 471, name: 'Glaceon', emoji: '❄️', nextId: null, reqAgeHours: null },
  sylveon: { id: 'sylveon', dexId: 700, name: 'Sylveon', emoji: '🎀', nextId: null, reqAgeHours: null },

  // 21. Dratini
  dratini: { id: 'dratini', dexId: 147, name: 'Dratini', emoji: '🐲', nextId: 'dragonair', reqAgeHours: 10 },
  dragonair: { id: 'dragonair', dexId: 148, name: 'Dragonair', emoji: '🐲', nextId: 'dragonite', reqAgeHours: 22, reqStone: 'mystic' },
  dragonite: { id: 'dragonite', dexId: 149, name: 'Dragonite', emoji: '🐉', nextId: null, reqAgeHours: null },
};

export const ALL_SPECIES_LIST = Object.values(SPECIES);

export function getSpriteUrl(dexId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${dexId}.gif`;
}

export function getFallbackSpriteUrl(dexId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dexId}.png`;
}