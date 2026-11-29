// [VRSTVA 2 - HRÁČ] player.js - Pohyb hráče, přebíjení, recoil a střelba

const PlayerController = {
  weapons: WEAPON_DB,
  inventory: [],
  activeSlot: 1,
  lastSlot: 2,
  grenadeIndex: 0,
  curWep: null,
  hp: 100,
  armor: 0,
  money: 800,
  score: 0,
  kills: 0,
  deaths: 0,
  velY: 0,

  isControlActive() {
    if (document.pointerLockElement === document.body) return true;
    if (typeof TouchControls !== 'undefined' && TouchControls.isEnabled) {
      const ov = document.getElementById('overlay');
      const bm = document.getElementById('buyMenu');
      return (!ov || ov.style.display === 'none') && (!bm || bm.style.display !== 'block');
    }
    return false;
  },

  canJump: true,
  isZoomed: false,
  eyeHeight: 1.7,
  mouseSens: 0.0022,
  isFiring: false,
  shootCooldown: 0,
  isReloading: false,
  reloadTimer: 0,
  currentSpread: 0.005,
  sprayShots: 0,
  sprayResetTimer: 0,
  camPunchPitch: 0,
  gunKickPitch: 0,
  blindAlpha: 0,
  stepTimer: 0,
  isDead: false,
  specMode: 'FREE', // 'FREE' (volný let mapou) | 'THIRD' (3rd-person za hráčem/botem/C4)
  specTargetIdx: 0,
  keys: {},
  ray: new THREE.Raycaster(),

  init(ctx) {
    this.ctx = ctx;
    const w = this.weapons;
    this.inventory = [null, w.usp, w.knife, [w.grenade, w.flash, w.smoke], w.c4];
    this.curWep = w.usp;
    this.activeSlot = 1;
    this.lastSlot = 2;
    this.bindInputs();
    this.updateHud();
  },

  resetToDefaultPistol(team) {
    this.cancelReload();
    const pistol = team === 'CT' ? this.weapons.usp : this.weapons.glock;
    pistol.ammo = pistol.mag;
    pistol.reserve = team === 'CT' ? 24 : 40;
    this.inventory[0] = null;
    this.inventory[1] = pistol;
    this.weapons.grenade.ammo = 0;
    this.weapons.flash.ammo = 0;
    this.weapons.smoke.ammo = 0;
    this.lastSlot = 2;
    this.sprayShots = 0;
    this.equipSlot(1);
  },

  updateHud() {
    HudEngine.updateStats(this.hp, this.armor, this.money, this.score, this.activeSlot, this.curWep, this.isReloading);
  },

  startReload() {
    if (this.isReloading || this.curWep.slot > 1) return;
    if (this.curWep.ammo >= this.curWep.mag || (this.curWep.reserve || 0) <= 0) return;
    this.isReloading = true;
    this.reloadTimer = this.curWep.reloadTime || 2.2;
    this.sprayShots = 0;
    this.setZoom(false);
    AudioEngine.playReload();
    this.updateHud();
  },

  cancelReload() {
    if (!this.isReloading) return;
    this.isReloading = false;
    this.reloadTimer = 0;
    this.gunKickPitch = 0;
    this.ctx.gunGroup.rotation.x = 0;
    this.updateHud();
  },

  equipSlot(slotIndex) {
    if (slotIndex === 4 && (this.ctx.getPlayerTeam() !== 'T' || BombSystem.carrier !== 'player')) return;
    const prevSlot = this.activeSlot;

    if (slotIndex === 3) {
      const nades = this.inventory.at(3);
      let found = null;
      for (let step = 0; step < nades.length; step++) {
        const idx = (this.activeSlot === 3 ? this.grenadeIndex + 1 + step : step) % nades.length;
        if (nades.at(idx).ammo > 0) { this.grenadeIndex = idx; found = nades.at(idx); break; }
      }
      if (!found) return;
      if (prevSlot !== 3) this.lastSlot = prevSlot;
      this.activeSlot = 3;
      this.curWep = found;
    } else {
      if (!this.inventory.at(slotIndex)) return;
      if (prevSlot !== slotIndex) this.lastSlot = prevSlot;
      this.activeSlot = slotIndex;
      this.curWep = this.inventory.at(slotIndex);
    }

    this.cancelReload();
    this.sprayShots = 0;
    this.ctx.setGunMesh(buildWeaponMesh(this.curWep.id));
    this.ctx.muzzleFlash.position.z = this.curWep.flashZ;
    this.setZoom(false);
    this.updateHud();
    HudEngine.showSlotBar(this.inventory, this.activeSlot, this.curWep, this.ctx.getPlayerTeam(), BombSystem.carrier === 'player');
  },

  equipPreviousWeapon() {
    if (this.lastSlot !== this.activeSlot && this.inventory.at(this.lastSlot)) {
      if (this.lastSlot === 3 && !this.inventory.at(3).some(g => g.ammo > 0)) {
        this.equipBestAvailable();
        return;
      }
      this.equipSlot(this.lastSlot);
    } else {
      this.equipBestAvailable();
    }
  },

  equipBestAvailable() {
    if (this.inventory.at(0)) this.equipSlot(0);
    else if (this.inventory.at(1)) this.equipSlot(1);
    else this.equipSlot(2);
  },

  setZoom(state) {
    this.isZoomed = state && this.curWep.id === 'awp' && !this.isReloading;
    this.ctx.camera.fov = this.isZoomed ? 22 : 75;
    this.ctx.camera.updateProjectionMatrix();
    document.getElementById('scope').style.display = this.isZoomed ? 'block' : 'none';
    this.ctx.gunGroup.visible = !this.isZoomed;
  },

  toggleBuyMenu(forceState) { ShopSystem.toggleMenu(forceState); },

  spawnTracer(startPos, endPos, colorHex = 0xfef08a) {
    const geo = new THREE.BufferGeometry().setFromPoints([startPos, endPos]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.75 });
    const line = new THREE.Line(geo, mat);
    this.ctx.scene.add(line);
    setTimeout(() => { this.ctx.scene.remove(line); geo.dispose(); mat.dispose(); }, 65);
  },

  spawnNetworkGrenade(gType, x, y, z, vx, vy, vz) {
    const col = gType === 'flash' ? 0x38bdf8 : (gType === 'smoke' ? 0x94a3b8 : 0x15803d);
    const gMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshLambertMaterial({ color: col }));
    gMesh.position.set(x, y, z);
    gMesh.userData = { type: gType, vel: new THREE.Vector3(vx, vy, vz), timer: gType === 'flash' ? 1.8 : 2.2 };
    this.ctx.scene.add(gMesh);
    this.ctx.activeGrenades.push(gMesh);
  },

  throwGrenade(gType) {
    if (this.curWep.ammo <= 0) return;
    this.curWep.ammo--;
    this.updateHud();

    const pos = this.ctx.camera.position;
    const vel = new THREE.Vector3(0, 0, -1).applyQuaternion(this.ctx.camera.quaternion).multiplyScalar(22).add(new THREE.Vector3(0, 4.5, 0));
    this.spawnNetworkGrenade(gType, pos.x, pos.y, pos.z, vel.x, vel.y, vel.z);

    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      NetworkManager.send({
        type: 'grenade_throw', gType,
        x: +pos.x.toFixed(2), y: +pos.y.toFixed(2), z: +pos.z.toFixed(2),
        vx: +vel.x.toFixed(2), vy: +vel.y.toFixed(2), vz: +vel.z.toFixed(2)
      });
    }

    if (this.curWep.ammo === 0) {
      const nextNade = this.inventory.at(3).find(g => g.ammo > 0);
      if (nextNade) this.equipSlot(3);
      else this.equipBestAvailable();
    }
  },

  fireWeapon() {
    if (this.isReloading || this.shootCooldown > 0 || this.curWep.id === 'c4') return;
    if (this.curWep.id === 'grenade' || this.curWep.id === 'flash' || this.curWep.id === 'smoke') {
      this.shootCooldown = this.curWep.rate;
      this.throwGrenade(this.curWep.id);
      return;
    }

    const isKnife = this.curWep.id === 'knife';
    if (!isKnife && this.curWep.ammo <= 0) {
      this.startReload();
      return;
    }
    this.shootCooldown = this.curWep.rate;

    if (!isKnife) {
      this.curWep.ammo--;
      this.ctx.muzzleFlash.visible = true;
      setTimeout(() => this.ctx.muzzleFlash.visible = false, 45);
      this.ctx.gunGroup.position.z = this.curWep.id === 'awp' ? -0.24 : -0.35;

      // Hladký recoil: kopne hlavně 3D model zbraně, kamera dostane jen nepatrný pružinový impuls
      this.gunKickPitch = Math.min(0.28, this.gunKickPitch + (this.curWep.gunKick || 0.07));
      this.camPunchPitch = Math.min(0.03, this.camPunchPitch + (this.curWep.camKick || 0.002));
      this.sprayShots++;
      this.sprayResetTimer = 0.35;
    } else {
      this.ctx.gunGroup.position.z = -0.68;
    }

    this.updateHud();
    AudioEngine.playShoot(this.curWep.freq);
    if (this.isZoomed) setTimeout(() => this.setZoom(false), 60);

    // První 2 rány letí přesně na střed křížku, od 3. rány v dávce stoupá spray pattern
    const sp = isKnife ? 0 : this.currentSpread;
    const sprayClimb = isKnife ? 0 : Math.min(0.065, Math.max(0, this.sprayShots - 2) * (this.curWep.sprayStep || 0.004));
    const rx = (Math.random() - 0.5) * sp * 2;
    const ry = ((Math.random() - 0.5) * sp * 2) + sprayClimb;

    this.ray.near = 0.1;
    this.ray.far = isKnife ? 3.5 : 150;
    this.ray.setFromCamera(new THREE.Vector2(rx, ry), this.ctx.camera);

    const targets = [...this.ctx.enemies];
    if (typeof NetworkManager !== 'undefined' && NetworkManager.remoteMesh && !NetworkManager.remoteDead) {
      targets.push(NetworkManager.remoteMesh);
    }

    const endPoint = BallisticsEngine.processShot({
      scene: this.ctx.scene,
      ray: this.ray,
      enemies: targets,
      obstacles: this.ctx.obstacles,
      weapon: this.curWep,
      onEnemyHit: (hitEnemy, isHead, dmg) => {
        if (isHead) AudioEngine.playHeadshot();

        // Pokud jsme trefili online kamaráda, pošleme mu zásah po síti
        if (hitEnemy.userData.isRemotePlayer && typeof NetworkManager !== 'undefined') {
          const finalDmg = isHead ? Math.round(dmg * 2.5) : dmg;
          NetworkManager.send({ type: 'hit', dmg: finalDmg, isHead, wep: this.curWep.name });
          return;
        }

        // Pokud Klient v Multiplayeru trefí bota, pošle zásah Hostovi (autorita hry)
        if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) {
          const bIdx = this.ctx.enemies.indexOf(hitEnemy);
          if (bIdx !== -1) {
            const finalDmg = isHead ? Math.round(dmg * 2.5) : dmg;
            NetworkManager.send({ type: 'bot_hit', idx: bIdx, dmg: finalDmg, isHead, wep: this.curWep.name });
          }
          return;
        }

        hitEnemy.userData.hp -= isHead ? Math.round(dmg * 2.5) : dmg;
        if (hitEnemy.userData.hp <= 0) {
          const pTeam = this.ctx.getPlayerTeam();
          const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
          HudEngine.addKillFeed(myNick, pTeam, this.curWep.name, hitEnemy.userData.name || 'Nepřítel', hitEnemy.userData.team, isHead);
          BombSystem.onEnemyKilled(this.ctx.scene, hitEnemy);
          this.ctx.scene.remove(hitEnemy);
          this.ctx.enemies.splice(this.ctx.enemies.indexOf(hitEnemy), 1);
          this.kills++;
          this.score += isHead ? 200 : 100;
          this.money += isKnife ? 1500 : (isHead ? 500 : 300);
          this.updateHud();
          this.ctx.onTeamElimination();
        }
      }
    });

    if (!isKnife) {
      const muzzleWorld = new THREE.Vector3();
      this.ctx.muzzleFlash.getWorldPosition(muzzleWorld);
      this.spawnTracer(muzzleWorld, endPoint, 0xfef08a);
      this.currentSpread = Math.min(0.06, this.currentSpread + (this.curWep.sprayStep || 0.004) * 1.6);

      if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
        NetworkManager.send({
          type: 'shoot', freq: this.curWep.freq,
          sx: +muzzleWorld.x.toFixed(2), sy: +muzzleWorld.y.toFixed(2), sz: +muzzleWorld.z.toFixed(2),
          ex: +endPoint.x.toFixed(2), ey: +endPoint.y.toFixed(2), ez: +endPoint.z.toFixed(2)
        });
      }
    }
  },

  dropCurrentItem() {
    const cam = this.ctx.camera;
    const dir = new THREE.Vector3(-Math.sin(cam.rotation.y), 0, -Math.cos(cam.rotation.y));
    if (this.curWep.id === 'c4') {
      if (BombSystem.carrier === 'player' && !BombSystem.planted) {
        BombSystem.carrier = null;
        BombSystem.droppedMesh = BombSystem.createC4Model();
        BombSystem.droppedMesh.userData.updateDisplay('--.--');
        const gx = cam.position.x + dir.x * 2.6;
        const gz = cam.position.z + dir.z * 2.6;
        const gy = PhysicsEngine.getFloorHeight(this.ctx.obstacles, gx, gz, cam.position.y) + 0.05;
        BombSystem.droppedMesh.position.set(gx, gy, gz);
        this.ctx.scene.add(BombSystem.droppedMesh);
        if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
          NetworkManager.send({ type: 'c4_drop', x: +gx.toFixed(2), y: +gy.toFixed(2), z: +gz.toFixed(2) });
        }
        this.equipBestAvailable();
      }
    } else if (this.activeSlot === 0 || this.activeSlot === 1) {
      this.cancelReload();
      const droppedMesh = buildWeaponMesh(this.curWep.id);
      droppedMesh.position.set(cam.position.x + dir.x * 1.5, Math.max(0.15, cam.position.y - 1.55), cam.position.z + dir.z * 1.5);
      droppedMesh.rotation.z = Math.PI / 2;
      droppedMesh.userData.weaponObj = this.curWep;
      this.ctx.scene.add(droppedMesh);
      this.ctx.droppedWeapons.push(droppedMesh);
      this.inventory[this.activeSlot] = null;
      this.equipBestAvailable();
    }
  },

  enterDeathSpectator(reasonText = 'Jsi mrtvý') {
    this.isDead = true;
    this.deaths++;
    this.hp = 0;
    this.isFiring = false;
    this.setZoom(false);
    if (this.ctx.gunGroup) this.ctx.gunGroup.visible = false;
    this.ctx.camera.position.y += 1.6;
    this.specMode = 'FREE';
    this.specTargetIdx = 0;
    this.updateHud();
    HudEngine.showBanner(reasonText.toUpperCase(), '[MEZERNÍK] Free-Cam / 3rd-Person | [KLIK] Další cíl', '#ef4444');
    if (typeof RoundManager !== 'undefined') RoundManager.checkTeamElimination();
  },

  cycleSpectator(switchTarget = false) {
    if (!this.isDead) return;
    const targets = [];
    if (typeof NetworkManager !== 'undefined' && NetworkManager.remoteMesh && !NetworkManager.remoteDead) {
      targets.push({ name: `${NetworkManager.remoteNick} (Online)`, obj: NetworkManager.remoteMesh, isBomb: false });
    }
    this.ctx.enemies.forEach(en => {
      if (en.userData.hp > 0) targets.push({ name: en.userData.name || 'Bot', obj: en, isBomb: false });
    });
    if (typeof BombSystem !== 'undefined' && BombSystem.planted && BombSystem.bombMesh) {
      targets.push({ name: 'Tikající C4', obj: BombSystem.bombMesh, isBomb: true });
    }

    if (!switchTarget) {
      this.specMode = (this.specMode === 'FREE' && targets.length > 0) ? 'THIRD' : 'FREE';
    } else if (targets.length > 0) {
      this.specMode = 'THIRD';
      this.specTargetIdx = (this.specTargetIdx + 1) % targets.length;
    }

    const cur = targets[this.specTargetIdx % Math.max(1, targets.length)];
    const label = this.specMode === 'FREE' ? 'SPECTATOR: VOLNÁ KAMERA (WASD)' : `SPECTATOR: ${cur?.name || 'Cíl'}`;
    HudEngine.showBanner(label, '[MEZERNÍK] Přepnout režim | [KLIK] Další hráč / C4', '#94a3b8');
  },

  updateSpectator(dt) {
    const cam = this.ctx.camera;
    const targets = [];
    if (typeof NetworkManager !== 'undefined' && NetworkManager.remoteMesh && !NetworkManager.remoteDead) {
      targets.push({ obj: NetworkManager.remoteMesh, isBomb: false });
    }
    this.ctx.enemies.forEach(en => { if (en.userData.hp > 0) targets.push({ obj: en, isBomb: false }); });
    if (typeof BombSystem !== 'undefined' && BombSystem.planted && BombSystem.bombMesh) {
      targets.push({ obj: BombSystem.bombMesh, isBomb: true });
    }

    if (this.specMode === 'THIRD' && targets.length > 0) {
      const t = targets[this.specTargetIdx % targets.length];
      const p = t.obj.position;
      if (t.isBomb) {
        cam.position.set(p.x + 2.6, p.y + 2.2, p.z + 2.6);
        cam.lookAt(p.x, p.y + 0.15, p.z);
      } else {
        const yaw = t.obj.rotation.y;
        cam.position.set(p.x - Math.sin(yaw) * 3.4, p.y + 1.9, p.z - Math.cos(yaw) * 3.4);
        cam.lookAt(p.x, p.y + 1.2, p.z);
      }
      return;
    }

    // Free-Cam (volný let bez kolizí)
    if (document.pointerLockElement !== document.body) return;
    const flySpeed = (this.keys.ShiftLeft ? 22 : 12) * dt;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    if (this.keys.KeyW) cam.position.addScaledVector(fwd, flySpeed);
    if (this.keys.KeyS) cam.position.addScaledVector(fwd, -flySpeed);
    if (this.keys.KeyD) cam.position.addScaledVector(right, flySpeed);
    if (this.keys.KeyA) cam.position.addScaledVector(right, -flySpeed);
  },

  update(dt) {
    if (typeof RoundManager !== 'undefined' && (RoundManager.gameState === 'MENU' || RoundManager.gameState === 'LOBBY')) return;
    if (this.isDead) {
      this.updateSpectator(dt);
      return;
    }
    if (this.shootCooldown > 0) this.shootCooldown -= dt;

    // Postupné uklidnění dávky (spray)
    if (this.sprayResetTimer > 0) {
      this.sprayResetTimer -= dt;
      if (this.sprayResetTimer <= 0) this.sprayShots = 0;
    }

    // Odpočet přebíjení + plynulé navrácení 3D zbraně i kamery z kopnutí
    if (this.isReloading) {
      this.reloadTimer -= dt;
      this.ctx.gunGroup.rotation.x += (-0.55 - this.ctx.gunGroup.rotation.x) * 10 * dt;
      if (this.reloadTimer <= 0) {
        const needed = this.curWep.mag - this.curWep.ammo;
        const load = Math.min(needed, this.curWep.reserve || 0);
        this.curWep.ammo += load;
        this.curWep.reserve -= load;
        this.isReloading = false;
        AudioEngine.playReload();
        this.updateHud();
      }
    } else {
      this.gunKickPitch += (0 - this.gunKickPitch) * 14 * dt;
      this.ctx.gunGroup.rotation.x = this.gunKickPitch;
      if (this.isFiring && this.curWep.auto && this.isControlActive()) this.fireWeapon();
    }

    // Jemné pružinové pohoupnutí kamery bez škubání
    if (this.camPunchPitch > 0.0001) {
      const step = this.camPunchPitch * 12 * dt;
      this.ctx.camera.rotation.x = Math.min(Math.PI / 2, this.ctx.camera.rotation.x + step * 0.35);
      this.camPunchPitch -= step;
    }

    const cam = this.ctx.camera, obs = this.ctx.obstacles;
    const isFrozen = typeof RoundManager !== 'undefined' && RoundManager.gameState === 'FREEZE';
    if (this.isControlActive() && !isFrozen) {
      const isCrouching = this.keys.ShiftLeft || this.keys.ShiftRight || this.keys.KeyC;
      const targetEye = isCrouching ? 1.0 : 1.7;
      const prevEye = this.eyeHeight;
      this.eyeHeight += (targetEye - this.eyeHeight) * 14 * dt;
      cam.position.y += (this.eyeHeight - prevEye);

      const speed = (this.isZoomed ? 4.5 : (isCrouching ? 4.2 : 9.0)) * dt;
      const fwd = new THREE.Vector3(-Math.sin(cam.rotation.y), 0, -Math.cos(cam.rotation.y));
      const right = new THREE.Vector3(Math.cos(cam.rotation.y), 0, -Math.sin(cam.rotation.y));
      const move = new THREE.Vector3();

      if (this.keys.KeyW) move.addScaledVector(fwd, speed);
      if (this.keys.KeyS) move.addScaledVector(fwd, -speed);
      if (this.keys.KeyD) move.addScaledVector(right, speed);
      if (this.keys.KeyA) move.addScaledVector(right, -speed);

      if (move.lengthSq() > 0 && this.canJump && !isCrouching) {
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          AudioEngine.playStep();
          this.stepTimer = 0.36;
        }
      }

      const nextX = cam.position.clone().add(new THREE.Vector3(move.x, 0, 0));
      if (!PhysicsEngine.checkCollision(obs, nextX, this.eyeHeight)) cam.position.x = nextX.x;
      const nextZ = cam.position.clone().add(new THREE.Vector3(0, 0, move.z));
      if (!PhysicsEngine.checkCollision(obs, nextZ, this.eyeHeight)) cam.position.z = nextZ.z;

      if (this.keys.Space && this.canJump) {
        this.velY = 7.8;
        this.canJump = false;
      }
      this.velY -= 19.8 * dt;
      cam.position.y += this.velY * dt;

      const groundY = PhysicsEngine.getFloorHeight(obs, cam.position.x, cam.position.z, cam.position.y - this.eyeHeight) + this.eyeHeight;
      if (cam.position.y <= groundY) {
        cam.position.y = groundY;
        this.velY = 0;
        this.canJump = true;
      }

      const dwList = this.ctx.droppedWeapons;
      for (let i = dwList.length - 1; i >= 0; i--) {
        const dw = dwList.at(i);
        const wObj = dw.userData.weaponObj;
        if (cam.position.distanceTo(dw.position) < 2.0 && !this.inventory.at(wObj.slot)) {
          this.inventory[wObj.slot] = wObj;
          this.ctx.scene.remove(dw);
          dwList.splice(i, 1);
          this.equipSlot(wObj.slot);
        }
      }
    }

    this.ctx.gunGroup.position.z += (-0.45 - this.ctx.gunGroup.position.z) * 14 * dt;

    // Dynamický zaměřovač (MP5 a USP/Glock zůstávají stažené i za běhu / ve výskoku)
    const isMoving = this.keys.KeyW || this.keys.KeyS || this.keys.KeyA || this.keys.KeyD;
    const isCrouch = this.keys.ShiftLeft || this.keys.ShiftRight || this.keys.KeyC;
    const baseSp = (this.curWep.spread || 0.005) * (isCrouch ? 0.55 : 1.0)
      + (!this.canJump ? (this.curWep.jumpPenalty ?? 0.025) : (isMoving ? (this.curWep.movePenalty ?? 0.015) : 0));
    this.currentSpread += (baseSp - this.currentSpread) * 14 * dt;
    HudEngine.updateCrosshair(this.currentSpread);
  },

  bindInputs() {
    const menu = document.getElementById('buyMenu');
    const overlay = document.getElementById('overlay');

    overlay.addEventListener('click', () => {
      if (typeof RoundManager !== 'undefined' && RoundManager.gameState !== 'MENU' && RoundManager.gameState !== 'LOBBY') {
        document.body.requestPointerLock();
      }
    });
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement !== document.body) {
        this.isFiring = false;
      }
      if (menu.style.display !== 'block') {
        overlay.style.display = document.pointerLockElement === document.body ? 'none' : 'flex';
        if (typeof MenuManager !== 'undefined' && MenuManager.syncScreenState) {
          MenuManager.syncScreenState();
        }
      }
    });

    document.addEventListener('mousemove', e => {
      if (document.pointerLockElement !== document.body) return;
      const sens = this.isZoomed ? (this.mouseSens * 0.36) : this.mouseSens;
      this.ctx.camera.rotation.y -= e.movementX * sens;
      this.ctx.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.ctx.camera.rotation.x - e.movementY * sens));
    });

    document.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'KeyB') {
        this.toggleBuyMenu();
        return;
      }
      if (menu.style.display === 'block') {
        if (e.code === 'Digit6') ShopSystem.buyAmmo(0);
        if (e.code === 'Digit7') ShopSystem.buyAmmo(1);
        if (e.code === 'Digit8') ShopSystem.buyKevlar();
        if (e.code === 'Digit9' && window.buyDefuse) window.buyDefuse();
        return;
      }
      if (e.code === 'Digit1') this.equipSlot(0);
      if (e.code === 'Digit2') this.equipSlot(1);
      if (e.code === 'Digit3') this.equipSlot(2);
      if (e.code === 'Digit4') this.equipSlot(3);
      if (e.code === 'Digit5') this.equipSlot(4);
      if (e.code === 'KeyQ') this.equipPreviousWeapon();
      if (this.isDead) {
        if (e.code === 'Space') this.cycleSpectator(false);
        return;
      }
      if (e.code === 'KeyG') this.dropCurrentItem();
      if (e.code === 'KeyR') this.startReload();
    });

    document.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    document.addEventListener('contextmenu', e => e.preventDefault());

    document.addEventListener('mousedown', e => {
      if (document.pointerLockElement !== document.body) return;
      if (this.isDead) {
        if (e.button === 0) this.cycleSpectator(true);
        return;
      }
      if (typeof RoundManager !== 'undefined' && RoundManager.gameState === 'FREEZE') return;
      if (e.button === 2) {
        this.setZoom(!this.isZoomed);
        return;
      }
      if (e.button === 0) {
        this.isFiring = true;
        this.fireWeapon();
      }
    });

    document.addEventListener('mouseup', e => {
      if (e.button === 0) {
        this.isFiring = false;
      }
    });
  }
};

window.buyWeapon = (key) => PlayerController.buyWeapon(key);
window.buyKevlar = () => PlayerController.buyKevlar();