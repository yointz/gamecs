// [VRSTVA 2 - GADGETY & SCHOPNOSTI] gadgets.js - FPV Dron, Claymore, Time Recall, Night Vision, Medkit, Speed Boots, Gravity Coil

const GadgetSystem = {
  // Stav výstroje hráče v aktuálním kole
  hasNightVision: false,
  nvgActive: false,
  hasMedkit: false,
  medkitBoughtThisRound: false,
  hasSpeedBoots: false,
  hasGravityCoil: false,
  claymoreCount: 0,
  hasDrone: false,

  // Aktivní objekty na mapě
  mines: [],          // { mesh, laserMesh, ownerTeam, isLocal, pos, dir }
  zeroGZones: [],     // { mesh, x, y, z, radius, timer }
  sonarRings: [],     // { mesh, maxR, timer }
  posHistory: [],     // Historie pozic hráče pro Tempora X-1 Time Recall
  historyTimer: 0,
  recallCooldown: 0,

  // Stav řízení FPV Dronu
  droneActive: false,
  droneMesh: null,
  droneYaw: 0,
  dronePitch: 0,
  droneTimer: 0,
  savedCamPos: new THREE.Vector3(),
  savedCamRot: new THREE.Euler(),

  init(ctx) {
    this.ctx = ctx;
  },

  resetRound(scene) {
    this.hasNightVision = false;
    this.nvgActive = false;
    this.hasMedkit = false;
    this.medkitBoughtThisRound = false;
    this.hasSpeedBoots = false;
    this.hasGravityCoil = false;
    this.claymoreCount = 0;
    this.hasDrone = false;
    this.posHistory.length = 0;
    this.recallCooldown = 0;

    this.exitDroneMode(scene, false);

    this.mines.forEach(m => {
      scene.remove(m.mesh);
      if (m.laserMesh) scene.remove(m.laserMesh);
    });
    this.mines.length = 0;

    this.zeroGZones.forEach(z => scene.remove(z.mesh));
    this.zeroGZones.length = 0;

    this.sonarRings.forEach(s => scene.remove(s.mesh));
    this.sonarRings.length = 0;

    this.updateOverlays();
  },

  updateOverlays() {
    let nvgEl = document.getElementById('nvgOverlay');
    if (!nvgEl) {
      nvgEl = document.createElement('div');
      nvgEl.id = 'nvgOverlay';
      nvgEl.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(16,185,129,0.22); box-shadow:inset 0 0 90px rgba(6,78,59,0.9); pointer-events:none; z-index:8;';
      document.body.appendChild(nvgEl);
    }
    nvgEl.style.display = this.nvgActive ? 'block' : 'none';

    let droneHud = document.getElementById('droneHudOverlay');
    if (!droneHud) {
      droneHud = document.createElement('div');
      droneHud.id = 'droneHudOverlay';
      droneHud.style.cssText = 'display:none; position:fixed; inset:0; border:3px solid #38bdf8; box-shadow:inset 0 0 50px rgba(14,165,233,0.35); pointer-events:none; z-index:11; color:#38bdf8; font-weight:bold;';
      droneHud.innerHTML = `
        <div style="position:fixed; top:70px; left:50%; transform:translateX(-50%); background:rgba(10,15,25,0.88); padding:6px 16px; border:1px solid #38bdf8; border-radius:6px; font-size:14px;">🛸 FPV DRON AKTIVNÍ | [WASD] Let | [SPACE] Nahoru | [SHIFT] Dolů | [LEVÝ KLIK] Odpálit!</div>
        <div style="position:fixed; top:50%; left:50%; width:36px; height:36px; transform:translate(-50%,-50%); border:2px solid #38bdf8; border-radius:50%; box-shadow:0 0 10px #38bdf8;"></div>
      `;
      document.body.appendChild(droneHud);
    }
    droneHud.style.display = this.droneActive ? 'block' : 'none';

    // Skrytí klasického křížku a hráčových rukou při řízení dronu
    const ch = document.getElementById('crosshair');
    if (ch) ch.style.display = this.droneActive ? 'none' : 'block';
    if (PlayerController.ctx?.gunGroup) {
      PlayerController.ctx.gunGroup.visible = !this.droneActive && !PlayerController.isZoomed && !PlayerController.isDead;
    }
  },

  // 1. NIGHT VISION [N]
  toggleNightVision() {
    if (!this.hasNightVision) return;
    this.nvgActive = !this.nvgActive;
    AudioEngine.playBeep(this.nvgActive ? 1400 : 700);
    this.updateOverlays();
  },

  // 2. MEDKIT (+25 HP, max 1x za kolo)
  useMedkit() {
    if (!this.hasMedkit || PlayerController.isDead) return;
    if (PlayerController.hp >= 100) {
      if (typeof MenuManager !== 'undefined') MenuManager.showToast('Máš plné HP (100)!', '#facc15');
      return;
    }
    this.hasMedkit = false;
    PlayerController.hp = Math.min(100, PlayerController.hp + 25);
    PlayerController.updateHud();
    AudioEngine.playBuy();
    if (typeof MenuManager !== 'undefined') MenuManager.showToast('Medkit použit: +25 HP', '#10b981');
  },

  // 3. TEMPORA X-1 TIME RECALL (Pravé tlačítko myši — návrat o 3 sekundy zpět)
  triggerTimeRecall() {
    if (this.recallCooldown > 0 || this.posHistory.length === 0 || PlayerController.isDead) return;
    const past = this.posHistory[0];
    PlayerController.ctx.camera.position.copy(past.pos);
    PlayerController.velY = 0;
    this.recallCooldown = 6.0;
    AudioEngine.playBeep(1850);

    const flash = document.getElementById('flashOverlay');
    if (flash) {
      flash.style.background = '#facc15';
      flash.style.display = 'block';
      flash.style.opacity = '0.45';
      setTimeout(() => { flash.style.display = 'none'; flash.style.background = '#fff'; }, 180);
    }
    if (typeof MenuManager !== 'undefined') MenuManager.showToast('⏳ TIME RECALL! Návrat o 3 sekundy zpět', '#facc15');
  },

  // 4. CLAYMORE LASER MINA (Položení před hráče)
  placeClaymore(scene, camera, obstacles) {
    if (this.claymoreCount <= 0 || PlayerController.isDead || this.droneActive) return;
    const dir = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
    const px = camera.position.x + dir.x * 1.4;
    const pz = camera.position.z + dir.z * 1.4;
    const py = PhysicsEngine.getFloorHeight(obstacles, px, pz, camera.position.y);

    this.claymoreCount--;
    const team = RoundManager.playerTeam;
    this.spawnClaymoreMesh(scene, px, py, pz, camera.rotation.y, team, true);
    AudioEngine.playBeep(900);

    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({ type: 'claymore_place', x: +px.toFixed(2), y: +py.toFixed(2), z: +pz.toFixed(2), ry: +camera.rotation.y.toFixed(3), team });
    }
    if (typeof MenuManager !== 'undefined') MenuManager.showToast('Claymore laser mina položena!', '#f59e0b');
  },

  spawnClaymoreMesh(scene, x, y, z, ry, ownerTeam, isLocal) {
    const mesh = typeof buildWeaponMesh === 'function' ? buildWeaponMesh('claymore_model', false) : new THREE.Group();
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    scene.add(mesh);

    const dir = new THREE.Vector3(-Math.sin(ry), 0, -Math.cos(ry));
    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, y + 0.16, z),
      new THREE.Vector3(x + dir.x * 3.8, y + 0.16, z + dir.z * 3.8)
    ]);
    const laserMesh = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.75 }));
    scene.add(laserMesh);

    this.mines.push({ mesh, laserMesh, ownerTeam, isLocal, pos: new THREE.Vector3(x, y, z), dir });
  },

  detonateMine(scene, idx, enemies, camera) {
    const m = this.mines[idx];
    if (!m) return;
    scene.remove(m.mesh);
    if (m.laserMesh) scene.remove(m.laserMesh);
    this.mines.splice(idx, 1);

    this.createExplosion(scene, m.pos, 220, 6.5, 'Claymore Mina', m.ownerTeam, enemies, camera, m.isLocal);
  },

  // 5. FPV KAMIKAZE DRON (Vypuštění bez hráčových rukou v záběru)
  deployDrone(scene, camera) {
    if (!this.hasDrone || this.droneActive || PlayerController.isDead) return;
    this.hasDrone = false;
    this.droneActive = true;
    this.droneTimer = 25.0;
    this.savedCamPos.copy(camera.position);
    this.savedCamRot.copy(camera.rotation);
    this.droneYaw = camera.rotation.y;
    this.dronePitch = 0;

    PlayerController.setZoom(false);
    if (PlayerController.ctx?.gunGroup) PlayerController.ctx.gunGroup.visible = false;

    const dir = new THREE.Vector3(-Math.sin(camera.rotation.y), 0, -Math.cos(camera.rotation.y));
    this.droneMesh = typeof buildWeaponMesh === 'function' ? buildWeaponMesh('drone_model', false) : new THREE.Group();
    this.droneMesh.position.set(camera.position.x + dir.x * 1.2, camera.position.y, camera.position.z + dir.z * 1.2);
    this.droneMesh.rotation.y = this.droneYaw;
    this.droneMesh.visible = false; // Lokální kamera je uvnitř dronu, aby neclonil objektivu (v multiplayeru ho vidí protihráč)
    scene.add(this.droneMesh);

    AudioEngine.playBeep(1300);
    this.updateOverlays();
  },

  detonateDrone(scene, enemies, camera) {
    if (!this.droneActive || !this.droneMesh) return;
    const blastPos = this.droneMesh.position.clone();
    const team = RoundManager.playerTeam;
    this.exitDroneMode(scene, true);

    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({ type: 'drone_boom', x: +blastPos.x.toFixed(2), y: +blastPos.y.toFixed(2), z: +blastPos.z.toFixed(2), team });
    }
    this.createExplosion(scene, blastPos, 175, 6.0, 'FPV Dron', team, enemies, camera, true);
  },

  exitDroneMode(scene, restoreCam = true) {
    if (this.droneMesh) {
      scene.remove(this.droneMesh);
      this.droneMesh = null;
    }
    if (this.droneActive && restoreCam && PlayerController.ctx?.camera) {
      PlayerController.ctx.camera.position.copy(this.savedCamPos);
      PlayerController.ctx.camera.rotation.copy(this.savedCamRot);
    }
    this.droneActive = false;
    this.updateOverlays();
  },

  // Společná exploze (pro Claymore = 220 dmg, FPV Dron = 175 dmg, RPG = 220 dmg, BFG = 320 dmg)
  createExplosion(scene, pos, maxDmg, radius, weaponName, attackerTeam, enemies, camera, awardKills = false) {
    AudioEngine.playShoot(50);
    const boom = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.65, 16, 16),
      new THREE.MeshBasicMaterial({ color: weaponName === 'BFG 9000' ? 0x22c55e : 0xf97316, transparent: true, opacity: 0.8 })
    );
    boom.position.copy(pos);
    scene.add(boom);
    setTimeout(() => scene.remove(boom), 240);

    // Zranění botů
    for (let i = enemies.length - 1; i >= 0; i--) {
      const en = enemies[i];
      if (en.userData.hp <= 0) continue;
      const d = en.position.distanceTo(pos);
      if (d < radius) {
        const dmg = Math.round(maxDmg * (1 - d / radius));
        en.userData.hp -= dmg;
        if (en.userData.hp <= 0) {
          const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
          HudEngine.addKillFeed(awardKills ? myNick : attackerTeam, attackerTeam, weaponName, en.userData.name || 'Bot', en.userData.team, false);
          BombSystem.onEnemyKilled(scene, en);
          en.userData.hp = 0;
          en.userData.isDying = true;
          en.userData.deathProgress = 0;
          if (awardKills) {
            PlayerController.kills++;
            PlayerController.score += 100;
            PlayerController.money += 300;
            PlayerController.updateHud();
          }
          RoundManager.checkTeamElimination();
        }
      }
    }

    // Zranění lokálního hráče, pokud je v dosahu
    if (!PlayerController.isDead && camera) {
      const dp = camera.position.distanceTo(pos);
      if (dp < radius) {
        const dmg = Math.round(maxDmg * (1 - dp / radius));
        PlayerController.hp = Math.max(0, PlayerController.hp - dmg);
        PlayerController.updateHud();
        if (PlayerController.hp <= 0) {
          const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
          HudEngine.addKillFeed(awardKills ? myNick : 'Nepřítel', attackerTeam, weaponName, myNick, RoundManager.playerTeam, false);
          PlayerController.enterDeathSpectator(`Zabil tě ${weaponName}!`);
        }
      }
    }
  },

  // 6. SONAR ECHO-PING (2,5m skenovací kruh + červené označení nepřátel)
  triggerSonarPing(scene, pos, enemies) {
    AudioEngine.playBeep(1650);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 2.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.08, pos.z);
    scene.add(ring);
    this.sonarRings.push({ mesh: ring, timer: 2.0 });

    enemies.forEach(en => {
      if (en.userData.hp > 0 && en.position.distanceTo(pos) <= 16.0) {
        en.userData.sonarMarkedTimer = 2.5;
      }
    });
    if (typeof NetworkManager !== 'undefined' && NetworkManager.remoteMesh && !NetworkManager.remoteDead) {
      if (NetworkManager.remoteMesh.position.distanceTo(pos) <= 16.0) {
        NetworkManager.remoteSonarTimer = 2.5;
      }
    }
  },

  // 7. ZERO-G SFÉRA (5 sekund stavu beztíže)
  spawnZeroGZone(scene, pos) {
    AudioEngine.playBeep(620);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.28, wireframe: true })
    );
    dome.position.set(pos.x, pos.y + 1.5, pos.z);
    scene.add(dome);
    this.zeroGZones.push({ mesh: dome, x: pos.x, y: pos.y, z: pos.z, radius: 5.5, timer: 5.0 });
  },

  isInsideZeroG(pos) {
    return this.zeroGZones.some(z => Math.hypot(pos.x - z.x, pos.z - z.z) <= z.radius && Math.abs(pos.y - z.y) <= 6.0);
  },

  update(dt, ctx) {
    const { scene, camera, obstacles, enemies, checkCollision } = ctx;
    if (this.recallCooldown > 0) this.recallCooldown -= dt;

    // 1. Záznam historie pozic pro Tempora X-1
    if (!PlayerController.isDead && !this.droneActive) {
      this.historyTimer -= dt;
      if (this.historyTimer <= 0) {
        this.historyTimer = 0.25;
        this.posHistory.push({ pos: camera.position.clone() });
        if (this.posHistory.length > 12) this.posHistory.shift();
      }
    }

    // 2. Řízení letu FPV Dronu (WASD + Space nahoru + Shift dolů)
    if (this.droneActive && this.droneMesh) {
      if (PlayerController.ctx?.gunGroup) PlayerController.ctx.gunGroup.visible = false;
      this.droneTimer -= dt;
      if (this.droneTimer <= 0) {
        this.detonateDrone(scene, enemies, camera);
        return;
      }

      const speed = 13.5 * dt;
      const fwd = new THREE.Vector3(-Math.sin(this.droneYaw), 0, -Math.cos(this.droneYaw));
      const right = new THREE.Vector3(Math.cos(this.droneYaw), 0, -Math.sin(this.droneYaw));
      const move = new THREE.Vector3();

      if (PlayerController.keys.KeyW) move.addScaledVector(fwd, speed);
      if (PlayerController.keys.KeyS) move.addScaledVector(fwd, -speed);
      if (PlayerController.keys.KeyD) move.addScaledVector(right, speed);
      if (PlayerController.keys.KeyA) move.addScaledVector(right, -speed);
      if (PlayerController.keys.Space) move.y += 8.0 * dt;
      if (PlayerController.keys.ShiftLeft || PlayerController.keys.KeyC) move.y -= 8.0 * dt;

      const nextPos = this.droneMesh.position.clone().add(move);
      nextPos.y = Math.max(0.4, Math.min(28, nextPos.y));
      if (!checkCollision(nextPos)) {
        this.droneMesh.position.copy(nextPos);
      }
      this.droneMesh.rotation.y = this.droneYaw;

      camera.position.copy(this.droneMesh.position);
      camera.rotation.set(this.dronePitch, this.droneYaw, 0);

      if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
        NetworkManager.send({
          type: 'drone_sync',
          x: +this.droneMesh.position.x.toFixed(2),
          y: +this.droneMesh.position.y.toFixed(2),
          z: +this.droneMesh.position.z.toFixed(2),
          ry: +this.droneYaw.toFixed(2)
        });
      }
    }

    // 3. Kontrola laserových min Claymore
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i];
      let triggered = false;

      for (const en of enemies) {
        if (en.userData.hp > 0 && en.userData.team !== m.ownerTeam && en.position.distanceTo(m.pos) < 2.6) {
          triggered = true;
          break;
        }
      }
      if (!triggered && RoundManager.playerTeam !== m.ownerTeam && !PlayerController.isDead && camera.position.distanceTo(m.pos) < 2.6) {
        triggered = true;
      }
      if (!triggered && typeof NetworkManager !== 'undefined' && NetworkManager.remoteMesh && !NetworkManager.remoteDead && NetworkManager.remoteTeam !== m.ownerTeam) {
        if (NetworkManager.remoteMesh.position.distanceTo(m.pos) < 2.6) triggered = true;
      }

      if (triggered) {
        this.detonateMine(scene, i, enemies, camera);
      }
    }

    // 4. Zero-G zóny
    for (let i = this.zeroGZones.length - 1; i >= 0; i--) {
      const z = this.zeroGZones[i];
      z.timer -= dt;
      z.mesh.rotation.y += dt * 0.8;
      enemies.forEach(en => {
        if (en.userData.hp > 0 && Math.hypot(en.position.x - z.x, en.position.z - z.z) <= z.radius) {
          en.position.y = Math.min(z.y + 3.2, en.position.y + 3.5 * dt);
        }
      });
      if (z.timer <= 0) {
        scene.remove(z.mesh);
        this.zeroGZones.splice(i, 1);
      }
    }

    // 5. Sonar kruhy a zvýraznění označených nepřátel
    for (let i = this.sonarRings.length - 1; i >= 0; i--) {
      const s = this.sonarRings[i];
      s.timer -= dt;
      s.mesh.material.opacity = Math.max(0, (s.timer / 2.0) * 0.75);
      if (s.timer <= 0) {
        scene.remove(s.mesh);
        this.sonarRings.splice(i, 1);
      }
    }
    enemies.forEach(en => {
      if (en.userData.sonarMarkedTimer > 0) {
        en.userData.sonarMarkedTimer -= dt;
        en.scale.setScalar(1.06);
      } else {
        en.scale.setScalar(1.0);
      }
    });
  }
};