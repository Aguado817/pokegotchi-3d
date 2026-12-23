import { SPECIES } from './species.js';
import { GYMS } from './gyms.js';
import { LEAGUE_STAGES, LEAGUE_TEAM_SIZE, validateLeagueRoster } from './league.js';

export function createGymModalController({ gameState, onStartGymBattle, onStartLeagueBattle, onNotify }) {
  let activeTab = 'gyms';
  let selectedRoster = [];

  function render(container) {
    if (!container) return;
    const data = gameState.data;

    if (activeTab === 'gyms') {
      container.innerHTML = `
        <div class="gym-list">
          ${GYMS.map((gym) => {
            const unlocked = gameState.isGymUnlocked(gym.id);
            const hasBadge = (data.badges || []).includes(gym.id);
            const wins = gameState.getGymWins(gym.id);
            return `
              <div class="gym-card ${unlocked ? '' : 'locked'}">
                <div class="gym-card-head">
                  <strong>#${gym.id} ${gym.name}</strong>
                  <span>${hasBadge ? '🏅 Obtenida' : `${wins}/10`}</span>
                </div>
                <p class="gym-leader">Líder: ${gym.leaderName || gym.leader} · 2 Pokémon</p>
                <button type="button" class="btn-gym-fight" data-gym-id="${gym.id}" ${unlocked ? '' : 'disabled'}>
                  ${unlocked ? 'Combatir' : 'Bloqueado'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;
      container.querySelectorAll('.btn-gym-fight').forEach((btn) => {
        btn.addEventListener('click', () => {
          const gymId = Number(btn.dataset.gymId);
          const check = gameState.startGymBattle(gymId);
          if (!check.ok) return onNotify?.(check.msg);
          onStartGymBattle?.(gymId);
        });
      });
      return;
    }

    if (activeTab === 'medals') {
      const badges = data.badges || [];
      container.innerHTML = `
        <div class="medals-summary">
          <div class="medal-stat">Medallas: <strong>${badges.length}/8</strong></div>
          <div class="medal-stat">Victorias de Liga (histórico): <strong>${data.leagueWins || 0}</strong></div>
        </div>
        <div class="medals-grid">
          ${GYMS.map((gym) => {
            const earned = badges.includes(gym.id);
            return `
              <div class="medal-slot ${earned ? 'earned' : 'missing'}">
                <span class="medal-icon">${earned ? (gym.badgeEmoji || '🏅') : '⬜'}</span>
                <small>${gym.badgeName || `Medalla ${gym.id}`}</small>
              </div>
            `;
          }).join('')}
        </div>
      `;
      return;
    }

    const gate = gameState.canEnterLeague();
    const releasedSet = gameState.getReleasedSpeciesSet();
    const releasedIds = Array.from(releasedSet);

    if (data.leagueRunActive) {
      container.innerHTML = `
        <div class="league-active-box">
          <p class="league-freeze-note">🧊 Stats congelados · +15% PS a vivos tras cada combate</p>
          <h4>Escalón ${data.leagueStage + 1}/${LEAGUE_STAGES.length} · Rival misterioso</h4>
          <p>Prepárate para el siguiente combate de la Liga Pokémon.</p>
          <div class="league-team-strip">
            ${(data.leagueTeam || []).map((m) => `
              <div class="league-member ${m.fainted ? 'fainted' : ''}">
                <span>${SPECIES[m.speciesId]?.name || m.speciesId}</span>
                <small>PS ${m.hp}/${m.maxHp}</small>
              </div>
            `).join('')}
          </div>
          <div class="league-actions">
            <button type="button" id="btnResumeLeague">Continuar combate</button>
            <button type="button" id="btnAbandonLeague" class="danger">Abandonar Liga</button>
          </div>
        </div>
      `;
      container.querySelector('#btnResumeLeague')?.addEventListener('click', () => {
        onStartLeagueBattle?.(data.leagueStage, data.leagueTeam);
      });
      container.querySelector('#btnAbandonLeague')?.addEventListener('click', () => {
        const res = gameState.failOrAbandonLeague('abandon');
        if (res?.ok) {
          selectedRoster = [];
          onNotify?.('🏳️ Has abandonado la Liga. El escalón vuelve a 0 y los stats se descongelan.');
          render(container);
        }
      });
      return;
    }

    container.innerHTML = `
      <div class="league-setup">
        <p class="league-gate">${gate.ok ? '✅ Requisitos cumplidos (8/8 medallas)' : gate.msg}</p>
        <p class="league-hint">Elige <strong>${LEAGUE_TEAM_SIZE} Pokémon distintos enviados a la Pokédex</strong> (${selectedRoster.length}/${LEAGUE_TEAM_SIZE}):</p>
        <div class="league-roster-grid">
          ${releasedIds.length === 0
            ? '<p class="empty-msg">Aún no tienes Pokémon enviados a la Pokédex.</p>'
            : releasedIds.map((id) => {
                const active = selectedRoster.includes(id);
                const label = SPECIES[id]?.name || id;
                return `
                  <button type="button" class="roster-chip ${active ? 'selected' : ''}" data-species-id="${id}">
                    ${label}
                  </button>
                `;
              }).join('')
          }
        </div>
        <div class="league-stages-preview">
          ${LEAGUE_STAGES.map((_, idx) => `
            <span class="stage-pill">Combate ${idx + 1} · ???</span>
          `).join('')}
        </div>
        <button type="button" id="btnStartLeague" ${gate.ok ? '' : 'disabled'}>
          Iniciar Liga Pokémon
        </button>
      </div>
    `;

    container.querySelectorAll('.roster-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.speciesId;
        if (selectedRoster.includes(id)) {
          selectedRoster = selectedRoster.filter((x) => x !== id);
        } else if (selectedRoster.length < LEAGUE_TEAM_SIZE) {
          selectedRoster = [...selectedRoster, id];
        } else {
          onNotify?.(`Solo puedes elegir ${LEAGUE_TEAM_SIZE} Pokémon.`);
          return;
        }
        render(container);
      });
    });

    container.querySelector('#btnStartLeague')?.addEventListener('click', () => {
      const validation = validateLeagueRoster(selectedRoster, releasedSet);
      if (!validation.ok) return onNotify?.(validation.msg);
      const res = gameState.startLeagueRun(selectedRoster);
      if (!res.ok) return onNotify?.(res.msg);
      onStartLeagueBattle?.(0, res.team);
    });
  }

  function bindTabs(modalRoot, contentContainer) {
    modalRoot.querySelectorAll('.gym-tab').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        activeTab = tabBtn.dataset.tab;
        modalRoot.querySelectorAll('.gym-tab').forEach((b) => {
          b.classList.toggle('active', b.dataset.tab === activeTab);
        });
        render(contentContainer);
      });
    });
    render(contentContainer);
  }

  return { bindTabs, render, setTab: (t, c) => { activeTab = t; render(c); } };
}
