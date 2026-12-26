import { SPECIES, STARTER_IDS } from './species.js';
import { GYMS, computeFighterStats } from './gyms.js';

export const LEAGUE_TEAM_SIZE = 3;
export const ENEMY_PARTY_SIZE = 2;

export const LEADER_TEAM_IDS = {
  1: ['geodude', 'onix'],
  2: ['staryu', 'starmie'],
  3: ['voltorb', 'raichu'],
  4: ['tangela', 'vileplume'],
  5: ['muk', 'weezing'],
  6: ['mrmime', 'alakazam'],
  7: ['rapidash', 'arcanine'],
  8: ['dugtrio', 'rhydon'],
};

export const LEAGUE_STAGES = [
  {
    stage: 0,
    id: 'lorelei',
    title: 'Alto Mando · Lorelei',
    specialty: 'Hielo',
    trainerSprite: '/trainers/lorelei.webp',
    introQuote: '«Mis Pokémon helarán hasta tus estrategias.»',
    levels: [46, 48],
    team: ['jynx', 'lapras'],
  },
  {
    stage: 1,
    id: 'bruno',
    title: 'Alto Mando · Bruno',
    specialty: 'Lucha',
    trainerSprite: '/trainers/bruno.webp',
    introQuote: '«¡La disciplina física supera cualquier límite!»',
    levels: [48, 50],
    team: ['machamp', 'hitmonchan'],
  },
  {
    stage: 2,
    id: 'agatha',
    title: 'Alto Mando · Agatha',
    specialty: 'Fantasma',
    trainerSprite: '/trainers/agatha.webp',
    introQuote: '«Las sombras nunca perdonan un descuido.»',
    levels: [50, 52],
    team: ['arbok', 'gengar'],
  },
  {
    stage: 3,
    id: 'lance',
    title: 'Alto Mando · Lance',
    specialty: 'Dragón',
    trainerSprite: '/trainers/lance.webp',
    introQuote: '«¡Siente la furia de los dragones de Kanto!»',
    levels: [52, 54],
    team: ['gyarados', 'dragonite'],
  },
  {
    stage: 4,
    id: 'franco',
    title: 'Jefe Final · Franco',
    specialty: 'Orden / Élite',
    trainerSprite: '/trainers/champion.webp',
    introQuote: '«Todo está atado y bien atado para este combate.»',
    levels: [55, 58],
    team: ['charizard', 'mewtwo'],
    trophyOnlyInPokedex: true,
  },
];

export function getGymParty(gymId, fallbackSpeciesId = 'onix', level = 12) {
  const gym = GYMS.find((g) => g.id === gymId);
  const ids = LEADER_TEAM_IDS[gymId] || [gym?.leaderSpeciesId || fallbackSpeciesId, gym?.leaderSpeciesId || fallbackSpeciesId];
  return ids.slice(0, ENEMY_PARTY_SIZE).map((speciesId, idx) =>
    computeFighterStats({
      speciesId: SPECIES[speciesId] ? speciesId : fallbackSpeciesId,
      level: idx === 0 ? Math.max(1, level - 2) : level,
      isEnemy: true,
    })
  );
}

export function getLeagueStageConfig(stageIndex) {
  return LEAGUE_STAGES[stageIndex] || null;
}

export function buildLeagueEnemyParty(stageIndex) {
  const cfg = getLeagueStageConfig(stageIndex);
  if (!cfg) return [];

  // Compensación de PS frente a la nueva escala de Hiperrayo (135 de potencia)
  const stageHpMult = 1.12 + Math.max(0, Math.min(4, stageIndex)) * 0.04;

  return cfg.team.slice(0, ENEMY_PARTY_SIZE).map((speciesId, idx) => {
    const baseLevel = idx === 0 ? cfg.levels[0] : cfg.levels[1];
    const fighter = computeFighterStats({
      speciesId: SPECIES[speciesId] ? speciesId : 'dragonite',
      level: baseLevel,
      isEnemy: true,
    });
    const boostedHp = Math.round(fighter.maxHp * stageHpMult);
    return {
      ...fighter,
      maxHp: boostedHp,
      hp: boostedHp,
    };
  });
}

export function validateLeagueRoster(selectedSpeciesIds, releasedSpeciesSet) {
  if (!Array.isArray(selectedSpeciesIds) || selectedSpeciesIds.length !== LEAGUE_TEAM_SIZE) {
    return { ok: false, msg: 'Debes elegir exactamente 3 Pokémon para la Liga.' };
  }
  const unique = new Set(selectedSpeciesIds);
  if (unique.size !== LEAGUE_TEAM_SIZE) {
    return { ok: false, msg: 'No puedes llevar especies duplicadas en el equipo de la Liga.' };
  }
  for (const id of selectedSpeciesIds) {
    if (!SPECIES[id]) {
      return { ok: false, msg: `Especie no válida: ${id}` };
    }
    if (releasedSpeciesSet && !releasedSpeciesSet.has(id)) {
      return { ok: false, msg: `Solo puedes usar Pokémon ya enviados a la Pokédex (${SPECIES[id].name}).` };
    }
  }
  return { ok: true };
}

export function getEvolutionStageForLeague(speciesId) {
  const sp = SPECIES[speciesId];
  if (!sp) return 1;
  if (STARTER_IDS.includes(speciesId)) return 1;
  if (!sp.nextId && !sp.nextIds) return 3;
  return 2;
}

export function computeLeagueRewardPack(nextWinsCount, rotationIdx = 0) {
  const base = {
    exp: 1200,
    berries: 6,
    hygieneBoost: 40,
  };

  if (nextWinsCount === 1) {
    return {
      ...base,
      firstTimeUnlocks: {
        championTitle: true,
        exclusiveHabitat: 'league_summit',
        evolutionStones: 1,
      },
      rotatingReward: null,
      nextRotationIdx: rotationIdx,
    };
  }

  const useStones = rotationIdx % 2 === 0;
  return {
    ...base,
    firstTimeUnlocks: null,
    rotatingReward: useStones
      ? { type: 'evolution_stones', amount: 2 }
      : { type: 'rare_candies', amount: 2 },
    nextRotationIdx: (rotationIdx + 1) % 2,
  };
}
