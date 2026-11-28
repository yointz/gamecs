// enemy.js - 3D modely nepřátel, registr skinů (GitHub .js i localStorage) a AI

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

function createEnemyModel(team = 'T') {
  const enemyGroup = new THREE.Group();

  const teamSkins = window.GAME_SKINS[team] || [];
  const custom = teamSkins.length > 0 ? teamSkins[Math.floor(Math.random() * teamSkins.length)] : null;

  const bodyColor = custom ? custom.bodyColor : (team === 'CT' ? 0x1d4ed8 : 0xb91c1c);
  const vestColor = custom ? custom.vestColor : (team === 'CT' ? 0x0f172a : 0x78350f);
  const headColor = custom ? custom.headColor : (team === 'CT' ? 0x1e293b : 0xfcd34d);

  const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
  const vestMat = new THREE.MeshLambertMaterial({ color: vestColor });
  const headMat = new THREE.MeshLambertMaterial({ color: headColor });
  const gunMat  = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8 });

  // 1. Trup a nohy
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 0.42), bodyMat);
  torso.position.y = -0.22;
  torso.userData = { isHead: false, parentEnemy: enemyGroup };

  // Taktická vesta
  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.48), vestMat);
  vest.position.y = 0.05;
  vest.userData = { isHead: false, parentEnemy: enemyGroup };

  // 2. Hlava (Headshot hitbox)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), headMat);
  head.position.y = 0.68;
  head.userData = { isHead: true, parentEnemy: enemyGroup };

  // 3. Zbraň v rukou
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.6), gunMat);
  gun.position.set(0.28, 0.12, 0.32);
  gun.userData = { isHead: false, parentEnemy: enemyGroup };

  enemyGroup.add(torso, vest, head, gun);

  // 4. Vlastní 3D doplňky ze Studia (všechny tvary + rotace)
  if (custom && Array.isArray(custom.accessories)) {
    custom.accessories.forEach(acc => {
      const aMat = new THREE.MeshLambertMaterial({ color: acc.color });
      const aMesh = new THREE.Mesh(ShapeBuilder.createGeometry(acc.shape || 'box', acc.w, acc.h, acc.d), aMat);
      aMesh.position.set(acc.x, acc.y, acc.z);
      aMesh.rotation.set(acc.rx || 0, acc.ry || 0, acc.rz || 0);
      aMesh.userData = { isHead: acc.y > 0.5, parentEnemy: enemyGroup };
      enemyGroup.add(aMesh);
    });
  }

  return enemyGroup;
}

function spawnEnemyUnit(scene, enemies, mapData, enemyTeam = 'T') {
  const enemy = createEnemyModel(enemyTeam);
  const spawns = mapData.enemySpawns;
  const sp = spawns.at(Math.floor(Math.random() * spawns.length));

  enemy.position.set(sp.x + (Math.random() - 0.5) * 4, 0.9, sp.z);
  const botNum = enemies.length + 1;
  enemy.userData = {
    name: `${enemyTeam === 'T' ? 'Terrorist' : 'CT'} #${botNum}`,
    hp: 100,
    team: enemyTeam,
    vx: (Math.random() > 0.5 ? 1 : -1) * 3.2,
    vz: (Math.random() - 0.5) * 3.2,
    shootTimer: 1.5 + Math.random() * 2.0
  };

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
      mesh = createEnemyModel(b.team);
      scene.add(mesh);
      enemies[i] = mesh;
    }
    mesh.position.set(b.x, b.y, b.z);
    mesh.rotation.y = b.ry;
    mesh.userData.hp = b.hp;
    mesh.userData.team = b.team;
    mesh.userData.name = b.name;
  });
}

function updateEnemies(dt, ctx) {
  if (typeof RoundManager !== 'undefined' && RoundManager.gameState !== 'PLAYING') return false;
  if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open && !NetworkManager.isHost) return false;
  const { enemies, camera, obstacles, activeSmokes, checkCollision, getFloorHeight, enemyTeam, endRound } = ctx;

  for (let en of enemies) {
    const nx = new THREE.Vector3(en.position.x + en.userData.vx * dt, en.position.y + 0.8, en.position.z);
    if (!checkCollision(nx) && Math.abs(nx.x) < 56) en.position.x = nx.x;
    else { en.userData.vx *= -1; en.userData.vz = (Math.random() - 0.5) * 4.0; }

    const nz = new THREE.Vector3(en.position.x, en.position.y + 0.8, en.position.z + en.userData.vz * dt);
    if (!checkCollision(nz) && Math.abs(nz.z) < 56) en.position.z = nz.z;
    else { en.userData.vz *= -1; en.userData.vx = (Math.random() - 0.5) * 4.0; }

    en.position.y = getFloorHeight(en.position.x, en.position.z, en.position.y + 1.0) + 0.9;
    en.lookAt(camera.position.x, en.position.y, camera.position.z);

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

