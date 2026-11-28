// [VRSTVA 2 - OBCHOD & ZBRANĚ] shop.js - Databáze parametrů zbraní, ceny a nákupní menu [B]

const WEAPON_DB = {
  // Pistole (Slot 1)
  usp:     { id: 'usp',     slot: 1, team: 'CT',   name: 'USP .45',      dmg: 34,  mag: 12, ammo: 12, maxRes: 48,  reserve: 24,  clipCost: 25,  reloadTime: 2.0, freq: 240, flashZ: -0.28, auto: false, rate: 0.17, penetration: 0,    spread: 0.005, movePenalty: 0.004, jumpPenalty: 0.005, camKick: 0.0015, gunKick: 0.07, sprayStep: 0.003 },
  glock:   { id: 'glock',   slot: 1, team: 'T',    name: 'Glock 18',     dmg: 28,  mag: 20, ammo: 20, maxRes: 120, reserve: 40,  clipCost: 20,  reloadTime: 2.0, freq: 260, flashZ: -0.14, auto: false, rate: 0.14, penetration: 0,    spread: 0.006, movePenalty: 0.004, jumpPenalty: 0.005, camKick: 0.0012, gunKick: 0.06, sprayStep: 0.002 },
  deagle:  { id: 'deagle',  slot: 1, team: 'BOTH', name: 'Desert Eagle', dmg: 65,  mag: 7,  ammo: 7,  maxRes: 35,  reserve: 35,  clipCost: 40,  reloadTime: 2.2, freq: 220, flashZ: -0.22, auto: false, rate: 0.25, penetration: 0.55, spread: 0.003, movePenalty: 0.014, jumpPenalty: 0.025, camKick: 0.0060, gunKick: 0.16, sprayStep: 0.012 },

  // Samopaly (Slot 0)
  mp5:     { id: 'mp5',     slot: 0, team: 'BOTH', name: 'MP5 Navy',     dmg: 28,  mag: 30, ammo: 30, maxRes: 120, reserve: 120, clipCost: 60,  reloadTime: 2.3, freq: 195, flashZ: -0.40, auto: true,  rate: 0.078, penetration: 0,   spread: 0.007, movePenalty: 0.003, jumpPenalty: 0.014, camKick: 0.0018, gunKick: 0.05, sprayStep: 0.0025 },

  // Útočné pušky (Slot 0)
  famas:   { id: 'famas',   slot: 0, team: 'CT',   name: 'FAMAS',        dmg: 36,  mag: 25, ammo: 25, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 170, flashZ: -0.38, auto: true,  rate: 0.088, penetration: 0.45, spread: 0.005, movePenalty: 0.016, jumpPenalty: 0.028, camKick: 0.0028, gunKick: 0.08, sprayStep: 0.0045 },
  galil:   { id: 'galil',   slot: 0, team: 'T',    name: 'Galil',        dmg: 38,  mag: 35, ammo: 35, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 150, flashZ: -0.56, auto: true,  rate: 0.088, penetration: 0.45, spread: 0.005, movePenalty: 0.014, jumpPenalty: 0.025, camKick: 0.0026, gunKick: 0.08, sprayStep: 0.0042 },
  m4a1:    { id: 'm4a1',    slot: 0, team: 'CT',   name: 'M4A1 Carbine', dmg: 40,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 60,  reloadTime: 2.4, freq: 160, flashZ: -0.72, auto: true,  rate: 0.090, penetration: 0.50, spread: 0.004, movePenalty: 0.016, jumpPenalty: 0.028, camKick: 0.0025, gunKick: 0.075, sprayStep: 0.0042 },
  ak47:    { id: 'ak47',    slot: 0, team: 'T',    name: 'AK-47',        dmg: 48,  mag: 30, ammo: 30, maxRes: 90,  reserve: 90,  clipCost: 80,  reloadTime: 2.4, freq: 135, flashZ: -0.62, auto: true,  rate: 0.100, penetration: 0.60, spread: 0.004, movePenalty: 0.022, jumpPenalty: 0.032, camKick: 0.0040, gunKick: 0.11, sprayStep: 0.0065 },
  awp:     { id: 'awp',     slot: 0, team: 'BOTH', name: 'AWP Sniper',   dmg: 150, mag: 10, ammo: 10, maxRes: 30,  reserve: 30,  clipCost: 125, reloadTime: 3.0, freq: 95,  flashZ: -0.88, auto: false, rate: 1.45,  penetration: 0.80, spread: 0.001, movePenalty: 0.045, jumpPenalty: 0.060, camKick: 0.0100, gunKick: 0.22, sprayStep: 0.015 },

  // Nůž, Granáty a C4
  knife:   { id: 'knife',   slot: 2, team: 'BOTH', name: 'Taktický nůž', dmg: 85,  mag: 1,  ammo: 1,  freq: 400, flashZ: 0, auto: false, rate: 0.45, penetration: 0, spread: 0, movePenalty: 0, jumpPenalty: 0, camKick: 0, gunKick: 0, sprayStep: 0 },
  grenade: { id: 'grenade', slot: 3, team: 'BOTH', name: 'HE Granát',    dmg: 140, mag: 1,  ammo: 0,  freq: 180, flashZ: 0, auto: false, rate: 0.80, penetration: 0, spread: 0, movePenalty: 0, jumpPenalty: 0, camKick: 0, gunKick: 0, sprayStep: 0 },
  flash:   { id: 'flash',   slot: 3, team: 'BOTH', name: 'Flashbang',    dmg: 0,   mag: 2,  ammo: 0,  freq: 260, flashZ: 0, auto: false, rate: 0.80, penetration: 0, spread: 0, movePenalty: 0, jumpPenalty: 0, camKick: 0, gunKick: 0, sprayStep: 0 },
  smoke:   { id: 'smoke',   slot: 3, team: 'BOTH', name: 'Smoke Granát', dmg: 0,   mag: 1,  ammo: 0,  freq: 200, flashZ: 0, auto: false, rate: 0.80, penetration: 0, spread: 0, movePenalty: 0, jumpPenalty: 0, camKick: 0, gunKick: 0, sprayStep: 0 },
  c4:      { id: 'c4',      slot: 4, team: 'T',    name: 'C4 Trhavina',  dmg: 0,   mag: 1,  ammo: 1,  freq: 0,   flashZ: 0, auto: false, rate: 0.50, penetration: 0, spread: 0, movePenalty: 0, jumpPenalty: 0, camKick: 0, gunKick: 0, sprayStep: 0 }
};

const WEAPON_PRICES = {
  usp: 500, glock: 400, deagle: 700,
  mp5: 1500, famas: 2250, galil: 2000, ak47: 2500, m4a1: 3100, awp: 4750,
  grenade: 300, flash: 200, smoke: 300
};

const ShopSystem = {
  canPurchase() {
    return typeof RoundManager === 'undefined' || RoundManager.canBuy();
  },

  buyAmmo(slotIdx) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const w = p.inventory.at(slotIdx);
    if (!w) return;
    let boughtAny = false;
    while (w.reserve < w.maxRes && p.money >= w.clipCost) {
      p.money -= w.clipCost;
      w.reserve = Math.min(w.maxRes, w.reserve + w.mag);
      boughtAny = true;
    }
    if (boughtAny) {
      AudioEngine.playBuy();
      p.updateHud();
    }
  },

  buyWeapon(key) {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    const w = p.weapons[key];
    const price = WEAPON_PRICES[key];
    const team = p.ctx.getPlayerTeam();
    if (!w || (w.team !== 'BOTH' && w.team !== team) || p.money < price) return;

    if (w.slot === 3) {
      if (w.ammo >= w.mag) return;
      p.money -= price;
      w.ammo++;
      AudioEngine.playBuy();
      p.updateHud();
    } else {
      p.money -= price;
      w.ammo = w.mag;
      w.reserve = w.maxRes;
      p.inventory[w.slot] = w;
      p.equipSlot(w.slot);
      AudioEngine.playBuy();
      this.toggleMenu(false);
    }
  },

  buyKevlar() {
    if (!this.canPurchase()) return;
    const p = PlayerController;
    if (p.money >= 1000 && p.armor < 100) {
      p.money -= 1000;
      p.armor = 100;
      AudioEngine.playBuy();
      p.updateHud();
      this.toggleMenu(false);
    }
  },

  renderMenu() {
    const menu = document.getElementById('buyMenu');
    const team = PlayerController.ctx.getPlayerTeam();
    const list = [
      { id: 'usp', label: 'USP .45 Tactical - $500', team: 'CT' },
      { id: 'glock', label: 'Glock 18 - $400', team: 'T' },
      { id: 'deagle', label: 'Desert Eagle - $700', team: 'BOTH' },
      { id: 'mp5', label: 'MP5 Navy - $1500', team: 'BOTH' },
      { id: 'famas', label: 'FAMAS - $2250', team: 'CT' },
      { id: 'galil', label: 'Galil - $2000', team: 'T' },
      { id: 'm4a1', label: 'M4A1 Carbine - $3100', team: 'CT' },
      { id: 'ak47', label: 'AK-47 - $2500', team: 'T' },
      { id: 'awp', label: 'AWP Sniper - $4750', team: 'BOTH' },
      { id: 'grenade', label: 'HE Granát - $300', team: 'BOTH' },
      { id: 'flash', label: 'Flashbang - $200', team: 'BOTH' },
      { id: 'smoke', label: 'Smoke Granát - $300', team: 'BOTH' }
    ];

    let html = `<h2>NÁKUPNÍ MENU (${team}) [B]</h2><div style="max-height:340px; overflow-y:auto;">`;
    html += `<div class="buy-item" onclick="ShopSystem.buyAmmo(0)" style="border-color:#f59e0b; color:#fef08a;">[6] Primární munice (Plné zásobníky)</div>`;
    html += `<div class="buy-item" onclick="ShopSystem.buyAmmo(1)" style="border-color:#f59e0b; color:#fef08a;">[7] Sekundární munice (Pistole)</div>`;
    html += `<div class="buy-item" onclick="ShopSystem.buyKevlar()" style="border-color:#38bdf8;">[8] Kevlar + Helma - $1000</div>`;
    if (team === 'CT') html += `<div class="buy-item" onclick="buyDefuse()" style="border-color:#10b981;">[9] Defuse Kit - $400</div>`;
    list.filter(it => it.team === 'BOTH' || it.team === team).forEach(it => {
      html += `<div class="buy-item" onclick="ShopSystem.buyWeapon('${it.id}')">${it.label}</div>`;
    });
    html += `</div><p style="font-size:11px; color:#94a3b8; margin-top:8px;">Klávesy 6=Prim. náboje | 7=Sek. náboje | 8=Kevlar | B=Zavřít</p>`;
    menu.innerHTML = html;
  },

  toggleMenu(forceState) {
    const menu = document.getElementById('buyMenu');
    const show = forceState !== undefined ? forceState : menu.style.display !== 'block';
    if (show && !this.canPurchase()) {
      AudioEngine.playBeep(260);
      return;
    }
    if (show) this.renderMenu();
    menu.style.display = show ? 'block' : 'none';
    if (show) { PlayerController.setZoom(false); document.exitPointerLock(); }
    else document.body.requestPointerLock();
  }
};

// Zpětná kompatibilita pro HTML tlačítka a klávesy
window.buyWeapon = (key) => ShopSystem.buyWeapon(key);
window.buyKevlar = () => ShopSystem.buyKevlar();
