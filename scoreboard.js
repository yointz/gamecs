// [VRSTVA 3 - HUD & SKÓRE] scoreboard.js - Hráčské přezdívky (Nick) a CS 1.6 Tabulka skóre [TAB]

const ScoreboardManager = {
  nickname: localStorage.getItem('CS16_NICKNAME') || ('Hráč_' + Math.floor(100 + Math.random() * 899)),
  isOpen: false,

  init() {
    let box = document.getElementById('scoreboardModal');
    if (!box) {
      box = document.createElement('div');
      box.id = 'scoreboardModal';
      box.style.cssText = 'display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); width:560px; max-width:94vw; background:rgba(10,15,25,0.94); border:2px solid #f59e0b; border-radius:8px; padding:18px; color:#fff; z-index:28; pointer-events:none; box-shadow:0 15px 40px rgba(0,0,0,0.85);';
      document.body.appendChild(box);
    }

    // Na mobilu lze tabulku skóre otevřít/zavřít klepnutím na horní panel skóre CT : T
    const roundHud = document.getElementById('roundHud');
    if (roundHud) {
      roundHud.style.pointerEvents = 'auto';
      roundHud.style.cursor = 'pointer';
      roundHud.title = 'Klikni nebo podrž [TAB] pro Tabulku skóre';
      roundHud.addEventListener('click', () => this.toggle(!this.isOpen));
    }

    document.addEventListener('keydown', (e) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        this.toggle(true);
      }
    });
    document.addEventListener('keyup', (e) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        this.toggle(false);
      }
    });
  },

  setNickname(val) {
    const clean = (val || '').trim().slice(0, 18);
    if (!clean) return;
    this.nickname = clean;
    localStorage.setItem('CS16_NICKNAME', clean);
  },

  toggle(show) {
    const box = document.getElementById('scoreboardModal');
    if (!box) return;
    if (typeof RoundManager !== 'undefined' && (RoundManager.gameState === 'MENU' || RoundManager.gameState === 'LOBBY')) {
      box.style.display = 'none';
      this.isOpen = false;
      return;
    }
    this.isOpen = show;
    box.style.display = show ? 'block' : 'none';
    if (show) this.render();
  },

  render() {
    const box = document.getElementById('scoreboardModal');
    if (!box) return;

    const ctPlayers = [];
    const tPlayers = [];

    // 1. Lokální hráč
    const me = {
      name: `${this.nickname} (Ty)`,
      kills: PlayerController.kills || 0,
      deaths: PlayerController.deaths || 0,
      money: `$${PlayerController.money}`,
      status: PlayerController.isDead ? '💀 MRTVÝ' : (BombSystem.carrier === 'player' ? '💣 C4' : '❤️ ŽIVÝ')
    };
    if (RoundManager.playerTeam === 'CT') ctPlayers.push(me);
    else tPlayers.push(me);

    // 2. Online protihráč / spoluhráč
    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      const rem = {
        name: NetworkManager.remoteNick || 'Kámoš (Online)',
        kills: NetworkManager.remoteKills || 0,
        deaths: NetworkManager.remoteDeaths || 0,
        money: `$${NetworkManager.remoteMoney ?? 800}`,
        status: NetworkManager.remoteDead ? '💀 MRTVÝ' : '❤️ ŽIVÝ'
      };
      if (NetworkManager.remoteTeam === 'CT') ctPlayers.push(rem);
      else tPlayers.push(rem);
    }

    // 3. Živí boti na mapě
    (RoundManager.ctx?.enemies || []).forEach(en => {
      const bRow = {
        name: en.userData.name || 'Bot',
        kills: en.userData.kills || 0,
        deaths: 0,
        money: '---',
        status: en.userData.hp > 0 ? `❤️ ${en.userData.hp} HP` : '💀 MRTVÝ'
      };
      if (en.userData.team === 'CT') ctPlayers.push(bRow);
      else tPlayers.push(bRow);
    });

    const renderTeamTable = (title, color, list) => `
      <div style="margin-bottom:12px;">
        <div style="color:${color}; font-weight:bold; font-size:15px; border-bottom:1px solid ${color}; padding-bottom:4px; margin-bottom:6px;">${title}</div>
        <table style="width:100%; border-collapse:collapse; font-size:13px;">
          <tr style="color:#94a3b8; text-align:left;">
            <th>HRÁČ</th><th style="text-align:center;">KILLS</th><th style="text-align:center;">DEATHS</th><th style="text-align:right;">PENÍZE</th><th style="text-align:right;">STAV</th>
          </tr>
          ${list.length === 0 ? '<tr><td colspan="5" style="color:#64748b; padding:4px 0;">Žádní hráči</td></tr>' : list.map(p => `
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
              <td style="padding:4px 0; font-weight:bold;">${p.name}</td>
              <td style="text-align:center; color:#facc15;">${p.kills}</td>
              <td style="text-align:center; color:#f87171;">${p.deaths}</td>
              <td style="text-align:right; color:#34d399;">${p.money}</td>
              <td style="text-align:right;">${p.status}</td>
            </tr>
          `).join('')}
        </table>
      </div>
    `;

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <span style="font-weight:bold; color:#f59e0b; font-size:17px;">📊 COUNTER-WEB 1.6 — ${RoundManager.currentMapName.toUpperCase()}</span>
        <span style="font-size:13px; color:#e2e8f0;">CT ${RoundManager.ctRounds} : ${RoundManager.tRounds} T</span>
      </div>
      ${renderTeamTable('COUNTER-TERRORISTS (CT)', '#38bdf8', ctPlayers)}
      ${renderTeamTable('TERRORISTS (T)', '#ef4444', tPlayers)}
      <div style="font-size:11px; color:#94a3b8; text-align:center;">Podrž [TAB] na PC nebo klepni na skóre nahoře na mobilu</div>
    `;
  }
};
