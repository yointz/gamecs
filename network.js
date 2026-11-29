// [VRSTVA 2 - SÍŤ] network.js - Online Multiplayer (PeerJS WebRTC) + Veřejný Server List

const NetworkManager = {
  LOBBY_API_URL: 'https://gamecs-4f479-default-rtdb.europe-west1.firebasedatabase.app/servers',

  peer: null,
  conn: null,
  isOnline: false,
  isHost: false,
  myId: null,
  serverName: '',
  heartbeatTimer: null,
  syncTimer: 0,
  timeSyncTimer: 0,
  botSyncTimer: 0,
  remoteMesh: null,
  remoteDroneMesh: null,
  remoteTeam: 'T',
  remoteDead: false,
  remoteMoving: false,
  remoteCrouch: false,
  remoteSonarTimer: 0,
  remoteNick: 'Kámoš',
  remoteKills: 0,
  remoteDeaths: 0,
  remoteMoney: 800,
  remoteWeaponId: 'glock',

  init(ctx) {
    this.ctx = ctx; // { scene, camera }
    window.addEventListener('beforeunload', () => this.stopServer());
  },

  spawnRemotePlayer(team) {
    if (this.remoteMesh) this.ctx.scene.remove(this.remoteMesh);
    this.remoteTeam = team;
    const defWep = team === 'CT' ? 'usp' : 'glock';
    this.remoteMesh = typeof createEnemyModel === 'function' ? createEnemyModel(team, defWep) : new THREE.Group();
    this.remoteMesh.userData = { name: `${this.remoteNick} (Online)`, team, hp: 100, isRemotePlayer: true };
    this.ctx.scene.add(this.remoteMesh);
  },

  removeRemotePlayer() {
    if (this.remoteMesh) {
      this.ctx.scene.remove(this.remoteMesh);
      this.remoteMesh = null;
    }
    if (this.remoteDroneMesh) {
      this.ctx.scene.remove(this.remoteDroneMesh);
      this.remoteDroneMesh = null;
    }
  },

  // 1. ZALOŽENÍ SERVERU (HOST)
  hostGame() {
    if (typeof Peer === 'undefined') return;
    const nameInput = document.getElementById('srvNameInput')?.value.trim();
    this.serverName = nameInput || `CS 1.6 CZ (${RoundManager.currentMapName})`;

    this.disconnect();
    const shortId = 'CS-' + Math.floor(1000 + Math.random() * 9000);
    this.peer = new Peer(shortId);
    this.isHost = true;

    this.peer.on('open', (id) => {
      this.myId = id;
      this.isOnline = true;
      this.updateNetStatus(`🟢 Server běží [ID: ${id}]`);
      RoundManager.enterLobby();
      if (typeof MenuManager !== 'undefined') {
        MenuManager.renderLobbyTeams();
        MenuManager.showToast(`Server založen! ID: ${id}`, '#10b981');
      }
      this.publishHeartbeat();
      this.heartbeatTimer = setInterval(() => this.publishHeartbeat(), 5000);
    });

    this.peer.on('connection', (connection) => {
      this.conn = connection;
      this.setupConnectionEvents();
    });
  },

  // 2. PŘIPOJENÍ K SERVERU (KLIENT)
  joinGame(targetPeerId) {
    if (!targetPeerId || typeof Peer === 'undefined') return;
    if (this.myId && targetPeerId === this.myId) {
      this.updateNetStatus('⚠️ Tohle je tvůj vlastní server!');
      if (typeof MenuManager !== 'undefined') MenuManager.showToast('Nemůžeš se připojit na vlastní server!', '#f59e0b');
      return;
    }
    this.disconnect();
    this.peer = new Peer();
    this.isHost = false;

    this.peer.on('error', (err) => {
      this.updateNetStatus(`🔴 Chyba spojení: ${err.type || 'Server neodpovídá'}`);
      if (typeof MenuManager !== 'undefined') MenuManager.showToast('Server nenalezen nebo neodpovídá.', '#ef4444');
    });

    this.peer.on('open', (id) => {
      this.myId = id;
      this.updateNetStatus(`🟡 Připojuji se k ${targetPeerId}...`);
      this.conn = this.peer.connect(targetPeerId, { reliable: true });
      this.setupConnectionEvents();
    });
  },

  setupConnectionEvents() {
    this.conn.on('open', () => {
      this.isOnline = true;
      this.remoteDead = false;
      const oppTeam = RoundManager.playerTeam === 'CT' ? 'T' : 'CT';
      this.spawnRemotePlayer(oppTeam);

      const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Hráč';
      this.send({ type: 'client_hello', nick: myNick });

      // Pokud Host už hraje zápas, NEVRACÍME ho do Lobby
      if (this.isHost && RoundManager.gameState !== 'LOBBY' && RoundManager.gameState !== 'MENU') {
        this.remoteDead = true;
        if (this.remoteMesh) this.remoteMesh.visible = false;
        this.send({
          type: 'join_in_progress',
          map: RoundManager.currentMapName,
          hostTeam: RoundManager.playerTeam,
          hostNick: myNick,
          botCount: RoundManager.botCount,
          ctRounds: RoundManager.ctRounds,
          tRounds: RoundManager.tRounds,
          timer: RoundManager.roundTimer,
          gameState: RoundManager.gameState,
          c4Planted: BombSystem.planted,
          c4Timer: BombSystem.timer,
          c4Pos: BombSystem.bombMesh ? { x: BombSystem.bombMesh.position.x, y: BombSystem.bombMesh.position.y, z: BombSystem.bombMesh.position.z } : null
        });
        if (typeof MenuManager !== 'undefined') MenuManager.showToast('Druhý hráč se připojil do rozehraného zápasu!', '#38bdf8');
        return;
      }

      this.updateNetStatus(`🟢 Připojeno v Lobby!`);
      RoundManager.enterLobby();
      if (typeof MenuManager !== 'undefined') MenuManager.renderLobbyTeams();

      if (this.isHost) this.syncLobbyState();
    });

    this.conn.on('data', (msg) => this.handlePacket(msg));

    this.conn.on('close', () => {
      this.updateNetStatus('🔴 Spojení ukončeno.');
      const wasHost = this.isHost;
      this.removeRemotePlayer();
      this.conn = null;
      this.isOnline = false;
      if (typeof MenuManager !== 'undefined') MenuManager.showToast('Protihráč se odpojil.', '#ef4444');
      if (!wasHost && typeof RoundManager !== 'undefined' && RoundManager.gameState !== 'MENU') {
        RoundManager.enterMenu();
      } else if (typeof MenuManager !== 'undefined') {
        MenuManager.renderLobbyTeams();
      }
    });
  },

  send(payload) {
    if (this.conn && this.conn.open) {
      this.conn.send(payload);
    }
  },

  syncLobbyState() {
    if (!this.isHost || !this.conn?.open) return;
    const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Host';
    this.send({
      type: 'lobby_sync',
      map: RoundManager.currentMapName,
      hostTeam: RoundManager.playerTeam,
      hostNick: myNick,
      botCount: RoundManager.botCount
    });
    if (typeof MenuManager !== 'undefined') MenuManager.renderLobbyTeams();
  },

  handlePacket(msg) {
    if (!msg || !msg.type) return;

    if (msg.type === 'client_hello') {
      if (msg.nick) this.remoteNick = msg.nick;
      if (this.isHost) this.syncLobbyState();
      if (typeof MenuManager !== 'undefined') MenuManager.renderLobbyTeams();
    }

    if (msg.type === 'lobby_sync') {
      if (msg.hostNick) this.remoteNick = msg.hostNick;
      const myNewTeam = msg.hostTeam === 'CT' ? 'T' : 'CT';
      RoundManager.changeMap(msg.map);
      RoundManager.selectTeam(myNewTeam);
      RoundManager.changeBotCount(msg.botCount);
      this.spawnRemotePlayer(msg.hostTeam);
      if (typeof MenuManager !== 'undefined') MenuManager.renderLobbyTeams();
    }

    if (msg.type === 'start_match') {
      if (msg.hostNick) this.remoteNick = msg.hostNick;
      const myNewTeam = msg.hostTeam === 'CT' ? 'T' : 'CT';
      RoundManager.changeMap(msg.map);
      RoundManager.selectTeam(myNewTeam);
      RoundManager.changeBotCount(msg.botCount);
      this.spawnRemotePlayer(msg.hostTeam);
      RoundManager.startMultiplayerMatch(true);
    }

    if (msg.type === 'join_in_progress') {
      if (msg.hostNick) this.remoteNick = msg.hostNick;
      const myNewTeam = msg.hostTeam === 'CT' ? 'T' : 'CT';
      RoundManager.changeMap(msg.map);
      RoundManager.selectTeam(myNewTeam);
      RoundManager.changeBotCount(msg.botCount);
      RoundManager.ctRounds = msg.ctRounds || 0;
      RoundManager.tRounds = msg.tRounds || 0;
      if (typeof msg.timer === 'number') RoundManager.roundTimer = msg.timer;
      HudEngine.updateRoundScore(RoundManager.ctRounds, RoundManager.tRounds);
      this.spawnRemotePlayer(msg.hostTeam);
      RoundManager.joinActiveMatchAsSpectator();
      if (msg.c4Planted && msg.c4Pos && typeof BombSystem !== 'undefined') {
        BombSystem.receiveNetworkPlant(this.ctx.scene, msg.c4Pos.x, msg.c4Pos.y, msg.c4Pos.z, msg.c4Timer);
      }
    }

    if (msg.type === 'time_sync' && !this.isHost) {
      if (typeof msg.timer === 'number') RoundManager.roundTimer = msg.timer;
      if (msg.state && RoundManager.gameState !== 'MENU' && RoundManager.gameState !== 'LOBBY') {
        if (RoundManager.gameState === 'FREEZE' && msg.state === 'PLAYING') HudEngine.hideBanner();
        RoundManager.gameState = msg.state;
      }
      if (typeof msg.ctRounds === 'number' && typeof msg.tRounds === 'number') {
        RoundManager.ctRounds = msg.ctRounds;
        RoundManager.tRounds = msg.tRounds;
        HudEngine.updateRoundScore(msg.ctRounds, msg.tRounds);
      }
      if (msg.c4Planted && typeof msg.c4Timer === 'number') BombSystem.timer = msg.c4Timer;
    }

    if (msg.type === 'c4_plant' && typeof BombSystem !== 'undefined') {
      BombSystem.receiveNetworkPlant(this.ctx.scene, msg.x, msg.y, msg.z, 35.0);
    }

    if (msg.type === 'c4_drop' && typeof BombSystem !== 'undefined') {
      BombSystem.receiveNetworkDrop(this.ctx.scene, msg.x, msg.y, msg.z);
    }

    if (msg.type === 'c4_pickup' && typeof BombSystem !== 'undefined') {
      BombSystem.receiveNetworkPickup(this.ctx.scene);
    }

    if (msg.type === 'c4_defuse') {
      if (typeof BombSystem !== 'undefined') BombSystem.defuseVisuals();
      RoundManager.endRound('CT', 'Bomba byla zneškodněna!', true);
    }

    if (msg.type === 'grenade_throw' && typeof PlayerController !== 'undefined') {
      PlayerController.spawnNetworkGrenade(msg.gType, msg.x, msg.y, msg.z, msg.vx, msg.vy, msg.vz, msg.ownerTeam || this.remoteTeam, false);
    }

    if (msg.type === 'claymore_place' && typeof GadgetSystem !== 'undefined') {
      GadgetSystem.spawnClaymoreMesh(this.ctx.scene, msg.x, msg.y, msg.z, msg.ry, msg.team || this.remoteTeam, false);
    }

    if (msg.type === 'drone_sync') {
      if (!this.remoteDroneMesh && typeof buildWeaponMesh === 'function') {
        this.remoteDroneMesh = buildWeaponMesh('drone_model', false);
        this.ctx.scene.add(this.remoteDroneMesh);
      }
      if (this.remoteDroneMesh) {
        this.remoteDroneMesh.visible = true;
        this.remoteDroneMesh.position.set(msg.x, msg.y, msg.z);
        this.remoteDroneMesh.rotation.y = msg.ry;
      }
    }

    if (msg.type === 'drone_boom') {
      if (this.remoteDroneMesh) {
        this.ctx.scene.remove(this.remoteDroneMesh);
        this.remoteDroneMesh = null;
      }
      if (typeof GadgetSystem !== 'undefined') {
        GadgetSystem.createExplosion(this.ctx.scene, new THREE.Vector3(msg.x, msg.y, msg.z), 175, 6.0, 'FPV Dron', msg.team || this.remoteTeam, RoundManager.ctx?.enemies || [], this.ctx.camera, false);
      }
    }

    if (msg.type === 'bots_sync' && !this.isHost && typeof syncNetworkBots === 'function') {
      syncNetworkBots(this.ctx.scene, RoundManager.ctx.enemies, msg.bots || []);
    }

    if (msg.type === 'bot_hit' && this.isHost) {
      const bot = RoundManager.ctx.enemies[msg.idx];
      if (bot && bot.userData.hp > 0) {
        bot.userData.hp -= msg.dmg;
        if (bot.userData.hp <= 0 && !bot.userData.isDying) {
          HudEngine.addKillFeed(this.remoteNick, this.remoteTeam, msg.wep || 'Zbraň', bot.userData.name || 'Bot', bot.userData.team, msg.isHead);
          BombSystem.onEnemyKilled(this.ctx.scene, bot);
          bot.userData.hp = 0;
          bot.userData.isDying = true;
          bot.userData.deathProgress = 0;
          RoundManager.checkTeamElimination();
        }
      }
    }

    if (msg.type === 'state' && this.remoteMesh) {
      if (msg.nick) this.remoteNick = msg.nick;
      if (typeof msg.kills === 'number') this.remoteKills = msg.kills;
      if (typeof msg.deaths === 'number') this.remoteDeaths = msg.deaths;
      if (typeof msg.money === 'number') this.remoteMoney = msg.money;

      const wasDead = this.remoteDead;
      this.remoteDead = !!msg.dead;
      if (this.remoteDead && !wasDead) {
        this.remoteMesh.userData.isDying = true;
        this.remoteMesh.userData.deathProgress = 0;
      } else if (!this.remoteDead && wasDead) {
        this.remoteMesh.userData.isDying = false;
        this.remoteMesh.rotation.x = 0;
        if (this.remoteMesh.userData.bodyPivot) this.remoteMesh.userData.bodyPivot.position.y = 0;
      }

      if (!this.remoteDead) {
        this.remoteMesh.visible = true;
        this.remoteMesh.position.set(msg.x, msg.y - 0.8, msg.z);
        this.remoteMesh.rotation.y = msg.ry + Math.PI;
        this.remoteMoving = !!msg.moving;
        this.remoteCrouch = !!msg.crouch;
        if (msg.wep && typeof setCharacterWeapon === 'function') {
          setCharacterWeapon(this.remoteMesh, msg.wep);
        }
      }
      if (this.isHost && this.remoteDead) RoundManager.checkTeamElimination();
    }

    if (msg.type === 'shoot') {
      const startP = new THREE.Vector3(msg.sx, msg.sy, msg.sz);
      const dist = this.ctx?.camera ? this.ctx.camera.position.distanceTo(startP) : 0;
      const vol = Math.max(0, 0.3 * (1 - dist / 35));
      AudioEngine.playShoot(msg.freq || 160, vol);
      PlayerController.spawnTracer(startP, new THREE.Vector3(msg.ex, msg.ey, msg.ez), 0xef4444);
    }

    if (msg.type === 'hit') {
      if (PlayerController.isDead || RoundManager.gameState !== 'PLAYING') return;
      if (msg.isHead) AudioEngine.playHeadshot();
      if (msg.slow) PlayerController.slowTimer = 1.5;

      let dmg = msg.dmg;
      if (msg.isHead && !PlayerController.hasHelmet) dmg = Math.round(dmg * 1.25);
      if (PlayerController.armor > 0) {
        const abs = Math.min(PlayerController.armor, Math.ceil(dmg * 0.5));
        PlayerController.armor -= abs;
        dmg -= abs;
      }
      PlayerController.hp = Math.max(0, PlayerController.hp - dmg);
      PlayerController.updateHud();
      if (PlayerController.hp <= 0) {
        const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
        HudEngine.addKillFeed(this.remoteNick, this.remoteTeam, msg.wep || 'Zbraň', myNick, RoundManager.playerTeam, msg.isHead);
        PlayerController.enterDeathSpectator(`Zabil tě ${this.remoteNick}!`);
      }
    }

    if (msg.type === 'round_over') {
      RoundManager.endRound(msg.winner, msg.reason, true);
    }
  },

  update(dt) {
    // Plynulá animace kloubů vzdáleného hráče + zvýraznění při zásahu Sonarem
    if (this.remoteMesh && typeof animateCharacterMesh === 'function') {
      animateCharacterMesh(this.remoteMesh, dt, this.remoteMoving, this.remoteCrouch);
      if (this.remoteSonarTimer > 0) {
        this.remoteSonarTimer -= dt;
        this.remoteMesh.scale.setScalar(1.08);
      } else {
        this.remoteMesh.scale.setScalar(1.0);
      }
    }

    if (!this.conn || !this.conn.open) return;

    this.syncTimer -= dt;
    if (this.syncTimer <= 0) {
      this.syncTimer = 0.033;
      const cam = this.ctx.camera;
      const isMoving = !!(PlayerController.keys.KeyW || PlayerController.keys.KeyS || PlayerController.keys.KeyA || PlayerController.keys.KeyD);
      this.send({
        type: 'state',
        nick: typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Hráč',
        kills: PlayerController.kills || 0,
        deaths: PlayerController.deaths || 0,
        money: PlayerController.money || 800,
        dead: PlayerController.isDead,
        moving: isMoving,
        wep: PlayerController.curWep?.id || 'usp',
        x: +cam.position.x.toFixed(2),
        y: +cam.position.y.toFixed(2),
        z: +cam.position.z.toFixed(2),
        ry: +cam.rotation.y.toFixed(3),
        crouch: PlayerController.eyeHeight < 1.3
      });
    }

    if (this.isHost) {
      this.timeSyncTimer -= dt;
      if (this.timeSyncTimer <= 0) {
        this.timeSyncTimer = 1.0;
        this.send({
          type: 'time_sync',
          timer: +RoundManager.roundTimer.toFixed(1),
          state: RoundManager.gameState,
          ctRounds: RoundManager.ctRounds,
          tRounds: RoundManager.tRounds,
          c4Planted: BombSystem.planted,
          c4Timer: +BombSystem.timer.toFixed(1)
        });
      }

      this.botSyncTimer -= dt;
      if (this.botSyncTimer <= 0) {
        this.botSyncTimer = 0.066;
        const enemies = RoundManager.ctx?.enemies || [];
        this.send({
          type: 'bots_sync',
          bots: enemies.map(en => ({
            x: +en.position.x.toFixed(2),
            y: +en.position.y.toFixed(2),
            z: +en.position.z.toFixed(2),
            ry: +en.rotation.y.toFixed(2),
            hp: en.userData.hp,
            team: en.userData.team,
            name: en.userData.name,
            wepId: en.userData.wepId
          }))
        });
      }
    }
  },

  async publishHeartbeat() {
    if (!this.isHost || !this.myId) return;
    const entry = {
      id: this.myId,
      name: this.serverName,
      map: RoundManager.currentMapName,
      players: this.conn && this.conn.open ? '2/2' : '1/2',
      ts: Date.now()
    };

    const localList = JSON.parse(localStorage.getItem('CS16_LOBBY_SERVERS') || '{}');
    localList[this.myId] = entry;
    localStorage.setItem('CS16_LOBBY_SERVERS', JSON.stringify(localList));

    if (this.LOBBY_API_URL) {
      try {
        await fetch(`${this.LOBBY_API_URL}/${this.myId}.json`, {
          method: 'PUT',
          body: JSON.stringify(entry)
        });
      } catch (e) {}
    }
  },

  async fetchServerList() {
    const now = Date.now();
    let allServers = {};

    try {
      Object.assign(allServers, JSON.parse(localStorage.getItem('CS16_LOBBY_SERVERS') || '{}'));
    } catch (e) {}

    if (this.LOBBY_API_URL) {
      try {
        const res = await fetch(`${this.LOBBY_API_URL}.json`);
        const data = await res.json();
        if (data) Object.assign(allServers, data);
      } catch (e) {}
    }

    return Object.values(allServers).filter(s => s && (now - s.ts) < 15000);
  },

  async stopServer() {
    if (this.heartbeatTimer) { clearInterval(this.heartbeatTimer); this.heartbeatTimer = null; }
    if (this.myId) {
      try {
        const localList = JSON.parse(localStorage.getItem('CS16_LOBBY_SERVERS') || '{}');
        delete localList[this.myId];
        localStorage.setItem('CS16_LOBBY_SERVERS', JSON.stringify(localList));
      } catch (e) {}

      if (this.LOBBY_API_URL) {
        try { fetch(`${this.LOBBY_API_URL}/${this.myId}.json`, { method: 'DELETE', keepalive: true }); } catch (e) {}
      }
    }
  },

  disconnect() {
    this.stopServer();
    this.removeRemotePlayer();
    if (this.conn) { this.conn.close(); this.conn = null; }
    if (this.peer) { this.peer.destroy(); this.peer = null; }
    this.isOnline = false;
    this.isHost = false;
  },

  updateNetStatus(text) {
    const el = document.getElementById('netStatusText');
    if (el) el.textContent = text;
  }
};