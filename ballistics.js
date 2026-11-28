// ballistics.js - Průstřelnost zdí/beden (Wallbang), rozbitné sklo a recyklované Bullet Decals

const BallisticsEngine = {
  decals: [],
  maxDecals: 40, // Pevný limit pro 100% výkon i při multiplayeru 5v5
  decalIdx: 0,
  decalGeo: new THREE.PlaneGeometry(0.14, 0.14),
  decalMat: new THREE.MeshBasicMaterial({
    color: 0x090d16,
    transparent: true,
    opacity: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -2
  }),

  // Vytvoří nebo recykluje nejstarší stopu po kulce na zdi/bedně
  spawnDecal(scene, hitPoint, faceNormal, hitObj) {
    if (!faceNormal || !hitObj) return;
    let mesh;
    if (this.decals.length < this.maxDecals) {
      mesh = new THREE.Mesh(this.decalGeo, this.decalMat);
      scene.add(mesh);
      this.decals.push(mesh);
    } else {
      mesh = this.decals[this.decalIdx];
      this.decalIdx = (this.decalIdx + 1) % this.maxDecals;
    }

    const worldNormal = faceNormal.clone().transformDirection(hitObj.matrixWorld).normalize();
    mesh.position.copy(hitPoint).addScaledVector(worldNormal, 0.015);
    mesh.lookAt(mesh.position.clone().add(worldNormal));
    mesh.rotation.z = Math.random() * Math.PI * 2;
  },

  clearDecals(scene) {
    this.decals.forEach(d => scene.remove(d));
    this.decals.length = 0;
    this.decalIdx = 0;
  },

  // Vyhodnotí let kulky včetně průstřelu beden/vrat a tříštění skla
  processShot(ctx) {
    const { scene, ray, enemies, obstacles, weapon, onEnemyHit } = ctx;
    const hits = ray.intersectObjects([...enemies, ...obstacles], true);
    let currentDmg = weapon.dmg;
    let finalEndPoint = ray.ray.at(120, new THREE.Vector3());

    for (let i = 0; i < hits.length; i++) {
      const hit = hits[i];
      const obj = hit.object;
      finalEndPoint = hit.point;

      // 1. Zásah nepřítele
      if (obj.userData.parentEnemy) {
        onEnemyHit(obj.userData.parentEnemy, obj.userData.isHead === true, currentDmg);
        break; // Kulka se zastaví v těle
      }

      // Najdeme hlavní překážku v poli obstacles (kvůli skupinám jako schody/oblouk)
      let rootObs = obj;
      while (rootObs.parent && !obstacles.includes(rootObs)) {
        rootObs = rootObs.parent;
      }

      const matKey = rootObs.userData?.matKey || 'wall';

      // 2. Zásah skla -> sklo se roztříští a kulka letí dál s 90 % poškození
      if (matKey === 'glass') {
        AudioEngine.playHeadshot(); // Cinknutí roztříštěného skla
        scene.remove(rootObs);
        const idx = obstacles.indexOf(rootObs);
        if (idx !== -1) obstacles.splice(idx, 1);
        currentDmg = Math.round(currentDmg * 0.9);
        continue;
      }

      // Stopa po kulce na povrchu zdi / bedny
      this.spawnDecal(scene, hit.point, hit.face?.normal, obj);

      // 3. Průstřelnost (Wallbang) dřevěných beden (crate, green) a tenkých plechových vrat (metal)
      const isPenetrable = (matKey === 'crate' || matKey === 'green' || matKey === 'metal');
      const canPenetrateWeapon = (weapon.penetration || 0) > 0;

      if (isPenetrable && canPenetrateWeapon) {
        currentDmg = Math.round(currentDmg * weapon.penetration);
        if (currentDmg >= 8) {
          continue; // Kulka projde skrz bednu/vrata a pokračuje za ni!
        }
      }

      // Silná betonová/pískovcová zeď kulku zastaví
      break;
    }

    return finalEndPoint;
  }
};
