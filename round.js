// round.js - Správa kol, týmů, menu map a pravidel zápasu pro CS 1.6 WebGL

const RoundManager = {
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
    this.applyTeamSpawns();
    this.respawnAllEnemies();
    BombSystem.resetRound(ctx.scene, this.currentMapName, this.playerTeam, ctx.enemies, this.currentMapData.bombSites);
  },

  renderMapMenu() {
    const bar = document.getElementById('mapButtonsBar');
    if (!bar) return;
    bar.innerHTML = '';
    Object.keys(window.GAME_MAPS).forEach(mName => {
      const btn = document.createElement('button');
      btn.textContent = `Mapa: ${mName.toUpperCase()}`;
      const isAct = mName === this.currentMapName;
      btn.style.cssText = `padding:7px 14px; cursor:pointer; font-weight:bold; background:${isAct ? '#f59e0b' : '#334155'}; color:${isAct ? '#000' : '#fff'}; border:2px solid ${isAct ? '#fff' : 'transparent'};`;
      btn.onclick = (e) => {
        e.stopPropagation();
        this.changeMap(mName);
        this.renderMapMenu();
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
    for (let i = 0; i < this.botCount; i++) {
      spawnEnemyUnit(scene, enemies, this.currentMapData, this.enemyTeam);
    }
  },

  changeBotCount(val) {
    this.botCount = Math.max(0, Math.min(10, parseInt(val) || 5));
    this.respawnAllEnemies();
    this.roundTimer = 120.0;
    BombSystem.resetRound(this.ctx.scene, this.currentMapName, this.playerTeam, this.ctx.enemies, this.currentMapData.bombSites);
  },

  changeMap(mapName) {
    if (typeof BallisticsEngine !== 'undefined') BallisticsEngine.clearDecals(this.ctx.scene);
    this.currentMapName = mapName;
    this.currentMapData = buildGameMap(mapName, this.ctx.scene, this.ctx.obstacles);
    this.applyTeamSpawns();
    this.respawnAllEnemies();
    this.roundTimer = 120.0;
    BombSystem.resetRound(this.ctx.scene, this.currentMapName, this.playerTeam, this.ctx.enemies, this.currentMapData.bombSites);
  },

  selectTeam(team) {
    this.playerTeam = team;
    this.enemyTeam = team === 'CT' ? 'T' : 'CT';
    document.getElementById('btnTeamCT').style.borderColor = team === 'CT' ? '#fff' : 'transparent';
    document.getElementById('btnTeamT').style.borderColor = team === 'T' ? '#fff' : 'transparent';
    PlayerController.money = 800;
    PlayerController.armor = 0;
    this.hasDefuseKit = false;
    PlayerController.resetToDefaultPistol(team);
    this.applyTeamSpawns();
    this.respawnAllEnemies();
    this.roundTimer = 120.0;
    BombSystem.resetRound(this.ctx.scene, this.currentMapName, this.playerTeam, this.ctx.enemies, this.currentMapData.bombSites);
  },

  checkTeamElimination() {
    if (this.ctx.enemies.length === 0) {
      if (this.playerTeam === 'T') this.endRound('T', 'Všichni Counter-Terroristé byli eliminováni!');
      else if (this.playerTeam === 'CT' && !BombSystem.planted) this.endRound('CT', 'Všichni Teroristé byli eliminováni!');
    }
  },

  endRound(winnerTeam, reason, fromNetwork = false) {
    if (!fromNetwork && typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({ type: 'round_end', winner: winnerTeam, reason });
    }
    if (winnerTeam === 'CT') this.ctRounds++;
    else this.tRounds++;
    HudEngine.updateRoundScore(this.ctRounds, this.tRounds);

    const p = PlayerController;
    const died = p.hp <= 0 || BombSystem.playerDeadWatching;
    p.money += (winnerTeam === this.playerTeam) ? 3250 : 1400;
    this.roundTimer = 120.0;

    if (died) {
      p.armor = 0;
      this.hasDefuseKit = false;
      p.resetToDefaultPistol(this.playerTeam);
    } else {
      p.cancelReload();
    }
    p.hp = 100;
    if (p.ctx?.gunGroup) p.ctx.gunGroup.visible = true;

    this.ctx.droppedWeapons.forEach(w => this.ctx.scene.remove(w));
    this.ctx.droppedWeapons.length = 0;
    for (let k in p.keys) p.keys[k] = false;

    alert(`${reason}\nVítězí tým: ${winnerTeam}!`);
    if (typeof BallisticsEngine !== 'undefined') BallisticsEngine.clearDecals(this.ctx.scene);
    this.applyTeamSpawns();
    this.respawnAllEnemies();
    BombSystem.resetRound(this.ctx.scene, this.currentMapName, this.playerTeam, this.ctx.enemies, this.currentMapData.bombSites);
    p.updateHud();
  },

  isInBuyZone() {
    if (!this.currentMapData || !this.ctx?.camera) return true;
    const pos = this.ctx.camera.position;
    const zones = (this.currentMapData.buyZones || []).filter(z => z.team === this.playerTeam);

    if (zones.length > 0) {
      return zones.some(z => Math.abs(pos.x - z.x) <= z.w / 2 && Math.abs(pos.z - z.z) <= z.d / 2);
    }
    // Záchranný fallback: pokud mapa nemá zadanou Buy Zónu, platí 15 m kolem spawnu
    const sp = this.currentMapData.playerSpawn;
    return sp ? Math.hypot(pos.x - sp.x, pos.z - sp.z) <= 15.0 : true;
  },

  canBuy() {
    const buyTimeLeft = Math.max(0, 15.0 - (120.0 - this.roundTimer));
    return buyTimeLeft > 0 && this.isInBuyZone();
  },

  updateTimer(dt) {
    const buyMenuOpen = document.getElementById('buyMenu')?.style.display === 'block';
    const isPlaying = document.pointerLockElement === document.body || buyMenuOpen;

    if (isPlaying && !BombSystem.planted) {
      this.roundTimer -= dt;
      if (this.roundTimer <= 0) {
        if (buyMenuOpen) PlayerController.toggleBuyMenu(false);
        this.endRound('CT', 'Vypršel čas kola (02:00)!');
        return true;
      }
    }

    const buyTimeLeft = Math.max(0, 15.0 - (120.0 - this.roundTimer));
    // Pokud vypršelo 15s nebo hráč vyběhl ze zóny s otevřeným menu, obchod se okamžitě zavře
    if (buyMenuOpen && !this.canBuy()) {
      PlayerController.toggleBuyMenu(false);
    }

    HudEngine.updateBuyZoneBadge(this.canBuy(), buyTimeLeft);
    HudEngine.updateRoundTimer(this.roundTimer, BombSystem.planted);
    return false;
  }
};



// Propojení s HTML tlačítky v menu
window.selectTeam = (team) => RoundManager.selectTeam(team);
window.changeBotCount = (val) => RoundManager.changeBotCount(val);
window.importMapFolder = () => loadMapsFromDirectory((c) => { RoundManager.renderMapMenu(); alert(`Načteno map: ${c}`); });
