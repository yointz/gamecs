// guns.js - Detailní 3D modely zbraní, registr skinů a wrapů pro Three.js

// [VRSTVA 2 - OBJEKTY] guns.js - Detailní 3D modely zbraní pro Three.js

function buildWeaponMesh(type) {
  const group = new THREE.Group();

  // Pokud existuje vlastní upravený model zbraně ze Studia, sestavíme ho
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
    return group;
  }

  // Materiály
  const metalBlack = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
  const metalChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.15 });
  const polymerDark = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const awpGreen = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55 });
  const lensBlue = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  function addPart(geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    group.add(mesh);
    return mesh;
  }

  if (type === 'deagle') {
    // DESERT EAGLE (.50 AE)
    // Masivní chromovaný závěr
    addPart(new THREE.BoxGeometry(0.044, 0.055, 0.28), metalChrome, 0, 0.03, -0.04);
    // Spodní rám a hlaveň
    addPart(new THREE.BoxGeometry(0.038, 0.025, 0.26), metalBlack, 0, -0.005, -0.03);
    // Ergonomická černá rukojeť se sklonem
    addPart(new THREE.BoxGeometry(0.04, 0.13, 0.055), polymerDark, 0, -0.07, 0.07, 0.24);
    // Muška a hledí
    addPart(new THREE.BoxGeometry(0.008, 0.015, 0.015), metalBlack, 0, 0.062, -0.16);
    addPart(new THREE.BoxGeometry(0.022, 0.014, 0.012), metalBlack, 0, 0.062, 0.08);
    // Ústí hlavně
    const barrel = addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), metalBlack, 0, 0.028, -0.185, Math.PI / 2);

  } else if (type === 'm4a1') {
    // M4A1 CARBINE (s tlumičem a kolimátorem)
    // Tělo (Upper & Lower Receiver)
    addPart(new THREE.BoxGeometry(0.052, 0.075, 0.28), metalBlack, 0, 0.01, 0.02);
    // Předpažbí RIS
    addPart(new THREE.BoxGeometry(0.056, 0.058, 0.24), polymerDark, 0, 0.015, -0.24);
    // Hlaveň a tlumič hluku
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), metalBlack, 0, 0.02, -0.42, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 16), polymerDark, 0, 0.02, -0.56, Math.PI / 2);
    // Zahnutý zásobník STANAG
    addPart(new THREE.BoxGeometry(0.036, 0.18, 0.065), metalBlack, 0, -0.10, -0.05, -0.22);
    // Pistolová rukojeť
    addPart(new THREE.BoxGeometry(0.038, 0.11, 0.048), polymerDark, 0, -0.07, 0.09, 0.28);
    // Výsuvná pažba
    addPart(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 12), metalBlack, 0, 0.018, 0.25, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.042, 0.11, 0.14), polymerDark, 0, -0.01, 0.32);
    // Kolimátor (Red Dot Sight) nahoře
    addPart(new THREE.BoxGeometry(0.042, 0.042, 0.09), metalBlack, 0, 0.07, 0.01);
    addPart(new THREE.PlaneGeometry(0.03, 0.025), lensBlue, 0, 0.07, -0.036);

  } else if (type === 'awp') {
    // AWP SNIPER (Accuracy International Arctic Warfare)
    // Zelené ergonomické tělo
    addPart(new THREE.BoxGeometry(0.062, 0.085, 0.48), awpGreen, 0, 0, -0.02);
    // Pažba s otvorem pro palec
    addPart(new THREE.BoxGeometry(0.055, 0.11, 0.26), awpGreen, 0, -0.015, 0.34);
    addPart(new THREE.BoxGeometry(0.06, 0.13, 0.03), polymerDark, 0, -0.02, 0.47);
    // Dlouhá těžká hlaveň + úsťová brzda
    addPart(new THREE.CylinderGeometry(0.016, 0.022, 0.56, 16), metalBlack, 0, 0.022, -0.52, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.036, 0.07), metalBlack, 0, 0.022, -0.82);
    // Zásobník
    addPart(new THREE.BoxGeometry(0.042, 0.09, 0.08), metalBlack, 0, -0.075, -0.04);
    // Dvojnožka (Bipod) složená vpředu
    addPart(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), metalBlack, -0.035, -0.03, -0.34, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), metalBlack, 0.035, -0.03, -0.34, Math.PI / 2);
    // Optický zaměřovač (Puškohled)
    addPart(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 16), polymerDark, 0, 0.085, -0.02, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.034, 0.024, 0.09, 16), polymerDark, 0, 0.085, -0.22, Math.PI / 2);
    addPart(new THREE.CircleGeometry(0.031, 16), lensBlue, 0, 0.085, -0.266, 0, Math.PI, 0);

  } else if (type === 'ak47') {
    // AK-47 KALASHNIKOV (Kov + lakované dřevo + typický banánový zásobník)
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.45 });
    // Kovové tělo zbraně
    addPart(new THREE.BoxGeometry(0.052, 0.072, 0.28), metalBlack, 0, 0.01, 0.02);
    // Dřevěné předpažbí a pažba
    addPart(new THREE.BoxGeometry(0.054, 0.06, 0.22), woodMat, 0, 0.01, -0.22);
    addPart(new THREE.BoxGeometry(0.046, 0.10, 0.26), woodMat, 0, -0.02, 0.28, -0.12);
    addPart(new THREE.BoxGeometry(0.036, 0.11, 0.046), woodMat, 0, -0.07, 0.09, 0.28);
    // Dlouhá hlaveň + plynová trubice nad ní
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 12), metalBlack, 0, 0.015, -0.45, Math.PI / 2);
    addPart(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 10), metalBlack, 0, 0.042, -0.38, Math.PI / 2);
    // Muška na konci hlavně
    addPart(new THREE.BoxGeometry(0.008, 0.025, 0.015), metalBlack, 0, 0.035, -0.56);
    // Dlouhý zakřivený zásobník
    addPart(new THREE.BoxGeometry(0.036, 0.22, 0.068), metalBlack, 0, -0.11, -0.06, -0.32);

  } else if (type === 'knife') {
    // TAKTICKÝ NŮŽ (CS 1.6 Bajonet)
    // Černá rukojeť se záštitou
    addPart(new THREE.CylinderGeometry(0.018, 0.02, 0.13, 12), polymerDark, 0, -0.02, 0.05, Math.PI / 2.4);
    addPart(new THREE.BoxGeometry(0.045, 0.018, 0.015), metalBlack, 0, 0.01, -0.02, 0.2);
    // Chromovaná čepel
    addPart(new THREE.BoxGeometry(0.006, 0.032, 0.18), metalChrome, 0, 0.02, -0.11, 0.15);

  } else if (type === 'grenade') {
    // HE GRANÁT (Zelené tělo + kovová pojistka)
    addPart(new THREE.SphereGeometry(0.042, 14, 14), awpGreen, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.015, 0.015, 0.025, 10), metalBlack, 0, 0.032, -0.05);
    addPart(new THREE.BoxGeometry(0.01, 0.05, 0.025), metalChrome, 0.022, 0.01, -0.05, 0, 0, -0.3);

  } else if (type === 'c4') {
    // C4 V RUCE HRÁČE (Slot 5)
    if (typeof BombSystem !== 'undefined') {
      const c4 = BombSystem.createC4Model();
      c4.rotation.set(0.35, 0.2, 0);
      c4.position.set(0, -0.06, -0.05);
      group.add(c4);
    }

  } else if (type === 'flash') {
    // FLASHBANG (Stříbrné tělo s modrým pruhem)
    addPart(new THREE.CylinderGeometry(0.032, 0.032, 0.11, 14), metalChrome, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 14), lensBlue, 0, 0.01, -0.05);
    addPart(new THREE.BoxGeometry(0.012, 0.05, 0.025), metalBlack, 0.028, 0.02, -0.05);

  } else if (type === 'smoke') {
    // SMOKE GRANÁT (Zelený váleček se žlutým pruhem)
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    addPart(new THREE.CylinderGeometry(0.034, 0.034, 0.12, 14), awpGreen, 0, -0.01, -0.05);
    addPart(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 14), yellowMat, 0, 0.015, -0.05);
    addPart(new THREE.BoxGeometry(0.012, 0.05, 0.025), metalBlack, 0.03, 0.02, -0.05);

  } else if (type === 'usp') {
    // USP .45 TACTICAL (CT základní pistole s tlumičem)
    addPart(new THREE.BoxGeometry(0.036, 0.045, 0.22), metalBlack, 0, 0.025, -0.02);
    addPart(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 12), polymerDark, 0, 0.025, -0.20, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.034, 0.11, 0.048), polymerDark, 0, -0.06, 0.06, 0.22);

  } else if (type === 'glock') {
    // GLOCK 18 (T základní pistole)
    addPart(new THREE.BoxGeometry(0.036, 0.042, 0.21), metalBlack, 0, 0.025, -0.02);
    addPart(new THREE.BoxGeometry(0.035, 0.02, 0.20), polymerDark, 0, -0.005, -0.02);
    addPart(new THREE.BoxGeometry(0.034, 0.11, 0.048), polymerDark, 0, -0.06, 0.06, 0.25);

  } else if (type === 'mp5') {
    // MP5 NAVY (Klasický samopal)
    addPart(new THREE.BoxGeometry(0.046, 0.065, 0.26), metalBlack, 0, 0.01, 0.0);
    addPart(new THREE.BoxGeometry(0.048, 0.05, 0.16), polymerDark, 0, 0.01, -0.18);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), metalBlack, 0, 0.015, -0.32, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.028, 0.17, 0.045), metalBlack, 0, -0.09, -0.04, -0.25);
    addPart(new THREE.BoxGeometry(0.036, 0.08, 0.18), polymerDark, 0, -0.01, 0.22);

  } else if (type === 'famas') {
    // FAMAS (CT Bullpup útočná puška)
    addPart(new THREE.BoxGeometry(0.054, 0.085, 0.44), polymerDark, 0, 0.01, 0.05);
    addPart(new THREE.BoxGeometry(0.03, 0.035, 0.28), metalBlack, 0, 0.068, 0.02); // Typické ucho/madlo
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), metalBlack, 0, 0.02, -0.26, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.15, 0.058), metalBlack, 0, -0.08, 0.16); // Zásobník vzadu (bullpup)

  } else if (type === 'galil') {
    // GALIL (T útočná puška)
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.6 });
    addPart(new THREE.BoxGeometry(0.052, 0.072, 0.30), metalBlack, 0, 0.01, 0.02);
    addPart(new THREE.BoxGeometry(0.054, 0.055, 0.20), oliveMat, 0, 0.01, -0.21);
    addPart(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 12), metalBlack, 0, 0.015, -0.42, Math.PI / 2);
    addPart(new THREE.BoxGeometry(0.036, 0.21, 0.065), metalBlack, 0, -0.10, -0.05, -0.25);
    addPart(new THREE.BoxGeometry(0.04, 0.09, 0.24), metalBlack, 0, -0.01, 0.28);
  }

  return group;
}

