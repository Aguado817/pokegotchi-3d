import './style.css';
import { GameState, MAX_EXPLORES_PER_DAY, MAX_LEVEL, MIN_FAREWELL_LEVEL } from './GameState.js';
import {
  SPECIES,
  STARTER_IDS,
  ALL_SPECIES_LIST,
  STONES,
  ALL_STONES_LIST,
  STONE_PRICE,
  SHOP_ITEMS,
  ALL_HABITATS_LIST,
  TROPHY_RULES,
  getSpriteUrl,
  getBackSpriteUrl,
  getFallbackSpriteUrl,
} from './species.js';
import {
  GYMS,
  WINS_PER_GYM,
  computeFighterStats,
  createGymEncounter,
  calculateDamage,
} from './gyms.js';
import {
  getGymParty,
  getLeagueStageConfig,
  buildLeagueEnemyParty,
  computeLeagueRewardPack,
} from './league.js';
import { createGymModalController } from './gymModal.js';
import { sound } from './sound.js';
import {
  isCloudConfigured,
  getSession,
  onAuthStateChange,
  signInWithPassword,
  signUpWithPassword,
  updateUserPassword,
  signOut,
} from './cloudSave.js';

const GYM_TRAINER_SPRITES = {
  1: '/trainers/brock.webp',
  2: '/trainers/misty.webp',
  3: '/trainers/surge.webp',
  4: '/trainers/erika.webp',
  5: '/trainers/koga.webp',
  6: '/trainers/sabrina.webp',
  7: '/trainers/blaine.webp',
  8: '/trainers/giovanni.webp',
};

const game = new GameState();
const TIME_MODES = ['day', 'sunset', 'night'];
let timeModeIndex = 0;
let isAnimatingEvent = false;
let currentSession = null;
let activeShopTab = 'items';
let activeBattle = null;
let dexViewMode = 'normal';
const pokeLoreCache = new Map();

const eggEl = document.getElementById('egg-sprite');
const spriteEl = document.getElementById('pokemon-sprite');
const petWrapper = document.getElementById('pet-wrapper');
const fxLayer = document.getElementById('fx-layer');
const toastEl = document.getElementById('status-toast');
const flashEl = document.getElementById('evo-flash');
const gymsModal = document.getElementById('gyms-modal');
const gymModalContent = document.getElementById('gymModalTabContent');
const battleModal = document.getElementById('battle-modal');
const shopModal = document.getElementById('shop-modal');
const dexModal = document.getElementById('pokedex-modal');
const dexDetailModal = document.getElementById('dex-detail-modal');
const stonesModal = document.getElementById('stones-modal');
const accountModal = document.getElementById('account-modal');

function openModal(modal) {
  if (!modal) return;
  modal.classList.remove('hidden-block');
  modal.style.display = 'flex';
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.add('hidden-block');
  modal.style.display = 'none';
}

function updateSoundButton() {
  const btn = document.getElementById('btn-sound');
  if (!btn) return;
  btn.textContent = sound.muted ? '🔇 Silencio' : '🔊 Sonido';
}

function updateAccountUI(statusText = null) {
  const btnAccount = document.getElementById('btn-account');
  const statusEl = document.getElementById('account-status');
  const loggedOutBox = document.getElementById('account-logged-out');
  const loggedInBox = document.getElementById('account-logged-in');
  const emailLabel = document.getElementById('account-email-label');

  if (!btnAccount || !statusEl || !loggedOutBox || !loggedInBox || !emailLabel) return;

  if (!isCloudConfigured()) {
    btnAccount.textContent = '☁️ Local';
    statusEl.textContent = 'Configura .env para activar la nube';
    loggedOutBox.classList.remove('hidden-block');
    loggedInBox.classList.add('hidden-block');
    return;
  }

  if (currentSession?.user) {
    btnAccount.textContent = '☁️ Nube ✓';
    statusEl.textContent = statusText || 'Sincronizado con tu cuenta';
    emailLabel.textContent = currentSession.user.email || currentSession.user.id;
    loggedOutBox.classList.add('hidden-block');
    loggedInBox.classList.remove('hidden-block');
  } else {
    btnAccount.textContent = '☁️ Cuenta';
    statusEl.textContent = statusText || 'Modo local (sin sesión)';
    loggedOutBox.classList.remove('hidden-block');
    loggedInBox.classList.add('hidden-block');
  }
}

function showToast(msg, autoHide = true) {
  if (!msg || !toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  if (autoHide) {
    clearTimeout(toastEl._timer);
    const duration = typeof autoHide === 'number' ? autoHide : 3200;
    toastEl._timer = setTimeout(() => toastEl.classList.add('hidden'), duration);
  }
}

function spawnFX(emojis, count = 5, fxClass = '') {
  if (!petWrapper || !fxLayer) return;
  const rect = petWrapper.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.4;
  const list = Array.isArray(emojis) ? emojis : [emojis];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = `fx-particle ${fxClass}`.trim();
    el.textContent = list[i % list.length];
    el.style.left = `${cx + (Math.random() - 0.5) * 150}px`;
    el.style.top = `${cy + (Math.random() - 0.5) * 60}px`;
    el.style.animationDelay = `${i * 0.07}s`;
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1450);
  }
}

function triggerPetAnimation(animClass = 'jump') {
  if (game.data.isEgg && eggEl) {
    eggEl.classList.remove('wobble');
    void eggEl.offsetWidth;
    eggEl.classList.add('wobble');
  } else if (spriteEl) {
    spriteEl.classList.remove('jump', 'anim-pet', 'anim-eat', 'anim-clean');
    void spriteEl.offsetWidth;
    spriteEl.classList.add(animClass);
  }
}

function loadCurrentSprite() {
  if (!spriteEl) return;
  const sp = game.getCurrentSpecies();
  const isShiny = Boolean(game.data.isShiny);
  spriteEl.classList.remove('fly-away', 'idle-breathe');
  spriteEl.classList.toggle('is-shiny', isShiny);

  spriteEl.onload = () => {
    const isMobile = window.innerWidth <= 600;
    const factor = isMobile ? 1.35 : 1.7;
    const maxH = isMobile ? 190 : 240;
    const targetHeight = Math.min(spriteEl.naturalHeight * factor, maxH);
    spriteEl.style.height = `${Math.round(targetHeight)}px`;
  };

  spriteEl.src = getSpriteUrl(sp.dexId, isShiny);
  spriteEl.onerror = () => {
    spriteEl.onerror = null;
    spriteEl.src = getFallbackSpriteUrl(sp.dexId, isShiny);
  };
}

function updateHabitat() {
  const active = game.data.activeHabitat || 'meadow';
  ALL_HABITATS_LIST.forEach((h) => {
    document.body.classList.remove(`habitat-${h.id}`);
  });
  document.body.classList.add(`habitat-${active}`);
}

// --- GIMNASIOS, LIGA Y ARENA DE COMBATE ---
function renderGyms() {
  const subEl = document.getElementById('gyms-subtitle');
  const badges = game.data.badges || [];
  if (subEl) {
    subEl.textContent = `Medallas: ${badges.length}/8 · Liga ganada: ${game.data.leagueWins || 0} veces`;
  }
  if (gymModalContent) {
    gymModalController.render(gymModalContent);
  }
}

const gymModalController = createGymModalController({
  gameState: game,
  onNotify: (msg) => showToast(msg),
  onStartGymBattle: (gymId) => {
    startGymBattleFlow(gymId, true);
  },
  onStartLeagueBattle: (stageIndex, teamSnapshot) => {
    startLeagueBattleFlow(stageIndex, teamSnapshot);
  },
});

if (gymsModal && gymModalContent) {
  gymModalController.bindTabs(gymsModal, gymModalContent);
}

function setBattleSprites(playerSpeciesId, enemySpeciesId, playerIsShiny = false) {
  const pSp = SPECIES[playerSpeciesId];
  const eSp = SPECIES[enemySpeciesId];

  const pImg = document.getElementById('battle-player-sprite');
  if (pImg && pSp) {
    pImg.classList.toggle('is-shiny', Boolean(playerIsShiny));
    pImg.src = getBackSpriteUrl(pSp.dexId, Boolean(playerIsShiny));
    pImg.onerror = () => {
      pImg.onerror = null;
      pImg.src = getFallbackSpriteUrl(pSp.dexId, Boolean(playerIsShiny));
    };
  }

  const eImg = document.getElementById('battle-enemy-sprite');
  if (eImg && eSp) {
    eImg.src = getSpriteUrl(eSp.dexId, false);
    eImg.onerror = () => {
      eImg.onerror = null;
      eImg.src = getFallbackSpriteUrl(eSp.dexId, false);
    };
  }
}

function updateBattleHUD() {
  if (!activeBattle) return;
  const { player, enemy } = activeBattle;
  const pSp = SPECIES[player.speciesId];
  const eSp = SPECIES[enemy.speciesId];

  const pPartyTag =
    activeBattle.mode === 'league'
      ? ` (${activeBattle.playerIdx + 1}/${activeBattle.playerParty.length})`
      : '';
  const ePartyTag =
    activeBattle.enemyParty && activeBattle.enemyParty.length > 1
      ? ` (${activeBattle.enemyIdx + 1}/${activeBattle.enemyParty.length})`
      : '';

  const shinyPrefix = player.isShiny ? '✨ ' : '';
  document.getElementById('battle-player-name').textContent = `${shinyPrefix}${pSp.name}${pPartyTag}`;
  document.getElementById('battle-player-lvl').textContent = `Nv. ${player.level}`;
  document.getElementById('battle-enemy-name').textContent = `${eSp.name}${ePartyTag}`;
  document.getElementById('battle-enemy-lvl').textContent = `Nv. ${enemy.level}`;

  const pPct = Math.max(0, Math.round((player.hp / player.maxHp) * 100));
  const ePct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));

  const pBar = document.getElementById('battle-player-hp-bar');
  const eBar = document.getElementById('battle-enemy-hp-bar');
  pBar.style.width = `${pPct}%`;
  eBar.style.width = `${ePct}%`;

  pBar.className = `hp-fill ${pPct <= 25 ? 'low' : pPct <= 50 ? 'mid' : ''}`.trim();
  eBar.className = `hp-fill ${ePct <= 25 ? 'low' : ePct <= 50 ? 'mid' : ''}`.trim();

  document.getElementById('battle-player-hp-text').textContent = `${Math.max(0, player.hp)} / ${player.maxHp} PS`;
  document.getElementById('battle-enemy-hp-text').textContent = `${Math.max(0, enemy.hp)} / ${enemy.maxHp} PS`;
}

function renderBattleMoves() {
  if (!activeBattle) return;
  const container = document.getElementById('battle-moves');
  if (!container) return;

  const disabled = activeBattle.busy || activeBattle.finished;
  container.innerHTML = activeBattle.player.moves
    .map(
      (m, idx) => `
      <button
        class="battle-move-btn"
        data-move-idx="${idx}"
        ${disabled || m.pp <= 0 ? 'disabled' : ''}
      >
        <div class="battle-move-title">${m.emoji} ${m.name}</div>
        <div class="battle-move-meta">${m.desc} · PP ${m.pp}/${m.maxPp}</div>
      </button>
    `
    )
    .join('');

  const potionBtn = document.getElementById('btn-battle-potion');
  const runBtn = document.getElementById('btn-battle-run');
  if (potionBtn) potionBtn.disabled = disabled || activeBattle.player.hp >= activeBattle.player.maxHp;
  if (runBtn) runBtn.disabled = activeBattle.busy;
  if (runBtn) {
    if (activeBattle.finished) {
      runBtn.textContent = '✕ Cerrar';
    } else {
      runBtn.textContent = activeBattle.mode === 'league' ? '🏳️ Abandonar Liga' : '🏃 Huir';
    }
  }
}

function setBattleLog(text) {
  const logEl = document.getElementById('battle-log');
  if (logEl) logEl.textContent = text;
}

function flashBattleHit(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  el.classList.remove('battle-hit');
  void el.offsetWidth;
  el.classList.add('battle-hit');
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function pickEnemyMove(battle) {
  const available = battle.enemy.moves.filter((m) => m.pp > 0);
  if (available.length === 0) return battle.enemy.moves[0];

  const playerHpRatio = battle.player.hp / Math.max(1, battle.player.maxHp);
  const canUseUltimate =
    playerHpRatio <= 0.65 || (battle.mode === 'league' && battle.stageIndex >= 2);

  const nonUlt = available.filter((m) => m.tier !== 3);
  const pool = !canUseUltimate && nonUlt.length > 0 ? nonUlt : available;

  const weighted = [];
  for (const m of pool) {
    let weight = 1;
    if (m.tier === 2) weight = 4;
    else if (m.tier === 1) weight = 2;
    else if (m.kind === 'boost') weight = battle.enemy.atkStage < 2 ? 1 : 0.2;
    else if (m.tier === 3) weight = playerHpRatio <= 0.4 ? 3 : 1.5;

    const copies = Math.max(1, Math.round(weight * 2));
    for (let i = 0; i < copies; i++) weighted.push(m);
  }

  return weighted[Math.floor(Math.random() * weighted.length)] || available[0];
}

function buildLeagueSnapshotFromBattle() {
  if (!activeBattle || activeBattle.mode !== 'league') return [];
  return activeBattle.playerParty.map((f) => ({
    speciesId: f.speciesId,
    level: f.level,
    maxHp: f.maxHp,
    hp: Math.max(0, f.hp),
    fainted: f.hp <= 0,
  }));
}

async function playPokeballReleaseAnimation() {
  const stage = document.querySelector('.battle-stage');
  if (!stage) return;

  const ball = document.createElement('div');
  ball.className = 'pokeball-throw';
  stage.appendChild(ball);
  sound.playPet(false);
  await wait(620);

  ball.remove();

  const flash = document.createElement('div');
  flash.className = 'pokeball-flash';
  stage.appendChild(flash);
  sound.playExplore(true);
  await wait(160);

  setTimeout(() => flash.remove(), 300);
}

async function playTrainerIntro({ trainerSprite, trainerTitle, introQuote, enemySpeciesId, enemyLevel }) {
  const eImg = document.getElementById('battle-enemy-sprite');
  const eSp = SPECIES[enemySpeciesId];

  if (trainerSprite && eImg) {
    const loaded = await new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve(true);
      probe.onerror = () => resolve(false);
      probe.src = trainerSprite;
    });

    if (loaded) {
      eImg.classList.remove('trainer-exit', 'pokemon-pop-in');
      eImg.src = trainerSprite;
      setBattleLog(introQuote ? `${trainerTitle}: ${introQuote}` : `¡${trainerTitle} te desafía!`);
      await wait(1250);

      setBattleLog(`🔴 ¡${trainerTitle} lanza una Poké Ball!`);
      eImg.classList.add('trainer-exit');
      await playPokeballReleaseAnimation();
    }
  }

  if (eImg && eSp) {
    eImg.classList.remove('trainer-exit', 'pokemon-pop-in');
    eImg.src = getSpriteUrl(eSp.dexId, false);
    eImg.onerror = () => {
      eImg.onerror = null;
      eImg.src = getFallbackSpriteUrl(eSp.dexId, false);
    };
    void eImg.offsetWidth;
    eImg.classList.add('pokemon-pop-in');
  }

  setBattleLog(`¡${trainerTitle} envía a ${eSp.name} (Nv. ${enemyLevel})!`);
  await wait(700);
  eImg?.classList.remove('pokemon-pop-in');
}

async function startGymBattleFlow(gymId, alreadyStarted = false) {
  if (!alreadyStarted) {
    const startRes = game.startGymBattle(gymId);
    if (!startRes.ok) {
      showToast(startRes.msg);
      return;
    }
  }

  const wins = game.getGymWins(gymId);
  const encounter = createGymEncounter(gymId, wins);
  if (!encounter) return;

  const d = game.data;
  const player = computeFighterStats({
    speciesId: d.speciesId,
    level: d.level,
    personalityId: d.personalityId,
    hunger: d.hunger,
    friendship: d.friendship,
    hygiene: d.hygiene,
    isEnemy: false,
  });
  player.isShiny = Boolean(d.isShiny);

  const enemyParty = encounter.isLeader
    ? getGymParty(gymId, encounter.enemy.speciesId, encounter.gym.leaderLevel)
    : [encounter.enemy];

  activeBattle = {
    mode: 'gym',
    ...encounter,
    player,
    playerParty: [player],
    playerIdx: 0,
    enemyParty,
    enemyIdx: 0,
    enemy: enemyParty[0],
    busy: true,
    finished: false,
  };

  document.getElementById('battle-title').textContent = `${encounter.gym.badgeEmoji} ${encounter.gym.name}`;
  document.getElementById('battle-subtitle').textContent = encounter.isLeader
    ? `¡Combate por la ${encounter.gym.badgeName} contra ${encounter.trainerTitle}!`
    : `${encounter.trainerTitle} · Combate ${Math.min(9, wins + 1)}/10`;

  setBattleSprites(player.speciesId, activeBattle.enemy.speciesId, player.isShiny);
  closeModal(gymsModal);
  updateUI();
  updateBattleHUD();
  renderBattleMoves();
  openModal(battleModal);

  if (encounter.isLeader) {
    await playTrainerIntro({
      trainerSprite: GYM_TRAINER_SPRITES[gymId],
      trainerTitle: encounter.trainerTitle,
      introQuote: `«¡Demuéstrame si mereces la ${encounter.gym.badgeName}!»`,
      enemySpeciesId: activeBattle.enemy.speciesId,
      enemyLevel: activeBattle.enemy.level,
    });
  }

  if (!activeBattle) return;
  activeBattle.busy = false;
  setBattleLog(`¿Qué hará ${SPECIES[player.speciesId].name}?`);
  renderBattleMoves();
}

async function startLeagueBattleFlow(stageIndex, teamSnapshot) {
  const stageCfg = getLeagueStageConfig(stageIndex);
  if (!stageCfg) return;

  const enemyParty = buildLeagueEnemyParty(stageIndex);
  if (enemyParty.length === 0) return;

  const sourceTeam = Array.isArray(teamSnapshot) && teamSnapshot.length > 0
    ? teamSnapshot
    : game.data.leagueTeam || [];

  const shinyFinals = game.data.shinyCompletedFinals || [];

  const playerParty = sourceTeam.map((member) => {
    const fighter = computeFighterStats({
      speciesId: member.speciesId,
      level: Math.max(50, Number(member.level) || 50),
      isEnemy: false,
    });
    const ratio = member.maxHp > 0 ? Math.max(0, Math.min(1, member.hp / member.maxHp)) : 1;
    fighter.hp = member.fainted ? 0 : Math.max(0, Math.round(fighter.maxHp * ratio));
    fighter.isShiny = shinyFinals.includes(member.speciesId);
    return fighter;
  });

  const firstAliveIdx = playerParty.findIndex((f) => f.hp > 0);
  if (firstAliveIdx === -1) {
    game.failOrAbandonLeague('defeat');
    showToast('💫 Todo tu equipo está debilitado. La Liga se reinicia.');
    renderGyms();
    return;
  }

  activeBattle = {
    mode: 'league',
    stageIndex,
    stageCfg,
    trainerTitle: stageCfg.title,
    playerParty,
    playerIdx: firstAliveIdx,
    player: playerParty[firstAliveIdx],
    enemyParty,
    enemyIdx: 0,
    enemy: enemyParty[0],
    busy: true,
    finished: false,
  };

  document.getElementById('battle-title').textContent = `🏆 Liga Pokémon (${stageIndex + 1}/5)`;
  document.getElementById('battle-subtitle').textContent = `${stageCfg.title} · Especialidad: ${stageCfg.specialty}`;

  setBattleSprites(activeBattle.player.speciesId, activeBattle.enemy.speciesId, activeBattle.player.isShiny);
  closeModal(gymsModal);
  updateUI();
  updateBattleHUD();
  renderBattleMoves();
  openModal(battleModal);

  await playTrainerIntro({
    trainerSprite: stageCfg.trainerSprite,
    trainerTitle: stageCfg.title,
    introQuote: stageCfg.introQuote,
    enemySpeciesId: activeBattle.enemy.speciesId,
    enemyLevel: activeBattle.enemy.level,
  });

  if (!activeBattle) return;
  activeBattle.busy = false;
  setBattleLog(`¿Qué hará ${SPECIES[activeBattle.player.speciesId].name}?`);
  renderBattleMoves();
}

async function executeAttack(attacker, defender, move, isPlayerAttacking) {
  const attName = SPECIES[attacker.speciesId].name;
  const defName = SPECIES[defender.speciesId].name;
  const targetSpriteId = isPlayerAttacking ? 'battle-enemy-sprite' : 'battle-player-sprite';

  move.pp = Math.max(0, move.pp - 1);

  if (move.kind === 'boost') {
    attacker.atkStage = Math.min(3, attacker.atkStage + 1);
    attacker.defStage = Math.min(3, attacker.defStage + 1);
    sound.playPet(false);
    setBattleLog(`${attName} usó ${move.name}. ¡Subieron su Ataque y su Defensa!`);
    await wait(900);
    return false;
  }

  const res = calculateDamage(attacker, defender, move);
  if (!res.hit) {
    setBattleLog(`${attName} usó ${move.name}... ¡pero falló!`);
    await wait(900);
    return false;
  }

  defender.hp = Math.max(0, defender.hp - res.damage);
  sound.playExplore(res.crit);
  flashBattleHit(targetSpriteId);
  updateBattleHUD();

  const critTxt = res.crit ? ' ¡Golpe crítico!' : '';
  setBattleLog(`${attName} usó ${move.name} e hizo ${res.damage} de daño a ${defName}.${critTxt}`);
  await wait(1000);

  return defender.hp <= 0;
}

async function handleEnemyKO() {
  const nextEnemyIdx = activeBattle.enemyIdx + 1;
  if (nextEnemyIdx < activeBattle.enemyParty.length) {
    activeBattle.enemyIdx = nextEnemyIdx;
    activeBattle.enemy = activeBattle.enemyParty[nextEnemyIdx];
    const nextSp = SPECIES[activeBattle.enemy.speciesId];
    const eImg = document.getElementById('battle-enemy-sprite');

    setBattleLog(`🔴 ¡${activeBattle.trainerTitle} lanza otra Poké Ball!`);
    await playPokeballReleaseAnimation();

    setBattleSprites(
      activeBattle.player.speciesId,
      activeBattle.enemy.speciesId,
      Boolean(activeBattle.player.isShiny)
    );
    updateBattleHUD();
    if (eImg) {
      eImg.classList.remove('pokemon-pop-in');
      void eImg.offsetWidth;
      eImg.classList.add('pokemon-pop-in');
    }
    setBattleLog(`🔴 ¡${activeBattle.trainerTitle} saca a ${nextSp.name} (Nv. ${activeBattle.enemy.level})!`);
    await wait(900);
    eImg?.classList.remove('pokemon-pop-in');
    return false;
  }
  return true;
}

async function handlePlayerKO() {
  if (activeBattle.mode === 'league') {
    game.syncLeagueTeamSnapshot(buildLeagueSnapshotFromBattle());
    const nextIdx = activeBattle.playerParty.findIndex((f, idx) => idx !== activeBattle.playerIdx && f.hp > 0);
    if (nextIdx !== -1) {
      activeBattle.playerIdx = nextIdx;
      activeBattle.player = activeBattle.playerParty[nextIdx];
      const nextSp = SPECIES[activeBattle.player.speciesId];
      setBattleSprites(
        activeBattle.player.speciesId,
        activeBattle.enemy.speciesId,
        Boolean(activeBattle.player.isShiny)
      );
      updateBattleHUD();
      setBattleLog(`🔄 ¡Adelante, ${activeBattle.player.isShiny ? '✨ ' : ''}${nextSp.name}!`);
      await wait(900);
      return false;
    }
  }
  return true;
}

async function finishBattle(playerWon) {
  if (!activeBattle) return;
  activeBattle.finished = true;
  activeBattle.busy = false;

  if (activeBattle.mode === 'league') {
    if (playerWon) {
      sound.playEvolution();
      const snapshot = buildLeagueSnapshotFromBattle().map((m) => {
        if (m.fainted || m.hp <= 0) return m;
        const heal = Math.round(m.maxHp * 0.15);
        return { ...m, hp: Math.min(m.maxHp, m.hp + heal) };
      });
      const res = game.advanceLeagueStage(snapshot, computeLeagueRewardPack);

      if (res?.completed) {
        const rotTxt = res.pack?.rotatingReward
          ? ` · +${res.pack.rotatingReward.amount} ${
              res.pack.rotatingReward.type === 'evolution_stones' ? 'Piedras Evolutivas' : 'Caramelos Raros'
            }`
          : '';
        const firstTxt = res.pack?.firstTimeUnlocks ? ' · 👑 Título de Campeón desbloqueado!' : '';
        const msg = `🏆 ¡HAS CONQUISTADO LA LIGA POKÉMON! (Victorias: ${res.leagueWins}) +${res.pack?.exp || 0} EXP · +${res.pack?.berries || 0} Bayas${firstTxt}${rotTxt}`;
        setBattleLog(msg);
        showToast(msg);
      } else {
        const nextStage = (res?.nextStage ?? activeBattle.stageIndex + 1) + 1;
        const msg = `🏆 ¡Victoria contra ${activeBattle.trainerTitle}! Tus Pokémon vivos recuperan un 15% de PS. Avanzas al escalón ${nextStage}/5.`;
        setBattleLog(msg);
        showToast(msg);
      }
    } else {
      game.failOrAbandonLeague('defeat');
      const msg = '💫 Todo tu equipo ha caído. La Liga vuelve al escalón 1 y los stats se descongelan.';
      setBattleLog(msg);
      showToast(msg);
    }

    updateUI();
    renderGyms();
    renderBattleMoves();
    return;
  }

  if (playerWon) {
    sound.playEvolution();
    const res = game.recordGymVictory(activeBattle.gym, activeBattle.isLeader);
    let msg = `🏆 ¡Victoria! +${res.expRes.expGained} EXP · +${res.coinsGained} 💰`;
    if (res.expRes.leveledUp) msg += ` · ¡Subió a Nv. ${res.expRes.newLevel}!`;
    if (res.newBadge) {
      msg += ` · ¡Ganaste la ${activeBattle.gym.badgeEmoji} ${activeBattle.gym.badgeName}!`;
      if (game.hasShinyUnlocked()) {
        msg += ' · ✨ ¡Crianza Shiny de Kanto desbloqueada (50%)!';
      }
    }
    if (res.unlockedTrophies.length > 0) {
      const names = res.unlockedTrophies.map((t) => `${t.emoji} ${t.name}`).join(', ');
      msg += ` · 🏆 Trofeo desbloqueado: ${names}!`;
    }
    setBattleLog(msg);
    showToast(msg, 5000);
  } else {
    game.recordGymDefeat();
    const pName = SPECIES[activeBattle.player.speciesId].name;
    const msg = `💫 ${pName} se ha debilitado. Cuídalo y vuelve a intentarlo.`;
    setBattleLog(msg);
    showToast(msg);
  }

  updateUI();
  renderGyms();
  renderBattleMoves();
}

async function handlePlayerMove(moveIdx) {
  if (!activeBattle || activeBattle.busy || activeBattle.finished) return;
  const move = activeBattle.player.moves[moveIdx];
  if (!move || move.pp <= 0) return;

  activeBattle.busy = true;
  renderBattleMoves();

  const enemyMove = pickEnemyMove(activeBattle);
  const playerFirst = activeBattle.player.spd >= activeBattle.enemy.spd;

  if (playerFirst) {
    const enemyKO = await executeAttack(activeBattle.player, activeBattle.enemy, move, true);
    if (enemyKO) {
      const allEnemyDown = await handleEnemyKO();
      if (allEnemyDown) {
        await finishBattle(true);
        return;
      }
    } else {
      const playerKO = await executeAttack(activeBattle.enemy, activeBattle.player, enemyMove, false);
      if (playerKO) {
        const allPlayerDown = await handlePlayerKO();
        if (allPlayerDown) {
          await finishBattle(false);
          return;
        }
      }
    }
  } else {
    const playerKO = await executeAttack(activeBattle.enemy, activeBattle.player, enemyMove, false);
    if (playerKO) {
      const allPlayerDown = await handlePlayerKO();
      if (allPlayerDown) {
        await finishBattle(false);
        return;
      }
    } else {
      const enemyKO = await executeAttack(activeBattle.player, activeBattle.enemy, move, true);
      if (enemyKO) {
        const allEnemyDown = await handleEnemyKO();
        if (allEnemyDown) {
          await finishBattle(true);
          return;
        }
      }
    }
  }

  if (activeBattle.mode === 'league') {
    game.syncLeagueTeamSnapshot(buildLeagueSnapshotFromBattle());
  }

  activeBattle.busy = false;
  setBattleLog(`¿Qué hará ${SPECIES[activeBattle.player.speciesId].name}?`);
  renderBattleMoves();
}

async function handleBattlePotion() {
  if (!activeBattle || activeBattle.busy || activeBattle.finished) return;
  if (activeBattle.player.hp >= activeBattle.player.maxHp) return;

  const res = game.useBattlePotion();
  if (!res.ok) {
    showToast(res.msg);
    return;
  }

  activeBattle.busy = true;
  renderBattleMoves();

  const heal = Math.round(activeBattle.player.maxHp * 0.45);
  activeBattle.player.hp = Math.min(activeBattle.player.maxHp, activeBattle.player.hp + heal);
  sound.playClean();
  updateUI();
  updateBattleHUD();
  setBattleLog(`🧴 Usaste una Poción (-50 💰). ¡${SPECIES[activeBattle.player.speciesId].name} recuperó ${heal} PS!`);
  await wait(950);

  const enemyMove = pickEnemyMove(activeBattle);
  const playerKO = await executeAttack(activeBattle.enemy, activeBattle.player, enemyMove, false);
  if (playerKO) {
    const allPlayerDown = await handlePlayerKO();
    if (allPlayerDown) {
      await finishBattle(false);
      return;
    }
  }

  if (activeBattle.mode === 'league') {
    game.syncLeagueTeamSnapshot(buildLeagueSnapshotFromBattle());
  }

  activeBattle.busy = false;
  setBattleLog(`¿Qué hará ${SPECIES[activeBattle.player.speciesId].name}?`);
  renderBattleMoves();
}

// --- TIENDA ---
function setShopTab(tab) {
  activeShopTab = tab;
  document.querySelectorAll('.shop-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shopTab === tab);
  });

  document.getElementById('shop-items-grid')?.classList.toggle('hidden-block', tab !== 'items');
  document.getElementById('shop-stones-grid')?.classList.toggle('hidden-block', tab !== 'stones');
  document.getElementById('shop-habitats-grid')?.classList.toggle('hidden-block', tab !== 'habitats');
}

function renderShop() {
  const balanceEl = document.getElementById('shop-balance');
  const itemsGrid = document.getElementById('shop-items-grid');
  const stonesGrid = document.getElementById('shop-stones-grid');
  const habitatsGrid = document.getElementById('shop-habitats-grid');
  if (!itemsGrid || !stonesGrid) return;

  const coins = game.data.coins || 0;
  const sp = game.getCurrentSpecies();

  document.getElementById('tab-count-items').textContent = `(${SHOP_ITEMS.length})`;
  document.getElementById('tab-count-stones').textContent = `(${ALL_STONES_LIST.length})`;
  document.getElementById('tab-count-habitats').textContent = `(${ALL_HABITATS_LIST.length})`;

  if (balanceEl) {
    balanceEl.textContent = `Saldo disponible: ${coins} 💰`;
  }

  itemsGrid.innerHTML = SHOP_ITEMS.map((item) => {
    const isActiveIncense = Boolean(item.incenseType && game.data.activeIncense === item.incenseType);
    const canAfford = coins >= item.price;
    const priceLabel = isActiveIncense ? 'Activo ✓' : `Comprar · ${item.price} 💰`;
    const priceColor = isActiveIncense ? '#4ade80' : canAfford ? '#fde047' : '#cbd5e1';

    return `
      <div
        class="dex-card clickable ${isActiveIncense || canAfford ? 'unlocked' : 'locked'} ${isActiveIncense ? 'crowned' : ''}"
        data-item-id="${item.id}"
      >
        ${isActiveIncense ? '<span class="dex-crown" title="Activo para el próximo huevo">✓</span>' : ''}
        <div class="stone-emoji">${item.emoji}</div>
        <div class="dex-name">${item.name}</div>
        <div class="dex-num" style="margin-bottom: 4px;">${item.desc}</div>
        <div class="dex-num" style="font-weight: 700; color: ${priceColor};">
          ${priceLabel}
        </div>
      </div>
    `;
  }).join('');

  stonesGrid.innerHTML = ALL_STONES_LIST.map((st) => {
    const count = game.getStoneCount(st.id);
    const canAfford = coins >= STONE_PRICE;
    const isNeeded = !game.data.isEgg && sp.reqStone === st.id;
    return `
      <div
        class="dex-card clickable ${canAfford ? 'unlocked' : 'locked'} ${isNeeded ? 'crowned' : ''}"
        data-stone-id="${st.id}"
      >
        ${isNeeded ? '<span class="dex-crown" title="Necesaria para tu Pokémon actual">⭐</span>' : ''}
        <div class="stone-emoji">${st.emoji}</div>
        <div class="dex-name">${st.name}</div>
        <div class="dex-num">Tienes: x${count}</div>
        <div class="dex-num" style="font-weight: 700; color: ${canAfford ? '#fde047' : '#cbd5e1'};">
          Comprar · ${STONE_PRICE} 💰
        </div>
      </div>
    `;
  }).join('');

  if (habitatsGrid) {
    const unlocked = game.data.unlockedHabitats || ['meadow'];
    const active = game.data.activeHabitat || 'meadow';

    habitatsGrid.innerHTML = ALL_HABITATS_LIST.map((hab) => {
      const isUnlocked = unlocked.includes(hab.id);
      const isActive = active === hab.id;
      const isExclusiveLocked = Boolean(hab.leagueExclusive && !isUnlocked);
      const canAfford = !isExclusiveLocked && coins >= hab.price;

      const label = isActive
        ? 'Equipado ✓'
        : isUnlocked
          ? 'Equipar'
          : isExclusiveLocked
            ? '🔒 Premio Liga'
            : `Comprar · ${hab.price} 💰`;

      const color = isActive
        ? '#4ade80'
        : isUnlocked
          ? '#38bdf8'
          : isExclusiveLocked
            ? '#fbbf24'
            : canAfford
              ? '#fde047'
              : '#cbd5e1';

      return `
        <div
          class="dex-card clickable ${isUnlocked || canAfford ? 'unlocked' : 'locked'} ${isActive ? 'crowned' : ''}"
          data-habitat-id="${hab.id}"
        >
          ${isActive ? '<span class="dex-crown" title="Hábitat activo">✓</span>' : ''}
          <div class="stone-emoji">${hab.emoji}</div>
          <div class="dex-name">${hab.name}</div>
          <div class="dex-num" style="font-weight: 700; color: ${color};">
            ${label}
          </div>
        </div>
      `;
    }).join('');
  }

  setShopTab(activeShopTab);
}

// --- FICHA DE POKÉMON EN POKÉDEX ---
function findPreEvolution(speciesId) {
  return ALL_SPECIES_LIST.find(
    (s) => s.nextId === speciesId || (Array.isArray(s.nextIds) && s.nextIds.includes(speciesId))
  );
}

function buildEvolutionTips(sp, isShinyView = false) {
  if (sp.isTrophy) {
    if (isShinyView) {
      return [
        '✨ <strong>Legendario Shiny criable</strong>: al conseguir las 8 medallas puede nacer de un Huevo Misterioso Shiny.',
        `👑 Llévalo al <strong>Nv. ${MIN_FAREWELL_LEVEL}</strong> y <strong>100% Amistad</strong> para enviarlo a la Pokédex Shiny (+300 💰 y corona 👑).`,
      ];
    }

    const rule = TROPHY_RULES[sp.id];
    const tips = [
      '🏆 <strong>Trofeo Legendario</strong>: recompensa en la Pokédex normal (su versión ✨ Shiny sí se puede criar en huevos al tener las 8 medallas).',
    ];
    if (rule) {
      tips.push(`🎯 Requisito: ${rule.hint}`);
      if (rule.kind === 'farewell') {
        const current = game.data.farewellsByType?.[rule.farewellType] || 0;
        const typeLabel =
          rule.farewellType === 'fire'
            ? 'Fuego'
            : rule.farewellType === 'water'
              ? 'Agua/Hielo'
              : 'Eléctrico';
        let progress = `📊 Progreso: <strong>${current}/${rule.reqFarewells}</strong> de ${typeLabel} enviados a la Pokédex`;
        if (rule.reqBadges > 0) {
          const badges = (game.data.badges || []).length;
          progress += ` · <strong>${badges}/${rule.reqBadges}</strong> Líderes derrotados`;
        }
        tips.push(progress);
      } else if (rule.kind === 'gym') {
        const beaten = (game.data.badges || []).includes(rule.reqGym);
        tips.push(beaten ? '✅ ¡Medalla conseguida!' : `📊 Progreso: Gimnasio ${rule.reqGym} pendiente.`);
      }
    }
    return tips;
  }

  const tips = [];
  const pre = findPreEvolution(sp.id);

  if (STARTER_IDS.includes(sp.id)) {
    tips.push(
      isShinyView
        ? '✨ Nace directamente al eclosionar un Huevo Misterioso Shiny (50% de probabilidad tras conseguir las 8 medallas).'
        : '🥚 Nace directamente al eclosionar un Huevo Misterioso.'
    );
  } else if (pre) {
    const stoneTxt = pre.reqStone
      ? ` + ${STONES[pre.reqStone].emoji} ${STONES[pre.reqStone].name}`
      : '';
    tips.push(
      `⬆️ Evoluciona de <strong>${pre.name}</strong> al llegar a <strong>Nv. ${pre.reqLevel}</strong>${stoneTxt}.`
    );
  }

  if (sp.nextId || sp.nextIds) {
    const targetName = sp.nextIds
      ? 'Vaporeon, Jolteon o Flareon'
      : `<strong>${SPECIES[sp.nextId].name}</strong>`;
    const stoneTxt = sp.reqStone
      ? ` y tener una <strong>${STONES[sp.reqStone].emoji} ${STONES[sp.reqStone].name}</strong>`
      : '';
    tips.push(
      `✨ Evoluciona a ${targetName} al alcanzar <strong>Nv. ${sp.reqLevel}</strong>${stoneTxt}.`
    );
    tips.push('💚 Cuidados para evolucionar: Hambre 100%, Amistad 100%, Higiene 100% y Energía ≥75%.');
  } else if (pre) {
    tips.push(
      '👑 Evolución final: alcanza <strong>100% Amistad</strong> para enviarlo a la Pokédex (+300 💰 y corona 👑).'
    );
  } else {
    tips.push(
      `👑 Pokémon sin evolución: llévalo al <strong>Nv. ${MIN_FAREWELL_LEVEL}</strong> y <strong>100% Amistad</strong> para enviarlo a la Pokédex (+300 💰 y corona 👑).`
    );
  }

  return tips;
}

async function fetchPokeLore(dexId) {
  if (pokeLoreCache.has(dexId)) return pokeLoreCache.get(dexId);

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${dexId}`);
    if (!res.ok) throw new Error('API error');
    const json = await res.json();

    const genusEntry =
      json.genera?.find((g) => g.language.name === 'es') ||
      json.genera?.find((g) => g.language.name === 'en');
    const flavorEntry =
      json.flavor_text_entries?.find((f) => f.language.name === 'es') ||
      json.flavor_text_entries?.find((f) => f.language.name === 'en');

    const info = {
      genus: genusEntry?.genus || 'Pokémon',
      lore: (flavorEntry?.flavor_text || 'Sin descripción disponible.')
        .replace(/[\n\f\r]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    };
    pokeLoreCache.set(dexId, info);
    return info;
  } catch {
    return {
      genus: 'Pokémon',
      lore: 'No se pudo cargar la descripción oficial en este momento.',
    };
  }
}

async function openPokemonDetail(speciesId, isShinyView = false) {
  const sp = SPECIES[speciesId];
  if (!sp) return;

  const registered = isShinyView ? (game.data.shinyPokedex || []) : game.data.pokedex;
  const crowned = isShinyView ? (game.data.shinyCompletedFinals || []) : game.data.completedFinals;

  const isUnlocked = registered.includes(sp.id);
  const isCrowned = crowned.includes(sp.id);
  const badgeIcon = !isShinyView && sp.isTrophy ? ' 🏆' : isCrowned ? ' 👑' : '';
  const shinyTag = isShinyView ? '✨ ' : '';

  document.getElementById('detail-name').textContent = isUnlocked
    ? `${sp.emoji} ${shinyTag}${sp.name}${badgeIcon}`
    : !isShinyView && sp.isTrophy
      ? '🏆 Trofeo Legendario'
      : isShinyView
        ? '✨ Pokémon Shiny desconocido'
        : '❓ Pokémon desconocido';
  document.getElementById('detail-num').textContent = `#${String(sp.dexId).padStart(3, '0')}`;

  const imgEl = document.getElementById('detail-img');
  imgEl.src = getFallbackSpriteUrl(sp.dexId, isShinyView);
  imgEl.classList.toggle('locked-img', !isUnlocked);

  const metaEl = document.getElementById('detail-meta');
  const loreEl = document.getElementById('detail-lore');
  const tipsEl = document.getElementById('detail-tips');

  tipsEl.innerHTML = buildEvolutionTips(sp, isShinyView)
    .map((t) => `<li>${t}</li>`)
    .join('');

  if (!isUnlocked) {
    metaEl.textContent = isShinyView
      ? 'Aún no registrado en tu Pokédex Shiny'
      : sp.isTrophy
        ? 'Trofeo aún bloqueado'
        : 'Aún no registrado en tu Pokédex';
    loreEl.textContent = isShinyView
      ? 'Consigue las 8 medallas y cría este Pokémon en su forma Shiny para registrarlo aquí.'
      : sp.isTrophy
        ? 'Cumple el requisito de abajo para desbloquear este Pokémon Legendario como trofeo.'
        : 'Registra este Pokémon en tu aventura para desbloquear su información oficial de la Pokédex.';
    openModal(dexDetailModal);
    return;
  }

  metaEl.textContent = 'Cargando categoría...';
  loreEl.textContent = 'Cargando datos de la Pokédex...';
  openModal(dexDetailModal);

  const info = await fetchPokeLore(sp.dexId);
  metaEl.textContent = isShinyView ? `${info.genus} · Variocolor ✨` : info.genus;
  loreEl.textContent = info.lore;
}

function ensureDexTabs() {
  const modal = document.getElementById('pokedex-modal');
  const grid = document.getElementById('pokedex-grid');
  if (!modal || !grid) return;

  let tabs = document.getElementById('pokedex-mode-tabs');
  if (!tabs) {
    tabs = document.createElement('div');
    tabs.id = 'pokedex-mode-tabs';
    tabs.className = 'dex-mode-tabs';
    grid.parentNode.insertBefore(tabs, grid);
  }

  const unlocked = game.hasShinyUnlocked();
  if (!unlocked) dexViewMode = 'normal';

  const normalCount = (game.data.pokedex || []).length;
  const shinyCount = (game.data.shinyPokedex || []).length;

  tabs.innerHTML = `
    <button type="button" class="glass-btn dex-tab-btn ${dexViewMode === 'normal' ? 'active' : ''}" data-dex-mode="normal">
      📖 Normal (${normalCount}/${ALL_SPECIES_LIST.length})
    </button>
    <button type="button" class="glass-btn dex-tab-btn ${dexViewMode === 'shiny' ? 'active' : ''}" data-dex-mode="shiny" ${unlocked ? '' : 'disabled title="Consigue las 8 medallas para desbloquear la crianza Shiny"'}>
      ${unlocked ? `✨ Shiny (${shinyCount}/${ALL_SPECIES_LIST.length})` : '🔒 Shiny (8 medallas)'}
    </button>
  `;

  tabs.querySelectorAll('[data-dex-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      dexViewMode = btn.dataset.dexMode;
      renderPokedex();
    });
  });
}

function renderPokedex() {
  const grid = document.getElementById('pokedex-grid');
  if (!grid) return;

  ensureDexTabs();
  const isShinyView = dexViewMode === 'shiny' && game.hasShinyUnlocked();
  const registered = isShinyView ? (game.data.shinyPokedex || []) : game.data.pokedex;
  const crowned = isShinyView ? (game.data.shinyCompletedFinals || []) : game.data.completedFinals;

  document.getElementById('dex-subtitle').textContent = isShinyView
    ? `✨ Shiny: ${registered.length} de ${ALL_SPECIES_LIST.length} registrados · ${crowned.length} 👑 · Toca uno para ver su ficha`
    : `${registered.length} de ${ALL_SPECIES_LIST.length} registrados · ${crowned.length} 👑 · Toca uno para ver su ficha`;

  grid.innerHTML = ALL_SPECIES_LIST.map((sp) => {
    const isUnlocked = registered.includes(sp.id);
    const isCrowned = crowned.includes(sp.id);
    const imgUrl = getFallbackSpriteUrl(sp.dexId, isShinyView);
    const cornerBadge = !isShinyView && sp.isTrophy
      ? '<span class="dex-crown" title="Trofeo Legendario">🏆</span>'
      : isCrowned
        ? '<span class="dex-crown" title="Línea completada">👑</span>'
        : isShinyView && isUnlocked
          ? '<span class="dex-crown" title="Shiny registrado">✨</span>'
          : '';

    return `
      <div
        class="dex-card clickable ${isUnlocked ? 'unlocked' : 'locked'} ${isCrowned || (!isShinyView && sp.isTrophy && isUnlocked) ? 'crowned' : ''}"
        data-species-id="${sp.id}"
      >
        ${cornerBadge}
        <img src="${imgUrl}" alt="${isUnlocked ? sp.name : '???'}" loading="lazy" />
        <div class="dex-name">${isUnlocked ? (isShinyView ? `✨ ${sp.name}` : sp.name) : '???'}</div>
        <div class="dex-num">#${String(sp.dexId).padStart(3, '0')}</div>
      </div>
    `;
  }).join('');
}

function renderStones() {
  const grid = document.getElementById('stones-grid');
  if (!grid) return;
  const sp = game.getCurrentSpecies();

  grid.innerHTML = ALL_STONES_LIST.map((st) => {
    const count = game.getStoneCount(st.id);
    const isNeeded = !game.data.isEgg && sp.reqStone === st.id;
    return `
      <div class="dex-card ${count > 0 ? 'unlocked' : 'locked'} ${isNeeded ? 'crowned' : ''}">
        ${isNeeded ? '<span class="dex-crown" title="Necesaria para tu Pokémon actual">⭐</span>' : ''}
        <div class="stone-emoji">${st.emoji}</div>
        <div class="dex-name">${st.name}</div>
        <div class="dex-num">Cantidad: x${count}</div>
      </div>
    `;
  }).join('');
}

function updateLighting() {
  const mode = !game.data.isEgg && game.data.isSleeping ? 'night' : TIME_MODES[timeModeIndex];
  document.body.classList.remove('mode-day', 'mode-sunset', 'mode-night');
  document.body.classList.add(`mode-${mode}`);

  const labels = { day: '☀️ Día', sunset: '🌇 Atardecer', night: '🌙 Noche' };
  const btnTime = document.getElementById('btn-time');
  if (btnTime) btnTime.textContent = labels[TIME_MODES[timeModeIndex]];
}

function updateUI() {
  const d = game.data;
  const sp = game.getCurrentSpecies();
  const personality = game.getPersonality();

  document.getElementById('badges-count').textContent = `${(d.badges || []).length}/8`;
  document.getElementById('coins-count').textContent = `${d.coins || 0}`;
  document.getElementById('dex-count').textContent = `${d.pokedex.length}/${ALL_SPECIES_LIST.length}`;
  document.getElementById('stone-count').textContent = `${game.getTotalStones()}`;
  document.getElementById('lbl-explore').textContent =
    `Explorar (${game.getRemainingExplores()}/${MAX_EXPLORES_PER_DAY})`;

  const eggStats = document.getElementById('egg-stats');
  const pokeStats = document.getElementById('pokemon-stats');
  const personalityEl = document.getElementById('personality-badge');
  const btnHatch = document.getElementById('btn-hatch');
  const btnEvolve = document.getElementById('btn-evolve');
  const btnFarewell = document.getElementById('btn-farewell');
  const lblPet = document.getElementById('lbl-pet');

  if (d.isEgg) {
    eggEl.classList.remove('hidden', 'hidden-block');
    spriteEl.classList.add('hidden', 'hidden-block');
    eggEl.classList.toggle('ready', game.canHatch());

    eggStats.classList.remove('hidden-block');
    pokeStats.classList.add('hidden-block');
    personalityEl?.classList.add('hidden-block');

    const pct = Math.round(d.eggProgress);
    document.getElementById('species-name').textContent = '🥚 Huevo Misterioso';
    document.getElementById('species-age').textContent = `${pct}%`;
    document.getElementById('val-egg').textContent = `${pct}%`;
    document.getElementById('bar-egg').style.width = `${pct}%`;
    document.getElementById('evo-hint').textContent = game.canHatch()
      ? '✨ ¡El huevo está listo para eclosionar!'
      : 'Dale calor o deja pasar el tiempo';

    lblPet.textContent = 'Dar Calor';
    btnHatch.style.display = game.canHatch() ? 'flex' : 'none';
    btnEvolve.style.display = 'none';
    btnFarewell.style.display = 'none';
    document.getElementById('sleep-badge').classList.add('hidden');
  } else {
    eggEl.classList.add('hidden', 'hidden-block');
    spriteEl.classList.remove('hidden', 'hidden-block');
    spriteEl.classList.toggle('sleeping', d.isSleeping);
    spriteEl.classList.toggle('is-shiny', Boolean(d.isShiny));

    eggStats.classList.add('hidden-block');
    pokeStats.classList.remove('hidden-block');

    if (personalityEl) {
      personalityEl.classList.remove('hidden-block');
      personalityEl.textContent = `${personality.emoji} ${personality.name} · ${personality.desc}`;
    }

    const shinyTag = d.isShiny ? '✨ ' : '';
    document.getElementById('species-name').textContent = `${sp.emoji} ${shinyTag}${sp.name}`;
    document.getElementById('species-age').textContent = `Nv. ${d.level}`;

    // Barra de EXP
    const expNeeded = game.getExpForNextLevel(d.level);
    const expPct = game.getExpProgressPercent();
    document.getElementById('bar-exp').style.width = `${expPct}%`;
    document.getElementById('val-exp').textContent =
      d.level >= MAX_LEVEL ? 'MÁX' : `${d.exp}/${expNeeded}`;

    const hintEl = document.getElementById('evo-hint');
    const hasNext = Boolean(sp.nextId || sp.nextIds);

    if (!hasNext) {
      if (game.canFarewell()) {
        hintEl.textContent = '📖 ¡Vínculo máximo! Listo para enviarlo a la Pokédex';
        btnFarewell.style.display = 'flex';
      } else {
        const missingFarewell = [];
        if (d.level < MIN_FAREWELL_LEVEL) missingFarewell.push(`Nv. ${MIN_FAREWELL_LEVEL}`);
        if (Math.round(d.friendship) < 100) missingFarewell.push('100% Amistad');
        hintEl.textContent = `👑 Evolución final · Falta: ${missingFarewell.join(' · ')} para enviarlo a la Pokédex`;
        btnFarewell.style.display = 'none';
      }
      btnEvolve.style.display = 'none';
    } else if (game.canEvolve()) {
      const nextName = sp.nextIds ? 'una Eeveelución' : SPECIES[sp.nextId].name;
      const stoneTxt = sp.reqStone ? ` (usa ${STONES[sp.reqStone].emoji})` : '';
      hintEl.textContent = `✨ ¡Listo para evolucionar a ${nextName}!${stoneTxt}`;
      btnEvolve.style.display = 'flex';
      btnFarewell.style.display = 'none';
    } else {
      const missing = game.getMissingEvolutionRequirements();
      const nextName = sp.nextIds ? 'Eeveelución' : SPECIES[sp.nextId].name;
      hintEl.textContent = `Para ${nextName} falta: ${missing.join(' · ')}`;
      btnEvolve.style.display = 'none';
      btnFarewell.style.display = 'none';
    }

    [
      ['hunger', d.hunger],
      ['friendship', d.friendship],
      ['energy', d.energy],
      ['hygiene', d.hygiene],
    ].forEach(([key, val]) => {
      const rounded = Math.round(val);
      document.getElementById(`bar-${key}`).style.width = `${rounded}%`;
      document.getElementById(`val-${key}`).textContent = `${rounded}%`;
    });

    lblPet.textContent = 'Acariciar';
    btnHatch.style.display = 'none';

    const sleepBtn = document.getElementById('btn-sleep');
    sleepBtn.classList.toggle('active', d.isSleeping);
    sleepBtn.innerHTML = d.isSleeping ? '☀️<span>Despertar</span>' : '🌙<span>Dormir</span>';
    document.getElementById('sleep-badge').classList.toggle('hidden', !d.isSleeping);
  }

  updateHabitat();
  updateLighting();
  updateSoundButton();
  updateAccountUI();
}

// --- EVENTOS: ECLOSIÓN, EVOLUCIÓN Y ENVÍO A LA POKÉDEX ---
async function playHatchSequence() {
  if (isAnimatingEvent || !game.canHatch()) return;
  isAnimatingEvent = true;

  showToast('🥚 ¡Oh! ¡El huevo se está abriendo!', false);
  sound.playHatch();
  spawnFX('✨', 10);
  await new Promise((r) => setTimeout(r, 900));

  flashEl.classList.add('active');
  await new Promise((r) => setTimeout(r, 450));

  const hatched = game.hatch();
  loadCurrentSprite();
  updateUI();

  flashEl.classList.remove('active');
  await new Promise((r) => setTimeout(r, 250));

  isAnimatingEvent = false;
  triggerPetAnimation('jump');
  const isShiny = Boolean(game.data.isShiny);
  spawnFX(isShiny ? ['✨', '🌟', '🎉'] : '🎉', isShiny ? 16 : 10);
  showToast(
    isShiny
      ? `✨ ¡INCREÍBLE! ¡Ha nacido ${hatched.name} SHINY y se registró en tu Pokédex Shiny!`
      : `🐣 ¡Ha nacido ${hatched.name} y se registró en tu Pokédex!`,
    isShiny ? 5000 : 3200
  );
}

async function playEvolutionSequence() {
  if (isAnimatingEvent || !game.canEvolve()) return;
  isAnimatingEvent = true;

  const oldSp = game.getCurrentSpecies();
  const isShiny = Boolean(game.data.isShiny);
  const shinyTag = isShiny ? '✨ ' : '';
  const stoneMsg = oldSp.reqStone ? ` con la ${STONES[oldSp.reqStone].name}` : '';
  showToast(`✨ ¡${shinyTag}${oldSp.name} está evolucionando${stoneMsg}!`, false);
  sound.playEvolution();
  spawnFX(oldSp.reqStone ? STONES[oldSp.reqStone].emoji : '✨', 12);
  await new Promise((r) => setTimeout(r, 1000));

  flashEl.classList.add('active');
  await new Promise((r) => setTimeout(r, 450));

  const evolved = game.evolve();
  loadCurrentSprite();
  updateUI();

  flashEl.classList.remove('active');
  await new Promise((r) => setTimeout(r, 250));

  isAnimatingEvent = false;
  triggerPetAnimation('jump');
  spawnFX(isShiny ? ['✨', '🌟'] : '🌟', isShiny ? 16 : 12);
  showToast(`🎉 ¡${shinyTag}${oldSp.name} evolucionó a ${shinyTag}${evolved.name}! (+150 💰)`);
}

async function playFarewellSequence() {
  if (isAnimatingEvent || !game.canFarewell()) return;
  isAnimatingEvent = true;

  const sp = game.getCurrentSpecies();
  const wasShiny = Boolean(game.data.isShiny);
  showToast(
    wasShiny
      ? `✨ ¡${sp.name} Shiny ha sido enviado a la Pokédex Shiny! 👑 (+300 💰)`
      : `📖 ¡${sp.name} ha sido enviado a la Pokédex! 👑 (+300 💰)`,
    false
  );
  sound.playFarewell();
  spawnFX('✨', 16);
  spriteEl.classList.add('fly-away');

  await new Promise((r) => setTimeout(r, 1850));

  const res = game.completeAndStartNewEgg();
  loadCurrentSprite();
  updateUI();

  isAnimatingEvent = false;
  spawnFX('🥚', 8);

  if (res?.unlockedTrophies?.length > 0) {
    const names = res.unlockedTrophies.map((t) => `${t.emoji} ${t.name}`).join(', ');
    showToast(`🏆 ¡Trofeo Legendario desbloqueado en la Pokédex: ${names}!`);
  } else {
    showToast('🥚 ¡Ha aparecido un nuevo Huevo Misterioso en la pradera!');
  }
}

// --- BOTONES ---
function handlePet() {
  if (isAnimatingEvent) return;
  const wasEgg = game.data.isEgg;
  const res = game.pet();
  showToast(res.msg);
  if (res.ok) {
    sound.playPet(wasEgg);
    triggerPetAnimation('anim-pet');
    if (wasEgg) {
      spawnFX(['🔥', '✨'], 6, 'fx-heart');
    } else {
      spawnFX(res.leveledUp ? ['🎉', '⭐', '💖'] : ['💖', '💕', '✨'], 7, 'fx-heart');
    }
    updateUI();
  }
}

petWrapper?.addEventListener('click', handlePet);
document.getElementById('btn-pet')?.addEventListener('click', handlePet);

document.getElementById('btn-berry')?.addEventListener('click', () => {
  if (isAnimatingEvent) return;
  const res = game.feed();
  showToast(res.msg);
  if (res.ok) {
    sound.playEat();
    triggerPetAnimation('anim-eat');
    spawnFX(res.leveledUp ? ['🎉', '⭐', '🫐'] : ['🫐', '🍓', '✨'], 6, 'fx-eat');
    updateUI();
  }
});

document.getElementById('btn-clean')?.addEventListener('click', () => {
  if (isAnimatingEvent) return;
  const res = game.clean();
  showToast(res.msg);
  if (res.ok) {
    sound.playClean();
    triggerPetAnimation('anim-clean');
    spawnFX(res.leveledUp ? ['🎉', '⭐', '🫧'] : ['🫧', '💧', '✨'], 9, 'fx-bubble');
    updateUI();
  }
});

document.getElementById('btn-train')?.addEventListener('click', () => {
  if (isAnimatingEvent) return;
  const res = game.train();
  showToast(res.msg);
  if (res.ok) {
    sound.playExplore(res.leveledUp);
    triggerPetAnimation('jump');
    spawnFX(res.leveledUp ? ['🎉', '⭐', '🥊'] : ['🥊', '⚡', '💰'], 8);
    updateUI();
  }
});

document.getElementById('btn-explore')?.addEventListener('click', () => {
  if (isAnimatingEvent) return;
  const res = game.explore();
  showToast(res.msg);
  if (res.ok) {
    sound.playExplore(Boolean(res.foundStone) || Boolean(res.leveledUp));
    triggerPetAnimation('jump');
    spawnFX(res.foundStone ? [res.foundStone.emoji, '✨'] : ['🌿', '🍃', '💰'], 7);
    updateUI();
  }
});

document.getElementById('btn-sleep')?.addEventListener('click', () => {
  if (isAnimatingEvent) return;
  const msg = game.toggleSleep();
  sound.playSleep(game.data.isSleeping);
  showToast(msg);
  updateUI();
});

// --- EVENTOS GIMNASIOS Y COMBATE ---
document.getElementById('btn-gyms')?.addEventListener('click', () => {
  try {
    renderGyms();
    openModal(gymsModal);
  } catch (err) {
    alert('Error en Gimnasios: ' + (err?.message || err));
  }
});

document.getElementById('btn-close-gyms')?.addEventListener('click', () => closeModal(gymsModal));
gymsModal?.addEventListener('click', (e) => {
  if (e.target === gymsModal) closeModal(gymsModal);
});

document.getElementById('battle-moves')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-move-idx]');
  if (!btn || btn.disabled) return;
  handlePlayerMove(Number(btn.dataset.moveIdx));
});

document.getElementById('btn-battle-potion')?.addEventListener('click', handleBattlePotion);

document.getElementById('btn-battle-run')?.addEventListener('click', () => {
  if (activeBattle?.busy) return;
  const wasFinished = Boolean(activeBattle?.finished);
  const wasLeague = activeBattle?.mode === 'league';
  activeBattle = null;
  closeModal(battleModal);

  if (wasLeague && !wasFinished) {
    game.failOrAbandonLeague('abandon');
    updateUI();
    renderGyms();
    showToast('🏳️ Has abandonado la Liga. El escalón vuelve a 0 y los stats se descongelan.');
  } else if (!wasFinished) {
    showToast('🏃 Escapaste del combate');
  }
});

// --- TIENDA ---
document.getElementById('btn-coins')?.addEventListener('click', () => {
  renderShop();
  openModal(shopModal);
});

document.getElementById('btn-close-shop')?.addEventListener('click', () => closeModal(shopModal));
shopModal?.addEventListener('click', (e) => {
  if (e.target === shopModal) closeModal(shopModal);
});

document.querySelectorAll('.shop-tab').forEach((btn) => {
  btn.addEventListener('click', () => setShopTab(btn.dataset.shopTab));
});

document.getElementById('shop-items-grid')?.addEventListener('click', (e) => {
  const card = e.target.closest('[data-item-id]');
  if (!card) return;
  const res = game.buyItem(card.dataset.itemId);
  showToast(res.msg);
  if (res.ok) {
    sound.playExplore(Boolean(res.leveledUp));
    triggerPetAnimation('jump');
    spawnFX([res.item.emoji, '✨'], 8);
    updateUI();
    renderShop();
  }
});

document.getElementById('shop-stones-grid')?.addEventListener('click', (e) => {
  const card = e.target.closest('[data-stone-id]');
  if (!card) return;
  const res = game.buyStone(card.dataset.stoneId);
  showToast(res.msg);
  if (res.ok) {
    sound.playExplore(true);
    spawnFX([res.stone.emoji, '✨'], 8);
    updateUI();
    renderShop();
  }
});

document.getElementById('shop-habitats-grid')?.addEventListener('click', (e) => {
  const card = e.target.closest('[data-habitat-id]');
  if (!card) return;
  const res = game.buyOrEquipHabitat(card.dataset.habitatId);
  showToast(res.msg);
  if (res.ok) {
    sound.playExplore(!res.equippedOnly);
    spawnFX([res.habitat.emoji, '✨'], 8);
    updateUI();
    renderShop();
  }
});

// --- POKÉDEX Y FICHA ---
document.getElementById('btn-pokedex')?.addEventListener('click', () => {
  renderPokedex();
  openModal(dexModal);
});

document.getElementById('pokedex-grid')?.addEventListener('click', (e) => {
  const card = e.target.closest('[data-species-id]');
  if (!card) return;
  const isShinyView = dexViewMode === 'shiny' && game.hasShinyUnlocked();
  openPokemonDetail(card.dataset.speciesId, isShinyView);
});

document.getElementById('btn-close-dex')?.addEventListener('click', () => closeModal(dexModal));
dexModal?.addEventListener('click', (e) => {
  if (e.target === dexModal) closeModal(dexModal);
});

document.getElementById('btn-close-detail')?.addEventListener('click', () => closeModal(dexDetailModal));
dexDetailModal?.addEventListener('click', (e) => {
  if (e.target === dexDetailModal) closeModal(dexDetailModal);
});

document.getElementById('btn-sound')?.addEventListener('click', () => {
  const muted = sound.toggleMute();
  updateSoundButton();
  showToast(muted ? '🔇 Sonido silenciado' : '🔊 Sonido activado');
});

document.getElementById('btn-hatch')?.addEventListener('click', playHatchSequence);
document.getElementById('btn-evolve')?.addEventListener('click', playEvolutionSequence);
document.getElementById('btn-farewell')?.addEventListener('click', playFarewellSequence);

document.getElementById('btn-stones')?.addEventListener('click', () => {
  renderStones();
  openModal(stonesModal);
});

document.getElementById('btn-close-stones')?.addEventListener('click', () => closeModal(stonesModal));
stonesModal?.addEventListener('click', (e) => {
  if (e.target === stonesModal) closeModal(stonesModal);
});

document.getElementById('btn-account')?.addEventListener('click', () => {
  updateAccountUI();
  openModal(accountModal);
});

document.getElementById('btn-close-account')?.addEventListener('click', () => closeModal(accountModal));
accountModal?.addEventListener('click', (e) => {
  if (e.target === accountModal) closeModal(accountModal);
});

function translateAuthError(err) {
  const msg = String(err?.message || '');
  if (/invalid login credentials/i.test(msg)) return 'Correo o contraseña incorrectos.';
  if (/user already registered/i.test(msg)) return 'Ese correo ya existe. Pulsa "Entrar".';
  if (/password should be at least/i.test(msg)) return 'La contraseña debe tener al menos 6 caracteres.';
  if (/email not confirmed/i.test(msg)) return 'Desactiva "Confirm email" en Supabase o revisa tu correo.';
  return msg || 'Error de autenticación';
}

document.getElementById('account-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('account-email')?.value.trim();
  const password = document.getElementById('account-password')?.value || '';
  if (!email || password.length < 6) {
    showToast('⚠️ Introduce correo y contraseña (mínimo 6 caracteres)');
    return;
  }

  try {
    updateAccountUI('Iniciando sesión...');
    const session = await signInWithPassword(email, password);
    currentSession = session;
    if (session?.user) {
      await game.setCloudUser(session.user.id);
      loadCurrentSprite();
      updateUI();
    }
    const passInput = document.getElementById('account-password');
    if (passInput) passInput.value = '';
    updateAccountUI('Sesión iniciada y partida cargada ✓');
    showToast('☁️ ¡Sesión iniciada y partida sincronizada!');
  } catch (err) {
    const msg = translateAuthError(err);
    updateAccountUI(msg);
    showToast(`⚠️ ${msg}`);
  }
});

document.getElementById('btn-account-register')?.addEventListener('click', async () => {
  const email = document.getElementById('account-email')?.value.trim();
  const password = document.getElementById('account-password')?.value || '';
  if (!email || password.length < 6) {
    showToast('⚠️ Introduce tu correo y una contraseña de al menos 6 caracteres');
    return;
  }

  try {
    updateAccountUI('Creando cuenta...');
    const session = await signUpWithPassword(email, password);
    const passInput = document.getElementById('account-password');
    if (passInput) passInput.value = '';

    if (session?.user) {
      currentSession = session;
      await game.setCloudUser(session.user.id);
      loadCurrentSprite();
      updateUI();
      updateAccountUI('Cuenta creada y sincronizada ✓');
      showToast('☁️ ¡Cuenta creada y partida guardada en la nube!');
    } else {
      updateAccountUI('Cuenta creada. Confirma tu correo o desactiva "Confirm email" en Supabase.');
      showToast('✉️ Cuenta creada. Revisa tu correo para confirmarla.');
    }
  } catch (err) {
    const msg = translateAuthError(err);
    updateAccountUI(msg);
    showToast(`⚠️ ${msg}`);
  }
});

document.getElementById('account-password-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('account-new-password');
  const newPass = input?.value || '';
  if (newPass.length < 6) {
    showToast('⚠️ La contraseña debe tener al menos 6 caracteres');
    return;
  }

  try {
    await updateUserPassword(newPass);
    if (input) input.value = '';
    updateAccountUI('Contraseña guardada ✓');
    showToast('🔑 Contraseña guardada. Ya puedes entrar desde cualquier dispositivo.');
  } catch (err) {
    const msg = translateAuthError(err);
    updateAccountUI(msg);
    showToast(`⚠️ ${msg}`);
  }
});

document.getElementById('btn-sync-now')?.addEventListener('click', async () => {
  if (!currentSession?.user) return;
  try {
    await game.syncWithCloud();
    loadCurrentSprite();
    updateUI();
    updateAccountUI('Sincronizado ahora mismo ✓');
    showToast('☁️ Partida sincronizada');
  } catch (err) {
    const detail = err?.message || 'Error al sincronizar';
    updateAccountUI(`Error: ${detail}`);
    showToast(`⚠️ ${detail}`);
  }
});

document.getElementById('btn-logout')?.addEventListener('click', async () => {
  await signOut();
  currentSession = null;
  await game.setCloudUser(null);
  updateAccountUI('Sesión cerrada (modo local)');
  showToast('Sesión cerrada');
});

document.getElementById('btn-time')?.addEventListener('click', () => {
  timeModeIndex = (timeModeIndex + 1) % TIME_MODES.length;
  updateLighting();
});

// --- INICIO + SESIÓN EN LA NUBE ---
game.onCloudSync = (state) => {
  if (state === 'loaded') {
    loadCurrentSprite();
    updateUI();
  }
  updateAccountUI(state === 'loaded' ? 'Partida cargada desde la nube ✓' : 'Guardado en la nube ✓');
};

async function initAuth() {
  if (!isCloudConfigured()) {
    updateAccountUI();
    return;
  }
  try {
    currentSession = await getSession();
    if (currentSession?.user) {
      await game.setCloudUser(currentSession.user.id);
      loadCurrentSprite();
      updateUI();
    }
    updateAccountUI();

    onAuthStateChange(async (session) => {
      currentSession = session;
      try {
        await game.setCloudUser(session?.user?.id || null);
      } catch {
        // Mantener modo local si falla la red
      }
      loadCurrentSprite();
      updateUI();
    });
  } catch {
    updateAccountUI('Modo local (sin conexión con la nube)');
  }
}

closeModal(gymsModal);
closeModal(battleModal);
closeModal(shopModal);
closeModal(dexModal);
closeModal(dexDetailModal);
closeModal(stonesModal);
closeModal(accountModal);
loadCurrentSprite();
updateUI();
initAuth();

setInterval(() => {
  if (!isAnimatingEvent && !activeBattle) {
    game.applyElapsedTime();
    updateUI();
  }
}, 5000);

// --- AVISO DE PELIGRO CRÍTICO Y MUERTE (HAMBRE 0% + HIGIENE 0%) ---
let lastDangerWarningAt = 0;

function checkVitalStatus() {
  game.applyElapsedTime();

  const deathEvent = game.consumeDeathEvent();
  if (deathEvent) {
    sound?.playError?.();
    showToast(
      `💀 ${deathEvent.speciesName} ha muerto por falta de cuidados... Ha aparecido un nuevo Huevo Misterioso`,
      6000
    );
    updateUI();
    return;
  }

  if (game.isInCriticalDanger()) {
    const now = Date.now();
    if (now - lastDangerWarningAt >= 60000) {
      lastDangerWarningAt = now;
      showToast('⚠️ ¡Peligro! Hambre e Higiene por debajo del 15%. ¡Cuídalo o morirá!', 5000);
    }
  }
}

checkVitalStatus();
setInterval(checkVitalStatus, 15000);

// --- SINCRONIZAR CONTADOR DE EXPLORAR (3 EN HUEVO / 5 NACIDO) ---
function syncExploreLabel() {
  const lbl = document.getElementById('lbl-explore');
  if (!lbl) return;
  const max = game.getMaxExplores();
  const rem = game.getRemainingExplores();
  const next = `Explorar (${rem}/${max})`;
  if (lbl.textContent !== next) lbl.textContent = next;
}

const exploreLblEl = document.getElementById('lbl-explore');
if (exploreLblEl) {
  new MutationObserver(syncExploreLabel).observe(exploreLblEl, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}
syncExploreLabel();

// --- SINCRONIZAR STOCK DE BAYAS, JABONES Y CONTADOR DE TIENDA ---
function syncCareSuppliesUI() {
  const berrySpan = document.querySelector('#btn-berry span');
  if (berrySpan) berrySpan.textContent = `Dar Baya (${game.getBerryCount()})`;

  const cleanSpan = document.querySelector('#btn-clean span');
  if (cleanSpan) cleanSpan.textContent = `Limpiar (${game.getSoapCount()})`;

  const tabItems = document.getElementById('tab-count-items');
  if (tabItems) tabItems.textContent = `(${game.getShopItemsCount()})`;

  if (typeof syncExploreLabel === 'function') {
    syncExploreLabel();
  }
}

game.onStateChange = syncCareSuppliesUI;
syncCareSuppliesUI();

// --- CONFIRMACIÓN DE COMPRA EN LA TIENDA ---
(() => {
  const shopContainer = document.querySelector('#shop-modal .shop-grid-container');
  if (!shopContainer) return;

  const confirmModal = document.createElement('div');
  confirmModal.id = 'shop-confirm-modal';
  confirmModal.className = 'modal-backdrop hidden-block';
  confirmModal.style.zIndex = '9999';
  confirmModal.innerHTML = `
    <div class="glass-card pokedex-panel" style="max-width: 340px; width: 90%; text-align: center; padding: 1.25rem;">
      <h3 style="margin: 0 0 0.5rem;">🛍️ Confirmar compra</h3>
      <p id="shop-confirm-msg" style="margin: 0 0 0.5rem; font-size: 0.95rem;"></p>
      <p id="shop-confirm-balance" style="margin: 0 0 1rem; font-size: 0.85rem; opacity: 0.85;"></p>
      <div style="display: flex; gap: 0.6rem; justify-content: center;">
        <button id="btn-shop-confirm-cancel" class="glass-btn" style="flex: 1;">Cancelar</button>
        <button id="btn-shop-confirm-ok" class="glass-btn" style="flex: 1; background: rgba(34, 197, 94, 0.35); border-color: rgba(74, 222, 128, 0.6);">Comprar</button>
      </div>
    </div>
  `;
  document.body.appendChild(confirmModal);

  const msgEl = confirmModal.querySelector('#shop-confirm-msg');
  const balanceEl = confirmModal.querySelector('#shop-confirm-balance');
  const cancelBtn = confirmModal.querySelector('#btn-shop-confirm-cancel');
  const okBtn = confirmModal.querySelector('#btn-shop-confirm-ok');

  let pendingTarget = null;
  let bypassConfirm = false;

  function closeConfirm() {
    pendingTarget = null;
    confirmModal.classList.add('hidden-block');
  }

  cancelBtn.addEventListener('click', closeConfirm);
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) closeConfirm();
  });

  okBtn.addEventListener('click', () => {
    const target = pendingTarget;
    closeConfirm();
    if (!target) return;
    bypassConfirm = true;
    try {
      target.click();
    } finally {
      bypassConfirm = false;
    }
  });

  shopContainer.addEventListener(
    'click',
    (e) => {
      if (bypassConfirm) return;

      const btn = e.target.closest('button');
      const card = e.target.closest('.dex-card, .shop-card') || btn?.parentElement;
      if (!card || !shopContainer.contains(card)) return;
      if (btn?.disabled) return;

      const actionText = (btn ? btn.textContent : card.textContent || '').trim();
      if (/equipar|equipado|activo/i.test(actionText)) return;

      const priceMatch =
        actionText.match(/(\d+)\s*💰/) || (card.textContent || '').match(/(\d+)\s*💰/);
      if (!priceMatch) return;

      const price = Number(priceMatch[1]);
      if (!price || price <= 0) return;

      const currentCoins = Number(game?.data?.coins) || 0;
      if (currentCoins < price) return;

      const itemName =
        card.querySelector('.dex-name, .shop-name, h3, strong')?.textContent?.trim() ||
        'este artículo';

      e.preventDefault();
      e.stopPropagation();

      pendingTarget = btn || card;
      msgEl.textContent = `¿Comprar ${itemName} por ${price} 💰?`;
      balanceEl.textContent = `Saldo: ${currentCoins} 💰 → Te quedarán ${currentCoins - price} 💰`;
      confirmModal.classList.remove('hidden-block');
    },
    true
  );
})();

// --- CÓDIGOS SECRETOS (OCULTOS) ---
(() => {
  const SECRET_COINS_CODE = 'kanto10k';    // <-- Tu palabra secreta para monedas (minúsculas)
  const SECRET_ENERGY_CODE = 'energia0';   // <-- Tu palabra secreta para no gastar energía (minúsculas)
  const SECRET_HATCH_CODE = 'eclosionar';  // <-- Tu palabra secreta para eclosionar el huevo al instante
  const REWARD_COINS = 10000;
  const ENERGY_CHEAT_KEY = 'pokegotchi_cheat_no_energy';

  let noEnergyCheat = localStorage.getItem(ENERGY_CHEAT_KEY) === '1';
  let keyBuffer = '';
  const maxCodeLen = Math.max(
    SECRET_COINS_CODE.length,
    SECRET_ENERGY_CODE.length,
    SECRET_HATCH_CODE.length
  );

  // Interceptar entrenar y gimnasios para no gastar ni exigir energía si el cheat está activo
  const origTrain = game.train.bind(game);
  game.train = () => {
    if (!noEnergyCheat) return origTrain();
    game.applyElapsedTime();
    const prevEnergy = game.data.energy;
    game.data.energy = 100;
    const res = origTrain();
    game.data.energy = prevEnergy;
    if (res?.ok) game.save();
    return res;
  };

  const origCanStartGym = game.canStartGymBattle.bind(game);
  game.canStartGymBattle = (gymId) => {
    if (!noEnergyCheat) return origCanStartGym(gymId);
    game.applyElapsedTime();
    const prevEnergy = game.data.energy;
    game.data.energy = 100;
    const res = origCanStartGym(gymId);
    game.data.energy = prevEnergy;
    if (res?.ok) return { ...res, energyCost: 0 };
    return res;
  };

  function grantSecretCoins() {
    game.data.coins = (Number(game.data.coins) || 0) + REWARD_COINS;
    if (typeof game.save === 'function') game.save();
    sound?.playExplore?.(true);
    spawnFX(['💰', '✨'], 10);
    updateUI();
    showToast(`🤫 +${REWARD_COINS} 💰 añadidos`);
  }

  function toggleNoEnergyCheat() {
    noEnergyCheat = !noEnergyCheat;
    localStorage.setItem(ENERGY_CHEAT_KEY, noEnergyCheat ? '1' : '0');
    sound?.playExplore?.(noEnergyCheat);
    spawnFX(noEnergyCheat ? ['⚡', '✨'] : ['🔋'], 8);
    showToast(
      noEnergyCheat
        ? '⚡ Sin gasto de energía ACTIVADO (entrenar y gimnasios)'
        : '🔋 Sin gasto de energía DESACTIVADO'
    );
  }

  function unlockInstantHatch() {
    if (isAnimatingEvent) return;
    if (!game.data.isEgg) {
      showToast('🥚 No tienes ningún huevo activo ahora mismo');
      return;
    }
    game.data.eggProgress = 100;
    game.data.lastEggPetAt = 0;
    if (typeof game.save === 'function') game.save();
    sound?.playExplore?.(true);
    spawnFX(['🥚', '✨'], 10);
    updateUI();
    showToast('🥚 ¡Huevo al 100%! Ya puedes pulsar Eclosionar');
  }

  function tryCheatCode(raw) {
    const code = (raw || '').trim().toLowerCase();
    if (code === SECRET_COINS_CODE) {
      grantSecretCoins();
      return true;
    }
    if (code === SECRET_ENERGY_CODE) {
      toggleNoEnergyCheat();
      return true;
    }
    if (code === SECRET_HATCH_CODE) {
      unlockInstantHatch();
      return true;
    }
    return false;
  }

  // 1. En PC: escribir el código directamente con el teclado
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key.length !== 1) return;

    keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-maxCodeLen);
    if (keyBuffer.endsWith(SECRET_COINS_CODE)) {
      keyBuffer = '';
      grantSecretCoins();
    } else if (keyBuffer.endsWith(SECRET_ENERGY_CODE)) {
      keyBuffer = '';
      toggleNoEnergyCheat();
    } else if (keyBuffer.endsWith(SECRET_HATCH_CODE)) {
      keyBuffer = '';
      unlockInstantHatch();
    }
  });

  // 2. En móvil: 7 toques rápidos sobre el nombre del Pokémon/Huevo
  const speciesTitle = document.getElementById('species-name');
  let tapCount = 0;
  let tapTimer = null;

  speciesTitle?.addEventListener('click', () => {
    tapCount += 1;
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => {
      tapCount = 0;
    }, 2000);

    if (tapCount >= 7) {
      tapCount = 0;
      const input = window.prompt('Código:');
      if (input) tryCheatCode(input);
    }
  });
})();
