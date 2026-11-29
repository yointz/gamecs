// enemy.js - Kloubové 3D modely vojáků (ruce, nohy, zbraně), registr skinů a animovaná AI

window.GAME_SKINS = { CT: [], T: [] };

function registerSkin(team, skinName, skinData) {
  if (!window.GAME_SKINS[team]) window.GAME_SKINS[team] = [];
  window.GAME_SKINS[team].push({ name: skinName, ...skinData });
}

// Načtení lokálně uložených skinů ze studia (pokud existují)
try {
  const savedSkins = JSON.parse(localStorage.getItem('CS16_CUSTOM_SKINS') || '[]');
  savedSkins.forEach(s => registerSkin(s.team, s.name, s));
} catch (e) {}

// Pomocná funkce pro změnu držené 3D zbraně v rukou postavy (pro boty i online hráče)
function setCharacterWeapon(charGroup, weaponId) {
  if (!charGroup?.userData?.weaponHolder) return;
  if (charGroup.userData.currentWepId === weaponId) return;

  const holder = charGroup.userData.weaponHolder;
  while (holder.children.length > 0) holder.remove(holder.children[0]);

  const wId = weaponId || (charGroup.userData.team === 'CT' ? 'm4a1' : 'ak47');
  let wepMesh;
  if (typeof buildWeaponMesh === 'function') {
    wepMesh = buildWeaponMesh(wId, false);
    // Otočení zbraně z pohledu 1. osoby (-Z) dopředu ve směru pohledu postavy (+Z)
    wepMesh.rotation.y = Math.PI;
    wepMesh.scale.set(1.25, 1.25, 1.25);
  } else {
    wepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.1, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8 })
    );
  }

  holder.add(wepMesh);
  charGroup.userData.currentWepId = wId;

  // Úprava úchopu levé ruky podle typu zbraně (pistole/nůž vs. dlouhá puška)
  const leftArm = charGroup.userData.leftArmPivot;
  if (leftArm) {
    const isOneHanded = (wId === 'usp' || wId === 'glock' || wId === 'deagle' || wId === 'knife' || wId === 'c4');
    leftArm.rotation.set(isOneHanded ? -1.15 : -1.25, isOneHanded ? -0.45 : -0.58, isOneHanded ? 0.25 : 0.18);
  }
}

// Animace nohou při běhu, pokrčení při skrčení a pádu na zem při smrti
function animateCharacterMesh(charGroup, dt, isMoving = false, isCrouching = false) {
  const ud = charGroup.userData;
  if (!ud || !ud.bodyPivot) return;

  // 1. Animace smrti (plynulé padnutí dozadu na zem bez deformace)
  if (ud.isDying) {
    ud.deathProgress = Math.min(1, (ud.deathProgress || 0) + dt * 2.8);
    const t = ud.deathProgress;
    charGroup.rotation.x = -t * (Math.PI / 2);
    ud.bodyPivot.position.y = -t * 0.72;
    return;
  }

  // 2. Pokrčení kolen při skrčení (Crouch)
  const targetCrouch = isCrouching ? 1 : 0;
  ud.crouchBlend = (ud.crouchBlend || 0) + (targetCrouch - (ud.crouchBlend || 0)) * Math.min(1, dt * 14);
  const cb = ud.crouchBlend;

  ud.bodyPivot.position.y = -cb * 0.36;
  if (ud.leftLegPivot && ud.rightLegPivot) {
    ud.leftLegPivot.position.y = -0.15 + cb * 0.16;
    ud.rightLegPivot.position.y = -0.15 + cb * 0.16;
  }

  // 3. Kyvadlový pohyb nohou a mírné pohupování trupu při běhu
  if (isMoving) {
    ud.walkPhase = (ud.walkPhase || 0) + dt * (isCrouching ? 7.5 : 11.5);
    const swing = Math.sin(ud.walkPhase) * (isCrouching ? 0.38 : 0.62);
    if (ud.leftLegPivot) ud.leftLegPivot.rotation.x = swing - cb * 0.45;
    if (ud.rightLegPivot) ud.rightLegPivot.rotation.x = -swing - cb * 0.45;
    ud.bodyPivot.position.y += Math.abs(Math.cos(ud.walkPhase)) * 0.035;
  } else {
    ud.walkPhase = 0;
    if (ud.leftLegPivot) ud.leftLegPivot.rotation.x += (-cb * 0.45 - ud.leftLegPivot.rotation.x) * Math.min(1, dt * 12);
    if (ud.rightLegPivot) ud.rightLegPivot.rotation.x += (-cb * 0.45 - ud.rightLegPivot.rotation.x) * Math.min(1, dt * 12);
  }
}

function createEnemyModel(team = 'T', initialWeaponId = null) {
  const enemyGroup = new THREE.Group();

  const teamSkins = window.GAME_SKINS[team] || [];
  const custom = teamSkins.length > 0 ? teamSkins[Math.floor(Math.random() * teamSkins.length)] : null;

  const bodyColor = custom ? custom.bodyColor : (team === 'CT' ? 0x1d4ed8 : 0x991b1b);
  const vestColor = custom ? custom.vestColor : (team === 'CT' ? 0x0f172a : 0x451a03);
  const headColor = custom ? custom.headColor : (team === 'CT' ? 0x1e293b : 0xfcd34d);
  const pantsColor = team === 'CT' ? 0x1e3a8a : 0x292524;

  const bodyMat  = new THREE.MeshLambertMaterial({ color: bodyColor });
  const vestMat  = new THREE.MeshLambertMaterial({ color: vestColor });
  const headMat  = new THREE.MeshLambertMaterial({ color: headColor });
  const pantsMat = new THREE.MeshLambertMaterial({ color: pantsColor });
  const bootMat  = new THREE.MeshLambertMaterial({ color: 0x090d16 });
  const gloveMat = new THREE.MeshLambertMaterial({ color: 0x111827 });

  // Hlavní kořen těla (umožňuje plynulé skrčení i pád při smrti)
  const bodyPivot = new THREE.Group();
  enemyGroup.add(bodyPivot);

  function addPart(parent, geo, mat, x, y, z, isHead = false) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData = { isHead, parentEnemy: enemyGroup };
    parent.add(mesh);
    return mesh;
  }

  // 1. TRUP, PÁNEV A TAKTICKÁ VESTA
  addPart(bodyPivot, new THREE.BoxGeometry(0.46, 0.22, 0.30), pantsMat, 0, -0.10, 0); // Pánev
  addPart(bodyPivot, new THREE.BoxGeometry(0.50, 0.62, 0.32), bodyMat, 0, 0.28, 0);   // Hrudník
  addPart(bodyPivot, new THREE.BoxGeometry(0.54, 0.54, 0.36), vestMat, 0, 0.30, 0);   // Taktická vesta

  // Sumky na zásobníky vpředu na vestě a batoh/výstroj na zádech
  addPart(bodyPivot, new THREE.BoxGeometry(0.11, 0.16, 0.08), bootMat, -0.14, 0.18, 0.20);
  addPart(bodyPivot, new THREE.BoxGeometry(0.11, 0.16, 0.08), bootMat, 0.14, 0.18, 0.20);
  addPart(bodyPivot, new THREE.BoxGeometry(0.36, 0.42, 0.14), bootMat, 0, 0.32, -0.22);

  // 2. HLAVA A HELMA / KUKLA (Headshot hitbox)
  addPart(bodyPivot, new THREE.BoxGeometry(0.32, 0.34, 0.32), headMat, 0, 0.78, 0, true);
  if (team === 'CT') {
    // Taktická helma + ochranné brýle pro CT
    addPart(bodyPivot, new THREE.BoxGeometry(0.36, 0.18, 0.36), bootMat, 0, 0.89, -0.01, true);
    addPart(bodyPivot, new THREE.BoxGeometry(0.28, 0.09, 0.05), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0, 0.79, 0.16, true);
  } else {
    // Čelenka / brýle pro Terrorists
    addPart(bodyPivot, new THREE.BoxGeometry(0.34, 0.07, 0.34), new THREE.MeshLambertMaterial({ color: 0x7f1d1d }), 0, 0.88, 0, true);
  }

  // 3. NOHY V KYČELNÍCH KLOUBECH (Levá a pravá noha + boty + chrániče kolen)
  function createLeg(xOffset) {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, -0.15, 0);
    addPart(legPivot, new THREE.BoxGeometry(0.19, 0.36, 0.21), pantsMat, 0, -0.18, 0); // Stehno
    addPart(legPivot, new THREE.BoxGeometry(0.21, 0.12, 0.23), bootMat, 0, -0.36, 0.02); // Chránič kolene
    addPart(legPivot, new THREE.BoxGeometry(0.17, 0.32, 0.19), pantsMat, 0, -0.52, 0); // Holeň
    addPart(legPivot, new THREE.BoxGeometry(0.19, 0.12, 0.28), bootMat, 0, -0.69, 0.04); // Taktická bota
    bodyPivot.add(legPivot);
    return legPivot;
  }
  const leftLegPivot = createLeg(-0.14);
  const rightLegPivot = createLeg(0.14);

  // 4. RUCE V RAMENNÍCH KLOUBECH DRŽÍCÍ SKUTEČNOU 3D ZBRAŇ
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.32, 0.48, 0.02);
  rightArmPivot.rotation.set(-1.35, 0.15, 0);
  addPart(rightArmPivot, new THREE.BoxGeometry(0.15, 0.32, 0.15), bodyMat, 0, -0.14, 0);  // Nadloktí
  addPart(rightArmPivot, new THREE.BoxGeometry(0.13, 0.28, 0.13), bodyMat, 0, -0.38, 0.04); // Předloktí
  addPart(rightArmPivot, new THREE.BoxGeometry(0.12, 0.12, 0.12), gloveMat, 0, -0.53, 0.05); // Rukavice
  bodyPivot.add(rightArmPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.32, 0.48, 0.02);
  leftArmPivot.rotation.set(-1.25, -0.58, 0.18);
  addPart(leftArmPivot, new THREE.BoxGeometry(0.15, 0.32, 0.15), bodyMat, 0, -0.14, 0);
  addPart(leftArmPivot, new THREE.BoxGeometry(0.13, 0.30, 0.13), bodyMat, 0, -0.39, 0.04);
  addPart(leftArmPivot, new THREE.BoxGeometry(0.12, 0.12, 0.12), gloveMat, 0, -0.55, 0.05);
  bodyPivot.add(leftArmPivot);

  // Držák reálného 3D modelu zbraně připojený k pravé ruce
  const weaponHolder = new THREE.Group();
  weaponHolder.position.set(0, -0.54, 0.14);
  weaponHolder.rotation.set(Math.PI / 2, 0, 0);
  rightArmPivot.add(weaponHolder);

  // 5. Vlastní 3D doplňky ze Studia (kompatibilní se studio_skins.html)
  if (custom && Array.isArray(custom.accessories)) {
    custom.accessories.forEach(acc => {
      const aMat = new THREE.MeshLambertMaterial({ color: acc.color });
      const aMesh = new THREE.Mesh(ShapeBuilder.createGeometry(acc.shape || 'box', acc.w, acc.h, acc.d), aMat);
      aMesh.position.set(acc.x, acc.y, acc.z);
      aMesh.rotation.set(acc.rx || 0, acc.ry || 0, acc.rz || 0);
      aMesh.userData = { isHead: acc.y > 0.5, parentEnemy: enemyGroup };
      bodyPivot.add(aMesh);
    });
  }

  enemyGroup.userData.bodyPivot = bodyPivot;
  enemyGroup.userData.leftLegPivot = leftLegPivot;
  enemyGroup.userData.rightLegPivot = rightLegPivot;
  enemyGroup.userData.leftArmPivot = leftArmPivot;
  enemyGroup.userData.rightArmPivot = rightArmPivot;
  enemyGroup.userData.weaponHolder = weaponHolder;

  const defaultWep = initialWeaponId || (team === 'CT' ? 'm4a1' : 'ak47');
  setCharacterWeapon(enemyGroup, defaultWep);

  return enemyGroup;
}

function spawnEnemyUnit(scene, enemies, mapData, enemyTeam = 'T') {
  const ctGuns = ['m4a1', 'famas', 'mp5'];
  const tGuns = ['ak47', 'galil', 'mp5'];
  const pool = enemyTeam === 'CT' ? ctGuns : tGuns;
  const chosenWep = pool[Math.floor(Math.random() * pool.length)];

  const enemy = createEnemyModel(enemyTeam, chosenWep);
  const spawns = mapData.enemySpawns;
  const sp = spawns.at(Math.floor(Math.random() * spawns.length));

  enemy.position.set(sp.x + (Math.random() - 0.5) * 4, 0.9, sp.z);
  const botNum = enemies.length + 1;
  Object.assign(enemy.userData, {
    name: `${enemyTeam === 'T' ? 'Terrorist' : 'CT'} #${botNum}`,
    hp: 100,
    team: enemyTeam,
    wepId: chosenWep,
    vx: (Math.random() > 0.5 ? 1 : -1) * 3.2,
    vz: (Math.random() - 0.5) * 3.2,
    shootTimer: 1.5 + Math.random() * 2.0
  });

  scene.add(enemy);
  enemies.push(enemy);
  return enemy;
}

const enemyRay = new THREE.Raycaster();

function syncNetworkBots(scene, enemies, botList) {
  while (enemies.length > botList.length) {
    const rem = enemies.pop();
    scene.remove(rem);
  }
  botList.forEach((b, i) => {
    let mesh = enemies[i];
    if (!mesh || mesh.userData.team !== b.team) {
      if (mesh) scene.remove(mesh);
      mesh = createEnemyModel(b.team, b.wepId);
      scene.add(mesh);
      enemies[i] = mesh;
    }
    const moved = Math.hypot(b.x - mesh.position.x, b.z - mesh.position.z) > 0.02;
    mesh.position.set(b.x, b.y, b.z);
    mesh.rotation.y = b.ry;
    mesh.userData.hp = b.hp;
    mesh.userData.team = b.team;
    mesh.userData.name = b.name;
    if (b.wepId) setCharacterWeapon(mesh, b.wepId);
    animateCharacterMesh(mesh, 0.066, moved, false);
  });
}

function updateEnemies(dt, ctx) {
  if (typeof RoundManager !== 'undefined' && RoundManager.gameState !== 'PLAYING') return false;
  if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) return false;
  const { enemies, camera, obstacles, activeSmokes, checkCollision, getFloorHeight, enemyTeam } = ctx;

  for (let en of enemies) {
    if (en.userData.hp <= 0) {
      animateCharacterMesh(en, dt, false, false);
      continue;
    }

    const prevX = en.position.x, prevZ = en.position.z;
    const nx = new THREE.Vector3(en.position.x + en.userData.vx * dt, en.position.y + 0.8, en.position.z);
    if (!checkCollision(nx) && Math.abs(nx.x) < 56) en.position.x = nx.x;
    else { en.userData.vx *= -1; en.userData.vz = (Math.random() - 0.5) * 4.0; }

    const nz = new THREE.Vector3(en.position.x, en.position.y + 0.8, en.position.z + en.userData.vz * dt);
    if (!checkCollision(nz) && Math.abs(nz.z) < 56) en.position.z = nz.z;
    else { en.userData.vz *= -1; en.userData.vx = (Math.random() - 0.5) * 4.0; }

    en.position.y = getFloorHeight(en.position.x, en.position.z, en.position.y + 1.0) + 0.9;
    en.lookAt(camera.position.x, en.position.y, camera.position.z);

    const isMoving = Math.hypot(en.position.x - prevX, en.position.z - prevZ) > 0.005;
    animateCharacterMesh(en, dt, isMoving, false);

    if (en.userData.blindTimer > 0) {
      en.userData.blindTimer -= dt;
      en.rotation.y += dt * 8.0;
      continue;
    }

    en.userData.shootTimer -= dt;
    if (en.userData.shootTimer <= 0 && PlayerController.isControlActive()) {
      en.userData.shootTimer = 1.4 + Math.random() * 1.2;
      const gPos = new THREE.Vector3(en.position.x, en.position.y + 0.1, en.position.z);
      const tPos = new THREE.Vector3(camera.position.x, camera.position.y - 0.5, camera.position.z);
      const dist = gPos.distanceTo(tPos);

      if (dist <= 35) {
        enemyRay.near = 0.1;
        enemyRay.far = dist;
        enemyRay.set(gPos, new THREE.Vector3().subVectors(tPos, gPos).normalize());

        if (!enemyRay.intersectObjects([...obstacles, ...activeSmokes], false).at(0)) {
          PlayerController.spawnTracer(gPos, tPos, 0xef4444);
          AudioEngine.playShoot(110);
          let dmg = 12;
          if (PlayerController.armor > 0) {
            const abs = Math.min(PlayerController.armor, Math.ceil(dmg * 0.5));
            PlayerController.armor -= abs;
            dmg -= abs;
          }
          PlayerController.hp = Math.max(0, PlayerController.hp - dmg);
          PlayerController.updateHud();

          if (PlayerController.hp <= 0 && !PlayerController.isDead) {
            const pTeam = enemyTeam === 'T' ? 'CT' : 'T';
            const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';
            HudEngine.addKillFeed(en.userData.name || enemyTeam, enemyTeam, 'Rifle', myNick, pTeam, false);
            if (pTeam === 'T' && BombSystem.planted) BombSystem.playerDeadWatching = true;
            PlayerController.enterDeathSpectator(`Zabil tě ${en.userData.name || enemyTeam}!`);
            return false;
          }
        }
      }
    }
  }
  return false;
}