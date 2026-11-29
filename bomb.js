// bomb.js - Mechanika C4 bomby, značení A/B na zemi a AI bomber pro CS 1.6 WebGL

const BombSystem = {
  planted: false,
  timer: 35.0,
  beepTimer: 0,
  progress: 0,
  actionType: null, // 'plant' | 'defuse'
  carrier: null,    // 'player' | enemyMesh | null (na zemi)
  playerDeadWatching: false,
  bombMesh: null,
  droppedMesh: null,
  siteMarkers: [],
  targetSite: null,

  // Vykreslení červeného X a písmene A / B na podlahu plantu
  createSiteMark(scene, x, y, z, letter) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(30, 30); ctx.lineTo(226, 226);
    ctx.moveTo(226, 30); ctx.lineTo(30, 226);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 120px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 132);

    const tex = new THREE.CanvasTexture(canvas);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 5.5),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.03, z);
    scene.add(mesh);
    this.siteMarkers.push(mesh);
  },

  createC4Model() {
    const g = new THREE.Group();

    const c4Mat = new THREE.MeshLambertMaterial({ color: 0x57534e });      // Šedozelená plastická trhavina
    const strapMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });   // Černé stahovací pásky
    const pcbMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });     // Krabička časovače
    const wireRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const wireBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const wireYellow = new THREE.MeshBasicMaterial({ color: 0xeab308 });

    // 1. Dva balíky plastické trhaviny vedle sebe
    const pack1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.34), c4Mat);
    pack1.position.set(-0.10, 0.055, 0);
    const pack2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.34), c4Mat);
    pack2.position.set(0.10, 0.055, 0);
    g.add(pack1, pack2);

    // 2. Dvě černé stahovací pásky kolem balíků
    [-0.10, 0.10].forEach(zPos => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.125, 0.03), strapMat);
      strap.position.set(0, 0.06, zPos);
      g.add(strap);
    });

    // 3. Elektronický modul časovače a klávesnice nahoře
    const timerBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.22), pcbMat);
    timerBox.position.set(0, 0.13, 0.02);
    g.add(timerBox);

    // Tlačítka numerické klávesnice (3x4 mřížka)
    const keyMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.022), keyMat);
        key.position.set(-0.05 + c * 0.05, 0.152, 0.01 + r * 0.028);
        g.add(key);
      }
    }

    // 4. Barevné ohnuté dráty spojující časovač s rozbuškami v trhavině
    function addWire(points, mat) {
      const curve = new THREE.CatmullRomCurve3(points);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.006, 6, false), mat);
      g.add(wire);
    }
    addWire([new THREE.Vector3(-0.08, 0.14, -0.08), new THREE.Vector3(-0.15, 0.17, -0.14), new THREE.Vector3(-0.12, 0.11, -0.12)], wireRed);
    addWire([new THREE.Vector3(0.0, 0.14, -0.08), new THREE.Vector3(0.02, 0.18, -0.15), new THREE.Vector3(0.10, 0.11, -0.12)], wireBlue);
    addWire([new THREE.Vector3(0.08, 0.14, -0.08), new THREE.Vector3(0.16, 0.16, -0.11), new THREE.Vector3(0.12, 0.11, -0.06)], wireYellow);

    // 5. Blikající červená LED dioda + skutečné červené světlo na zem
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
    led.position.set(0.09, 0.158, -0.05);
    const ledLight = new THREE.PointLight(0xff0000, 1.8, 3.5);
    ledLight.position.set(0.09, 0.22, -0.05);
    g.add(led, ledLight);

    // 6. Živý digitální LED displej s odpočtem času
    const dispCanvas = document.createElement('canvas');
    dispCanvas.width = 128; dispCanvas.height = 64;
    const dispCtx = dispCanvas.getContext('2d');
    const dispTex = new THREE.CanvasTexture(dispCanvas);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.065),
      new THREE.MeshBasicMaterial({ map: dispTex })
    );
    screenMesh.rotation.x = -Math.PI / 2;
    screenMesh.position.set(-0.03, 0.152, -0.05);
    g.add(screenMesh);

    // Pomocná funkce pro aktualizaci číslic na displeji
    g.userData.updateDisplay = (text) => {
      dispCtx.fillStyle = '#090d16';
      dispCtx.fillRect(0, 0, 128, 64);
      dispCtx.fillStyle = '#ef4444';
      dispCtx.font = 'bold 34px monospace';
      dispCtx.textAlign = 'center';
      dispCtx.textBaseline = 'middle';
      dispCtx.fillText(text, 64, 34);
      dispTex.needsUpdate = true;
    };
    g.userData.updateDisplay('35.0');

    g.userData.led = led;
    g.userData.ledLight = ledLight;
    return g;
  },

  clearVisuals(scene) {
    this.planted = false;
    this.timer = 35.0;
    this.progress = 0;
    this.actionType = null;
    this.playerDeadWatching = false;
    if (this.bombMesh) { scene.remove(this.bombMesh); this.bombMesh = null; }
    if (this.droppedMesh) { scene.remove(this.droppedMesh); this.droppedMesh = null; }
    this.siteMarkers.forEach(m => scene.remove(m));
    this.siteMarkers.length = 0;
    HudEngine.setC4StatusText('');
  },

  defuseVisuals() {
    this.planted = false;
    this.progress = 0;
    this.actionType = null;
    HudEngine.setC4Bar(false);
    HudEngine.setC4StatusText('| [C4 ZNEŠKODNĚNA]');
    if (this.bombMesh) {
      if (this.bombMesh.userData.led) this.bombMesh.userData.led.visible = false;
      if (this.bombMesh.userData.ledLight) this.bombMesh.userData.ledLight.intensity = 0;
      if (this.bombMesh.userData.updateDisplay) this.bombMesh.userData.updateDisplay('00.0');
    }
  },

  receiveNetworkDrop(scene, x, y, z) {
    if (this.planted) return;
    if (this.droppedMesh) { scene.remove(this.droppedMesh); this.droppedMesh = null; }
    this.carrier = null;
    this.droppedMesh = this.createC4Model();
    this.droppedMesh.userData.updateDisplay('--.--');
    this.droppedMesh.position.set(x, y, z);
    scene.add(this.droppedMesh);
  },

  receiveNetworkPickup(scene) {
    if (this.droppedMesh) {
      scene.remove(this.droppedMesh);
      this.droppedMesh = null;
    }
    if (this.carrier === 'player') {
      this.carrier = null;
    }
  },

  receiveNetworkPlant(scene, x, y, z, timerLeft = 35.0) {
    if (this.droppedMesh) { scene.remove(this.droppedMesh); this.droppedMesh = null; }
    if (this.bombMesh) { scene.remove(this.bombMesh); this.bombMesh = null; }
    this.planted = true;
    this.carrier = null;
    this.timer = timerLeft;
    this.bombMesh = this.createC4Model();
    this.bombMesh.position.set(x, y, z);
    scene.add(this.bombMesh);
    AudioEngine.playBeep(1200);
  },

  resetRound(scene, mapName, playerTeam, enemies, customSites = []) {
    this.clearVisuals(scene);

    if (customSites && customSites.length > 0) {
      this.sites = customSites;
    } else if (mapName === 'dust2' || mapName === 'de_dust2') {
      this.sites = [
        { name: 'A', pos: new THREE.Vector3(40, 1.8, -46) },
        { name: 'B', pos: new THREE.Vector3(-42, 0.0, -42) }
      ];
    } else {
      this.sites = [];
    }

    this.sites.forEach(s => this.createSiteMark(scene, s.pos.x, s.pos.y, s.pos.z, s.name));

    if (this.sites.length === 0) { this.carrier = null; return; }

    // Náhodný výběr nosiče C4 v týmu Terrorists (v online hře určí nosiče Host nebo T hráč)
    const isNetClient = typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost;
    if (playerTeam === 'T' && !isNetClient) {
      this.carrier = 'player';
    } else if (playerTeam === 'T' && isNetClient && NetworkManager.remoteTeam !== 'T') {
      this.carrier = 'player';
    } else if (enemies.length > 0 && !isNetClient) {
      const idx = Math.floor(Math.random() * enemies.length);
      this.carrier = enemies.at(idx);
      this.targetSite = this.sites.at(Math.floor(Math.random() * this.sites.length));
    }
  },

  onEnemyKilled(scene, enemy) {
    // Pokud zemře T-bot s bombou, upustí ji na zem
    if (this.carrier === enemy && !this.planted) {
      this.carrier = null;
      const dy = enemy.position.y - 0.75;
      this.droppedMesh = this.createC4Model();
      this.droppedMesh.userData.updateDisplay('--.--');
      this.droppedMesh.position.set(enemy.position.x, dy, enemy.position.z);
      scene.add(this.droppedMesh);
      if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
        NetworkManager.send({ type: 'c4_drop', x: +enemy.position.x.toFixed(2), y: +dy.toFixed(2), z: +enemy.position.z.toFixed(2) });
      }
    }
  },

  dropBomb(scene, playerPos, playerDir) {
    if (this.carrier !== 'player' || this.planted) return false;
    this.carrier = null;
    const dx = playerPos.x + playerDir.x * 1.4;
    const dy = Math.max(0.05, playerPos.y - 1.65);
    const dz = playerPos.z + playerDir.z * 1.4;
    this.droppedMesh = this.createC4Model();
    this.droppedMesh.userData.updateDisplay('--.--');
    this.droppedMesh.position.set(dx, dy, dz);
    scene.add(this.droppedMesh);
    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({ type: 'c4_drop', x: +dx.toFixed(2), y: +dy.toFixed(2), z: +dz.toFixed(2) });
    }
    return true;
  },

  update(dt, ctx) {
    const { scene, camera, playerTeam, hasDefuseKit, endRound } = ctx;

    // 1. Sebrání upuštěné bomby hráčem (za T)
    if (this.droppedMesh && playerTeam === 'T' && camera.position.distanceTo(this.droppedMesh.position) < 2.2) {
      scene.remove(this.droppedMesh);
      this.droppedMesh = null;
      this.carrier = 'player';
      AudioEngine.playBuy();
      if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
        NetworkManager.send({ type: 'c4_pickup' });
      }
    }

    // 2. AI T-Bot s bombou běží na plant a položí ji
    if (!this.planted && this.carrier && this.carrier !== 'player' && this.targetSite) {
      const bot = this.carrier, tgt = this.targetSite.pos;
      if (Math.hypot(bot.position.x - tgt.x, bot.position.z - tgt.z) > 2.5) {
        const d = new THREE.Vector3(tgt.x - bot.position.x, 0, tgt.z - bot.position.z).normalize();
        bot.userData.vx = d.x * 4.2;
        bot.userData.vz = d.z * 4.2;
      } else {
        this.planted = true;
        this.carrier = null;
        const py = tgt.y + 0.08;
        this.bombMesh = this.createC4Model();
        this.bombMesh.position.set(tgt.x, py, tgt.z);
        scene.add(this.bombMesh);
        AudioEngine.playBeep(1200);
        if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
          NetworkManager.send({ type: 'c4_plant', x: +tgt.x.toFixed(2), y: +py.toFixed(2), z: +tgt.z.toFixed(2) });
        }
      }
    }

    // 3. Pokládání C4 levým tlačítkem myši (za T) nebo zneškodňování klávesou E (za CT)
    let doingAction = false;
    if (PlayerController.isControlActive()) {
      if (playerTeam === 'T' && this.carrier === 'player' && !this.planted && PlayerController.isFiring && PlayerController.curWep.id === 'c4') {
        const site = this.sites.find(s => Math.hypot(camera.position.x - s.pos.x, camera.position.z - s.pos.z) < 3.5);
        if (site) {
          doingAction = true;
          this.progress += dt / 3.2;
          HudEngine.setC4Bar(true, '#f59e0b', `POKLÁDÁNÍ C4 (${site.name})...`, this.progress * 100);
          if (this.progress >= 1) {
            this.planted = true;
            this.carrier = null;
            const py = site.pos.y + 0.08;
            this.bombMesh = this.createC4Model();
            this.bombMesh.position.set(camera.position.x, py, camera.position.z);
            scene.add(this.bombMesh);
            this.progress = 0;
            AudioEngine.playBeep(1200);
            PlayerController.equipBestAvailable();
            if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
              NetworkManager.send({ type: 'c4_plant', x: +camera.position.x.toFixed(2), y: +py.toFixed(2), z: +camera.position.z.toFixed(2) });
            }
          }
        }
      } else if (playerTeam === 'CT' && this.planted && this.bombMesh && PlayerController.keys.KeyE && camera.position.distanceTo(this.bombMesh.position) < 3.2) {
        doingAction = true;
        this.progress += dt / (hasDefuseKit ? 2.5 : 5.0);
        HudEngine.setC4Bar(true, '#38bdf8', hasDefuseKit ? 'ZNEŠKODŇOVÁNÍ (KIT)...' : 'ZNEŠKODŇOVÁNÍ C4...', this.progress * 100);
        if (this.progress >= 1) {
          this.defuseVisuals();
          if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
            NetworkManager.send({ type: 'c4_defuse' });
          }
          endRound('CT', 'Bomba byla zneškodněna!');
          return true;
        }
      }
    }

    if (!doingAction) {
      this.progress = 0;
      HudEngine.setC4Bar(false);
    }

    // 4. Odpočet položené bomby, kamera po smrti T a tlaková vlna při explozi
    if (this.planted) {
      this.timer -= dt;
      this.beepTimer -= dt;
      HudEngine.setC4StatusText(`| C4: ${this.timer.toFixed(1)}s`);

      if (this.bombMesh?.userData.updateDisplay) {
        this.bombMesh.userData.updateDisplay(Math.max(0, this.timer).toFixed(1));
      }
      if (this.beepTimer <= 0) {
        this.beepTimer = Math.max(0.15, this.timer / 35);
        AudioEngine.playBeep(1050);
        if (this.bombMesh) {
          const on = !this.bombMesh.userData.led.visible;
          this.bombMesh.userData.led.visible = on;
          this.bombMesh.userData.ledLight.intensity = on ? 2.2 : 0;
        }
      }

      if (this.timer <= 0) {
        HudEngine.setC4StatusText('');
        AudioEngine.playShoot(45);

        if (this.bombMesh) {
          const blastPos = this.bombMesh.position.clone();
          const boom = new THREE.Mesh(
            new THREE.SphereGeometry(9.0, 20, 20),
            new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.8 })
          );
          boom.position.copy(blastPos);
          scene.add(boom);
          setTimeout(() => scene.remove(boom), 280);

          // 1. Tlaková vlna na živého hráče v okruhu 18 metrů
          if (!this.playerDeadWatching && PlayerController.hp > 0) {
            const distP = camera.position.distanceTo(blastPos);
            if (distP < 18) {
              const blastDmg = Math.round(300 * (1 - distP / 18));
              PlayerController.hp = Math.max(0, PlayerController.hp - blastDmg);
              PlayerController.updateHud();
              if (PlayerController.hp <= 0) {
                const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
                HudEngine.addKillFeed('C4 Explosives', 'T', 'C4', myNick, playerTeam, false);
              }
            }
          }

          // 2. Tlaková vlna na všechny boty v okruhu 18 metrů
          const enemies = ctx.enemies || [];
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies.at(i);
            const distE = en.position.distanceTo(blastPos);
            if (distE < 18) {
              const blastDmg = Math.round(300 * (1 - distE / 18));
              en.userData.hp -= blastDmg;
              if (en.userData.hp <= 0) {
                HudEngine.addKillFeed('C4 Explosives', 'T', 'C4', en.userData.name || 'Bot', en.userData.team, false);
                scene.remove(en);
                enemies.splice(i, 1);
              }
            }
          }
        }

        endRound('T', 'Bomba C4 explodovala!');
        return true;
      }
    } else {
      HudEngine.setC4StatusText((playerTeam === 'T' && this.carrier === 'player') ? '| [C4 U TEBE]' : '');
    }
    return false;
  }
};