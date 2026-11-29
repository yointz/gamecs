// [VRSTVA 2 - OBCHOD & ZBRANĚ] shop.js - Kompletní CS 1.6 + Speciální zbraně a VGUI Buy Menu [B]

const WEAPON_DB = {
  // === 1. PISTOLS (Slot 1 u hráče = klávesa [2]) ===
  usp:        { id: 'usp',        slot: 1, team: 'CT',   name: 'USP .45 Tactical', dmg: 34,  mag: 12, ammo: 12, maxRes: 48,  reserve: 24,  clipCost: 25,  reloadTime: 2.0, freq: 240, flashZ: -0.28, auto: false, rate: 0.17, penetration: 0,    spread: 0.005, movePenalty: 0.004, jumpPenalty: 0.005, camKick: 0.0015, gunKick: 0.07, sprayStep: 0.003 },
  glock:      { id: 'glock',      slot: 1, team: 'T',    name: 'Glock 18',         dmg: 28,  mag: 20, ammo: 20, maxRes: 120, reserve: 40,  clipCost: 20,  reloadTime: 2.0, freq: 260, flashZ: -0.14, auto: false, rate: 0.14, penetration: 0,    spread: 0.006, movePenalty: 0.004, jumpPenalty: 0.005, camKick: 0.0012, gunKick: 0.06, sprayStep: 0.002 },
  p228:       { id: 'p228',       slot: 1, team: 'BOTH', name: 'P228 Compact',     dmg: 32,  mag: 13, ammo: 13, maxRes: 52,  reserve: 52,  clipCost: 30,  reloadTime: 2.0, freq: 250, flashZ: -0.18, auto: false, rate: 0.15, penetration: 0.25, spread: 0.005, movePenalty: 0.004, jumpPenalty: 0.006, camKick: 0.0015, gunKick: 0.065, sprayStep: 0.003 },
  deagle:     { id: 'deagle',     slot: 1, team: 'BOTH', name: 'Desert Eagle',     dmg: 65,  mag: 7,  ammo: 7,  maxRes: 35,  reserve: 35,  clipCost: 40,  reloadTime: 2.2, freq: 220, flashZ: -0.22, auto: false, rate: 0.25, penetration: 0.55, spread: 0.003, movePenalty: 0.014, jumpPenalty: 0.025, camKick: 0.0060, gunKick: 0.16, sprayStep: 0.012 },
  fiveseven:  { id: 'fiveseven',  slot: 1, team: 'CT',   name: 'Five-SeveN',       dmg: 30,  mag: 20, ammo: 20, maxRes: 100, reserve: 100, clipCost: 35,  reloadTime: 2.1, freq: 255, flashZ: -0.18, auto: false, rate: 0.14, penetration: 0.45, spread: 0.004, movePenalty: 0.004, jumpPenalty: 0.006, camKick: 0.0014, gunKick: 0.06, sprayStep: 0.0025 },
  elites:     { id: 'elites',     slot: 1, team: 'T',    name: 'Dual Elites',      dmg: 31,  mag: 30, ammo: 30, maxRes: 120, reserve: 120, clipCost: 40,  reloadTime: 2.6, freq: 245, flashZ: -0.20, auto: false, rate: 0.11, penetration: 0.20, spread: 0.008, movePenalty: 0.006, jumpPenalty: 0.012, camKick: 0.0020, gunKick: 0.08, sprayStep: 0.004 },
  sheriff:    { id: 'sheriff',    slot: 1, team: 'BOTH', name: 'Sheriff Revolver', dmg: 78,  mag: 6,  ammo: 6,  maxRes: 24,  reserve: 24,  clipCost: 50,  reloadTime: 2.4, freq: 185, flashZ: -0.26, auto: false, rate: 0.34, penetration: 0.75, spread: 0.002, movePenalty: 0.018, jumpPenalty: 0.030, camKick: 0.0080, gunKick: 0.20, sprayStep: 0.015 },

  // === 2. SHOTGUNS (Slot 0 u hráče = klávesa [1]) ===
  m3:         { id: 'm3',         slot: 0, team: 'BOTH', name: 'M3 Super 90',      dmg: 22,  pellets: 8,  mag: 8,  ammo: 8,  maxRes: 32,  reserve: 32,  clipCost: 65,  reloadTime: 2.8, freq: 105, flashZ: -0.58, auto: false, rate: 0.85, penetration: 0,    spread: 0.055, movePenalty: 0.010, jumpPenalty: 0.020, camKick: 0.009, gunKick: 0.22, sprayStep: 0.01 },
  xm1014:     { id: 'xm1014',     slot: 0, team: 'BOTH', name: 'XM1014 Auto',      dmg: 18,  pellets: 7,  mag: 7,  ammo: 7,  maxRes: 32,  reserve: 32,  clipCost: 65,  reloadTime: 2.7, freq: 115, flashZ: -0.56, auto: true,  rate: 0.26, penetration: 0,    spread: 0.060, movePenalty: 0.012, jumpPenalty: 0.022, camKick: 0.007, gunKick: 0.18, sprayStep: 0.01 },
  supershot:  { id: 'supershot',  slot: 0, team: 'BOTH', name: 'Super Shotgun',    dmg: 24,  pellets: 14, mag: 2,  ammo: 2,  maxRes: 24,  reserve: 24,  clipCost: 80,  reloadTime: 2.2, freq: 75,  flashZ: -0.50, auto: false, rate: 0.40, penetration: 0.30, spread: 0.085, movePenalty: 0.010, jumpPenalty: 0.018, camKick: 0.014, gunKick: 0.28, sprayStep: 0.01 },

  // === 3. SMG / SAMOPALY (Slot 0 u hráče = klávesa [1]) ===
  tmp:        { id: 'tmp',        slot: 0, team: 'CT',   name: 'Steyr TMP',        dmg: 24,  mag: 30, ammo: 30, maxRes: 120, reserve: 120, clipCost: 50,  reloadTime: 2.1, freq: 230, flashZ: -0.38, auto: true,  rate: 0.068, penetration: 0,   spread: 0.008, movePenalty: 0.003, jumpPenalty: 0.012, camKick: 0.0014, gunKick: 0.04, sprayStep: 0.0022 },
  mac10:      { id: 'mac10',      slot: 0, team: 'T',    name: 'INGRAM MAC-10',    dmg: 26,  mag: 30, ammo: 30, maxRes: 100, reserve: 100, clipCost: 50,  reloadTime: 2.2, freq: 215, flashZ: -0.28, auto: true,  rate: 0.065, penetration: 0,   spread: 0.011, movePenalty: 0.004, jumpPenalty: 0.015, camKick: 0.0018, gunKick: 0.055, sprayStep: 0.003 },
  mp5:        { id: 'mp5',        slot: 0, team: 'BOTH', name: 'MP5 Navy',         dmg: 28,  mag: 30, ammo: 30, maxRes: 120, reserve: 120, clipCost: 60,  reloadTime: 2.3, freq: 195, flashZ: -0.40, auto: true,  rate: 0.078, penetration: 0,   spread: 0.007, movePenalty: 0.003, jumpPenalty: 0.014, camKick: 0.0018, gunKick: 0.05, sprayStep: 0.0025 },
  ump45:      { id: 'ump45',      slot: 0, team: 'BOTH', name: 'UMP-45',           dmg: 34,  mag: 25, ammo: 25, maxRes: 100, reserve: 100, clipCost: 60,  reloadTime: 2.4, freq: 175, flashZ: -0.42, auto: true,  rate: 0.098, penetration: 0.35, spread: 0.006, movePenalty: 0.004, jumpPenalty: 0.015, camKick: 0.0022, gunKick: 0.065, sprayStep: 0.003 },
  p90:        { id: 'p90',        slot: 0, team: 'BOTH', name: 'FN P90',           dmg: 27,  mag: 50, ammo: 50, maxRes: 100, reserve: 100, clipCost: 75,  reloadTime: 2.6, freq: 210, flashZ: -0.36, auto: true,  rate: 0.066, penetration: 0.40, spread: 0.008, movePenalty: 0.003, jumpPenalty: 0.014, camKick: 0.0018, gunKick: 0.05, sprayStep: 0.0025 },

  // === 4. ASSAULT & SNIPER RIFLES (Slot 0 u hráče = klávesa [1]) ===
  famas:      { id: 'famas',      slot: 0, team: 'CT',   name: 'FAMAS',            dmg: 36,  mag: 25, ammo: 25, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 170, flashZ: -0.38, auto: true,  rate: 0.088, penetration: 0.45, spread: 0.005, movePenalty: 0.016, jumpPenalty: 0.028, camKick: 0.0028, gunKick: 0.08, sprayStep: 0.0045 },
  galil:      { id: 'galil',      slot: 0, team: 'T',    name: 'Galil',            dmg: 38,  mag: 35, ammo: 35, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 150, flashZ: -0.56, auto: true,  rate: 0.088, penetration: 0.45, spread: 0.005, movePenalty: 0.014, jumpPenalty: 0.025, camKick: 0.0026, gunKick: 0.08, sprayStep: 0.0042 },
  ak47:       { id: 'ak47',       slot: 0, team: 'T',    name: 'AK-47',            dmg: 48,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 80,  reloadTime: 2.4, freq: 135, flashZ: -0.62, auto: true,  rate: 0.100, penetration: 0.60, spread: 0.004, movePenalty: 0.022, jumpPenalty: 0.032, camKick: 0.0040, gunKick: 0.11, sprayStep: 0.0065 },
  m4a1:       { id: 'm4a1',       slot: 0, team: 'CT',   name: 'M4A1 Carbine',     dmg: 40,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 160, flashZ: -0.72, auto: true,  rate: 0.090, penetration: 0.50, spread: 0.004, movePenalty: 0.016, jumpPenalty: 0.028, camKick: 0.0025, gunKick: 0.075, sprayStep: 0.0042 },
  aug:        { id: 'aug',        slot: 0, team: 'CT',   name: 'Steyr AUG',        dmg: 42,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 70,  reloadTime: 2.5, freq: 155, flashZ: -0.52, auto: true,  rate: 0.092, penetration: 0.55, spread: 0.003, movePenalty: 0.015, jumpPenalty: 0.026, camKick: 0.0025, gunKick: 0.075, sprayStep: 0.004, zoomFov: 42 },
  sg552:      { id: 'sg552',      slot: 0, team: 'T',    name: 'Krieg SG-552',     dmg: 44,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 70,  reloadTime: 2.5, freq: 145, flashZ: -0.54, auto: true,  rate: 0.094, penetration: 0.58, spread: 0.003, movePenalty: 0.016, jumpPenalty: 0.028, camKick: 0.0028, gunKick: 0.08, sprayStep: 0.0045, zoomFov: 42 },
  scout:      { id: 'scout',      slot: 0, team: 'BOTH', name: 'Steyr Scout',      dmg: 82,  mag: 10, ammo: 10, maxRes: 60,  reserve: 60,  clipCost: 80,  reloadTime: 2.3, freq: 120, flashZ: -0.76, auto: false, rate: 1.15,  penetration: 0.70, spread: 0.001, movePenalty: 0.008, jumpPenalty: 0.012, camKick: 0.0060, gunKick: 0.14, sprayStep: 0.01, zoomFov: 26 },
  awp:        { id: 'awp',        slot: 0, team: 'BOTH', name: 'AWP Sniper',       dmg: 150, mag: 10, ammo: 10, maxRes: 30,  reserve: 30,  clipCost: 125, reloadTime: 3.0, freq: 95,  flashZ: -0.88, auto: false, rate: 1.45,  penetration: 0.80, spread: 0.001, movePenalty: 0.045, jumpPenalty: 0.060, camKick: 0.0100, gunKick: 0.22, sprayStep: 0.015, zoomFov: 20 },
  crossbow:   { id: 'crossbow',   slot: 0, team: 'BOTH', name: 'HL Crossbow',      dmg: 115, mag: 5,  ammo: 5,  maxRes: 25,  reserve: 25,  clipCost: 90,  reloadTime: 2.2, freq: 310, flashZ: -0.60, auto: false, rate: 0.90,  penetration: 0.65, spread: 0.001, movePenalty: 0.005, jumpPenalty: 0.010, camKick: 0.0030, gunKick: 0.09, sprayStep: 0.005, zoomFov: 28, special: 'bolt' },
  tempora:    { id: 'tempora',    slot: 0, team: 'BOTH', name: 'Tempora X-1',      dmg: 46,  mag: 24, ammo: 24, maxRes: 96,  reserve: 96,  clipCost: 100, reloadTime: 2.2, freq: 290, flashZ: -0.62, auto: true,  rate: 0.11,  penetration: 0.60, spread: 0.002, movePenalty: 0.006, jumpPenalty: 0.010, camKick: 0.0020, gunKick: 0.06, sprayStep: 0.003, special: 'chrono' },

  // === 5. HEAVY & SCI-FI WEAPONS (Slot 0 u hráče = klávesa [1]) ===
  m249:       { id: 'm249',       slot: 0, team: 'BOTH', name: 'M249 Para',        dmg: 40,  mag: 100, ammo: 100, maxRes: 200, reserve: 200, clipCost: 120, reloadTime: 3.6, freq: 130, flashZ: -0.68, auto: true, rate: 0.085, penetration: 0.65, spread: 0.009, movePenalty: 0.025, jumpPenalty: 0.040, camKick: 0.0035, gunKick: 0.09, sprayStep: 0.005 },
  autosniper: { id: 'autosniper', slot: 0, team: 'BOTH', name: 'G3SG1 Auto-Sniper',dmg: 75,  mag: 20,  ammo: 20,  maxRes: 60,  reserve: 60,  clipCost: 120, reloadTime: 2.8, freq: 110, flashZ: -0.78, auto: true, rate: 0.25,  penetration: 0.75, spread: 0.002, movePenalty: 0.030, jumpPenalty: 0.045, camKick: 0.0065, gunKick: 0.15, sprayStep: 0.008, zoomFov: 24 },
  minigun:    { id: 'minigun',    slot: 0, team: 'BOTH', name: 'Vulcan Minigun',   dmg: 32,  mag: 200, ammo: 200, maxRes: 400, reserve: 400, clipCost: 150, reloadTime: 3.8, freq: 140, flashZ: -0.74, auto: true, rate: 0.048, penetration: 0.55, spread: 0.014, movePenalty: 0.020, jumpPenalty: 0.035, camKick: 0.0022, gunKick: 0.05, sprayStep: 0.002, special: 'spinup' },
  rpg7:       { id: 'rpg7',       slot: 0, team: 'BOTH', name: 'RPG-7 Raketomet',  dmg: 220, mag: 1,   ammo: 1,   maxRes: 4,   reserve: 4,   clipCost: 250, reloadTime: 2.6, freq: 65,  flashZ: -0.85, auto: false, rate: 1.20, penetration: 0,    spread: 0.002, movePenalty: 0.010, jumpPenalty: 0.020, camKick: 0.0150, gunKick: 0.30, sprayStep: 0.01, special: 'rpg' },
  bfg9000:    { id: 'bfg9000',    slot: 0, team: 'BOTH', name: 'BFG 9000',         dmg: 300, mag: 1,   ammo: 1,   maxRes: 3,   reserve: 3,   clipCost: 400, reloadTime: 3.0, freq: 50,  flashZ: -0.75, auto: false, rate: 1.60, penetration: 0,    spread: 0.001, movePenalty: 0.005, jumpPenalty: 0.010, camKick: 0.0180, gunKick: 0.32, sprayStep: 0.01, special: 'bfg' },

  // === SLOT 2: MELEE & VRHACÍ ZBRANĚ (Klávesa [3]) ===
  knife:      { id: 'knife',      slot: 2, team: 'BOTH', name: 'Taktický nůž',     dmg: 85,  range: 3.5, mag: 1, ammo: 1, freq: 400, flashZ: 0, auto: false, rate: 0.45, penetration: 0, spread: 0 },
  crowbar:    { id: 'crowbar',    slot: 2, team: 'BOTH', name: 'HL Crowbar',       dmg: 95,  range: 3.8, mag: 1, ammo: 1, freq: 520, flashZ: 0, auto: false, rate: 0.32, penetration: 0, spread: 0, special: 'crowbar' },
  gauntlet:   { id: 'gauntlet',   slot: 2, team: 'BOTH', name: 'Quake Gauntlet',   dmg: 45,  range: 3.6, mag: 1, ammo: 1, freq: 340, flashZ: 0, auto: true,  rate: 0.14, penetration: 0, spread: 0, special: 'gauntlet' },
  linkedsword:{ id: 'linkedsword',slot: 2, team: 'BOTH', name: 'Linked Sword',     dmg: 110, range: 4.2, mag: 1, ammo: 1, freq: 460, flashZ: 0, auto: false, rate: 0.42, penetration: 0, spread: 0, special: 'lunge' },
  katana:     { id: 'katana',     slot: 2, team: 'BOTH', name: 'Cyber Katana',     dmg: 135, range: 4.5, mag: 1, ammo: 1, freq: 490, flashZ: 0, auto: false, rate: 0.38, penetration: 0, spread: 0, special: 'dash' },
  crucible:   { id: 'crucible',   slot: 2, team: 'BOTH', name: 'Crucible Blade',   dmg: 500, range: 4.8, mag: 1, ammo: 1, freq: 120, flashZ: 0, auto: false, rate: 0.55, penetration: 0, spread: 0, special: 'crucible' },
  kunai:      { id: 'kunai',      slot: 2, team: 'BOTH', name: 'Jett Kunai (5x)',  dmg: 65,  range: 80,  mag: 5, ammo: 5, freq: 620, flashZ: 0, auto: false, rate: 0.22, penetration: 0, spread: 0, special: 'kunai' },

  // === SLOT 3: GRANÁTY (Klávesa [4]) ===
  grenade:    { id: 'grenade',    slot: 3, team: 'BOTH', name: 'HE Granát',        dmg: 140, mag: 1, ammo: 0, freq: 180, flashZ: 0, auto: false, rate: 0.80 },
  flash:      { id: 'flash',      slot: 3, team: 'BOTH', name: 'Flashbang',        dmg: 0,   mag: 2, ammo: 0, freq: 260, flashZ: 0, auto: false, rate: 0.80 },
  smoke:      { id: 'smoke',      slot: 3, team: 'BOTH', name: 'Smoke Granát',     dmg: 0,   mag: 1, ammo: 0, freq: 200, flashZ: 0, auto: false, rate: 0.80 },
  molotov:    { id: 'molotov',    slot: 3, team: 'BOTH', name: 'Molotov',          dmg: 25,  mag: 1, ammo: 0, freq: 150, flashZ: 0, auto: false, rate: 0.80 },
  shockwave:  { id: 'shockwave',  slot: 3, team: 'BOTH', name: 'Shockwave Granát', dmg: 0,   mag: 1, ammo: 0, freq: 320, flashZ: 0, auto: false, rate: 0.80 },
  sonar:      { id: 'sonar',      slot: 3, team: 'BOTH', name: 'Sonar Echo-Ping',  dmg: 0,   mag: 1, ammo: 0, freq: 440, flashZ: 0, auto: false, rate: 0.80 },
  zerog:      { id: 'zerog',      slot: 3, team: 'BOTH', name: 'Zero-G Granát',    dmg: 0,   mag: 1, ammo: 0, freq: 280, flashZ: 0, auto: false, rate: 0.80 },

  // === SLOT 4: C4 TRHAVINA (Klávesa [5]) ===
  c4:         { id: 'c4',         slot: 4, team: 'T',    name: 'C4 Trhavina',      dmg: 0,   mag: 1, ammo: 1, freq: 0,   flashZ: 0, auto: false, rate: 0.50 }
};

const WEAPON_PRICES = {
  // Pistols
  usp: 500, glock: 400, p228: 600, deagle: 700, fiveseven: 750, elites: 800, sheriff: 850,
  // Shotguns
  m3: 1700, xm1014: 3000, supershot: 2800,
  // SMG
  tmp: 1250, mac10: 1400, mp5: 1500, ump45: 1700, p90: 2350,
  // Rifles & Snipers
  famas: 2250, galil: 2000, ak47: 2500, m4a1: 3100, aug: 3500, sg552: 3500,
  scout: 2750, awp: 4750, crossbow: 3600, tempora: 5200,
  // Heavy & Sci-Fi
  m249: 5750, autosniper: 5000, minigun: 6200, rpg7: 6500, bfg9000: 8500,
  // Melee & Vrhací
  crowbar: 600, gauntlet: 1200, linkedsword: 1500, katana: 2200, crucible: 3200, kunai: 2600,
  // Granáty
  flash: 200, grenade: 300, smoke: 300, molotov: 500, shockwave: 450, sonar: 600, zerog: 700
};

const ShopSystem = {
  subMenu: 'main', // 'main' | '1' | '2' | '3' | '4' | '5' | '8' | '8A' | '8S' | '8D'

  canPurchase() {
    return typeof RoundManager === 'undefined' || RoundManager.canBuy();
  },

  notify(msg, color = '#10b981') {
    if (typeof MenuManager !== 'undefined' && MenuManager.showToast) {
      MenuManager.showToast(msg, color);
    }
  },

  buyAmmo(slotIdx) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const w = p.inventory.at(slotIdx);
    if (!w || w.id === 'kunai') return;
    let boughtAny = false;
    while (w.reserve < w.maxRes && p.money >= w.clipCost) {
      p.money -= w.clipCost;
      w.reserve = Math.min(w.maxRes, w.reserve + w.mag);
      boughtAny = true;
    }
    if (boughtAny) {
      AudioEngine.playBuy();
      p.updateHud();
      this.notify(`Munice doplněna (${w.name})`, '#facc15');
    }
  },

  buyWeapon(key, closeAfter = true) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const w = p.weapons[key];
    const price = WEAPON_PRICES[key];
    const team = p.ctx.getPlayerTeam();
    if (!w || (w.team !== 'BOTH' && w.team !== team) || p.money < price) {
      AudioEngine.playBeep(220);
      return;
    }

    if (w.slot === 3) {
      if (w.ammo >= w.mag) return;
      p.money -= price;
      w.ammo++;
      AudioEngine.playBuy();
      p.updateHud();
      this.notify(`Zakoupeno: ${w.name}`, '#10b981');
      if (closeAfter) this.toggleMenu(false);
    } else {
      p.money -= price;
      w.ammo = w.mag;
      if (w.maxRes) w.reserve = w.maxRes;
      p.inventory[w.slot] = w;
      p.equipSlot(w.slot);
      AudioEngine.playBuy();
      if (closeAfter) this.toggleMenu(false);
    }
  },

  buyKevlar(withHelmet = true) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const cost = withHelmet ? 1000 : 650;
    if (p.money < cost) { AudioEngine.playBeep(220); return; }
    if (p.armor >= 100 && (!withHelmet || p.hasHelmet)) return;

    p.money -= cost;
    p.armor = 100;
    if (withHelmet) p.hasHelmet = true;
    AudioEngine.playBuy();
    p.updateHud();
    this.toggleMenu(false);
  },

  buyEquipment(eqId) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const g = typeof GadgetSystem !== 'undefined' ? GadgetSystem : null;

    if (eqId === 'nvg') {
      if (p.money < 1250 || (g && g.hasNightVision)) return;
      p.money -= 1250;
      if (g) g.hasNightVision = true;
      this.notify('Night Vision zakoupeno! Zapni klávesou [N]', '#10b981');
    } else if (eqId === 'medkit') {
      if (p.money < 500 || (g && g.medkitBoughtThisRound)) {
        this.notify('Medkit lze koupit jen 1× za kolo!', '#ef4444');
        AudioEngine.playBeep(220);
        return;
      }
      p.money -= 500;
      if (g) {
        g.medkitBoughtThisRound = true;
        g.hasMedkit = true;
      }
      this.notify('Medkit připraven! Použij klávesou [H] (+25 HP)', '#10b981');
    } else if (eqId === 'speedboots') {
      if (p.money < 1400 || (g && g.hasSpeedBoots)) return;
      p.money -= 1400;
      if (g) g.hasSpeedBoots = true;
      this.notify('Speed Boots nasazeny (+15 % rychlost běhu)!', '#38bdf8');
    } else if (eqId === 'gravitycoil') {
      if (p.money < 1600 || (g && g.hasGravityCoil)) return;
      p.money -= 1600;
      if (g) g.hasGravityCoil = true;
      this.notify('Gravity Coil aktivní (Poloviční gravitace)!', '#a855f7');
    } else if (eqId === 'claymore') {
      if (p.money < 900 || (g && g.claymoreCount >= 2)) return;
      p.money -= 900;
      if (g) g.claymoreCount++;
      this.notify('Claymore mina připravena! Polož klávesou [V]', '#f59e0b');
    } else if (eqId === 'drone') {
      if (p.money < 1800 || (g && g.hasDrone)) return;
      p.money -= 1800;
      if (g) g.hasDrone = true;
      this.notify('FPV Kamikaze Dron připraven! Vypusť klávesou [F]', '#38bdf8');
    } else {
      return;
    }

    AudioEngine.playBuy();
    p.updateHud();
    this.toggleMenu(false);
  },

  handleKey(code) {
    // Převod horních čísel (Digit0-9) i Numpadu (Numpad0-9) na číslo 0..9
    let digit = null;
    if (code.startsWith('Digit')) digit = parseInt(code.replace('Digit', ''), 10);
    else if (code.startsWith('Numpad') && code.length === 7) digit = parseInt(code.replace('Numpad', ''), 10);

    if (code === 'Backspace' || digit === 0) {
      if (this.subMenu === '8A' || this.subMenu === '8S' || this.subMenu === '8D') {
        this.openSub('8');
      } else if (this.subMenu !== 'main') {
        this.openSub('main');
      } else {
        this.toggleMenu(false);
      }
      return;
    }

    // Hlavní rozcestník [1] až [8]
    if (this.subMenu === 'main') {
      if (digit >= 1 && digit <= 5) this.openSub(String(digit));
      else if (digit === 6) { this.buyAmmo(0); this.toggleMenu(false); }
      else if (digit === 7) { this.buyAmmo(1); this.toggleMenu(false); }
      else if (digit === 8) this.openSub('8');
      return;
    }

    // V kategorii [8] Equipment lze přepnout podsekce klávesami A, S, D
    if (this.subMenu === '8') {
      if (code === 'KeyA') { this.openSub('8A'); return; }
      if (code === 'KeyS') { this.openSub('8S'); return; }
      if (code === 'KeyD') { this.openSub('8D'); return; }
    }

    // Nákup konkrétní položky v podmenu číslem 1..9 (a 0 pro Tempora X-1 v kategorii 4)
    const items = this.getSubItems(this.subMenu);
    const chosen = items.find(it => it.key === digit);
    if (chosen) chosen.action();
  },

  openSub(sub) {
    this.subMenu = sub;
    this.renderMenu();
  },

  getSubItems(sub) {
    const team = PlayerController.ctx.getPlayerTeam();
    const filterTeam = (arr) => arr.filter(it => !it.team || it.team === 'BOTH' || it.team === team);

    if (sub === '1') {
      return filterTeam([
        { key: 1, label: '[1] USP .45 Tactical - $500', team: 'CT', action: () => this.buyWeapon('usp') },
        { key: 2, label: '[2] Glock 18 - $400', team: 'T', action: () => this.buyWeapon('glock') },
        { key: 3, label: '[3] P228 Compact - $600', action: () => this.buyWeapon('p228') },
        { key: 4, label: '[4] Desert Eagle .50 - $700', action: () => this.buyWeapon('deagle') },
        { key: 5, label: '[5] Five-SeveN - $750', team: 'CT', action: () => this.buyWeapon('fiveseven') },
        { key: 6, label: '[6] Dual Elites - $800', team: 'T', action: () => this.buyWeapon('elites') },
        { key: 7, label: '[7] Sheriff Revolver - $850', action: () => this.buyWeapon('sheriff') }
      ]);
    }
    if (sub === '2') {
      return [
        { key: 1, label: '[1] M3 Super 90 (8 broků) - $1700', action: () => this.buyWeapon('m3') },
        { key: 2, label: '[2] XM1014 Auto-Shotgun - $3000', action: () => this.buyWeapon('xm1014') },
        { key: 3, label: '[3] Super Shotgun (14 broků) - $2800', action: () => this.buyWeapon('supershot') }
      ];
    }
    if (sub === '3') {
      return filterTeam([
        { key: 1, label: '[1] Steyr TMP - $1250', team: 'CT', action: () => this.buyWeapon('tmp') },
        { key: 2, label: '[2] INGRAM MAC-10 - $1400', team: 'T', action: () => this.buyWeapon('mac10') },
        { key: 3, label: '[3] MP5 Navy - $1500', action: () => this.buyWeapon('mp5') },
        { key: 4, label: '[4] UMP-45 - $1700', action: () => this.buyWeapon('ump45') },
        { key: 5, label: '[5] FN P90 (50 nábojů) - $2350', action: () => this.buyWeapon('p90') }
      ]);
    }
    if (sub === '4') {
      return filterTeam([
        { key: 1, label: '[1] FAMAS - $2250', team: 'CT', action: () => this.buyWeapon('famas') },
        { key: 2, label: '[2] Galil - $2000', team: 'T', action: () => this.buyWeapon('galil') },
        { key: 3, label: '[3] AK-47 - $2500', team: 'T', action: () => this.buyWeapon('ak47') },
        { key: 4, label: '[4] M4A1 Carbine - $3100', team: 'CT', action: () => this.buyWeapon('m4a1') },
        { key: 5, label: '[5] Steyr AUG (Zoom) - $3500', team: 'CT', action: () => this.buyWeapon('aug') },
        { key: 6, label: '[6] Krieg SG-552 (Zoom) - $3500', team: 'T', action: () => this.buyWeapon('sg552') },
        { key: 7, label: '[7] Steyr Scout (Zoom) - $2750', action: () => this.buyWeapon('scout') },
        { key: 8, label: '[8] AWP Sniper (Zoom) - $4750', action: () => this.buyWeapon('awp') },
        { key: 9, label: '[9] HL Crossbow (Optika) - $3600', action: () => this.buyWeapon('crossbow') },
        { key: 0, label: '[0] Tempora X-1 (Time Recall) - $5200', action: () => this.buyWeapon('tempora') }
      ]);
    }
    if (sub === '5') {
      return [
        { key: 1, label: '[1] M249 Para (100 nábojů) - $5750', action: () => this.buyWeapon('m249') },
        { key: 2, label: '[2] G3SG1 Auto-Sniper - $5000', action: () => this.buyWeapon('autosniper') },
        { key: 3, label: '[3] Vulcan Minigun (200 nábojů) - $6200', action: () => this.buyWeapon('minigun') },
        { key: 4, label: '[4] RPG-7 Raketomet - $6500', action: () => this.buyWeapon('rpg7') },
        { key: 5, label: '[5] BFG 9000 (Plazma + Blesky) - $8500', action: () => this.buyWeapon('bfg9000') }
      ];
    }
    if (sub === '8') {
      return filterTeam([
        { key: 1, label: '[1] Kevlar Vest (Bez helmy) - $650', action: () => this.buyKevlar(false) },
        { key: 2, label: '[2] Kevlar + Helmet - $1000', action: () => this.buyKevlar(true) },
        { key: 3, label: '[3] Flashbang - $200', action: () => this.buyWeapon('flash', false) },
        { key: 4, label: '[4] HE Grenade - $300', action: () => this.buyWeapon('grenade', false) },
        { key: 5, label: '[5] Smoke Grenade - $300', action: () => this.buyWeapon('smoke', false) },
        { key: 6, label: '[6] Defuse Kit - $400', team: 'CT', action: () => { if (window.buyDefuse) window.buyDefuse(); } },
        { key: 7, label: '[7] Night Vision [N] - $1250', action: () => this.buyEquipment('nvg') },
        { key: 8, label: '[8] Medkit (+25 HP, max 1/kolo) [H] - $500', action: () => this.buyEquipment('medkit') },
        { key: 9, label: '[9] Molotov / Incendiary - $500', action: () => this.buyWeapon('molotov', false) }
      ]);
    }
    if (sub === '8A') {
      return [
        { key: 1, label: '[1] Shockwave Grenade (Odhoz) - $450', action: () => this.buyWeapon('shockwave', false) },
        { key: 2, label: '[2] Sonar Pulse (2,5m Skener) - $600', action: () => this.buyWeapon('sonar', false) },
        { key: 3, label: '[3] Zero-G Grenade (Beztíže) - $700', action: () => this.buyWeapon('zerog', false) }
      ];
    }
    if (sub === '8S') {
      return [
        { key: 1, label: '[1] HL Crowbar (Páčidlo) - $600', action: () => this.buyWeapon('crowbar') },
        { key: 2, label: '[2] Quake Gauntlet (Rotační čepel) - $1200', action: () => this.buyWeapon('gauntlet') },
        { key: 3, label: '[3] Linked Sword (Pravé = Lunge) - $1500', action: () => this.buyWeapon('linkedsword') },
        { key: 4, label: '[4] Cyber Katana (Pravé = Dash) - $2200', action: () => this.buyWeapon('katana') },
        { key: 5, label: '[5] Crucible Blade (1-Hit Kill) - $3200', action: () => this.buyWeapon('crucible') },
        { key: 6, label: '[6] Jett Kunai (5 vrhacích nožů) - $2600', action: () => this.buyWeapon('kunai') }
      ];
    }
    if (sub === '8D') {
      return [
        { key: 1, label: '[1] Speed Boots (+15 % Rychlost) - $1400', action: () => this.buyEquipment('speedboots') },
        { key: 2, label: '[2] Gravity Coil (0.5x Gravitace) - $1600', action: () => this.buyEquipment('gravitycoil') },
        { key: 3, label: '[3] Claymore Laser Mina [V] - $900', action: () => this.buyEquipment('claymore') },
        { key: 4, label: '[4] FPV Kamikaze Dron [F] - $1800', action: () => this.buyEquipment('drone') }
      ];
    }
    return [];
  },

  renderMenu() {
    const menu = document.getElementById('buyMenu');
    const team = PlayerController.ctx.getPlayerTeam();
    menu.style.width = '410px';

    if (this.subMenu === 'main') {
      menu.innerHTML = `
        <h2>NÁKUPNÍ MENU (${team}) — PENÍZE: $${PlayerController.money}</h2>
        <div class="buy-item" onclick="ShopSystem.openSub('1')"><b>[1]</b> Pistols (Sekundární zbraně)</div>
        <div class="buy-item" onclick="ShopSystem.openSub('2')"><b>[2]</b> Shotguns (Brokovnice)</div>
        <div class="buy-item" onclick="ShopSystem.openSub('3')"><b>[3]</b> SMG (Samopaly)</div>
        <div class="buy-item" onclick="ShopSystem.openSub('4')"><b>[4]</b> Assault & Sniper Rifles</div>
        <div class="buy-item" onclick="ShopSystem.openSub('5')"><b>[5]</b> Heavy & Sci-Fi (Kulomety, RPG, BFG)</div>
        <div class="buy-item" onclick="ShopSystem.buyAmmo(0); ShopSystem.toggleMenu(false);" style="border-color:#f59e0b; color:#fef08a;"><b>[6]</b> Primary Ammo (Plné zásobníky)</div>
        <div class="buy-item" onclick="ShopSystem.buyAmmo(1); ShopSystem.toggleMenu(false);" style="border-color:#f59e0b; color:#fef08a;"><b>[7]</b> Secondary Ammo (Pistole)</div>
        <div class="buy-item" onclick="ShopSystem.openSub('8')" style="border-color:#10b981; color:#34d399;"><b>[8]</b> Equipment, Granáty, Melee & Drony</div>
        <p style="font-size:11px; color:#94a3b8; margin-top:8px;">Ovládání: Myš nebo čísla 1–8 (i Numpad) | [B] = Zavřít</p>
      `;
      return;
    }

    const titles = {
      '1': '1. PISTOLS (SEKUNDÁRNÍ)',
      '2': '2. SHOTGUNS (BROKOVNICE)',
      '3': '3. SMG (SAMOPALY)',
      '4': '4. ASSAULT & SNIPER RIFLES',
      '5': '5. HEAVY & SCI-FI WEAPONS',
      '8': '8. EQUIPMENT & GRANÁTY',
      '8A': '8A. SPECIÁLNÍ GRANÁTY (1–3)',
      '8S': '8S. MELEE & VRHACÍ ZBRANĚ (1–6)',
      '8D': '8D. TAKTICKÉ GADGETY & DRONY (1–4)'
    };

    const items = this.getSubItems(this.subMenu);
    let html = `<h2>${titles[this.subMenu] || 'OBCHOD'} ($${PlayerController.money})</h2><div style="max-height:330px; overflow-y:auto;">`;
    items.forEach((it, i) => {
      html += `<div class="buy-item" id="subBuyBtn_${i}">${it.label}</div>`;
    });

    if (this.subMenu === '8') {
      html += `
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin-top:8px;">
          <div class="buy-item" onclick="ShopSystem.openSub('8A')" style="text-align:center; border-color:#38bdf8; color:#38bdf8; font-weight:bold;">[A] Spec. Granáty</div>
          <div class="buy-item" onclick="ShopSystem.openSub('8S')" style="text-align:center; border-color:#a855f7; color:#c084fc; font-weight:bold;">[S] Melee / Katana</div>
          <div class="buy-item" onclick="ShopSystem.openSub('8D')" style="text-align:center; border-color:#f59e0b; color:#facc15; font-weight:bold;">[D] Dron & Gadgety</div>
        </div>
      `;
    }

    html += `<div class="buy-item" onclick="ShopSystem.handleKey('Backspace')" style="margin-top:8px; border-color:#64748b; color:#94a3b8; text-align:center;"><b>[0 / Backspace]</b> ← Zpět</div>`;
    html += `</div>`;
    menu.innerHTML = html;

    items.forEach((it, i) => {
      const el = document.getElementById(`subBuyBtn_${i}`);
      if (el) el.onclick = it.action;
    });
  },

  toggleMenu(forceState) {
    const menu = document.getElementById('buyMenu');
    const show = forceState !== undefined ? forceState : menu.style.display !== 'block';
    if (show && !this.canPurchase()) {
      AudioEngine.playBeep(260);
      return;
    }
    if (show) {
      this.subMenu = 'main';
      this.renderMenu();
    }
    menu.style.display = show ? 'block' : 'none';
    if (show) {
      PlayerController.setZoom(false);
      if (document.pointerLockElement === document.body) document.exitPointerLock();
    } else if (!TouchControls?.isEnabled) {
      document.body.requestPointerLock();
    }
  }
};

window.buyWeapon = (key) => ShopSystem.buyWeapon(key);
window.buyKevlar = () => ShopSystem.buyKevlar(true);