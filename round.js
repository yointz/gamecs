// [VRSTVA 2 - PRAVIDLA KOLA] round.js - Správa kol, zápasového cyklu (MENU -> LOBBY -> FREEZE -> PLAYING -> ROUND_OVER)

const RoundManager = {
  gameState: 'MENU', // 'MENU' | 'LOBBY' | 'FREEZE' | 'PLAYING' | 'ROUND_OVER'
  freezeTimer: 0,
  roundEndTimer: 0,
  menuCamAngle: 0,
  playerTeam: 'CT',
  enemyTeam: 'T',
  currentMapName: 'de_dust2',
  currentMapData: null,
  botCount: 5,
  ctRounds: 0,
  tRounds: 0,
  roundTimer: 120.0,
  hasDefuseKit: false,

  init(ctx) {
    this.ctx = ctx; // { scene, camera, obstacles, enemies, droppedWeapons }
    this.renderMapMenu();
    this.currentMapData = buildGameMap(this.currentMapName, ctx.scene, ctx.obstacles);
    this.enterMenu();
  },

  enterMenu() {
    this.gameState = 'MENU';
    this.clearEntities();
    HudEngine.hideBanner();
    this.updateMenuPanels();
  },

  enterLobby() {
    this.gameState = 'LOBBY';
    this.clearEntities();
    HudEngine.hideBanner();
    this.updateMenuPanels();
  },

  updateMenuPanels() {
    if (typeof MenuManager !== 'undefined' && MenuManager.syncScreenState) {
      MenuManager.syncScreenState();
      return;
    }
    const mainMenu = document.getElementById('mainMenuPanel');
    const lobbyPanel = document.getElementById('lobbyPanel');
    if (!mainMenu || !lobbyPanel) return;
    mainMenu.style.display = this.gameState === 'LOBBY' ? 'none' : 'block';
    lobbyPanel.style.display = this.gameState === 'LOBBY' ? 'block' : 'none';
  },

  clearEntities() {
    const { scene, enemies, droppedWeapons } = this.ctx;
    enemies.forEach(en => scene.remove(en));
    enemies.length = 0;
    droppedWeapons.forEach(w => scene.remove(w));
    droppedWeapons.length = 0;
    if (typeof BombSystem !== 'undefined') BombSystem.clearVisuals(scene);
    if (typeof GrenadeSystem !== 'undefined' && GrenadeSystem.clearFires) GrenadeSystem.clearFires(scene);
  },

  startSingleplayer() {
    if (typeof NetworkManager !== 'undefined' && NetworkManager.isOnline) NetworkManager.disconnect();
    this.ctRounds = 0;
    this.tRounds = 0;
    HudEngine.updateRoundScore(0, 0);
    PlayerController.money = 800;
    PlayerController.score = 0;
    PlayerController.kills = 0;
    PlayerController.deaths = 0;
    PlayerController.armor = 0;
    this.hasDefuseKit = false;
    PlayerController.resetToDefaultPistol(this.playerTeam);
    this.startNewRound();
    this.updateMenuPanels();
    const overlay = document.getElementById('overlay');
    if (overlay) overlay.style.display = 'none';
    if (!(typeof TouchControls !== 'undefined' && TouchControls.isEnabled)) {
      document.body.requestPointerLock();
    }
  },

  startMultiplayerMatch(fromNetwork = false) {
    if (!fromNetwork && typeof NetworkManager !== 'undefined' && NetworkManager.isHost) {
      NetworkManager.send({
        type: 'start_match',
        map: this.currentMapName,
        hostTeam: this.playerTeam,
        botCount: this.botCount
      });
    }
    this.ctRounds = 0;
    this.tRounds = 0;
    HudEngine.updateRoundScore(0, 0);
    PlayerController.money = 800;
    PlayerController.score = 0;
    PlayerController.kills = 0;
    PlayerController.deaths = 0;
    PlayerController.armor = 0;
    this.hasDefuseKit = false;
    PlayerController.resetToDefaultPistol(this.playerTeam);
    this.startNewRound();
    this.updateMenuPanels();
    const overlay = document.getElementById('overlay');
    if (overlay) overlay.style.display = 'none';
    if (!(typeof TouchControls !== 'undefined' && TouchControls.isEnabled)) {
      document.body.requestPointerLock();
    }
  },

  joinActiveMatchAsSpectator() {
    this.gameState = 'PLAYING';
    this.clearEntities();
    this.applyTeamSpawns();
    PlayerController.money = 800;
    PlayerController.score = 0;
    PlayerController.kills = 0;
    PlayerController.deaths = 0;
    PlayerController.armor = 0;
    this.hasDefuseKit = false;
    PlayerController.resetToDefaultPistol(this.playerTeam);
    PlayerController.enterDeathSpectator('Připojeno do hry — hraješ od příštího kola!');
    this.updateMenuPanels();
    const overlay = document.getElementById('overlay');
    if (overlay) overlay.style.display = 'none';
    if (!(typeof TouchControls !== 'undefined' && TouchControls.isEnabled)) {
      document.body.requestPointerLock();
    }
  },

  startNewRound() {
    this.gameState = 'FREEZE';
    this.freezeTimer = 3.0;
    this.roundTimer = 120.0;

    const p = PlayerController;
    const died = p.isDead || p.hp <= 0 || BombSystem.playerDeadWatching;
    if (died) {
      p.armor = 0;
      this.hasDefuseKit = false;
      p.resetToDefaultPistol(this.playerTeam);
    } else {
      p.cancelReload();
    }

    p.hp = 100;
    p.isDead = false;
    p.isFiring = false;
    p.slowTimer = 0;
    p.specMode = 'FREE';
    p.specTargetIdx = 0;
    if (p.ctx?.gunGroup) p.ctx.gunGroup.visible = true;

    this.clearEntities();
    if (typeof GadgetSystem !== 'undefined') GadgetSystem.resetRound(this.ctx.scene, died);
    for (let k in p.keys) p.keys[k] = false;
    if (typeof BallisticsEngine !== 'undefined') BallisticsEngine.clearDecals(this.ctx.scene);

    this.applyTeamSpawns();
    this.respawnAllEnemies();
    BombSystem.resetRound(this.ctx.scene, this.currentMapName, this.playerTeam, this.ctx.enemies, this.currentMapData.bombSites);
    p.updateHud();
    if (typeof NetworkManager !== 'undefined' && NetworkManager.isHost && NetworkManager.conn?.open) {
      NetworkManager.timeSyncTimer = 0;
    }
  },

  renderMapMenu() {
    const bar = document.getElementById('mapButtonsBar');
    if (!bar) return;
    bar.innerHTML = '';
    Object.keys(window.GAME_MAPS).forEach(mName => {
      const btn = document.createElement('button');
      btn.textContent = `Mapa: ${mName.toUpperCase()}`;
      const isAct = mName === this.currentMapName;
      btn.style.cssText = `padding:7px 14px; cursor:pointer; font-weight:bold; background:${isAct ? '#f59e0b' : '#334155'}; color:${isAct ? '#000' : '#fff'}; border:2px solid ${isAct ? '#fff' : 'transparent'}; border-radius:6px;`;
      btn.onclick = (e) => {
        e.stopPropagation();
        this.changeMap(mName);
        this.renderMapMenu();
        if (typeof NetworkManager !== 'undefined' && NetworkManager.isHost) NetworkManager.syncLobbyState();
      };
      bar.appendChild(btn);
    });
  },

  applyTeamSpawns() {
    const md = this.currentMapData;
    md.playerSpawn = this.playerTeam === 'CT' ? md.ctSpawns.at(0) : md.tSpawns.at(0);
    md.enemySpawns = this.playerTeam === 'CT' ? md.tSpawns : md.ctSpawns;
    this.ctx.camera.position.copy(md.playerSpawn);
    this.ctx.camera.rotation.set(0, this.playerTeam === 'CT' ? 0 : Math.PI, 0);
  },

  respawnAllEnemies() {
    const { scene, enemies } = this.ctx;
    enemies.forEach(en => scene.remove(en));
    enemies.length = 0;
    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) {
      return;
    }
    for (let i = 0; i < this.botCount; i++) {
      spawnEnemyUnit(scene, enemies, this.currentMapData, this.enemyTeam);
    }
  },

  changeBotCount(val) {
    this.botCount = Math.max(0, Math.min(10, parseInt(val) || 0));
    const inp = document.getElementById('botCountInput');
    if (inp) inp.value = this.botCount;
    if (typeof NetworkManager !== 'undefined' && NetworkManager.isHost) NetworkManager.syncLobbyState();
    if (typeof MenuManager !== 'undefined' && this.gameState === 'LOBBY') MenuManager.renderLobbyTeams();
  },

  changeMap(mapName) {
    if (typeof BallisticsEngine !== 'undefined') BallisticsEngine.clearDecals(this.ctx.scene);
    this.currentMapName = mapName;
    this.currentMapData = buildGameMap(mapName, this.ctx.scene, this.ctx.obstacles);
    if (this.gameState === 'FREEZE' || this.gameState === 'PLAYING') {
      this.startNewRound();
    }
  },

  selectTeam(team) {
    this.playerTeam = team;
    this.enemyTeam = team === 'CT' ? 'T' : 'CT';
    const btnCT = document.getElementById('btnTeamCT');
    const btnT = document.getElementById('btnTeamT');
    if (btnCT) btnCT.style.borderColor = team === 'CT' ? '#fff' : 'transparent';
    if (btnT) btnT.style.borderColor = team === 'T' ? '#fff' : 'transparent';
    PlayerController.resetToDefaultPistol(team);
    if (typeof NetworkManager !== 'undefined' && NetworkManager.isHost) NetworkManager.syncLobbyState();
    if (typeof MenuManager !== 'undefined' && this.gameState === 'LOBBY') MenuManager.renderLobbyTeams();
  },

  checkTeamElimination() {
    if (this.gameState !== 'PLAYING') return;
    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) return;

    const pAlive = !PlayerController.isDead && PlayerController.hp > 0;
    const netAlive = (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) ? !NetworkManager.remoteDead : false;
    const netTeam = typeof NetworkManager !== 'undefined' ? NetworkManager.remoteTeam : null;

    let ctAlive = (this.playerTeam === 'CT' && pAlive) || (netTeam === 'CT' && netAlive);
    let tAlive = (this.playerTeam === 'T' && pAlive) || (netTeam === 'T' && netAlive);

    for (const en of this.ctx.enemies) {
      if (en.userData.hp > 0) {
        if (en.userData.team === 'CT') ctAlive = true;
        if (en.userData.team === 'T') tAlive = true;
      }
    }

    if (!tAlive && !BombSystem.planted) {
      this.endRound('CT', 'Všichni Teroristé byli eliminováni!');
    } else if (!ctAlive) {
      this.endRound('T', 'Všichni Counter-Teroristé byli eliminováni!');
    }
  },

  endRound(winnerTeam, reason, fromNetwork = false) {
    if (this.gameState === 'ROUND_OVER' || this.gameState === 'MENU' || this.gameState === 'LOBBY') return;
    if (!fromNetwork && typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) return;

    this.gameState = 'ROUND_OVER';
    this.roundEndTimer = 4.0;

    if (!fromNetwork && typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({ type: 'round_over', winner: winnerTeam, reason });
    }

    if (winnerTeam === 'CT') this.ctRounds++;
    else this.tRounds++;
    HudEngine.updateRoundScore(this.ctRounds, this.tRounds);

    PlayerController.money += (winnerTeam === this.playerTeam) ? 3250 : 1400;
    PlayerController.updateHud();

    const winTitle = winnerTeam === 'CT' ? 'COUNTER-TERRORISTS VÍTĚZÍ!' : 'TERRORISTS VÍTĚZÍ!';
    const winCol = winnerTeam === 'CT' ? '#38bdf8' : '#ef4444';
    HudEngine.showBanner(winTitle, `${reason} (Další kolo za 4s...)`, winCol);
  },

  isInBuyZone() {
    if (!this.currentMapData || !this.ctx?.camera) return true;
    const pos = this.ctx.camera.position;
    const zones = (this.currentMapData.buyZones || []).filter(z => z.team === this.playerTeam);
    if (zones.length > 0) {
      return zones.some(z => Math.abs(pos.x - z.x) <= z.w / 2 && Math.abs(pos.z - z.z) <= z.d / 2);
    }
    const sp = this.currentMapData.playerSpawn;
    return sp ? Math.hypot(pos.x - sp.x, pos.z - sp.z) <= 15.0 : true;
  },

  canBuy() {
    if (this.gameState !== 'FREEZE' && this.gameState !== 'PLAYING') return false;
    if (PlayerController.isDead) return false;
    const elapsed = this.gameState === 'FREEZE' ? 0 : (120.0 - this.roundTimer);
    const buyTimeLeft = Math.max(0, 15.0 - elapsed);
    return buyTimeLeft > 0 && this.isInBuyZone();
  },

  updateTimer(dt) {
    if (this.gameState === 'MENU' || this.gameState === 'LOBBY') {
      this.menuCamAngle += dt * 0.15;
      this.ctx.camera.position.set(0, 4.5, 0);
      this.ctx.camera.rotation.set(-0.18, this.menuCamAngle, 0);
      HudEngine.updateBuyZoneBadge(false, 0);
      return true;
    }

    if (this.gameState === 'FREEZE') {
      this.freezeTimer -= dt;
      HudEngine.showBanner(`PŘÍPRAVA NA KOLO: ${Math.max(0, this.freezeTimer).toFixed(1)}s`, 'Nakup zbraně [B] a připrav se na start!', '#facc15');
      HudEngine.updateBuyZoneBadge(this.canBuy(), 15);
      HudEngine.updateRoundTimer(this.roundTimer, false);
      if (this.freezeTimer <= 0) {
        this.gameState = 'PLAYING';
        HudEngine.hideBanner();
        AudioEngine.playBeep(880);
      }
      return false;
    }

    if (this.gameState === 'ROUND_OVER') {
      this.roundEndTimer -= dt;
      HudEngine.updateBuyZoneBadge(false, 0);
      if (this.roundEndTimer <= 0) {
        HudEngine.hideBanner();
        this.startNewRound();
      }
      return false;
    }

    const isNetClient = typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost;
    const buyMenuOpen = document.getElementById('buyMenu')?.style.display === 'block';

    if (!BombSystem.planted && !isNetClient) {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        if (buyMenuOpen) PlayerController.toggleBuyMenu(false);
        this.endRound('CT', 'Vypršel čas kola (02:00)!');
        return true;
      }
    }

    const buyTimeLeft = Math.max(0, 15.0 - (120.0 - this.roundTimer));
    if (buyMenuOpen && !this.canBuy()) PlayerController.toggleBuyMenu(false);
    HudEngine.updateBuyZoneBadge(this.canBuy(), buyTimeLeft);
    HudEngine.updateRoundTimer(this.roundTimer, BombSystem.planted);
    return false;
  }
};

window.selectTeam = (team) => RoundManager.selectTeam(team);
window.changeBotCount = (val) => RoundManager.changeBotCount(val);
window.importMapFolder = () => loadMapsFromDirectory((c) => {
  RoundManager.renderMapMenu();
  if (typeof MenuManager !== 'undefined' && MenuManager.showToast) {
    MenuManager.showToast(`📂 Načteno souborů s mapami/skiny: ${c}`);
  }
});