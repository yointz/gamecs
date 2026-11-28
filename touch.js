// [VRSTVA 3 - OVLÁDÁNÍ] touch.js - Dotykové ovládání pro mobily a tablety (na PC skryté)

const TouchControls = {
  mode: localStorage.getItem('CS16_TOUCH_MODE') || 'auto', // 'auto' | 'on' | 'off'
  isEnabled: false,
  moveTouchId: null,
  lookTouchId: null,
  joyCenter: { x: 0, y: 0 },
  lastLook: { x: 0, y: 0 },
  crouchToggle: false,

  isMobileDevice() {
    if (this.mode === 'on') return true;
    if (this.mode === 'off') return false;
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  },


  init() {
    this.isEnabled = this.isMobileDevice();
    let wrap = document.getElementById('touchUiWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'touchUiWrap';
      wrap.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:14; display:none;';
      document.body.appendChild(wrap);
    }

    if (!this.isEnabled) {
      wrap.style.display = 'none';
      return;
    }

    wrap.innerHTML = `
      <!-- Levá zóna pro pohyb (Joystick) -->
      <div id="touchMoveZone" style="position:fixed; left:0; bottom:0; width:45vw; height:65vh; pointer-events:auto; touch-action:none;">
        <div id="joyBase" style="position:fixed; left:42px; bottom:72px; width:110px; height:110px; border-radius:50%; border:2px solid rgba(56,189,248,0.55); background:rgba(15,23,42,0.35);">
          <div id="joyStick" style="position:absolute; left:33px; top:33px; width:40px; height:40px; border-radius:50%; background:rgba(56,189,248,0.85);"></div>
        </div>
      </div>

      <!-- Pravá zóna pro otáčení kamery -->
      <div id="touchLookZone" style="position:fixed; right:0; top:60px; bottom:0; width:55vw; pointer-events:auto; touch-action:none;"></div>

      <!-- Pravá akční tlačítka -->
      <div style="position:fixed; right:18px; bottom:74px; display:flex; flex-direction:column; gap:10px; align-items:flex-end; pointer-events:auto; touch-action:none;">
        <div style="display:flex; gap:10px;">
          <button id="tBtnBuy" style="width:48px; height:48px; border-radius:50%; border:1px solid #10b981; background:rgba(6,78,59,0.85); color:#fff; font-weight:bold;">🛒</button>
          <button id="tBtnReload" style="width:48px; height:48px; border-radius:50%; border:1px solid #f59e0b; background:rgba(15,23,42,0.85); color:#f59e0b; font-weight:bold;">R</button>
          <button id="tBtnDefuse" style="width:48px; height:48px; border-radius:50%; border:1px solid #38bdf8; background:rgba(15,23,42,0.85); color:#38bdf8; font-weight:bold;">E</button>
        </div>
        <div style="display:flex; gap:10px; align-items:center;">
          <button id="tBtnCrouch" style="width:52px; height:52px; border-radius:50%; border:1px solid #94a3b8; background:rgba(30,41,59,0.85); color:#fff; font-weight:bold;">🦆</button>
          <button id="tBtnJump" style="width:54px; height:54px; border-radius:50%; border:1px solid #38bdf8; background:rgba(30,41,59,0.85); color:#fff; font-weight:bold;">⬆</button>
          <button id="tBtnFire" style="width:74px; height:74px; border-radius:50%; border:2px solid #ef4444; background:rgba(220,38,38,0.82); color:#fff; font-size:22px; font-weight:bold;">🔥</button>
        </div>
      </div>

      <!-- Horní lišta pro přepínání zbraní a menu na mobilu -->
      <div style="position:fixed; top:58px; right:16px; display:flex; gap:6px; pointer-events:auto;">
        <button id="tBtnNextWep" style="padding:6px 10px; border-radius:6px; border:1px solid #f59e0b; background:rgba(15,23,42,0.88); color:#f59e0b; font-weight:bold;">🔫 Zbraň</button>
        <button id="tBtnZoom" style="padding:6px 10px; border-radius:6px; border:1px solid #38bdf8; background:rgba(15,23,42,0.88); color:#38bdf8; font-weight:bold;">🎯 Zoom</button>
        <button id="tBtnMenu" style="padding:6px 10px; border-radius:6px; border:1px solid #94a3b8; background:rgba(15,23,42,0.88); color:#fff; font-weight:bold;">☰</button>
      </div>
    `;

    this.bindTouchEvents();
  },

  setMode(newMode) {
    this.mode = newMode;
    localStorage.setItem('CS16_TOUCH_MODE', newMode);
    this.init();
  },

  updateVisibility(isPlayingState) {
    const wrap = document.getElementById('touchUiWrap');
    if (!wrap) return;
    wrap.style.display = (this.isEnabled && isPlayingState) ? 'block' : 'none';
  },

  bindTouchEvents() {
    const moveZone = document.getElementById('touchMoveZone');
    const lookZone = document.getElementById('touchLookZone');
    const stick = document.getElementById('joyStick');

    moveZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      this.moveTouchId = t.identifier;
      this.joyCenter = { x: t.clientX, y: t.clientY };
    }, { passive: false });

    moveZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === this.moveTouchId) {
          const dx = t.clientX - this.joyCenter.x;
          const dy = t.clientY - this.joyCenter.y;
          const maxR = 38;
          const cx = Math.max(-maxR, Math.min(maxR, dx));
          const cy = Math.max(-maxR, Math.min(maxR, dy));
          stick.style.transform = `translate(${cx}px, ${cy}px)`;

          PlayerController.keys.KeyW = dy < -14;
          PlayerController.keys.KeyS = dy > 14;
          PlayerController.keys.KeyA = dx < -14;
          PlayerController.keys.KeyD = dx > 14;
        }
      }
    }, { passive: false });

    const resetMove = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.moveTouchId) {
          this.moveTouchId = null;
          stick.style.transform = 'translate(0px, 0px)';
          PlayerController.keys.KeyW = false;
          PlayerController.keys.KeyS = false;
          PlayerController.keys.KeyA = false;
          PlayerController.keys.KeyD = false;
        }
      }
    };
    moveZone.addEventListener('touchend', resetMove);
    moveZone.addEventListener('touchcancel', resetMove);

    lookZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      this.lookTouchId = t.identifier;
      this.lastLook = { x: t.clientX, y: t.clientY };
    }, { passive: false });

    lookZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookTouchId && PlayerController.ctx?.camera) {
          const dx = t.clientX - this.lastLook.x;
          const dy = t.clientY - this.lastLook.y;
          this.lastLook = { x: t.clientX, y: t.clientY };
          const sens = (PlayerController.isZoomed ? 0.36 : 1.0) * PlayerController.mouseSens * 1.6;
          const cam = PlayerController.ctx.camera;
          cam.rotation.y -= dx * sens;
          cam.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, cam.rotation.x - dy * sens));
        }
      }
    }, { passive: false });

    const fireBtn = document.getElementById('tBtnFire');
    fireBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (PlayerController.isDead) { PlayerController.cycleSpectator(true); return; }
      if (RoundManager.gameState === 'FREEZE') return;
      PlayerController.isFiring = true;
      PlayerController.fireWeapon();
    }, { passive: false });
    fireBtn.addEventListener('touchend', () => { PlayerController.isFiring = false; });

    document.getElementById('tBtnJump').addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (PlayerController.isDead) { PlayerController.cycleSpectator(false); return; }
      PlayerController.keys.Space = true;
      setTimeout(() => { PlayerController.keys.Space = false; }, 120);
    }, { passive: false });

    document.getElementById('tBtnCrouch').addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.crouchToggle = !this.crouchToggle;
      PlayerController.keys.ShiftLeft = this.crouchToggle;
      e.currentTarget.style.borderColor = this.crouchToggle ? '#f59e0b' : '#94a3b8';
    }, { passive: false });

    document.getElementById('tBtnReload').addEventListener('touchstart', (e) => { e.preventDefault(); PlayerController.startReload(); }, { passive: false });
    document.getElementById('tBtnBuy').addEventListener('touchstart', (e) => { e.preventDefault(); PlayerController.toggleBuyMenu(); }, { passive: false });
    document.getElementById('tBtnZoom').addEventListener('touchstart', (e) => { e.preventDefault(); PlayerController.setZoom(!PlayerController.isZoomed); }, { passive: false });

    const defBtn = document.getElementById('tBtnDefuse');
    defBtn.addEventListener('touchstart', (e) => { e.preventDefault(); PlayerController.keys.KeyE = true; }, { passive: false });
    defBtn.addEventListener('touchend', () => { PlayerController.keys.KeyE = false; });

    document.getElementById('tBtnNextWep').addEventListener('touchstart', (e) => {
      e.preventDefault();
      const order = [0, 1, 2, 3, 4, 5];
      for (let i = 1; i <= 5; i++) {
        const next = order[(PlayerController.activeSlot + i) % 5];
        if (next === 3 && PlayerController.inventory[3].some(g => g.ammo > 0)) { PlayerController.equipSlot(3); break; }
        if (next === 4 && RoundManager.playerTeam === 'T' && BombSystem.carrier === 'player') { PlayerController.equipSlot(4); break; }
        if (next < 3 && PlayerController.inventory[next]) { PlayerController.equipSlot(next); break; }
      }
    }, { passive: false });

    document.getElementById('tBtnMenu').addEventListener('touchstart', (e) => {
      e.preventDefault();
      const overlay = document.getElementById('overlay');
      if (overlay) {
        overlay.style.display = overlay.style.display === 'none' ? 'flex' : 'none';
        const resumeBox = document.getElementById('pauseResumeBox');
        if (resumeBox) resumeBox.style.display = 'block';
      }
    }, { passive: false });
  }
};
