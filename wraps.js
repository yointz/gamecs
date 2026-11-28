// [VRSTVA 1 - JÁDRO] wraps.js - Registr skinů zbraní a generátor 28 procedurálních wrapů

window.GAME_GUN_SKINS = {};

function registerGunSkin(gunId, skinName, gunData) {
  window.GAME_GUN_SKINS[gunId] = { name: skinName, ...gunData };
}

try {
  const savedGuns = JSON.parse(localStorage.getItem('CS16_CUSTOM_GUNS') || '{}');
  Object.keys(savedGuns).forEach(gId => registerGunSkin(gId, savedGuns[gId].name, savedGuns[gId]));
} catch (e) {}

const WrapEngine = {
  metals: {
    gold:          { color: 0xfacc15, metalness: 0.92, roughness: 0.15 },
    silver_chrome: { color: 0xf1f5f9, metalness: 0.95, roughness: 0.10 },
    rose_gold:     { color: 0xfda4af, metalness: 0.88, roughness: 0.18 },
    obsidian:      { color: 0x090d16, metalness: 0.85, roughness: 0.12 },
    bronze_relic:  { color: 0xb45309, metalness: 0.82, roughness: 0.25 }
  },

  createTexture(style) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = (c1, c2, c3) => {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, c3);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    };
    if (style === 'asiimov') {
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(256, 160); ctx.lineTo(256, 220); ctx.lineTo(0, 100); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 180, 256, 30);
    } else if (style === 'fade') grad('#facc15', '#ec4899', '#6366f1');
    else if (style === 'hyper_beast') { grad('#06b6d4', '#ec4899', '#facc15'); ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(128, 128, 55, 0, Math.PI * 2); ctx.fill(); }
    else if (style === 'dragon_lore') { grad('#ca8a04', '#eab308', '#854d0e'); ctx.fillStyle = '#dc2626'; ctx.fillRect(20, 90, 180, 45); }
    else if (style === 'printstream') { ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 256, 55); ctx.fillRect(0, 200, 256, 56); }
    else if (style === 'vulcan') { ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 60, 256, 45); }
    else if (style === 'redline') { ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#ef4444'; ctx.fillRect(0, 90, 256, 14); }
    else if (style === 'kill_confirmed') { ctx.fillStyle = '#7f1d1d'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(128, 128, 45, 0, Math.PI * 2); ctx.fill(); }
    else if (style === 'neo_noir') grad('#1e1b4b', '#db2777', '#38bdf8');
    else if (style === 'case_hardened') grad('#2563eb', '#f59e0b', '#7c3aed');
    else if (style === 'tiger_tooth') { ctx.fillStyle = '#f59e0b'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#451a03'; for (let i = 0; i < 256; i += 36) ctx.fillRect(i, 0, 14, 256); }
    else if (style === 'doppler_ruby') grad('#450a0a', '#dc2626', '#f87171');
    else if (style === 'doppler_sapphire') grad('#172554', '#2563eb', '#38bdf8');
    else if (style === 'camo') { ctx.fillStyle = '#3f6212'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#713f12'; ctx.fillRect(20, 20, 90, 60); }
    else if (style === 'desert_camo') { ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#78350f'; ctx.fillRect(120, 140, 90, 60); }
    else if (style === 'arctic_camo') { ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(20, 40, 110, 80); }
    else if (style === 'crimson') { ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, 256, 256); }
    else if (style === 'ice') grad('#0f172a', '#0284c7', '#e0f2fe');
    else if (style === 'toxic') { ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#22c55e'; ctx.fillRect(0, 50, 256, 40); }
    else if (style === 'neon') grad('#ec4899', '#8b5cf6', '#06b6d4');
    else if (style === 'synthwave') grad('#1e1b4b', '#86198f', '#f43f5e');
    else if (style === 'magma') { ctx.fillStyle = '#1c1917'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(256, 190); ctx.stroke(); }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  },

  getMaterial(wrapStyle) {
    if (!wrapStyle || wrapStyle === 'default') return null;
    if (this.metals[wrapStyle]) return new THREE.MeshStandardMaterial(this.metals[wrapStyle]);
    return new THREE.MeshStandardMaterial({ map: this.createTexture(wrapStyle), roughness: 0.35, metalness: 0.25 });
  }
};
