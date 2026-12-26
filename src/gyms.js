import { SPECIES, STARTER_IDS } from './species.js';

export const WINS_PER_GYM = 10; // 9 entrenadores + 1 Líder

export const GYMS = [
  {
    id: 1,
    name: 'Gimnasio Plateada',
    city: 'Ciudad Plateada',
    leader: 'Brock',
    badgeName: 'Medalla Roca',
    badgeEmoji: '🪨',
    trainerLevel: [7, 10],
    leaderLevel: 12,
    trainers: ['Campista', 'Montañero', 'Joven'],
    pool: ['geodude', 'sandshrew', 'diglett', 'rhyhorn', 'kabuto', 'omanyte'],
    leaderSpeciesId: 'onix',
    rewardCoins: 200,
  },
  {
    id: 2,
    name: 'Gimnasio Celeste',
    city: 'Ciudad Celeste',
    leader: 'Misty',
    badgeName: 'Medalla Cascada',
    badgeEmoji: '💧',
    trainerLevel: [13, 17],
    leaderLevel: 19,
    trainers: ['Nadador', 'Nadadora', 'Pescador'],
    pool: ['staryu', 'goldeen', 'horsea', 'psyduck', 'poliwag', 'shellder', 'krabby'],
    leaderSpeciesId: 'starmie',
    rewardCoins: 300,
  },
  {
    id: 3,
    name: 'Gimnasio Carmín',
    city: 'Ciudad Carmín',
    leader: 'Lt. Surge',
    badgeName: 'Medalla Trueno',
    badgeEmoji: '⚡',
    trainerLevel: [19, 23],
    leaderLevel: 25,
    trainers: ['Marinero', 'Mecánico', 'Caballero'],
    pool: ['pikachu', 'voltorb', 'magnemite', 'electrode', 'magneton', 'electabuzz'],
    leaderSpeciesId: 'raichu',
    rewardCoins: 400,
  },
  {
    id: 4,
    name: 'Gimnasio Azulona',
    city: 'Ciudad Azulona',
    leader: 'Erika',
    badgeName: 'Medalla Arcoíris',
    badgeEmoji: '🌺',
    trainerLevel: [24, 28],
    leaderLevel: 30,
    trainers: ['Chica', 'Bella', 'Dominguera'],
    pool: ['oddish', 'gloom', 'bellsprout', 'weepinbell', 'tangela', 'exeggcute', 'ivysaur'],
    leaderSpeciesId: 'vileplume',
    rewardCoins: 500,
  },
  {
    id: 5,
    name: 'Gimnasio Fucsia',
    city: 'Ciudad Fucsia',
    leader: 'Koga',
    badgeName: 'Medalla Alma',
    badgeEmoji: '💜',
    trainerLevel: [29, 33],
    leaderLevel: 35,
    trainers: ['Malabarista', 'Domador', 'Ninja'],
    pool: ['koffing', 'grimer', 'ekans', 'arbok', 'golbat', 'muk', 'venomoth', 'nidorino'],
    leaderSpeciesId: 'weezing',
    rewardCoins: 650,
  },
  {
    id: 6,
    name: 'Gimnasio Azafrán',
    city: 'Ciudad Azafrán',
    leader: 'Sabrina',
    badgeName: 'Medalla Pantano',
    badgeEmoji: '🔮',
    trainerLevel: [34, 38],
    leaderLevel: 40,
    trainers: ['Médium', 'Exorcista', 'Sabio'],
    pool: ['abra', 'kadabra', 'drowzee', 'hypno', 'mrmime', 'slowbro', 'haunter'],
    leaderSpeciesId: 'alakazam',
    rewardCoins: 800,
  },
  {
    id: 7,
    name: 'Gimnasio Canela',
    city: 'Isla Canela',
    leader: 'Blaine',
    badgeName: 'Medalla Volcán',
    badgeEmoji: '🔥',
    trainerLevel: [39, 43],
    leaderLevel: 45,
    trainers: ['Ladrón', 'Supernecio', 'Científico'],
    pool: ['growlithe', 'vulpix', 'ponyta', 'rapidash', 'ninetales', 'magmar', 'flareon', 'charmeleon'],
    leaderSpeciesId: 'arcanine',
    rewardCoins: 1000,
    trophyId: 'mewtwo',
  },
  {
    id: 8,
    name: 'Gimnasio Verde',
    city: 'Ciudad Verde',
    leader: 'Giovanni',
    badgeName: 'Medalla Tierra',
    badgeEmoji: '🌍',
    trainerLevel: [44, 48],
    leaderLevel: 50,
    trainers: ['Entrenador Guay', 'Karateka', 'Domador'],
    pool: ['rhyhorn', 'dugtrio', 'sandslash', 'marowak', 'nidoqueen', 'nidoking', 'machamp', 'golem'],
    leaderSpeciesId: 'rhydon',
    rewardCoins: 1500,
    trophyId: 'mew',
  },
];

const SPECIAL_MOVE_BY_TYPE = {
  fire: { name: 'Lanzallamas', emoji: '🔥' },
  water: { name: 'Hidropulso', emoji: '💧' },
  grass: { name: 'Hoja Afilada', emoji: '🍃' },
  electric: { name: 'Rayo', emoji: '⚡' },
  psychic: { name: 'Psíquico', emoji: '🔮' },
  ghost: { name: 'Bola Sombra', emoji: '👻' },
  fighting: { name: 'Golpe Karate', emoji: '🥊' },
  rock: { name: 'Avalancha', emoji: '🪨' },
  ground: { name: 'Terremoto', emoji: '🌍' },
  poison: { name: 'Bomba Lodo', emoji: '☠️' },
  bug: { name: 'Tijera X', emoji: '🪲' },
  ice: { name: 'Rayo Hielo', emoji: '❄️' },
  dragon: { name: 'Furia Dragón', emoji: '🐉' },
  normal: { name: 'Golpe Cuerpo', emoji: '💥' },
};

export function getEvolutionStage(speciesId) {
  const sp = SPECIES[speciesId];
  if (!sp) return 1;
  if (STARTER_IDS.includes(speciesId)) return 1;
  if (!sp.nextId && !sp.nextIds) return 3;
  return 2;
}

export function buildMovesForSpecies(speciesId, level) {
  const sp = SPECIES[speciesId] || SPECIES.bulbasaur;
  const spec = SPECIAL_MOVE_BY_TYPE[sp.type] || SPECIAL_MOVE_BY_TYPE.normal;
  const isHyperBeam = level >= 20;

  return [
    {
      id: 'quick',
      name: 'Placaje',
      emoji: '💨',
      kind: 'damage',
      tier: 1,
      power: 35,
      accuracy: 100,
      maxPp: 20,
      pp: 20,
      desc: 'Base segura (1x)',
    },
    {
      id: 'signature',
      name: spec.name,
      emoji: spec.emoji,
      kind: 'damage',
      tier: 2,
      power: 72,
      accuracy: 95,
      maxPp: 10,
      pp: 10,
      desc: 'Ataque elemental (~2x)',
    },
    {
      id: 'boost',
      name: 'Foco Energía',
      emoji: '🛡️',
      kind: 'boost',
      tier: 0,
      power: 0,
      accuracy: 100,
      maxPp: 6,
      pp: 6,
      desc: '+Ataque y +Defensa',
    },
    {
      id: 'ultimate',
      name: isHyperBeam ? 'Hiperrayo' : 'Golpe Crítico',
      emoji: '⭐',
      kind: 'damage',
      tier: 3,
      power: isHyperBeam ? 135 : 105,
      accuracy: 78,
      maxPp: 3,
      pp: 3,
      desc: isHyperBeam ? 'Devastador (78% prec.)' : 'Gran daño (78% prec.)',
    },
  ];
}

export function computeFighterStats({
  speciesId,
  level,
  personalityId = null,
  hunger = 100,
  friendship = 100,
  hygiene = 100,
  isEnemy = false,
}) {
  const stage = getEvolutionStage(speciesId);
  const stageMult = stage === 1 ? 1.0 : stage === 2 ? 1.14 : 1.28;

  // Bonificador por cuidados del Tamagotchi (solo jugador)
  let careMult = 1.0;
  let critChance = 0.08;
  if (!isEnemy) {
    if (hunger < 40) careMult -= 0.08;
    if (hygiene < 40) careMult -= 0.06;
    if (friendship >= 90) {
      careMult += 0.08;
      critChance = 0.18;
    } else if (friendship >= 70) {
      critChance = 0.12;
    }
  }

  let maxHp = Math.round((36 + level * 4.4) * stageMult);
  let atk = Math.round((12 + level * 2.1) * stageMult * careMult);
  let def = Math.round((10 + level * 1.8) * stageMult * careMult);
  let spd = Math.round((10 + level * 1.9) * stageMult);

  if (personalityId === 'dormilon') maxHp = Math.round(maxHp * 1.12);
  if (personalityId === 'energico') spd = Math.round(spd * 1.15);
  if (personalityId === 'alegre') atk = Math.round(atk * 1.06);
  if (personalityId === 'gloton') def = Math.round(def * 1.08);
  if (personalityId === 'curioso') critChance += 0.06;

  // Ligero ajuste para que los enemigos sean justos y tácticos
  if (isEnemy) {
    maxHp = Math.round(maxHp * 0.92);
    atk = Math.round(atk * 0.9);
  }

  return {
    speciesId,
    level,
    maxHp,
    hp: maxHp,
    atk,
    def,
    spd,
    atkStage: 0,
    defStage: 0,
    critChance,
    moves: buildMovesForSpecies(speciesId, level),
  };
}

export function createGymEncounter(gymId, currentWins) {
  const gym = GYMS.find((g) => g.id === gymId);
  if (!gym) return null;

  const isLeader = currentWins >= WINS_PER_GYM - 1;
  if (isLeader) {
    return {
      gym,
      isLeader: true,
      trainerTitle: `Líder ${gym.leader}`,
      enemy: computeFighterStats({
        speciesId: gym.leaderSpeciesId,
        level: gym.leaderLevel,
        isEnemy: true,
      }),
    };
  }

  const [minL, maxL] = gym.trainerLevel;
  const level = Math.floor(Math.random() * (maxL - minL + 1)) + minL;
  const speciesId = gym.pool[Math.floor(Math.random() * gym.pool.length)];
  const trainerTitle = gym.trainers[Math.floor(Math.random() * gym.trainers.length)];

  return {
    gym,
    isLeader: false,
    trainerTitle,
    enemy: computeFighterStats({
      speciesId,
      level,
      isEnemy: true,
    }),
  };
}

export function calculateDamage(attacker, defender, move) {
  const accuracy = Number(move.accuracy ?? 100);
  if (accuracy <= 0) {
    return { hit: false, damage: 0, crit: false };
  }
  if (accuracy < 100) {
    const hitRoll = Math.random() * 100;
    if (hitRoll > accuracy) {
      return { hit: false, damage: 0, crit: false };
    }
  }

  const atkMult = 1 + (attacker.atkStage || 0) * 0.18;
  const defMult = 1 + (defender.defStage || 0) * 0.18;
  const effectiveAtk = Math.max(1, attacker.atk * atkMult);
  const effectiveDef = Math.max(10, defender.def * defMult);

  // Evita que un crítico rompa la jerarquía de potencia en ataques básicos o definitivos
  const crit =
    move.tier !== 1 &&
    move.tier !== 3 &&
    Math.random() < (attacker.critChance || 0) * 0.6;
  const critMult = crit ? 1.22 : 1;

  // Varianza estrecha por tier para que Placaje < Elemental < Hiperrayo
  const variance = 0.94 + Math.random() * 0.12;
  const ratio = effectiveAtk / effectiveDef;
  const raw = ((move.power * ratio) / 2.65) * variance * critMult;

  return {
    hit: true,
    damage: Math.max(4, Math.round(raw)),
    crit,
  };
}
