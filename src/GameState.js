import {
  SPECIES,
  STARTER_IDS,
  STONES,
  ALL_STONES_LIST,
  STONE_PRICE,
  SHOP_ITEMS,
  HABITATS,
  PERSONALITIES,
  ALL_PERSONALITIES_LIST,
  TROPHY_RULES,
} from './species.js';
import { loadCloudSave, upsertCloudSave } from './cloudSave.js';

const STORAGE_KEY = 'pokegotchi_save_v3';
const OVERWRITE_BACKUP_KEY = 'pokegotchi_before_cloud_load_v1';
export const MAX_EXPLORES_PER_DAY = 5;
export const MAX_EGG_EXPLORES_PER_DAY = 3;
export const MAX_POKE_EXPLORES_PER_DAY = 5;
export const EGG_PASSIVE_PROGRESS_PER_HOUR = 25; // 100% en 4 horas
export const EGG_PET_PROGRESS = 20;
export const EGG_EXPLORE_PROGRESS = 10;
export const EGG_PET_COOLDOWN_MS = 6 * 60 * 1000;
export const EGG_EXPLORE_COOLDOWN_MS = 15 * 60 * 1000;
export const POKE_EXPLORE_COOLDOWN_MS = 10 * 60 * 1000;
export const INITIAL_CARE_STOCK = 5;
export const CARE_PACK_QTY = 5;
export const CARE_PACK_PRICE = 40;
export const MAX_LEVEL = 50;
export const MIN_FAREWELL_LEVEL = 30;
export const SHINY_LEGENDARY_IDS = ['articuno', 'zapdos', 'moltres', 'mewtwo', 'mew'];
const CARE_REWARD_COOLDOWN_MS = 15000;

const BASIC_CARE_SHOP_ITEMS = [
  {
    id: 'berry_pack',
    name: 'Pack de Bayas (x5)',
    emoji: '🫐',
    price: CARE_PACK_PRICE,
    desc: `+${CARE_PACK_QTY} Bayas básicas · Tienes x${INITIAL_CARE_STOCK}`,
    packQty: CARE_PACK_QTY,
  },
  {
    id: 'soap_pack',
    name: 'Kit de Limpieza (x5)',
    emoji: '🫧',
    price: CARE_PACK_PRICE,
    desc: `+${CARE_PACK_QTY} Jabones · Tienes x${INITIAL_CARE_STOCK}`,
    packQty: CARE_PACK_QTY,
  },
];

for (let i = BASIC_CARE_SHOP_ITEMS.length - 1; i >= 0; i--) {
  const careItem = BASIC_CARE_SHOP_ITEMS[i];
  if (!SHOP_ITEMS.some((it) => it.id === careItem.id)) {
    SHOP_ITEMS.unshift(careItem);
  }
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatRemainingTime(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min <= 0) return `${sec}s`;
  if (sec === 0) return `${min}m`;
  return `${min}m ${sec}s`;
}

function normalizeStock(val, fallback = INITIAL_CARE_STOCK) {
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return Math.max(0, Math.floor(val));
  }
  return fallback;
}

function createEmptyStones() {
  return {
    fire: 0,
    water: 0,
    leaf: 0,
    thunder: 0,
    moon: 0,
    mystic: 0,
  };
}

function createEmptyFarewellsByType() {
  return {
    fire: 0,
    water: 0,
    electric: 0,
  };
}

function createEmptyLeagueRewards() {
  return {
    berries: 0,
    evolutionStones: 0,
    rareCandies: 0,
    championTitle: false,
    unlockedHabitats: [],
  };
}

function pickRandomPersonalityId() {
  const chosen = ALL_PERSONALITIES_LIST[Math.floor(Math.random() * ALL_PERSONALITIES_LIST.length)];
  return chosen.id;
}

function migrateLegacySpeciesId(id) {
  if (id === 'pichu') return 'pikachu';
  if (['espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon'].includes(id)) return 'eevee';
  return id;
}

function matchesIncenseType(species, incenseType) {
  if (!species || !incenseType) return true;
  if (incenseType === 'water') return species.type === 'water' || species.type === 'ice';
  return species.type === incenseType;
}

function getBaseStarterId(speciesId) {
  if (STARTER_IDS.includes(speciesId)) return speciesId;
  let current = speciesId;
  for (let step = 0; step < 3; step++) {
    const parent = Object.values(SPECIES).find(
      (sp) => sp.nextId === current || (Array.isArray(sp.nextIds) && sp.nextIds.includes(current))
    );
    if (!parent) break;
    current = parent.id;
    if (STARTER_IDS.includes(current)) return current;
  }
  return STARTER_IDS.includes(current) ? current : null;
}

export class GameState {
  constructor() {
    this.cloudUserId = null;
    this.cloudSyncTimer = null;
    this.onCloudSync = null;
    this.onStateChange = null;
    this.careCooldowns = { pet: 0, feed: 0, clean: 0 };
    this.lastDeathEvent = null;
    this.hadLocalSave = false;

    this.data = this.load();
    this.applyElapsedTime();
    this.syncCareShopDescriptions();
  }

  createNewEggData(existing = null) {
    const pokedex = existing?.pokedex ?? [];
    const completedFinals = existing?.completedFinals ?? [];
    const shinyPokedex = Array.isArray(existing?.shinyPokedex)
      ? [...new Set(existing.shinyPokedex.map(migrateLegacySpeciesId).filter((id) => Boolean(SPECIES[id])))]
      : [];
    const shinyCompletedFinals = Array.isArray(existing?.shinyCompletedFinals)
      ? [...new Set(existing.shinyCompletedFinals.map(migrateLegacySpeciesId).filter((id) => Boolean(SPECIES[id])))]
      : [];
    const releasedSpecies = Array.isArray(existing?.releasedSpecies)
      ? [...new Set(existing.releasedSpecies.map(migrateLegacySpeciesId).filter((id) => Boolean(SPECIES[id])))]
      : [];
    const stones = { ...createEmptyStones(), ...(existing?.stones ?? {}) };
    const farewellsByType = { ...createEmptyFarewellsByType(), ...(existing?.farewellsByType ?? {}) };
    const badges = Array.isArray(existing?.badges) ? [...new Set(existing.badges)] : [];
    const gymProgress =
      existing?.gymProgress && typeof existing.gymProgress === 'object'
        ? { ...existing.gymProgress }
        : {};
    let deadStarters = Array.isArray(existing?.deadStarters)
      ? [...new Set(existing.deadStarters.filter((id) => STARTER_IDS.includes(id)))]
      : [];
    const coins = Number(existing?.coins) || 0;
    const berries = normalizeStock(existing?.berries, INITIAL_CARE_STOCK);
    const soaps = normalizeStock(existing?.soaps, INITIAL_CARE_STOCK);
    const unlockedHabitats =
      Array.isArray(existing?.unlockedHabitats) && existing.unlockedHabitats.length > 0
        ? [...new Set(['meadow', ...existing.unlockedHabitats])]
        : ['meadow'];
    const activeHabitat = HABITATS[existing?.activeHabitat] ? existing.activeHabitat : 'meadow';

    const leagueWins = Math.max(0, Math.floor(Number(existing?.leagueWins) || 0));
    const leagueRunActive = Boolean(existing?.leagueRunActive);
    const leagueStage = leagueRunActive
      ? Math.max(0, Math.min(4, Math.floor(Number(existing?.leagueStage) || 0)))
      : 0;
    const leagueTeam = leagueRunActive && Array.isArray(existing?.leagueTeam) ? existing.leagueTeam : [];
    const leagueRotationIdx = Math.max(0, Math.floor(Number(existing?.leagueRotationIdx) || 0)) % 2;
    const leagueRewards = {
      ...createEmptyLeagueRewards(),
      ...(existing?.leagueRewards && typeof existing.leagueRewards === 'object'
        ? existing.leagueRewards
        : {}),
    };

    const today = getTodayKey();
    const sameDay = existing?.exploreDate === today;
    const legacyUsed = sameDay ? Math.max(0, Number(existing?.exploresUsedToday) || 0) : 0;
    const eggExploresUsedToday = sameDay
      ? typeof existing?.eggExploresUsedToday === 'number'
        ? Math.max(0, Math.min(MAX_EGG_EXPLORES_PER_DAY, Math.floor(existing.eggExploresUsedToday)))
        : existing?.isEgg
          ? Math.min(MAX_EGG_EXPLORES_PER_DAY, legacyUsed)
          : 0
      : 0;
    const pokeExploresUsedToday = sameDay
      ? typeof existing?.pokeExploresUsedToday === 'number'
        ? Math.max(0, Math.min(MAX_POKE_EXPLORES_PER_DAY, Math.floor(existing.pokeExploresUsedToday)))
        : existing?.isEgg
          ? 0
          : Math.min(MAX_POKE_EXPLORES_PER_DAY, legacyUsed)
      : 0;
    const lastExploreAt = Math.max(0, Number(existing?.lastExploreAt) || 0);

    const aliveStarters = STARTER_IDS.filter((id) => !deadStarters.includes(id));
    const hasAllOtherStarters =
      aliveStarters.length === 0 || aliveStarters.every((id) => pokedex.includes(id));

    if (hasAllOtherStarters) {
      deadStarters = [];
    }

    let normalBasePool = deadStarters.length > 0 ? aliveStarters : STARTER_IDS;
    const legendaryShinyPool = SHINY_LEGENDARY_IDS.filter((id) => Boolean(SPECIES[id]));
    let shinyBasePool = [...new Set([...normalBasePool, ...legendaryShinyPool])];

    const incense = ['fire', 'water', 'electric'].includes(existing?.activeIncense)
      ? existing.activeIncense
      : null;

    if (incense) {
      const filteredNormal = normalBasePool.filter((id) => matchesIncenseType(SPECIES[id], incense));
      if (filteredNormal.length > 0) normalBasePool = filteredNormal;
      const filteredShiny = shinyBasePool.filter((id) => matchesIncenseType(SPECIES[id], incense));
      if (filteredShiny.length > 0) shinyBasePool = filteredShiny;
    }

    const canBreedShiny = badges.length >= 8;
    const unseenNormal = normalBasePool.filter((id) => !pokedex.includes(id));
    const unseenShiny = canBreedShiny ? shinyBasePool.filter((id) => !shinyPokedex.includes(id)) : [];

    let isShiny = false;
    let pool = normalBasePool;

    if (!canBreedShiny) {
      pool = unseenNormal.length > 0 ? unseenNormal : normalBasePool;
    } else {
      const wantShiny = Math.random() < 0.5;
      if (wantShiny && unseenShiny.length > 0) {
        isShiny = true;
        pool = unseenShiny;
      } else if (!wantShiny && unseenNormal.length > 0) {
        isShiny = false;
        pool = unseenNormal;
      } else if (unseenShiny.length > 0) {
        isShiny = true;
        pool = unseenShiny;
      } else if (unseenNormal.length > 0) {
        isShiny = false;
        pool = unseenNormal;
      } else {
        isShiny = wantShiny;
        pool = isShiny ? shinyBasePool : normalBasePool;
      }
    }

    const chosenStarter = pool[Math.floor(Math.random() * pool.length)];

    return {
      isEgg: true,
      eggProgress: 0,
      speciesId: chosenStarter,
      isShiny,
      personalityId: pickRandomPersonalityId(),
      level: 1,
      exp: 0,
      ageHours: 0,
      hunger: 80,
      friendship: 50,
      energy: 90,
      hygiene: 95,
      isSleeping: false,
      coins,
      berries,
      soaps,
      activeIncense: null,
      farewellsByType,
      releasedSpecies,
      badges,
      gymProgress,
      deadStarters,
      unlockedHabitats,
      activeHabitat,
      pokedex,
      completedFinals,
      shinyPokedex,
      shinyCompletedFinals,
      stones,
      leagueWins,
      leagueStage,
      leagueRunActive,
      leagueTeam,
      leagueRotationIdx,
      leagueRewards,
      exploreDate: today,
      exploresUsedToday: eggExploresUsedToday,
      eggExploresUsedToday,
      pokeExploresUsedToday,
      lastEggPetAt: 0,
      lastExploreAt,
      lastUpdated: Date.now(),
    };
  }

  normalizeData(parsed) {
    const base = this.createNewEggData(parsed);
    const merged = { ...base, ...parsed };
    merged.stones = { ...createEmptyStones(), ...(parsed?.stones ?? {}) };
    merged.farewellsByType = {
      ...createEmptyFarewellsByType(),
      ...(parsed?.farewellsByType ?? {}),
    };
    merged.badges = Array.isArray(parsed?.badges)
      ? [...new Set(parsed.badges.filter((n) => Number.isInteger(n) && n >= 1 && n <= 8))]
      : [];
    merged.gymProgress =
      parsed?.gymProgress && typeof parsed.gymProgress === 'object'
        ? { ...parsed.gymProgress }
        : {};
    merged.deadStarters = Array.isArray(parsed?.deadStarters)
      ? [...new Set(parsed.deadStarters.filter((id) => STARTER_IDS.includes(id)))]
      : [];
    merged.activeIncense = ['fire', 'water', 'electric'].includes(parsed?.activeIncense)
      ? parsed.activeIncense
      : null;

    const rawDex = Array.isArray(parsed?.pokedex) ? parsed.pokedex.map(migrateLegacySpeciesId) : [];
    merged.pokedex = [...new Set(rawDex.filter((id) => Boolean(SPECIES[id])))];

    const rawFinals = Array.isArray(parsed?.completedFinals)
      ? parsed.completedFinals.map(migrateLegacySpeciesId)
      : [];
    merged.completedFinals = [...new Set(rawFinals.filter((id) => Boolean(SPECIES[id])))];

    const rawShinyDex = Array.isArray(parsed?.shinyPokedex)
      ? parsed.shinyPokedex.map(migrateLegacySpeciesId)
      : [];
    merged.shinyPokedex = [...new Set(rawShinyDex.filter((id) => Boolean(SPECIES[id])))];

    const rawShinyFinals = Array.isArray(parsed?.shinyCompletedFinals)
      ? parsed.shinyCompletedFinals.map(migrateLegacySpeciesId)
      : [];
    merged.shinyCompletedFinals = [...new Set(rawShinyFinals.filter((id) => Boolean(SPECIES[id])))];

    merged.isShiny = Boolean(parsed?.isShiny);

    const rawReleased = Array.isArray(parsed?.releasedSpecies)
      ? parsed.releasedSpecies.map(migrateLegacySpeciesId)
      : merged.completedFinals;
    merged.releasedSpecies = [...new Set(rawReleased.filter((id) => Boolean(SPECIES[id])))];

    merged.leagueWins = Math.max(base.leagueWins, Math.floor(Number(parsed?.leagueWins) || 0));
    merged.leagueRunActive = Boolean(parsed?.leagueRunActive);
    merged.leagueStage = merged.leagueRunActive
      ? Math.max(0, Math.min(4, Math.floor(Number(parsed?.leagueStage) || 0)))
      : 0;
    merged.leagueTeam =
      merged.leagueRunActive && Array.isArray(parsed?.leagueTeam)
        ? parsed.leagueTeam
            .filter((m) => m && SPECIES[m.speciesId])
            .slice(0, 3)
            .map((m) => {
              const maxHp = Math.max(1, Math.floor(Number(m.maxHp) || 180));
              const hp = Math.max(0, Math.min(maxHp, Math.floor(Number(m.hp) ?? maxHp)));
              return {
                speciesId: m.speciesId,
                level: Math.max(1, Math.floor(Number(m.level) || 50)),
                maxHp,
                hp,
                fainted: Boolean(m.fainted || hp <= 0),
              };
            })
        : [];
    merged.leagueRotationIdx = Math.max(0, Math.floor(Number(parsed?.leagueRotationIdx) || 0)) % 2;
    const rawRewards =
      parsed?.leagueRewards && typeof parsed.leagueRewards === 'object' ? parsed.leagueRewards : {};
    merged.leagueRewards = {
      berries: Math.max(0, Math.floor(Number(rawRewards.berries) || 0)),
      evolutionStones: Math.max(0, Math.floor(Number(rawRewards.evolutionStones) || 0)),
      rareCandies: Math.max(0, Math.floor(Number(rawRewards.rareCandies) || 0)),
      championTitle: Boolean(rawRewards.championTitle),
      unlockedHabitats: Array.isArray(rawRewards.unlockedHabitats)
        ? [...new Set(rawRewards.unlockedHabitats.filter((id) => typeof id === 'string'))]
        : [],
    };

    merged.coins = Math.max(0, Math.floor(Number(parsed?.coins) || 0));
    merged.berries = normalizeStock(parsed?.berries, INITIAL_CARE_STOCK);
    merged.soaps = normalizeStock(parsed?.soaps, INITIAL_CARE_STOCK);
    merged.unlockedHabitats = Array.isArray(parsed?.unlockedHabitats)
      ? [...new Set(['meadow', ...parsed.unlockedHabitats.filter((id) => Boolean(HABITATS[id]))])]
      : ['meadow'];

    // Garantía retroactiva: si ya ganó la Liga al menos 1 vez, asegurar el hábitat exclusivo
    if (merged.leagueWins >= 1) {
      merged.leagueRewards.championTitle = true;
      if (!merged.leagueRewards.unlockedHabitats.includes('league_summit')) {
        merged.leagueRewards.unlockedHabitats.push('league_summit');
      }
      if (!merged.unlockedHabitats.includes('league_summit')) {
        merged.unlockedHabitats.push('league_summit');
      }
    }

    merged.activeHabitat =
      HABITATS[parsed?.activeHabitat] && merged.unlockedHabitats.includes(parsed.activeHabitat)
        ? parsed.activeHabitat
        : 'meadow';

    const today = getTodayKey();
    if (merged.exploreDate !== today) {
      merged.exploreDate = today;
      merged.exploresUsedToday = 0;
      merged.eggExploresUsedToday = 0;
      merged.pokeExploresUsedToday = 0;
    } else {
      const legacyUsed = Math.max(0, Number(parsed?.exploresUsedToday) || 0);
      if (typeof parsed?.eggExploresUsedToday === 'number') {
        merged.eggExploresUsedToday = Math.max(
          0,
          Math.min(MAX_EGG_EXPLORES_PER_DAY, Math.floor(parsed.eggExploresUsedToday))
        );
      } else {
        merged.eggExploresUsedToday = parsed?.isEgg
          ? Math.min(MAX_EGG_EXPLORES_PER_DAY, legacyUsed)
          : 0;
      }

      if (typeof parsed?.pokeExploresUsedToday === 'number') {
        merged.pokeExploresUsedToday = Math.max(
          0,
          Math.min(MAX_POKE_EXPLORES_PER_DAY, Math.floor(parsed.pokeExploresUsedToday))
        );
      } else {
        merged.pokeExploresUsedToday = parsed?.isEgg
          ? 0
          : Math.min(MAX_POKE_EXPLORES_PER_DAY, legacyUsed);
      }
      merged.exploresUsedToday = parsed?.isEgg
        ? merged.eggExploresUsedToday
        : merged.pokeExploresUsedToday;
    }

    merged.lastEggPetAt = Math.max(0, Number(parsed?.lastEggPetAt) || 0);
    merged.lastExploreAt = Math.max(0, Number(parsed?.lastExploreAt) || 0);

    merged.speciesId = migrateLegacySpeciesId(merged.speciesId);
    if (!SPECIES[merged.speciesId] || (SPECIES[merged.speciesId].isTrophy && !merged.isShiny)) {
      merged.speciesId = STARTER_IDS[0];
      merged.isEgg = true;
      merged.eggProgress = 0;
      merged.isShiny = false;
    }

    if (!PERSONALITIES[merged.personalityId]) {
      merged.personalityId = pickRandomPersonalityId();
    }

    if (typeof parsed?.level !== 'number' || Number.isNaN(parsed.level)) {
      if (merged.isEgg) {
        merged.level = 1;
        merged.exp = 0;
      } else {
        const sp = SPECIES[merged.speciesId];
        const isFinal = !sp.nextId && !sp.nextIds;
        const isMid = !STARTER_IDS.includes(merged.speciesId) && !isFinal;
        let migratedLevel = Math.max(1, Math.min(MAX_LEVEL, Math.round((Number(merged.ageHours) || 0) * 2)));
        if (isMid) migratedLevel = Math.max(20, migratedLevel);
        if (isFinal) migratedLevel = Math.max(MIN_FAREWELL_LEVEL, migratedLevel);
        merged.level = migratedLevel;
        merged.exp = 0;
      }
    } else {
      merged.level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(parsed.level)));
      merged.exp = Math.max(0, Math.floor(Number(parsed?.exp) || 0));
      if (merged.level >= MAX_LEVEL) merged.exp = 0;
    }

    merged.ageHours = Number(parsed?.ageHours) || 0;

    // Conserva el timestamp real del guardado para no borrar el tiempo dormido
    const parsedLastUpdated = Number(parsed?.lastUpdated);
    const parsedUpdatedAt = Number(parsed?.updatedAt);
    const validLastUpdated =
      Number.isFinite(parsedLastUpdated) && parsedLastUpdated > 0 ? parsedLastUpdated : 0;
    const validUpdatedAt =
      Number.isFinite(parsedUpdatedAt) && parsedUpdatedAt > 0 ? parsedUpdatedAt : 0;

    merged.lastUpdated = validLastUpdated || validUpdatedAt || Date.now();
    return merged;
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.hadLocalSave = false;
        return this.createNewEggData();
      }
      this.hadLocalSave = true;
      return this.normalizeData(JSON.parse(raw));
    } catch {
      this.hadLocalSave = false;
      return this.createNewEggData();
    }
  }

  saveBackupBeforeOverwrite(snapshot) {
    try {
      if (!snapshot) return;
      localStorage.setItem(
        OVERWRITE_BACKUP_KEY,
        JSON.stringify({ backedUpAt: Date.now(), data: snapshot })
      );
    } catch {
      // Ignorar errores de cuota
    }
  }

  restoreOverwriteBackup() {
    try {
      const raw = localStorage.getItem(OVERWRITE_BACKUP_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed?.data) return false;
      this.data = this.normalizeData(parsed.data);
      this.hadLocalSave = true;
      this.save({ syncCloud: false });
      return true;
    } catch {
      return false;
    }
  }

  syncCareShopDescriptions() {
    const berryItem = SHOP_ITEMS.find((it) => it.id === 'berry_pack');
    if (berryItem) {
      berryItem.desc = `+${CARE_PACK_QTY} Bayas básicas · Tienes x${this.getBerryCount()}`;
    }
    const soapItem = SHOP_ITEMS.find((it) => it.id === 'soap_pack');
    if (soapItem) {
      soapItem.desc = `+${CARE_PACK_QTY} Jabones · Tienes x${this.getSoapCount()}`;
    }
  }

  save(options = { syncCloud: true }) {
    this.data.lastUpdated = Date.now();
    this.syncCareShopDescriptions();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignorar errores de cuota del navegador
    }

    if (typeof this.onStateChange === 'function') {
      this.onStateChange();
    }

    if (options.syncCloud && this.cloudUserId) {
      this.scheduleCloudUpload();
    }
  }

  scheduleCloudUpload() {
    if (!this.cloudUserId) return;
    clearTimeout(this.cloudSyncTimer);
    this.cloudSyncTimer = setTimeout(() => {
      this.pushToCloud().catch(() => {});
    }, 1500);
  }

  async pushToCloud() {
    if (!this.cloudUserId) return;
    await upsertCloudSave(this.cloudUserId, this.data);
    if (typeof this.onCloudSync === 'function') {
      this.onCloudSync('synced');
    }
  }

  async setCloudUser(userId) {
    clearTimeout(this.cloudSyncTimer);
    this.cloudUserId = userId || null;
    if (!this.cloudUserId) return null;
    return this.syncWithCloud();
  }

  hasRealProgress(save) {
    if (!save) return false;
    return Boolean(
      !save.isEgg ||
      (save.pokedex && save.pokedex.length > 0) ||
      (save.shinyPokedex && save.shinyPokedex.length > 0) ||
      (save.badges && save.badges.length > 0) ||
      (save.coins || 0) > 0 ||
      (save.unlockedHabitats && save.unlockedHabitats.length > 1) ||
      (save.leagueWins || 0) > 0
    );
  }

  getProgressScore(save) {
    if (!save) return 0;
    return (
      (save.leagueWins || 0) * 10000 +
      (save.badges?.length || 0) * 1000 +
      (save.shinyPokedex?.length || 0) * 300 +
      (save.pokedex?.length || 0) * 100 +
      (save.level || 1) * 10 +
      Math.floor((save.coins || 0) / 100)
    );
  }

  async syncWithCloud() {
    if (!this.cloudUserId) return null;

    const remote = await loadCloudSave(this.cloudUserId);
    const localUpdated = Number(this.data.lastUpdated) || 0;

    if (remote?.saveData) {
      const normalizedRemote = this.normalizeData(remote.saveData);
      const remoteUpdated = Math.max(
        Number(remote.saveData?.lastUpdated) || 0,
        Number(remote.saveData?.updatedAt) || 0,
        Number(remote.updatedAt) || 0
      );

      const localHasProgress = this.hadLocalSave && this.hasRealProgress(this.data);
      const remoteHasProgress = this.hasRealProgress(normalizedRemote);

      const localScore = this.getProgressScore(this.data);
      const remoteScore = this.getProgressScore(normalizedRemote);

      const timeMarginMs = 5000;
      const remoteIsNewer = remoteUpdated > localUpdated + timeMarginMs;
      const localIsClearlyAhead = localHasProgress && localScore > remoteScore + 500;

      if ((!localHasProgress && remoteHasProgress) || (remoteIsNewer && !localIsClearlyAhead)) {
        this.saveBackupBeforeOverwrite(this.data);
        this.data = normalizedRemote;
        this.hadLocalSave = true;
        this.applyElapsedTime({ syncCloud: false });
        this.save({ syncCloud: false });
        if (typeof this.onCloudSync === 'function') {
          this.onCloudSync('loaded');
        }
        return 'loaded';
      }
    }

    this.hadLocalSave = true;
    await this.pushToCloud();
    return 'uploaded';
  }

  clamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, v));
  }

  hasShinyUnlocked() {
    return (this.data.badges || []).length >= 8;
  }

  getBerryCount() {
    return normalizeStock(this.data?.berries, 0);
  }

  getSoapCount() {
    return normalizeStock(this.data?.soaps, 0);
  }

  getShopItemsCount() {
    return SHOP_ITEMS.length;
  }

  getPersonality() {
    return PERSONALITIES[this.data.personalityId] || PERSONALITIES.alegre;
  }

  getExpForNextLevel(level = this.data.level) {
    if (level >= MAX_LEVEL) return 0;
    return 100 + level * 10;
  }

  getExpProgressPercent() {
    if (this.data.level >= MAX_LEVEL) return 100;
    const needed = this.getExpForNextLevel(this.data.level);
    return Math.min(100, Math.round((this.data.exp / needed) * 100));
  }

  addExp(baseAmount) {
    if (this.data.isEgg || this.data.level >= MAX_LEVEL || baseAmount <= 0) {
      return { expGained: 0, leveledUp: false, levelsGained: 0, newLevel: this.data.level };
    }

    const mult = this.getPersonality().id === 'alegre' ? 1.2 : 1;
    const expGained = Math.round(baseAmount * mult);
    this.data.exp += expGained;

    let levelsGained = 0;
    while (this.data.level < MAX_LEVEL) {
      const needed = this.getExpForNextLevel(this.data.level);
      if (this.data.exp < needed) break;
      this.data.exp -= needed;
      this.data.level += 1;
      levelsGained += 1;
    }

    if (this.data.level >= MAX_LEVEL) {
      this.data.level = MAX_LEVEL;
      this.data.exp = 0;
    }

    return {
      expGained,
      leveledUp: levelsGained > 0,
      levelsGained,
      newLevel: this.data.level,
    };
  }

  addCoins(baseAmount) {
    if (baseAmount <= 0) return 0;
    const mult = this.getPersonality().id === 'energico' ? 1.25 : 1;
    const gained = Math.round(baseAmount * mult);
    this.data.coins = (this.data.coins || 0) + gained;
    return gained;
  }

  canReceiveCareReward(actionKey) {
    const now = Date.now();
    if (now - (this.careCooldowns[actionKey] || 0) >= CARE_REWARD_COOLDOWN_MS) {
      this.careCooldowns[actionKey] = now;
      return true;
    }
    return false;
  }

  refreshExploreCounter() {
    const today = getTodayKey();
    if (this.data.exploreDate !== today) {
      this.data.exploreDate = today;
      this.data.exploresUsedToday = 0;
      this.data.eggExploresUsedToday = 0;
      this.data.pokeExploresUsedToday = 0;
      this.save();
    }
  }

  getMaxExplores() {
    return this.data.isEgg ? MAX_EGG_EXPLORES_PER_DAY : MAX_POKE_EXPLORES_PER_DAY;
  }

  getRemainingExplores() {
    this.refreshExploreCounter();
    if (this.data.isEgg) {
      return Math.max(0, MAX_EGG_EXPLORES_PER_DAY - (this.data.eggExploresUsedToday || 0));
    }
    return Math.max(0, MAX_POKE_EXPLORES_PER_DAY - (this.data.pokeExploresUsedToday || 0));
  }

  getEggPetCooldownRemainingMs() {
    const last = Number(this.data.lastEggPetAt) || 0;
    if (last <= 0) return 0;
    const elapsed = Math.max(0, Date.now() - last);
    return Math.max(0, EGG_PET_COOLDOWN_MS - elapsed);
  }

  getExploreCooldownRemainingMs() {
    const last = Number(this.data.lastExploreAt) || 0;
    if (last <= 0) return 0;
    const cooldown = this.data.isEgg ? EGG_EXPLORE_COOLDOWN_MS : POKE_EXPLORE_COOLDOWN_MS;
    const elapsed = Math.max(0, Date.now() - last);
    return Math.max(0, cooldown - elapsed);
  }

  getStoneCount(stoneId) {
    return this.data.stones?.[stoneId] ?? 0;
  }

  getTotalStones() {
    return Object.values(this.data.stones ?? {}).reduce((acc, n) => acc + (n || 0), 0);
  }

  isInCriticalDanger() {
    if (this.data.isEgg) return false;
    return this.data.hunger <= 15 && this.data.hygiene <= 15 && (this.data.hunger > 0 || this.data.hygiene > 0);
  }

  consumeDeathEvent() {
    const ev = this.lastDeathEvent;
    this.lastDeathEvent = null;
    return ev;
  }

  handlePokemonDeath(saveOptions = { syncCloud: true }) {
    const deadSpecies = this.getCurrentSpecies();
    const baseStarter = getBaseStarterId(deadSpecies.id);

    if (!Array.isArray(this.data.deadStarters)) {
      this.data.deadStarters = [];
    }
    if (baseStarter && !this.data.deadStarters.includes(baseStarter)) {
      this.data.deadStarters.push(baseStarter);
    }

    this.lastDeathEvent = {
      speciesName: deadSpecies.name,
      starterId: baseStarter,
    };

    this.data = this.createNewEggData(this.data);
    this.save(saveOptions);
  }

  applyElapsedTime(saveOptions = { syncCloud: true }) {
    if (this.data.leagueRunActive) {
      this.data.lastUpdated = Date.now();
      return;
    }

    const now = Date.now();
    const elapsedMs = Math.max(0, now - (this.data.lastUpdated || now));
    const hours = elapsedMs / (1000 * 60 * 60);

    if (hours <= 0) return;

    if (this.data.isEgg) {
      this.data.eggProgress = this.clamp(this.data.eggProgress + hours * EGG_PASSIVE_PROGRESS_PER_HOUR);
    } else {
      this.data.ageHours += hours;
      const sleepRate = this.getPersonality().id === 'dormilon' ? 50 : 25;

      if (this.data.isSleeping) {
        this.data.energy = this.clamp(this.data.energy + hours * sleepRate);
        this.data.hunger = this.clamp(this.data.hunger - hours * 2);
        this.data.hygiene = this.clamp(this.data.hygiene - hours * 1.5);
      } else {
        this.data.hunger = this.clamp(this.data.hunger - hours * 5);
        this.data.hygiene = this.clamp(this.data.hygiene - hours * 3.5);
        this.data.energy = this.clamp(this.data.energy - hours * 3);
      }

      if (this.data.hunger <= 0 && this.data.hygiene <= 0) {
        this.handlePokemonDeath(saveOptions);
        return;
      }
    }

    this.save(saveOptions);
  }

  getCurrentSpecies() {
    return SPECIES[this.data.speciesId] || SPECIES[STARTER_IDS[0]];
  }

  registerDex(speciesId, asShiny = this.data.isShiny) {
    if (asShiny) {
      if (!Array.isArray(this.data.shinyPokedex)) this.data.shinyPokedex = [];
      if (!this.data.shinyPokedex.includes(speciesId)) {
        this.data.shinyPokedex.push(speciesId);
      }
    } else {
      if (!this.data.pokedex.includes(speciesId)) {
        this.data.pokedex.push(speciesId);
      }
    }
  }

  checkTrophyUnlocks() {
    const unlocked = [];
    const badgesCount = (this.data.badges || []).length;
    const farewells = this.data.farewellsByType || createEmptyFarewellsByType();

    Object.entries(TROPHY_RULES).forEach(([speciesId, rule]) => {
      if (this.data.pokedex.includes(speciesId)) return;

      let earned = false;
      if (rule.kind === 'farewell') {
        const count = farewells[rule.farewellType] || 0;
        earned = count >= rule.reqFarewells && badgesCount >= (rule.reqBadges || 0);
      } else if (rule.kind === 'gym') {
        earned = (this.data.badges || []).includes(rule.reqGym);
      }

      if (earned) {
        this.registerDex(speciesId, false);
        if (!this.data.completedFinals.includes(speciesId)) {
          this.data.completedFinals.push(speciesId);
        }
        unlocked.push(SPECIES[speciesId]);
      }
    });

    return unlocked;
  }

  canHatch() {
    return this.data.isEgg && this.data.eggProgress >= 100;
  }

  hatch() {
    if (!this.canHatch()) return null;
    this.data.isEgg = false;
    this.data.eggProgress = 100;
    this.data.level = 1;
    this.data.exp = 0;
    this.data.ageHours = 0;
    this.data.hunger = 85;
    this.data.friendship = 60;
    this.data.energy = 95;
    this.data.hygiene = 95;
    this.data.lastEggPetAt = 0;
    this.data.lastExploreAt = 0;
    this.registerDex(this.data.speciesId);
    this.save();
    return this.getCurrentSpecies();
  }

  getMissingEvolutionRequirements() {
    const sp = this.getCurrentSpecies();
    const hasNext = Boolean(sp.nextId || sp.nextIds);
    if (!hasNext) return [];

    const missing = [];
    if (sp.reqLevel && this.data.level < sp.reqLevel) {
      missing.push(`Nv. ${sp.reqLevel} (actual: ${this.data.level})`);
    }
    if (Math.round(this.data.hunger) < 100) missing.push(`Hambre 100% (${Math.round(this.data.hunger)}%)`);
    if (Math.round(this.data.friendship) < 100) missing.push(`Amistad 100% (${Math.round(this.data.friendship)}%)`);
    if (Math.round(this.data.hygiene) < 100) missing.push(`Higiene 100% (${Math.round(this.data.hygiene)}%)`);
    if (Math.round(this.data.energy) < 75) missing.push(`Energía ≥75% (${Math.round(this.data.energy)}%)`);
    if (sp.reqStone && this.getStoneCount(sp.reqStone) < 1) {
      missing.push(`${STONES[sp.reqStone].emoji} ${STONES[sp.reqStone].name}`);
    }
    return missing;
  }

  canEvolve() {
    if (this.data.isEgg) return false;
    const sp = this.getCurrentSpecies();
    if (!sp.nextId && !sp.nextIds) return false;
    return this.getMissingEvolutionRequirements().length === 0;
  }

  evolve() {
    if (!this.canEvolve()) return null;
    const sp = this.getCurrentSpecies();

    if (sp.reqStone) {
      this.data.stones[sp.reqStone] = Math.max(0, (this.data.stones[sp.reqStone] || 0) - 1);
    }

    let nextId = sp.nextId;
    if (Array.isArray(sp.nextIds) && sp.nextIds.length > 0) {
      const dexToCheck = this.data.isShiny ? (this.data.shinyPokedex || []) : this.data.pokedex;
      const unseen = sp.nextIds.filter((id) => !dexToCheck.includes(id));
      const pool = unseen.length > 0 ? unseen : sp.nextIds;
      nextId = pool[Math.floor(Math.random() * pool.length)];
    }

    this.data.speciesId = nextId;
    this.data.hunger = 75;
    this.data.hygiene = 80;
    this.addCoins(150);
    this.registerDex(nextId);
    this.save();
    return this.getCurrentSpecies();
  }

  canFarewell() {
    if (this.data.isEgg) return false;
    const sp = this.getCurrentSpecies();
    const isFinal = !sp.nextId && !sp.nextIds;
    return isFinal && Math.round(this.data.friendship) >= 100 && this.data.level >= MIN_FAREWELL_LEVEL;
  }

  completeAndStartNewEgg() {
    if (!this.canFarewell()) return null;
    const finishedSp = this.getCurrentSpecies();
    const finishedId = finishedSp.id;

    this.registerDex(finishedId);
    if (this.data.isShiny) {
      if (!Array.isArray(this.data.shinyCompletedFinals)) this.data.shinyCompletedFinals = [];
      if (!this.data.shinyCompletedFinals.includes(finishedId)) {
        this.data.shinyCompletedFinals.push(finishedId);
      }
    } else if (!this.data.completedFinals.includes(finishedId)) {
      this.data.completedFinals.push(finishedId);
    }
    if (!Array.isArray(this.data.releasedSpecies)) this.data.releasedSpecies = [];
    if (!this.data.releasedSpecies.includes(finishedId)) {
      this.data.releasedSpecies.push(finishedId);
    }

    if (!this.data.farewellsByType) this.data.farewellsByType = createEmptyFarewellsByType();
    if (finishedSp.type === 'fire') {
      this.data.farewellsByType.fire = (this.data.farewellsByType.fire || 0) + 1;
    } else if (finishedSp.type === 'water' || finishedSp.type === 'ice') {
      this.data.farewellsByType.water = (this.data.farewellsByType.water || 0) + 1;
    } else if (finishedSp.type === 'electric') {
      this.data.farewellsByType.electric = (this.data.farewellsByType.electric || 0) + 1;
    }

    const unlockedTrophies = this.checkTrophyUnlocks();

    this.addCoins(300);
    this.data = this.createNewEggData(this.data);
    this.save();
    return {
      nextSpecies: this.getCurrentSpecies(),
      unlockedTrophies,
    };
  }

  getLeagueFrozenMessage() {
    return '🏆 Los stats están congelados durante la Liga Pokémon. Termina o abandona la Liga.';
  }

  pet() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
    if (this.data.isEgg) {
      if (this.canHatch()) {
        return { ok: true, msg: '✨ ¡El huevo tiembla! Ya puedes eclosionarlo' };
      }
      const remainingMs = this.getEggPetCooldownRemainingMs();
      if (remainingMs > 0) {
        return {
          ok: false,
          cooldownMs: remainingMs,
          msg: `⏳ Espera ${formatRemainingTime(remainingMs)} para darle calor de nuevo`,
        };
      }
      this.data.lastEggPetAt = Date.now();
      this.data.eggProgress = this.clamp(this.data.eggProgress + EGG_PET_PROGRESS);
      this.save();
      return {
        ok: true,
        msg: this.canHatch()
          ? '✨ ¡El huevo tiembla! Ya puedes eclosionarlo'
          : `🔥 Le das calorcito al huevo (+${EGG_PET_PROGRESS}%)`,
      };
    }
    if (this.data.isSleeping) {
      return { ok: false, msg: '💤 Está durmiendo... despiértalo para acariciarlo' };
    }

    this.data.friendship = this.clamp(this.data.friendship + 10);
    this.data.energy = this.clamp(this.data.energy - 2);

    let extra = '';
    let leveledUp = false;
    if (this.canReceiveCareReward('pet')) {
      const expRes = this.addExp(15);
      const coins = this.addCoins(5);
      leveledUp = expRes.leveledUp;
      extra = expRes.leveledUp
        ? ` (+${expRes.expGained} EXP, +${coins} 💰 · ¡Subió a Nv. ${expRes.newLevel}!)`
        : ` (+${expRes.expGained} EXP, +${coins} 💰)`;
    }

    this.save();
    return { ok: true, leveledUp, msg: `💖 ¡Le encanta que lo acaricies!${extra}` };
  }

  feed() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo aún no puede comer bayas' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para darle una baya' };
    if (Math.round(this.data.hunger) >= 100) {
      return { ok: false, msg: '🫐 Ya está lleno (Hambre al 100%)' };
    }
    if (this.getBerryCount() < 1) {
      return { ok: false, msg: `🫐 No te quedan Bayas · Compra un Pack en la 🛍️ Tienda (${CARE_PACK_PRICE} 💰)` };
    }

    this.data.berries = Math.max(0, this.getBerryCount() - 1);

    const isGloton = this.getPersonality().id === 'gloton';
    this.data.hunger = this.clamp(this.data.hunger + (isGloton ? 34 : 22));
    this.data.friendship = this.clamp(this.data.friendship + (isGloton ? 8 : 4));

    let extra = '';
    let leveledUp = false;
    if (this.canReceiveCareReward('feed')) {
      const expRes = this.addExp(20);
      leveledUp = expRes.leveledUp;
      extra = expRes.leveledUp
        ? ` (+${expRes.expGained} EXP · ¡Subió a Nv. ${expRes.newLevel}!)`
        : ` (+${expRes.expGained} EXP)`;
    }

    this.save();
    return {
      ok: true,
      leveledUp,
      msg: `🫐 ¡Ñam! La baya le ha sentado genial${extra} · Quedan ${this.data.berries}`,
    };
  }

  clean() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo ya está limpito' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para bañarlo' };
    if (Math.round(this.data.hygiene) >= 100) {
      return { ok: false, msg: '🫧 Ya está reluciente (Higiene al 100%)' };
    }
    if (this.getSoapCount() < 1) {
      return { ok: false, msg: `🫧 No te quedan Jabones · Compra un Kit en la 🛍️ Tienda (${CARE_PACK_PRICE} 💰)` };
    }

    this.data.soaps = Math.max(0, this.getSoapCount() - 1);

    this.data.hygiene = this.clamp(this.data.hygiene + 30);
    this.data.friendship = this.clamp(this.data.friendship + 3);

    let extra = '';
    let leveledUp = false;
    if (this.canReceiveCareReward('clean')) {
      const expRes = this.addExp(20);
      leveledUp = expRes.leveledUp;
      extra = expRes.leveledUp
        ? ` (+${expRes.expGained} EXP · ¡Subió a Nv. ${expRes.newLevel}!)`
        : ` (+${expRes.expGained} EXP)`;
    }

    this.save();
    return {
      ok: true,
      leveledUp,
      msg: `🫧 ¡Qué reluciente ha quedado!${extra} · Quedan ${this.data.soaps}`,
    };
  }

  train() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo aún no puede entrenar' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para entrenar' };

    const energyCost = this.getPersonality().id === 'dormilon' ? 10 : 15;
    if (this.data.energy < energyCost) {
      return { ok: false, msg: `⚡ Necesita al menos ${energyCost}% de energía para entrenar` };
    }

    this.data.energy = this.clamp(this.data.energy - energyCost);
    this.data.hygiene = this.clamp(this.data.hygiene - 5);
    this.data.friendship = this.clamp(this.data.friendship + 6);

    const expRes = this.addExp(160);
    const coins = this.addCoins(40);
    this.save();

    const lvlTxt = expRes.leveledUp ? ` 🎉 ¡Subió a Nv. ${expRes.newLevel}!` : '';
    return {
      ok: true,
      leveledUp: expRes.leveledUp,
      newLevel: expRes.newLevel,
      expGained: expRes.expGained,
      coinsGained: coins,
      msg: `🥊 ¡Gran entrenamiento! +${expRes.expGained} EXP · +${coins} 💰${lvlTxt}`,
    };
  }

  explore() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
    this.refreshExploreCounter();

    if (this.data.isSleeping) {
      return { ok: false, msg: '💤 Despiértalo primero para salir a explorar' };
    }

    if (this.data.isEgg) {
      if ((this.data.eggExploresUsedToday || 0) >= MAX_EGG_EXPLORES_PER_DAY) {
        return { ok: false, msg: '🌿 Ya agotaste tus 3 exploraciones de huevo de hoy' };
      }
    } else if ((this.data.pokeExploresUsedToday || 0) >= MAX_POKE_EXPLORES_PER_DAY) {
      return { ok: false, msg: '🌿 Ya agotaste tus 5 exploraciones de hoy' };
    }

    const remainingMs = this.getExploreCooldownRemainingMs();
    if (remainingMs > 0) {
      return {
        ok: false,
        cooldownMs: remainingMs,
        msg: `⏳ Espera ${formatRemainingTime(remainingMs)} para volver a explorar`,
      };
    }

    this.data.lastExploreAt = Date.now();
    if (this.data.isEgg) {
      this.data.eggExploresUsedToday = (this.data.eggExploresUsedToday || 0) + 1;
      this.data.exploresUsedToday = this.data.eggExploresUsedToday;
    } else {
      this.data.pokeExploresUsedToday = (this.data.pokeExploresUsedToday || 0) + 1;
      this.data.exploresUsedToday = this.data.pokeExploresUsedToday;
    }

    let expRes = { expGained: 0, leveledUp: false, newLevel: this.data.level };
    const coins = this.addCoins(30);

    if (!this.data.isEgg) {
      this.data.energy = this.clamp(this.data.energy - 8);
      this.data.friendship = this.clamp(this.data.friendship + 5);
      expRes = this.addExp(100);
    } else {
      this.data.eggProgress = this.clamp(this.data.eggProgress + EGG_EXPLORE_PROGRESS);
    }

    let foundStone = null;
    const stoneChance = this.getPersonality().id === 'curioso' ? 0.35 : 0.25;
    if (Math.random() < stoneChance) {
      const sp = this.getCurrentSpecies();
      const neededStone = !this.data.isEgg && sp.reqStone ? STONES[sp.reqStone] : null;
      if (neededStone && Math.random() < 0.3) {
        foundStone = neededStone;
      } else {
        foundStone = ALL_STONES_LIST[Math.floor(Math.random() * ALL_STONES_LIST.length)];
      }
      this.data.stones[foundStone.id] = (this.data.stones[foundStone.id] || 0) + 1;
    }

    this.save();

    const eggTxt = this.data.isEgg ? `+${EGG_EXPLORE_PROGRESS}% incubación, ` : '';
    const expTxt = expRes.expGained > 0 ? `+${expRes.expGained} EXP, ` : '';
    const lvlTxt = expRes.leveledUp ? ` 🎉 ¡Nv. ${expRes.newLevel}!` : '';
    const readyTxt = this.data.isEgg && this.canHatch() ? ' ✨ ¡Listo para eclosionar!' : '';

    if (foundStone) {
      return {
        ok: true,
        foundStone,
        leveledUp: expRes.leveledUp,
        msg: `${foundStone.emoji} ¡Encontraste una ${foundStone.name}! (${eggTxt}${expTxt}+${coins} 💰)${lvlTxt}${readyTxt}`,
      };
    }
    return {
      ok: true,
      foundStone: null,
      leveledUp: expRes.leveledUp,
      msg: `🌿 Exploración completada (${eggTxt}${expTxt}+${coins} 💰)${lvlTxt}${readyTxt}`,
    };
  }

  buyItem(itemId) {
    this.applyElapsedTime();
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, msg: 'Objeto no encontrado' };

    if ((this.data.coins || 0) < item.price) {
      return { ok: false, msg: `💰 Necesitas ${item.price} Pokécuartos` };
    }

    if (item.id === 'berry_pack') {
      const qty = item.packQty || CARE_PACK_QTY;
      this.data.coins -= item.price;
      this.data.berries = this.getBerryCount() + qty;
      this.save();
      return {
        ok: true,
        item,
        msg: `🫐 ¡Compraste ${qty} Bayas básicas! (Tienes x${this.data.berries})`,
      };
    }

    if (item.id === 'soap_pack') {
      const qty = item.packQty || CARE_PACK_QTY;
      this.data.coins -= item.price;
      this.data.soaps = this.getSoapCount() + qty;
      this.save();
      return {
        ok: true,
        item,
        msg: `🫧 ¡Compraste ${qty} Jabones! (Tienes x${this.data.soaps})`,
      };
    }

    if (item.incenseType) {
      if (this.data.activeIncense === item.incenseType) {
        return { ok: false, msg: `${item.emoji} Ya tienes activo el ${item.name} para tu próximo huevo` };
      }
      this.data.coins -= item.price;
      this.data.activeIncense = item.incenseType;
      this.save();
      return {
        ok: true,
        item,
        msg: `${item.emoji} ¡${item.name} activado! Tu próximo huevo será de ese tipo`,
      };
    }

    if (this.data.isEgg) {
      return { ok: false, msg: '🥚 Espera a que eclosione el huevo para usar esto' };
    }

    if (item.id === 'golden_berry') {
      if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
      if (this.data.isSleeping) {
        return { ok: false, msg: '💤 Despiértalo primero para darle la Baya Dorada' };
      }
      if (Math.round(this.data.hunger) >= 100 && Math.round(this.data.friendship) >= 100) {
        return { ok: false, msg: '🌟 Ya tiene el Hambre y la Amistad al 100%' };
      }
      this.data.coins -= item.price;
      this.data.hunger = 100;
      this.data.friendship = 100;
      this.save();
      return { ok: true, item, msg: '🌟 ¡Baya Dorada usada! Hambre y Amistad al 100%' };
    }

    if (item.id === 'energy_potion') {
      if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
      if (this.data.isSleeping) {
        return { ok: false, msg: '💤 Despiértalo primero para usar la Poción' };
      }
      if (Math.round(this.data.energy) >= 100) {
        return { ok: false, msg: '⚡ Ya tiene la Energía al 100%' };
      }
      this.data.coins -= item.price;
      this.data.energy = 100;
      this.save();
      return { ok: true, item, msg: '⚡ ¡Poción usada! Energía restaurada al 100%' };
    }

    if (item.id === 'rare_candy') {
      if (this.data.leagueRunActive) return { ok: false, msg: this.getLeagueFrozenMessage() };
      if (this.data.level >= MAX_LEVEL) {
        return { ok: false, msg: `🍬 Ya está al nivel máximo (Nv. ${MAX_LEVEL})` };
      }
      this.data.coins -= item.price;
      this.data.level = Math.min(MAX_LEVEL, this.data.level + 1);
      if (this.data.level >= MAX_LEVEL) {
        this.data.exp = 0;
      } else {
        const needed = this.getExpForNextLevel(this.data.level);
        if (this.data.exp >= needed) this.data.exp = needed - 1;
      }
      this.save();
      return {
        ok: true,
        item,
        leveledUp: true,
        newLevel: this.data.level,
        msg: `🍬 ¡Caramelo Raro usado! Subió a Nv. ${this.data.level}`,
      };
    }

    return { ok: false, msg: 'No se pudo usar el objeto' };
  }

  buyStone(stoneId) {
    this.applyElapsedTime();
    const stone = STONES[stoneId];
    if (!stone) return { ok: false, msg: 'Piedra no encontrada' };

    if ((this.data.coins || 0) < STONE_PRICE) {
      return { ok: false, msg: `💰 Necesitas ${STONE_PRICE} Pokécuartos` };
    }

    this.data.coins -= STONE_PRICE;
    this.data.stones[stone.id] = (this.data.stones[stone.id] || 0) + 1;
    this.save();
    return {
      ok: true,
      stone,
      msg: `${stone.emoji} ¡Compraste una ${stone.name}! (Tienes x${this.data.stones[stone.id]})`,
    };
  }

  buyOrEquipHabitat(habitatId) {
    this.applyElapsedTime();
    const hab = HABITATS[habitatId];
    if (!hab) return { ok: false, msg: 'Hábitat no encontrado' };

    const isUnlocked = this.data.unlockedHabitats.includes(hab.id);
    if (isUnlocked) {
      this.data.activeHabitat = hab.id;
      this.save();
      return { ok: true, habitat: hab, equippedOnly: true, msg: `${hab.emoji} Hábitat cambiado a ${hab.name}` };
    }

    if (hab.leagueExclusive) {
      return { ok: false, msg: `🏆 Gana la Liga Pokémon para desbloquear ${hab.name}` };
    }

    if ((this.data.coins || 0) < hab.price) {
      return { ok: false, msg: `💰 Necesitas ${hab.price} Pokécuartos para ${hab.name}` };
    }

    this.data.coins -= hab.price;
    this.data.unlockedHabitats.push(hab.id);
    this.data.activeHabitat = hab.id;
    this.save();
    return {
      ok: true,
      habitat: hab,
      equippedOnly: false,
      msg: `${hab.emoji} ¡Desbloqueaste y equipaste ${hab.name}!`,
    };
  }

  isGymUnlocked(gymId) {
    if (gymId <= 1) return true;
    return (this.data.badges || []).includes(gymId - 1);
  }

  getGymWins(gymId) {
    return Math.min(10, Number(this.data.gymProgress?.[gymId]) || 0);
  }

  canStartGymBattle(gymId) {
    this.applyElapsedTime();
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo no puede combatir en gimnasios' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para combatir' };
    if (!this.isGymUnlocked(gymId)) {
      return { ok: false, msg: `🔒 Gana primero la medalla del Gimnasio ${gymId - 1}` };
    }
    const energyCost = this.getPersonality().id === 'dormilon' ? 10 : 15;
    if (this.data.energy < energyCost) {
      return { ok: false, msg: `⚡ Necesita al menos ${energyCost}% de energía para combatir` };
    }
    return { ok: true, energyCost };
  }

  startGymBattle(gymId) {
    const check = this.canStartGymBattle(gymId);
    if (!check.ok) return check;
    this.data.energy = this.clamp(this.data.energy - check.energyCost);
    this.data.hygiene = this.clamp(this.data.hygiene - 5);
    this.save();
    return { ok: true };
  }

  recordGymVictory(gym, isLeader) {
    if (!this.data.gymProgress) this.data.gymProgress = {};
    if (!Array.isArray(this.data.badges)) this.data.badges = [];

    const prevWins = this.getGymWins(gym.id);
    const nextWins = isLeader ? 10 : Math.min(9, prevWins + 1);
    this.data.gymProgress[gym.id] = Math.max(prevWins, nextWins);

    let newBadge = false;
    let bonusCoins = 0;
    if (isLeader && !this.data.badges.includes(gym.id)) {
      this.data.badges.push(gym.id);
      this.data.badges.sort((a, b) => a - b);
      newBadge = true;
      bonusCoins = gym.rewardCoins || 0;
    }

    const baseExp = isLeader ? 220 + gym.id * 35 : 120 + gym.id * 25;
    const baseCoins = (isLeader ? 80 + gym.id * 20 : 35 + gym.id * 10) + bonusCoins;

    this.data.friendship = this.clamp(this.data.friendship + (isLeader ? 10 : 5));
    const expRes = this.addExp(baseExp);
    const coinsGained = this.addCoins(baseCoins);
    const unlockedTrophies = this.checkTrophyUnlocks();

    this.save();
    return { expRes, coinsGained, newBadge, unlockedTrophies };
  }

  recordGymDefeat() {
    this.data.energy = this.clamp(this.data.energy - 8);
    this.data.friendship = this.clamp(this.data.friendship - 4);
    this.save();
  }

  canEnterLeague() {
    this.applyElapsedTime();
    const badges = Array.isArray(this.data.badges) ? this.data.badges : [];
    if (badges.length < 8) {
      return { ok: false, msg: `🔒 Necesitas las 8 medallas de Kanto (${badges.length}/8).` };
    }
    if (this.data.isEgg) {
      return { ok: false, msg: '🥚 El huevo no puede entrar en la Liga Pokémon.' };
    }
    return { ok: true };
  }

  getReleasedSpeciesSet() {
    const released = Array.isArray(this.data.releasedSpecies) && this.data.releasedSpecies.length > 0
      ? this.data.releasedSpecies
      : this.data.completedFinals || [];
    return new Set(released.map(migrateLegacySpeciesId).filter((id) => Boolean(SPECIES[id])));
  }

  startLeagueRun(selectedSpeciesIds, buildFighterFn) {
    const gate = this.canEnterLeague();
    if (!gate.ok) return gate;

    const releasedSet = this.getReleasedSpeciesSet();
    const unique = new Set(selectedSpeciesIds || []);
    if (unique.size !== 3) {
      return { ok: false, msg: 'Debes elegir 3 Pokémon distintos enviados a la Pokédex.' };
    }
    for (const speciesId of unique) {
      if (!SPECIES[speciesId]) {
        return { ok: false, msg: `Especie no válida: ${speciesId}` };
      }
      if (!releasedSet.has(speciesId)) {
        return { ok: false, msg: `Solo puedes usar Pokémon ya enviados a la Pokédex (${SPECIES[speciesId].name}).` };
      }
    }

    const teamSnapshot = Array.from(unique).map((speciesId) => {
      const baseLevel = Math.max(MIN_FAREWELL_LEVEL, Number(this.data.level) || MIN_FAREWELL_LEVEL);
      const fighter = buildFighterFn ? buildFighterFn(speciesId, baseLevel) : null;
      const maxHp = Math.max(1, Math.floor(fighter?.maxHp ?? 180));
      return {
        speciesId,
        level: baseLevel,
        maxHp,
        hp: maxHp,
        fainted: false,
      };
    });

    this.data.isSleeping = false;
    this.data.leagueRunActive = true;
    this.data.leagueStage = 0;
    this.data.leagueTeam = teamSnapshot;
    this.save();
    return { ok: true, team: teamSnapshot };
  }

  syncLeagueTeamSnapshot(teamSnapshot) {
    if (!this.data.leagueRunActive) return;
    this.data.leagueTeam = (teamSnapshot || []).slice(0, 3).map((m) => {
      const maxHp = Math.max(1, Math.floor(Number(m.maxHp) || 180));
      const hp = Math.max(0, Math.min(maxHp, Math.floor(Number(m.hp) ?? maxHp)));
      return {
        speciesId: m.speciesId,
        level: Math.max(1, Math.floor(Number(m.level) || MIN_FAREWELL_LEVEL)),
        maxHp,
        hp,
        fainted: Boolean(m.fainted || hp <= 0),
      };
    });
    this.save();
  }

  advanceLeagueStage(teamSnapshot, rewardCalculatorFn) {
    if (!this.data.leagueRunActive) return null;

    this.syncLeagueTeamSnapshot(teamSnapshot);
    const currentStage = Math.max(0, Math.min(4, Number(this.data.leagueStage) || 0));

    if (currentStage < 4) {
      this.data.leagueStage = currentStage + 1;
      this.save();
      return { completed: false, nextStage: this.data.leagueStage };
    }

    const nextWins = (Number(this.data.leagueWins) || 0) + 1;
    const rotIdx = Number(this.data.leagueRotationIdx) || 0;
    const pack = rewardCalculatorFn ? rewardCalculatorFn(nextWins, rotIdx) : null;

    this.data.leagueWins = nextWins;
    this.data.leagueStage = 0;
    this.data.leagueRunActive = false;
    this.data.leagueTeam = [];

    if (!this.data.leagueRewards) {
      this.data.leagueRewards = createEmptyLeagueRewards();
    }

    if (pack) {
      this.addExp(pack.exp || 0);
      this.data.leagueRewards.berries = (this.data.leagueRewards.berries || 0) + (pack.berries || 0);
      this.data.berries = this.getBerryCount() + (pack.berries || 0);
      this.data.hygiene = this.clamp((this.data.hygiene || 0) + (pack.hygieneBoost || 0));

      if (pack.firstTimeUnlocks) {
        this.data.leagueRewards.championTitle = true;
        const habitats = new Set(this.data.leagueRewards.unlockedHabitats || []);
        habitats.add(pack.firstTimeUnlocks.exclusiveHabitat);
        this.data.leagueRewards.unlockedHabitats = Array.from(habitats);

        if (!this.data.unlockedHabitats.includes(pack.firstTimeUnlocks.exclusiveHabitat)) {
          this.data.unlockedHabitats.push(pack.firstTimeUnlocks.exclusiveHabitat);
        }

        this.data.leagueRewards.evolutionStones =
          (this.data.leagueRewards.evolutionStones || 0) + (pack.firstTimeUnlocks.evolutionStones || 0);
      }

      if (pack.rotatingReward) {
        if (pack.rotatingReward.type === 'evolution_stones') {
          this.data.leagueRewards.evolutionStones =
            (this.data.leagueRewards.evolutionStones || 0) + pack.rotatingReward.amount;
        } else if (pack.rotatingReward.type === 'rare_candies') {
          this.data.leagueRewards.rareCandies =
            (this.data.leagueRewards.rareCandies || 0) + pack.rotatingReward.amount;
        }
        this.data.leagueRotationIdx = pack.nextRotationIdx;
      }
    }

    if (this.data.leagueWins >= 1) {
      this.data.leagueRewards.championTitle = true;
      if (!this.data.leagueRewards.unlockedHabitats.includes('league_summit')) {
        this.data.leagueRewards.unlockedHabitats.push('league_summit');
      }
      if (!this.data.unlockedHabitats.includes('league_summit')) {
        this.data.unlockedHabitats.push('league_summit');
      }
    }

    this.save();
    return { completed: true, leagueWins: this.data.leagueWins, pack };
  }

  failOrAbandonLeague(reason = 'defeat') {
    if (!this.data.leagueRunActive) return null;
    this.data.leagueRunActive = false;
    this.data.leagueStage = 0;
    this.data.leagueTeam = [];
    this.data.energy = this.clamp((this.data.energy || 0) - 8);
    this.data.friendship = this.clamp((this.data.friendship || 0) - 4);
    this.save();
    return { ok: true, reason, leagueWins: this.data.leagueWins };
  }

  useBattlePotion() {
    const cost = 50;
    if ((this.data.coins || 0) < cost) {
      return { ok: false, msg: `💰 Necesitas ${cost} Pokécuartos para usar una Poción` };
    }
    this.data.coins -= cost;
    this.save();
    return { ok: true, cost };
  }

  toggleSleep() {
    this.applyElapsedTime();
    if (this.data.leagueRunActive) return this.getLeagueFrozenMessage();
    if (this.data.isEgg) return '🥚 El huevo ya descansa en su nido';
    this.data.isSleeping = !this.data.isSleeping;
    this.save();
    return this.data.isSleeping ? '🌙 Se ha quedado dormido' : '☀️ ¡Buenos días!';
  }
}
