import { SPECIES, STARTER_IDS, STONES, ALL_STONES_LIST } from './species.js';
import { loadCloudSave, upsertCloudSave } from './cloudSave.js';

const STORAGE_KEY = 'pokegotchi_save_v3';
export const MAX_EXPLORES_PER_DAY = 3;

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

export class GameState {
  constructor() {
    this.cloudUserId = null;
    this.cloudSyncTimer = null;
    this.onCloudSync = null;

    this.data = this.load();
    this.applyElapsedTime();
  }

  createNewEggData(existing = null) {
    const pokedex = existing?.pokedex ?? [];
    const completedFinals = existing?.completedFinals ?? [];
    const stones = { ...createEmptyStones(), ...(existing?.stones ?? {}) };
    const today = getTodayKey();
    const exploresUsedToday = existing?.exploreDate === today ? (existing.exploresUsedToday ?? 0) : 0;

    const unseenStarters = STARTER_IDS.filter((id) => !pokedex.includes(id));
    const pool = unseenStarters.length > 0 ? unseenStarters : STARTER_IDS;
    const chosenStarter = pool[Math.floor(Math.random() * pool.length)];

    return {
      isEgg: true,
      eggProgress: 0,
      speciesId: chosenStarter,
      ageHours: 0,
      hunger: 80,
      friendship: 50,
      energy: 90,
      hygiene: 95,
      isSleeping: false,
      pokedex,
      completedFinals,
      stones,
      exploreDate: today,
      exploresUsedToday,
      lastUpdated: Date.now(),
    };
  }

  normalizeData(parsed) {
    const base = this.createNewEggData(parsed);
    const merged = { ...base, ...parsed };
    merged.stones = { ...createEmptyStones(), ...(parsed?.stones ?? {}) };
    merged.pokedex = Array.isArray(parsed?.pokedex) ? [...new Set(parsed.pokedex)] : [];
    merged.completedFinals = Array.isArray(parsed?.completedFinals)
      ? [...new Set(parsed.completedFinals)]
      : [];

    const today = getTodayKey();
    if (merged.exploreDate !== today) {
      merged.exploreDate = today;
      merged.exploresUsedToday = 0;
    }

    if (!SPECIES[merged.speciesId]) {
      merged.speciesId = STARTER_IDS[0];
      merged.isEgg = true;
      merged.eggProgress = 0;
    }

    merged.lastUpdated = Number(merged.lastUpdated) || Date.now();
    return merged;
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.createNewEggData();
      return this.normalizeData(JSON.parse(raw));
    } catch {
      return this.createNewEggData();
    }
  }

  save(options = { syncCloud: true }) {
    this.data.lastUpdated = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignorar errores de cuota del navegador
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

  async syncWithCloud() {
    if (!this.cloudUserId) return null;

    const remote = await loadCloudSave(this.cloudUserId);
    const localUpdated = Number(this.data.lastUpdated) || 0;

    if (remote?.saveData) {
      const normalizedRemote = this.normalizeData(remote.saveData);
      const remoteUpdated = Math.max(Number(normalizedRemote.lastUpdated) || 0, remote.updatedAt || 0);

      if (remoteUpdated >= localUpdated) {
        this.data = normalizedRemote;
        this.applyElapsedTime({ syncCloud: false });
        this.save({ syncCloud: false });
        if (typeof this.onCloudSync === 'function') {
          this.onCloudSync('loaded');
        }
        return 'loaded';
      }
    }

    await this.pushToCloud();
    return 'uploaded';
  }

  clamp(v, min = 0, max = 100) {
    return Math.max(min, Math.min(max, v));
  }

  refreshExploreCounter() {
    const today = getTodayKey();
    if (this.data.exploreDate !== today) {
      this.data.exploreDate = today;
      this.data.exploresUsedToday = 0;
      this.save();
    }
  }

  getRemainingExplores() {
    this.refreshExploreCounter();
    return Math.max(0, MAX_EXPLORES_PER_DAY - this.data.exploresUsedToday);
  }

  getStoneCount(stoneId) {
    return this.data.stones?.[stoneId] ?? 0;
  }

  getTotalStones() {
    return Object.values(this.data.stones ?? {}).reduce((acc, n) => acc + (n || 0), 0);
  }

  applyElapsedTime(saveOptions = { syncCloud: true }) {
    const now = Date.now();
    const elapsedMs = Math.max(0, now - (this.data.lastUpdated || now));
    const hours = elapsedMs / (1000 * 60 * 60);

    if (hours <= 0) return;

    if (this.data.isEgg) {
      this.data.eggProgress = this.clamp(this.data.eggProgress + hours * 20);
    } else {
      this.data.ageHours += hours;

      if (this.data.isSleeping) {
        this.data.energy = this.clamp(this.data.energy + hours * 25);
        this.data.hunger = this.clamp(this.data.hunger - hours * 2);
        this.data.hygiene = this.clamp(this.data.hygiene - hours * 1.5);
      } else {
        this.data.hunger = this.clamp(this.data.hunger - hours * 5);
        this.data.hygiene = this.clamp(this.data.hygiene - hours * 3.5);
        this.data.energy = this.clamp(this.data.energy - hours * 3);
      }
    }

    this.save(saveOptions);
  }

  getCurrentSpecies() {
    return SPECIES[this.data.speciesId] || SPECIES[STARTER_IDS[0]];
  }

  registerDex(speciesId) {
    if (!this.data.pokedex.includes(speciesId)) {
      this.data.pokedex.push(speciesId);
    }
  }

  canHatch() {
    return this.data.isEgg && this.data.eggProgress >= 100;
  }

  hatch() {
    if (!this.canHatch()) return null;
    this.data.isEgg = false;
    this.data.eggProgress = 100;
    this.data.ageHours = 0.1;
    this.data.hunger = 85;
    this.data.friendship = 60;
    this.data.energy = 95;
    this.data.hygiene = 95;
    this.registerDex(this.data.speciesId);
    this.save();
    return this.getCurrentSpecies();
  }

  getMissingEvolutionRequirements() {
    const sp = this.getCurrentSpecies();
    const hasNext = Boolean(sp.nextId || sp.nextIds);
    if (!hasNext) return [];

    const missing = [];
    if (this.data.hunger < 100) missing.push(`Hambre 100% (${Math.round(this.data.hunger)}%)`);
    if (this.data.friendship < 100) missing.push(`Amistad 100% (${Math.round(this.data.friendship)}%)`);
    if (this.data.hygiene < 100) missing.push(`Higiene 100% (${Math.round(this.data.hygiene)}%)`);
    if (this.data.energy < 75) missing.push(`Energía ≥75% (${Math.round(this.data.energy)}%)`);
    if (sp.reqAgeHours && this.data.ageHours < sp.reqAgeHours) {
      missing.push(`Edad ${sp.reqAgeHours}h (${this.data.ageHours.toFixed(1)}h)`);
    }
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
      const unseen = sp.nextIds.filter((id) => !this.data.pokedex.includes(id));
      const pool = unseen.length > 0 ? unseen : sp.nextIds;
      nextId = pool[Math.floor(Math.random() * pool.length)];
    }

    this.data.speciesId = nextId;
    this.data.hunger = 75;
    this.data.hygiene = 80;
    this.registerDex(nextId);
    this.save();
    return this.getCurrentSpecies();
  }

  canFarewell() {
    if (this.data.isEgg) return false;
    const sp = this.getCurrentSpecies();
    const isFinal = !sp.nextId && !sp.nextIds;
    return isFinal && this.data.friendship >= 100;
  }

  completeAndStartNewEgg() {
    if (!this.canFarewell()) return null;
    const finishedId = this.data.speciesId;
    this.registerDex(finishedId);
    if (!this.data.completedFinals.includes(finishedId)) {
      this.data.completedFinals.push(finishedId);
    }
    this.data = this.createNewEggData(this.data);
    this.save();
    return this.getCurrentSpecies();
  }

  pet() {
    this.applyElapsedTime();
    if (this.data.isEgg) {
      this.data.eggProgress = this.clamp(this.data.eggProgress + 12);
      this.save();
      return {
        ok: true,
        msg: this.canHatch()
          ? '✨ ¡El huevo tiembla! Ya puedes eclosionarlo'
          : '🔥 Le das calorcito al huevo...',
      };
    }
    if (this.data.isSleeping) {
      return { ok: false, msg: '💤 Está durmiendo... despiértalo para acariciarlo' };
    }
    this.data.friendship = this.clamp(this.data.friendship + 10);
    this.data.energy = this.clamp(this.data.energy - 2);
    this.save();
    return { ok: true, msg: '💖 ¡Le encanta que lo acaricies!' };
  }

  feed() {
    this.applyElapsedTime();
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo aún no puede comer bayas' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para darle una baya' };
    this.data.hunger = this.clamp(this.data.hunger + 22);
    this.data.friendship = this.clamp(this.data.friendship + 4);
    this.save();
    return { ok: true, msg: '🫐 ¡Ñam! La baya le ha sentado genial' };
  }

  clean() {
    this.applyElapsedTime();
    if (this.data.isEgg) return { ok: false, msg: '🥚 El huevo ya está limpito' };
    if (this.data.isSleeping) return { ok: false, msg: '💤 Despiértalo primero para bañarlo' };
    this.data.hygiene = this.clamp(this.data.hygiene + 30);
    this.data.friendship = this.clamp(this.data.friendship + 3);
    this.save();
    return { ok: true, msg: '🫧 ¡Qué reluciente ha quedado!' };
  }

  explore() {
    this.applyElapsedTime();
    this.refreshExploreCounter();

    if (this.data.isSleeping) {
      return { ok: false, msg: '💤 Despiértalo primero para salir a explorar' };
    }
    if (this.data.exploresUsedToday >= MAX_EXPLORES_PER_DAY) {
      return { ok: false, msg: '🌿 Ya agotaste tus 3 exploraciones de hoy' };
    }

    this.data.exploresUsedToday += 1;
    if (!this.data.isEgg) {
      this.data.energy = this.clamp(this.data.energy - 8);
      this.data.friendship = this.clamp(this.data.friendship + 5);
    } else {
      this.data.eggProgress = this.clamp(this.data.eggProgress + 6);
    }

    let foundStone = null;
    const roll = Math.random();
    if (roll < 0.25) {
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

    if (foundStone) {
      return {
        ok: true,
        foundStone,
        msg: `${foundStone.emoji} ¡Encontraste una ${foundStone.name}!`,
      };
    }
    return {
      ok: true,
      foundStone: null,
      msg: '🌿 Exploraste la pradera, esta vez no había piedras',
    };
  }

  toggleSleep() {
    this.applyElapsedTime();
    if (this.data.isEgg) return '🥚 El huevo ya descansa en su nido';
    this.data.isSleeping = !this.data.isSleeping;
    this.save();
    return this.data.isSleeping ? '🌙 Se ha quedado dormido' : '☀️ ¡Buenos días!';
  }
}