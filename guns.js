// [VRSTVA 2 - OBJEKTY] guns.js - Realistické 3D modely všech CS 1.6 + speciálních zbraní, rukou a gadgetů

function buildFirstPersonHands(type, team = 'CT') {
  const handsGroup = new THREE.Group();
  const sleeveColor = team === 'CT' ? 0x1e3a8a : 0x57534e;
  const sleeveMat = new THREE.MeshStandardMaterial({ color: sleeveColor, roughness: 0.78 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xe2a773 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4 });

  function createArm(isLeft, armLen, posX, posY, posZ, rotX, rotY, rotZ) {
    const arm = new THREE.Group();
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, armLen, 12), sleeveMat);
    forearm.rotation.x = Math.PI / 2;
    forearm.position.set(0, 0, armLen / 2);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.03, 12), strapMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, 0.015);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.044, 0.078), gloveMat);
    palm.position.set(0, 0, -0.038);

    // Čtyři prsty obepínající zbraň + palec
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.036, 0.042), skinMat);
      f.position.set(isLeft ? 0.025 : -0.025, -0.008, -0.022 - i * 0.015);
      arm.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.042), gloveMat);
    thumb.position.set(isLeft ? -0.025 : 0.025, 0.018, -0.042);

    arm.add(forearm, cuff, palm, thumb);
    arm.position.set(posX, posY, posZ);
    arm.rotation.set(rotX, rotY, rotZ);
    return arm;
  }

  const oneHandedMelee = (type === 'knife' || type === 'crowbar' || type === 'linkedsword' || type === 'katana' || type === 'crucible' || type === 'gauntlet');
  const grenades = (type === 'grenade' || type === 'flash' || type === 'smoke' || type === 'molotov' || type === 'shockwave' || type === 'sonar' || type === 'zerog' || type === 'medkit' || type === 'claymore' || type === 'drone');
  const pistols = (type === 'usp' || type === 'glock' || type === 'p228' || type === 'deagle' || type === 'fiveseven' || type === 'sheriff');

  if (type === 'elites' || type === 'kunai') {
    handsGroup.add(createArm(false, 0.36, 0.04, -0.06, 0.08, -0.15, 0.05, 0));
    handsGroup.add(createArm(true, 0.36, -0.34, -0.06, 0.08, -0.15, -0.05, 0));
  } else if (oneHandedMelee || grenades) {
    handsGroup.add(createArm(false, 0.38, 0.03, -0.05, 0.05, -0.22, 0.12, 0));
  } else if (pistols) {
    handsGroup.add(createArm(false, 0.38, 0.03, -0.06, 0.06, -0.18, 0.08, 0));
    handsGroup.add(createArm(true, 0.40, -0.16, -0.08, 0.03, -0.14, -0.32, 0.15));
  } else {
    // Dlouhé pušky, brokovnice, kulomety, RPG a BFG
    handsGroup.add(createArm(false, 0.38, 0.03, -0.06, 0.10, -0.18, 0.08, 0));
    handsGroup.add(createArm(true, 0.48, -0.24, -0.07, -0.14, -0.10, -0.46, 0.18));
  }
  return handsGroup;
}

function buildWeaponMesh(type, withHands = false) {
  const group = new THREE.Group();

  // Vlastní model ze Studia (má přednost)
  const customGun = window.GAME_GUN_SKINS[type];
  if (customGun && Array.isArray(customGun.parts)) {
    const wrapMat = WrapEngine.getMaterial(customGun.wrap);
    customGun.parts.forEach(p => {
      const mat = wrapMat ? wrapMat.clone() : new THREE.MeshStandardMaterial({ color: p.color, metalness: 0.5, roughness: 0.4 });
      const mesh = new THREE.Mesh(ShapeBuilder.createGeometry(p.shape || 'box', p.w, p.h, p.d), mat);
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
      group.add(mesh);
    });
    if (withHands) {
      const team = typeof RoundManager !== 'undefined' ? RoundManager.playerTeam : 'CT';
      group.add(buildFirstPersonHands(type, team));
    }
    return group;
  }

  // Realistické PBR materiály
  const metalBlack  = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.28 });
  const metalDark   = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.35 });
  const metalChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.12 });
  const metalGold   = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.90, roughness: 0.18 });
  const polymerDark = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
  const woodMat     = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.48 });
  const oliveMat    = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.58 });
  const awpGreen    = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.52 });
  const redPaint    = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.35 });
  const whiteMat    = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const lensBlue    = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const glowCyan    = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const glowRed     = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const glowGreen   = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const glowGold    = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  function addPart(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    group.add(mesh);
    return mesh;
  }

  function buildSinglePistol(offsetX = 0, isChrome = false) {
    const slideMat = isChrome ? metalChrome : metalBlack;
    addPart(new THREE.BoxGeometry(0.038, 0.046, 0.22), slideMat, offsetX, 0.028, -0.02);
    addPart(new THREE.BoxGeometry(0.034, 0.022, 0.21), polymerDark, offsetX, -0.004, -0.02);
    addPart(new THREE.BoxGeometry(0.034, 0.115, 0.048), polymerDark, offsetX, -0.062, 0.06, 0.24);
    addPart(new THREE.BoxGeometry(0.008, 0.012, 0.014), metalDark, offsetX, 0.055, -0.11);
    addPart(new THREE.CylinderGeometry(0.010, 0.010, 0.02, 10), metalDark, offsetX, 0.026, -0.135, Math.PI / 2);
  }

  // === 1. PISTOLS ===
  if (type === 'usp') {
    buildSinglePistol(0, false);
    addPart(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 14), polymerDark, 0, 0.026, -0.21, Math.PI / 2);
  } else if (type === 'glock' || type === 'p228' || type === 'fiveseven') {
    buildSinglePistol(0, type === 'fiveseven');
    if (type === 'fiveseven') addPart(new THREE.BoxGeometry(0.036, 0.01, 0.18), lensBlue, 0, 0.015, -0.02);
  } else if (type === 'deagle') {
    addPart(new THREE.BoxGeometry(0.044, 0.056, 0.28), metalChrome, 0, 0.03, -0.04);
    addPart(new THREE.BoxGeometry(0.038, 0.025, 0.26), metalBlack, 0, -0.005, -0.03);
    addPart(new THREE.BoxGeometry(0.04, 0.13, 0.055), polymerDark, 0, -0.07, 0.07, 0.24);
    addPart(new THREE.BoxGeometry(0.008, 0.015, 0.015), metalBlack, 0, 0.062, -0.16);
  } else if (type === 'elites') {
    buildSinglePistol(0, true);
    buildSinglePistol(-0.30, true);
  } else if (type === 'sheriff') {
    // Těžký 6ranný revolver s bubínkem
    addPart(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 12), metalChrome, 0, 0.035, -0.12, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.024, 0.018, 0.22), metalBlack, 0, 0.018, -0.11);
    addPart(new THREE.CylinderGeometry(0.034, 0.034, 0.068, 16), metalBlack, 0, 0.024, 0.02, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.038, 0.12, 0.052), woodMat, 0, -0.065, 0.08, 0.30);

  // === 2. SHOTGUNS ===
  } else if (type === 'm3' || type === 'xm1014') {
    const isAuto = type === 'xm1014';
    addPart(new THREE.BoxGeometry(0.052, 0.072, 0.32), metalBlack, 0, 0.01, 0.02);
    addPart(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 14), metalBlack, 0, 0.028, -0.34, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.40, 12), metalDark, 0, 0.004, -0.32, Math.PI / 2);
    // Dřevěné nebo taktické předpažbí (pumpa) + pažba
    addPart(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 12), isAuto ? polymerDark : woodMat, 0, 0.002, -0.26, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.044, 0.11, 0.28), isAuto ? polymerDark : woodMat, 0, -0.025, 0.30, -0.14);

  } else if (type === 'supershot') {
    // Doom Super Shotgun (široká dvouhlavňovka vedle sebe)
    addPart(new THREE.CylinderGeometry(0.018, 0.020, 0.42, 14), metalBlack, -0.019, 0.022, -0.24, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.018, 0.020, 0.42, 14), metalBlack, 0.019, 0.022, -0.24, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.076, 0.055, 0.16), metalChrome, 0, 0.012, 0.02);
    addPart(new THREE.BoxGeometry(0.068, 0.045, 0.18), woodMat, 0, -0.005, -0.14);
    addPart(new THREE.BoxGeometry(0.054, 0.11, 0.24), woodMat, 0, -0.03, 0.20, -0.18);

  // === 3. SMG ===
  } else if (type === 'tmp' || type === 'mac10') {
    const isMac = type === 'mac10';
    addPart(new THREE.BoxGeometry(0.048, 0.075, isMac ? 0.22 : 0.26), metalBlack, 0, 0.015, 0);
    if (!isMac) addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 14), polymerDark, 0, 0.02, -0.21, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.032, 0.19, 0.044), metalDark, 0, -0.09, 0.04, 0.12);

  } else if (type === 'mp5' || type === 'ump45') {
    addPart(new THREE.BoxGeometry(0.046, 0.065, 0.26), metalBlack, 0, 0.01, 0.0);
    addPart(new THREE.BoxGeometry(0.048, 0.052, 0.17), polymerDark, 0, 0.01, -0.18);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), metalBlack, 0, 0.015, -0.32, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.028, 0.17, 0.045), metalBlack, 0, -0.09, -0.04, type === 'ump45' ? -0.05 : -0.25);
    addPart(new THREE.BoxGeometry(0.036, 0.08, 0.18), polymerDark, 0, -0.01, 0.22);

  } else if (type === 'p90') {
    // Futuristický P90 s průhledným horizontálním zásobníkem nahoře
    addPart(new THREE.BoxGeometry(0.056, 0.11, 0.38), polymerDark, 0, 0, 0.04);
    addPart(new THREE.BoxGeometry(0.048, 0.026, 0.26), new THREE.MeshStandardMaterial({ color: 0x92400e, transparent: true, opacity: 0.78 }), 0, 0.065, -0.02);
    addPart(new THREE.CylinderGeometry(0.013, 0.013, 0.10, 12), metalBlack, 0, 0.02, -0.19, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.038, 0.045, 0.08), metalBlack, 0, 0.095, -0.08);

  // === 4. ASSAULT & SNIPER RIFLES ===
  } else if (type === 'm4a1') {
    addPart(new THREE.BoxGeometry(0.052, 0.075, 0.28), metalBlack, 0, 0.01, 0.02);
    addPart(new THREE.BoxGeometry(0.056, 0.058, 0.24), polymerDark, 0, 0.015, -0.24);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), metalBlack, 0, 0.02, -0.42, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 16), polymerDark, 0, 0.02, -0.56, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.18, 0.065), metalBlack, 0, -0.10, -0.05, -0.22);
    addPart(new THREE.BoxGeometry(0.038, 0.11, 0.048), polymerDark, 0, -0.07, 0.09, 0.28);
    addPart(new THREE.BoxGeometry(0.042, 0.11, 0.14), polymerDark, 0, -0.01, 0.32);
    addPart(new THREE.BoxGeometry(0.042, 0.042, 0.09), metalBlack, 0, 0.07, 0.01);
    addPart(new THREE.PlaneGeometry(0.03, 0.025), lensBlue, 0, 0.07, -0.036);

  } else if (type === 'ak47') {
    addPart(new THREE.BoxGeometry(0.052, 0.072, 0.28), metalBlack, 0, 0.01, 0.02);
    addPart(new THREE.BoxGeometry(0.054, 0.06, 0.22), woodMat, 0, 0.01, -0.22);
    addPart(new THREE.BoxGeometry(0.046, 0.10, 0.26), woodMat, 0, -0.02, 0.28, -0.12);
    addPart(new THREE.BoxGeometry(0.036, 0.11, 0.046), woodMat, 0, -0.07, 0.09, 0.28);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 12), metalBlack, 0, 0.015, -0.45, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 10), metalBlack, 0, 0.042, -0.38, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.22, 0.068), metalBlack, 0, -0.11, -0.06, -0.32);

  } else if (type === 'famas' || type === 'aug') {
    const bodyM = type === 'aug' ? oliveMat : polymerDark;
    addPart(new THREE.BoxGeometry(0.054, 0.085, 0.44), bodyM, 0, 0.01, 0.05);
    addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.20, 14), metalBlack, 0, 0.078, -0.02, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 12), metalBlack, 0, 0.02, -0.28, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.15, 0.058), metalBlack, 0, -0.08, 0.16);

  } else if (type === 'galil' || type === 'sg552') {
    addPart(new THREE.BoxGeometry(0.052, 0.072, 0.30), metalBlack, 0, 0.01, 0.02);
    addPart(new THREE.BoxGeometry(0.054, 0.055, 0.20), type === 'sg552' ? polymerDark : oliveMat, 0, 0.01, -0.21);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 12), metalBlack, 0, 0.015, -0.42, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.21, 0.065), metalBlack, 0, -0.10, -0.05, -0.25);
    if (type === 'sg552') addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 12), polymerDark, 0, 0.072, 0.0, Math.PI / 2);

  } else if (type === 'awp' || type === 'scout' || type === 'autosniper') {
    const stockM = type === 'awp' ? awpGreen : (type === 'scout' ? polymerDark : metalBlack);
    addPart(new THREE.BoxGeometry(0.060, 0.082, 0.48), stockM, 0, 0, -0.02);
    addPart(new THREE.BoxGeometry(0.052, 0.11, 0.26), stockM, 0, -0.015, 0.34);
    addPart(new THREE.CylinderGeometry(0.015, 0.020, 0.54, 16), metalBlack, 0, 0.022, -0.50, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.042, 0.11, 0.08), metalBlack, 0, -0.08, -0.04);
    addPart(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 16), polymerDark, 0, 0.085, -0.02, Math.PI / 2);
    addPart(new THREE.CircleGeometry(0.030, 16), lensBlue, 0, 0.085, -0.25, 0, Math.PI, 0);

  } else if (type === 'crossbow') {
    // Half-Life Kuše s příčným ramenem, tětivou, optikou a rozžhaveným šípem
    addPart(new THREE.BoxGeometry(0.055, 0.075, 0.56), woodMat, 0, 0, 0.02);
    addPart(new THREE.BoxGeometry(0.46, 0.024, 0.036), metalChrome, 0, 0.025, -0.26);
    addPart(new THREE.BoxGeometry(0.44, 0.005, 0.005), glowGold, 0, 0.025, -0.14); // Napnutá tětiva
    addPart(new THREE.CylinderGeometry(0.006, 0.006, 0.42, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 0, 0.042, -0.24, Math.PI / 2); // Rozžhavený šíp
    addPart(new THREE.CylinderGeometry(0.020, 0.020, 0.22, 14), polymerDark, 0, 0.082, 0.02, Math.PI / 2);

  } else if (type === 'tempora') {
    // ORIGINÁLNÍ ZBRAŇ: CHRONO-RIFLE TEMPORA X-1 (Se vznášejícím se zlatým gyroskopickým prstencem)
    addPart(new THREE.BoxGeometry(0.056, 0.082, 0.46), metalDark, 0, 0.01, 0.02);
    addPart(new THREE.BoxGeometry(0.062, 0.022, 0.36), metalGold, 0, 0.055, -0.04);
    addPart(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 14), metalChrome, 0, 0.02, -0.36, Math.PI / 2);
    // Časoprostorové jádro + levitující zlatý prstenec
    addPart(new THREE.SphereGeometry(0.028, 14, 14), glowGold, 0, 0.02, -0.26);
    const ring = addPart(new THREE.TorusGeometry(0.052, 0.008, 10, 24), metalGold, 0, 0.02, -0.34);
    group.userData.chronoRing = ring;

  // === 5. HEAVY & SCI-FI WEAPONS ===
  } else if (type === 'm249') {
    addPart(new THREE.BoxGeometry(0.072, 0.095, 0.42), metalBlack, 0, 0.01, 0.0);
    addPart(new THREE.BoxGeometry(0.09, 0.14, 0.14), oliveMat, -0.06, -0.06, -0.05); // Velký box zásobník
    addPart(new THREE.CylinderGeometry(0.020, 0.020, 0.42, 14), metalChrome, 0, 0.03, -0.38, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.055, 0.12, 0.24), polymerDark, 0, -0.01, 0.30);

  } else if (type === 'minigun') {
    // Rotační 6hlavňový Minigun
    addPart(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 16), metalDark, 0, -0.02, 0.02, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.11, 0.03, 0.16), metalChrome, 0, 0.075, -0.02); // Horní madlo
    const barrelCluster = new THREE.Group();
    barrelCluster.position.set(0, -0.02, -0.36);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.52, 10), metalChrome);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(ang) * 0.038, Math.sin(ang) * 0.038, 0);
      barrelCluster.add(b);
    }
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.03, 16), metalBlack);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.z = -0.18;
    barrelCluster.add(clamp);
    group.add(barrelCluster);
    group.userData.minigunBarrels = barrelCluster;

  } else if (type === 'rpg7') {
    // RPG-7 Raketomet s kónickou hlavicí
    addPart(new THREE.CylinderGeometry(0.038, 0.038, 0.78, 16), oliveMat, 0, 0.03, -0.05, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 16), woodMat, 0, 0.03, 0.04, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.058, 0.038, 0.12, 16), metalDark, 0, 0.03, 0.38, Math.PI / 2);
    // Bojová hlavice rakety v ústí
    addPart(new THREE.ConeGeometry(0.056, 0.22, 16), oliveMat, 0, 0.03, -0.54, -Math.PI / 2);

  } else if (type === 'bfg9000') {
    // Doom BFG 9000 se svítícím zeleným plazmovým jádrem
    addPart(new THREE.BoxGeometry(0.14, 0.15, 0.54), metalChrome, 0, -0.01, -0.05);
    addPart(new THREE.BoxGeometry(0.16, 0.08, 0.36), metalDark, 0, 0.05, -0.02);
    addPart(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 16), glowGreen, 0, 0.02, -0.22, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.068, 0.068, 0.10, 16), metalBlack, 0, 0.01, -0.36, Math.PI / 2);

  // === SLOT 2: MELEE & VRHACÍ ===
  } else if (type === 'knife') {
    addPart(new THREE.CylinderGeometry(0.018, 0.02, 0.13, 12), polymerDark, 0, -0.02, 0.05, Math.PI / 2.4);
    addPart(new THREE.BoxGeometry(0.045, 0.018, 0.015), metalBlack, 0, 0.01, -0.02, 0.2);
    addPart(new THREE.BoxGeometry(0.006, 0.032, 0.18), metalChrome, 0, 0.02, -0.11, 0.15);

  } else if (type === 'crowbar') {
    // Half-Life červené páčidlo se zahnutým hákem
    addPart(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 10), redPaint, 0, 0.12, -0.06, 0.25);
    addPart(new THREE.BoxGeometry(0.022, 0.03, 0.12), metalChrome, 0, 0.32, -0.12, -0.45);

  } else if (type === 'gauntlet') {
    // Quake elektrická rotační čepel na ruce
    addPart(new THREE.CylinderGeometry(0.048, 0.052, 0.18, 14), metalDark, 0, -0.01, -0.02, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 18), glowCyan, 0, 0.01, -0.15, 0, 0, Math.PI / 2);

  } else if (type === 'linkedsword') {
    // Roblox Linked Sword
    addPart(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10), metalDark, 0, -0.04, 0.02, 0.2);
    addPart(new THREE.BoxGeometry(0.14, 0.022, 0.026), metalChrome, 0, 0.03, 0.0, 0.2);
    addPart(new THREE.BoxGeometry(0.038, 0.56, 0.010), metalChrome, 0, 0.32, -0.06, 0.2);

  } else if (type === 'katana') {
    // Cyber Katana s neonovým ostřím
    addPart(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 10), polymerDark, 0, -0.05, 0.03, 0.25);
    addPart(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 14), metalGold, 0, 0.05, 0.0, 0.25);
    addPart(new THREE.BoxGeometry(0.010, 0.68, 0.032), metalChrome, 0, 0.38, -0.08, 0.25);
    addPart(new THREE.BoxGeometry(0.012, 0.66, 0.008), glowCyan, 0, 0.38, -0.098, 0.25);

  } else if (type === 'crucible') {
    // Doom Crucible Blade (pekelný rudý energetický meč)
    addPart(new THREE.BoxGeometry(0.045, 0.18, 0.035), metalDark, 0, -0.04, 0.02, 0.2);
    addPart(new THREE.BoxGeometry(0.18, 0.035, 0.045), metalChrome, 0, 0.05, 0.0, 0.2);
    addPart(new THREE.BoxGeometry(0.014, 0.72, 0.095), glowRed, 0, 0.42, -0.08, 0.2);

  } else if (type === 'kunai') {
    // Valorant Jett Kunai (vějíř levitujících dýk)
    [-0.10, -0.05, 0, 0.05, 0.10].forEach((ox, idx) => {
      const k = addPart(new THREE.ConeGeometry(0.018, 0.16, 4), glowCyan, ox, Math.abs(ox) * -0.3 + 0.02, -0.08 - (idx % 2) * 0.03, -Math.PI / 2);
      k.rotation.z = ox * 1.5;
    });

  // === GRANÁTY, MEDKIT & C4 ===
  } else if (type === 'grenade') {
    addPart(new THREE.SphereGeometry(0.042, 14, 14), awpGreen, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.015, 0.015, 0.025, 10), metalBlack, 0, 0.032, -0.05);
  } else if (type === 'flash') {
    addPart(new THREE.CylinderGeometry(0.032, 0.032, 0.11, 14), metalChrome, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 14), lensBlue, 0, 0.01, -0.05);
  } else if (type === 'smoke') {
    addPart(new THREE.CylinderGeometry(0.034, 0.034, 0.12, 14), awpGreen, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 14), glowGold, 0, 0.015, -0.05);
  } else if (type === 'molotov') {
    // Skleněná láhev se žlutou hořlavinou a hořícím knotem
    addPart(new THREE.CylinderGeometry(0.034, 0.038, 0.13, 14), new THREE.MeshStandardMaterial({ color: 0xd97706, transparent: true, opacity: 0.8 }), 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.014, 0.020, 0.05, 12), metalChrome, 0, 0.075, -0.05);
    addPart(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 }), 0, 0.11, -0.05);
  } else if (type === 'shockwave') {
    addPart(new THREE.SphereGeometry(0.045, 14, 14), metalChrome, 0, -0.01, -0.05);
    addPart(new THREE.TorusGeometry(0.048, 0.008, 8, 18), glowCyan, 0, -0.01, -0.05, Math.PI / 2);
  } else if (type === 'sonar') {
    addPart(new THREE.SphereGeometry(0.042, 14, 14), metalDark, 0, -0.01, -0.05);
    addPart(new THREE.TorusGeometry(0.045, 0.007, 8, 18), glowGold, 0, -0.01, -0.05);
  } else if (type === 'zerog') {
    addPart(new THREE.SphereGeometry(0.044, 14, 14), new THREE.MeshBasicMaterial({ color: 0xa855f7 }), 0, -0.01, -0.05);
    addPart(new THREE.TorusGeometry(0.052, 0.006, 8, 18), glowCyan, 0, -0.01, -0.05, 0.6);
  } else if (type === 'medkit') {
    addPart(new THREE.BoxGeometry(0.14, 0.10, 0.06), whiteMat, 0, -0.01, -0.08);
    addPart(new THREE.BoxGeometry(0.055, 0.018, 0.065), redPaint, 0, -0.01, -0.08);
    addPart(new THREE.BoxGeometry(0.018, 0.055, 0.065), redPaint, 0, -0.01, -0.08);
  } else if (type === 'c4') {
    if (typeof BombSystem !== 'undefined') {
      const c4 = BombSystem.createC4Model();
      c4.rotation.set(0.35, 0.2, 0);
      c4.position.set(0, -0.06, -0.05);
      group.add(c4);
    }

  // === 3D MODELY GADGETŮ (Claymore Mina & FPV Kamikaze Dron — v ruce i na mapě) ===
  } else if (type === 'claymore' || type === 'claymore_model') {
    const scale = type === 'claymore' ? 0.55 : 1.0;
    const zOff = type === 'claymore' ? -0.10 : 0;
    addPart(new THREE.BoxGeometry(0.34 * scale, 0.16 * scale, 0.08 * scale), oliveMat, 0, 0.12 * scale, zOff);
    addPart(new THREE.CylinderGeometry(0.012 * scale, 0.012 * scale, 0.14 * scale, 8), metalBlack, -0.12 * scale, 0.05 * scale, zOff + 0.05 * scale, 0.35);
    addPart(new THREE.CylinderGeometry(0.012 * scale, 0.012 * scale, 0.14 * scale, 8), metalBlack, 0.12 * scale, 0.05 * scale, zOff + 0.05 * scale, 0.35);
    addPart(new THREE.SphereGeometry(0.018 * scale, 8, 8), glowRed, 0, 0.18 * scale, zOff + 0.045 * scale);
  } else if (type === 'drone' || type === 'drone_model') {
    const scale = type === 'drone' ? 0.55 : 1.0;
    const zOff = type === 'drone' ? -0.12 : 0;
    addPart(new THREE.BoxGeometry(0.24 * scale, 0.08 * scale, 0.30 * scale), metalDark, 0, 0, zOff);
    addPart(new THREE.CylinderGeometry(0.035 * scale, 0.035 * scale, 0.22 * scale, 10), redPaint, 0, -0.04 * scale, zOff, Math.PI / 2); // Hlavice
    addPart(new THREE.SphereGeometry(0.025 * scale, 10, 10), glowCyan, 0, 0.01 * scale, zOff - 0.16 * scale); // FPV kamera
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([rx, rz]) => {
      addPart(new THREE.BoxGeometry(0.18 * scale, 0.018 * scale, 0.025 * scale), metalChrome, rx * 0.6 * scale, 0.01 * scale, zOff + rz * 0.6 * scale, 0, rx * rz > 0 ? -0.78 : 0.78);
      addPart(new THREE.CylinderGeometry(0.11 * scale, 0.11 * scale, 0.006 * scale, 14), new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 }), rx * scale, 0.04 * scale, zOff + rz * scale);
    });
  }

  if (withHands) {
    const team = typeof RoundManager !== 'undefined' ? RoundManager.playerTeam : 'CT';
    group.add(buildFirstPersonHands(type, team));
  }

  return group;
}