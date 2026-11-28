// hud.js - Uživatelské rozhraní (HUD), lišta slotů, Killfeed, časovač kola, C4 bar a radar

const HudEngine = {
  slotBarTimer: null,

  // Aktualizace spodního HUDu (HP, AP, Peníze, Skóre, Zbraň a Náboje / Rezerva)
  updateStats(hp, armor, money, score, activeSlot, curWep, isReloading = false) {
    document.getElementById('hp').textContent = hp;
    document.getElementById('armor').textContent = armor;
    document.getElementById('money').textContent = money;
    document.getElementById('score').textContent = score;
    document.getElementById('wepName').textContent = isReloading ? `[${activeSlot + 1}] ${curWep.name} (PŘEBÍJENÍ...)` : `[${activeSlot + 1}] ${curWep.name}`;
    const noAmmoWep = curWep.id === 'knife' || curWep.id === 'c4';
    document.getElementById('ammo').textContent = noAmmoWep ? '∞' : curWep.ammo;
    document.getElementById('maxAmmo').textContent = noAmmoWep ? '∞' : (curWep.slot === 3 ? curWep.mag : (curWep.reserve ?? 0));
  },


  // Aktualizace skóre kol nahoře (CT : T)
  updateRoundScore(ctRounds, tRounds) {
    document.getElementById('scoreCT').textContent = ctRounds;
    document.getElementById('scoreT').textContent = tRounds;
  },

  // Aktualizace časovače kola (MM:SS) v horním panelu
  updateRoundTimer(secondsLeft, isBombPlanted = false) {
    const el = document.getElementById('roundTimer');
    if (!el) return;
    if (isBombPlanted) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'inline';
    const sec = Math.max(0, Math.ceil(secondsLeft));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    el.textContent = `| ⏱ ${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    el.style.color = sec <= 15 ? '#ef4444' : '#e2e8f0';
  },
  // Zobrazení ikony nákupní zóny (Buy Zone) a zbývajícího času nákupu
  updateBuyZoneBadge(canBuy, buyTimeLeft) {
    let badge = document.getElementById('buyZoneBadge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'buyZoneBadge';
      badge.style.cssText = 'position:fixed; top:176px; left:16px; width:150px; text-align:center; background:rgba(6,78,59,0.9); border:1px solid #10b981; color:#34d399; padding:5px 8px; border-radius:6px; font-size:13px; font-weight:bold; z-index:10; pointer-events:none;';
      document.body.appendChild(badge);
    }
    if (canBuy && buyTimeLeft > 0) {
      badge.style.display = 'block';
      badge.textContent = `🛒 BUY ZONE (${Math.ceil(buyTimeLeft)}s)`;
    } else {
      badge.style.display = 'none';
    }
  },

  // Přidání řádku do Killfeedu v pravém horním rohu
  addKillFeed(killerName, killerTeam, weaponName, victimName, victimTeam, isHeadshot = false) {
    const box = document.getElementById('killfeed');
    if (!box) return;

    const kColor = killerTeam === 'CT' ? '#38bdf8' : '#ef4444';
    const vColor = victimTeam === 'CT' ? '#38bdf8' : '#ef4444';
    const hsBadge = isHeadshot ? `<span style="color:#facc15; font-weight:bold;"> [HS]</span>` : '';

    const row = document.createElement('div');
    row.style.cssText = 'background:rgba(10,15,25,0.82); border-right:3px solid #f59e0b; padding:5px 10px; border-radius:4px; font-size:13px; color:#fff; text-shadow:1px 1px 0 #000; transition:opacity 0.4s;';
    row.innerHTML = `<span style="color:${kColor}; font-weight:bold;">${killerName}</span> <span style="color:#94a3b8;">[${weaponName}]</span>${hsBadge} <span style="color:${vColor}; font-weight:bold;">${victimName}</span>`;

    box.appendChild(row);
    while (box.children.length > 5) box.removeChild(box.firstChild);

    setTimeout(() => {
      row.style.opacity = '0';
      setTimeout(() => row.remove(), 400);
    }, 4500);
  },

  // Zobrazení horní lišty slotů zbraní [1-5] po přepnutí
  showSlotBar(inventory, activeSlot, curWep, playerTeam, hasBomb) {
    const bar = document.getElementById('slotBar');
    if (!bar) return;

    const items = [];
    if (inventory.at(0)) items.push(`<div class="slot-box ${activeSlot === 0 ? 'active' : ''}">[1] ${inventory.at(0).name}</div>`);
    if (inventory.at(1)) items.push(`<div class="slot-box ${activeSlot === 1 ? 'active' : ''}">[2] ${inventory.at(1).name}</div>`);
    items.push(`<div class="slot-box ${activeSlot === 2 ? 'active' : ''}">[3] Nůž</div>`);

    const nades = inventory.at(3).filter(g => g.ammo > 0);
    if (nades.length > 0) {
      items.push(`<div class="slot-box ${activeSlot === 3 ? 'active' : ''}">[4] ${curWep.slot === 3 ? curWep.name : nades.at(0).name} (${nades.length})</div>`);
    }
    if (playerTeam === 'T' && hasBomb) {
      items.push(`<div class="slot-box ${activeSlot === 4 ? 'active' : ''}">[5] C4 Bomba</div>`);
    }

    bar.innerHTML = items.join('');
    bar.style.display = 'flex';
    clearTimeout(this.slotBarTimer);
    this.slotBarTimer = setTimeout(() => { bar.style.display = 'none'; }, 2200);
  },

  // Ovládání loading baru pro pokládání / zneškodňování C4
  setC4Bar(visible, color = '#f59e0b', text = '', percent = 0) {
    const wrap = document.getElementById('c4BarWrap');
    if (!wrap) return;
    if (!visible) { wrap.style.display = 'none'; return; }
    wrap.style.display = 'block';
    const fill = document.getElementById('c4BarFill');
    fill.style.background = color;
    fill.style.width = `${Math.min(100, percent)}%`;
    document.getElementById('c4BarText').textContent = text;
  },

  setC4StatusText(text) {
    const el = document.getElementById('c4Status');
    if (el) el.textContent = text;
  },

  updateFlashOverlay(alpha) {
    const flashEl = document.getElementById('flashOverlay');
    if (!flashEl) return;
    if (alpha > 0) { flashEl.style.display = 'block'; flashEl.style.opacity = alpha.toFixed(2); }
    else { flashEl.style.display = 'none'; }
  },

  // Dynamický zaměřovač (roztáhne se za běhu/střelby, stáhne ve skrčení)
  updateCrosshair(spreadPx) {
    const ch = document.getElementById('crosshair');
    if (!ch) return;
    const size = Math.round(16 + spreadPx * 420);
    ch.style.width = `${size}px`;
    ch.style.height = `${size}px`;
    ch.style.opacity = spreadPx > 0.04 ? '0.75' : '1.0';
  },

  // Vykreslení kulatého CS 1.6 radaru
  renderRadar(camera, obstacles, activeBomb) {
    const rCanvas = document.getElementById('radarCanvas');
    if (!rCanvas) return;

    const rCtx = rCanvas.getContext('2d');
    const cx = 75, cy = 75, scale = 1.25;
    rCtx.clearRect(0, 0, 150, 150);

    rCtx.save();
    rCtx.translate(cx, cy);
    rCtx.rotate(camera.rotation.y);

    rCtx.fillStyle = 'rgba(16, 185, 129, 0.35)';
    for (let obs of obstacles) {
      const box = new THREE.Box3().setFromObject(obs);
      const w = (box.max.x - box.min.x) * scale;
      const d = (box.max.z - box.min.z) * scale;
      const rx = (box.min.x - camera.position.x) * scale;
      const rz = (box.min.z - camera.position.z) * scale;
      rCtx.fillRect(rx, rz, w, d);
    }

    if (activeBomb) {
      const bx = (activeBomb.position.x - camera.position.x) * scale;
      const bz = (activeBomb.position.z - camera.position.z) * scale;
      rCtx.fillStyle = Math.floor(Date.now() / 250) % 2 === 0 ? '#facc15' : '#ef4444';
      rCtx.fillRect(bx - 4, bz - 4, 8, 8);
    }
    rCtx.restore();

    rCtx.fillStyle = '#ffffff';
    rCtx.beginPath();
    rCtx.moveTo(cx, cy - 6);
    rCtx.lineTo(cx + 4, cy + 4);
    rCtx.lineTo(cx - 4, cy + 4);
    rCtx.closePath();
    rCtx.fill();
  },

  showBanner(title, subtitle = '', color = '#f59e0b') {
    const wrap = document.getElementById('roundBanner');
    if (!wrap) return;
    wrap.style.display = 'block';
    wrap.style.borderColor = color;
    document.getElementById('bannerTitle').style.color = color;
    document.getElementById('bannerTitle').textContent = title;
    document.getElementById('bannerSub').textContent = subtitle;
  },

  hideBanner() {
    const wrap = document.getElementById('roundBanner');
    if (wrap) wrap.style.display = 'none';
  }
};

