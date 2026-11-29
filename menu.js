// [VRSTVA 3 - MENU & LOBBY] menu.js - Profesionální 3-obrazovkové herní menu (Hlavní Menu, Lobby, Pauza) + Toast notifikace

const MenuManager = {
  activeTab: 'single', // 'single' | 'servers' | 'host' | 'settings'
  crosshairColor: '#00ff00',
  leaveConfirm: false,

  init() {
    this.renderLayout();
    this.openTab('single');
    this.syncScreenState();
  },

  showToast(text, color = '#10b981') {
    let toast = document.getElementById('menuToastBox');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'menuToastBox';
      toast.style.cssText = 'position:fixed; bottom:24px; right:24px; background:rgba(15,23,42,0.96); border:2px solid #10b981; color:#fff; padding:10px 18px; border-radius:8px; font-weight:bold; font-size:13px; z-index:99; box-shadow:0 8px 24px rgba(0,0,0,0.7); transition:opacity 0.25s; pointer-events:none;';
      document.body.appendChild(toast);
    }
    toast.style.borderColor = color;
    toast.style.color = color;
    toast.textContent = text;
    toast.style.opacity = '1';
    toast.style.display = 'block';
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => { toast.style.display = 'none'; }, 260);
    }, 2800);
  },

  renderLayout() {
    const overlay = document.getElementById('overlay');
    if (!overlay) return;
    overlay.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.28); color:#fff; display:flex; align-items:center; justify-content:flex-start; padding-left:5vw; gap:24px; z-index:20; cursor:default; text-align:left; flex-wrap:wrap;';

    const nickVal = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Hráč';

    overlay.innerHTML = `
      <!-- OBRAZOVKA 1: HLAVNÍ MENU (LEVÝ PANEL + PRAVÉ KONTEXTOVÉ OKNO) -->
      <div id="screenMainMenu" onclick="event.stopPropagation()" style="display:flex; gap:24px; align-items:center; flex-wrap:wrap; max-width:95vw;">
        <div style="width:275px; background:rgba(15,23,42,0.93); border:1px solid #334155; border-radius:8px; padding:20px; box-shadow:0 12px 30px rgba(0,0,0,0.65);">
          <h1 style="color:#f59e0b; font-size:26px; margin-bottom:4px; letter-spacing:1px;">COUNTER-WEB 1.6</h1>
          <div style="font-size:11px; color:#94a3b8; margin-bottom:12px;">TACTICAL WEBGL EDITION</div>

          <div style="background:#1e293b; border:1px solid #475569; border-radius:6px; padding:10px; margin-bottom:14px;">
            <div style="font-size:11px; color:#94a3b8; margin-bottom:4px;">PROFIL HRÁČE (NICK):</div>
            <input type="text" id="playerNickInput" maxlength="18" value="${nickVal}" oninput="ScoreboardManager.setNickname(this.value)" placeholder="Zadej přezdívku" style="width:100%; padding:6px 8px; background:#0f172a; color:#facc15; font-weight:bold; border:1px solid #f59e0b; border-radius:4px;">
          </div>

          <div style="display:flex; flex-direction:column; gap:8px;">
            <button id="navBtn_single" onclick="MenuManager.openTab('single')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#f59e0b; color:#000;">▶ Hrát Solo (Singleplayer)</button>
            <button id="navBtn_servers" onclick="MenuManager.openTab('servers'); MenuManager.refreshServers();" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">🌐 Najít Server (Server List)</button>
            <button id="navBtn_host" onclick="MenuManager.openTab('host')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">➕ Založit Online Server</button>
            <button id="navBtn_settings" onclick="MenuManager.openTab('settings')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">⚙ Nastavení & Ovládání</button>
            <button onclick="importMapFolder()" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#10b981; color:#042f2e; margin-top:4px;">📂 Import map & skinů</button>
          </div>
        </div>

        <div style="width:460px; max-width:92vw; background:rgba(15,23,42,0.94); border:1px solid #38bdf8; border-radius:8px; padding:20px; box-shadow:0 12px 30px rgba(0,0,0,0.65);">
          <div id="sharedMatchSetup">
            <div style="font-size:12px; color:#94a3b8; margin-bottom:6px; font-weight:bold;">1. VYBER STRANU (TÝM):</div>
            <div style="display:flex; gap:10px; margin-bottom:12px;">
              <button id="btnTeamCT" onclick="selectTeam('CT')" style="flex:1; padding:10px; border-radius:6px; cursor:pointer; font-weight:bold; background:#2563eb; color:#fff; border:2px solid #fff;">Counter-Terrorists (CT)</button>
              <button id="btnTeamT" onclick="selectTeam('T')" style="flex:1; padding:10px; border-radius:6px; cursor:pointer; font-weight:bold; background:#dc2626; color:#fff; border:2px solid transparent;">Terrorists (T)</button>
            </div>
            <div style="font-size:12px; color:#94a3b8; margin-bottom:6px; font-weight:bold;">2. VYBER MAPU:</div>
            <div id="mapButtonsBar" style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;"></div>
            <div style="margin-bottom:14px; font-size:14px; color:#e2e8f0; display:flex; align-items:center; justify-content:space-between; background:#1e293b; padding:8px 12px; border-radius:6px;">
              <span>Počet AI botů (0 = čisté 1v1):</span>
              <input type="number" id="botCountInput" min="0" max="10" value="5" onchange="changeBotCount(this.value)" style="width:58px; padding:4px; border-radius:4px; font-weight:bold; text-align:center; background:#0f172a; color:#f59e0b; border:1px solid #f59e0b;">
            </div>
          </div>

          <div id="tab_single">
            <button onclick="RoundManager.startSingleplayer()" style="width:100%; padding:13px; font-size:16px; font-weight:bold; background:#f59e0b; color:#000; border:none; border-radius:6px; cursor:pointer;">▶ SPUSTIT SOLO ZÁPAS</button>
          </div>

          <div id="tab_servers" style="display:none;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-weight:bold; color:#38bdf8;">🌐 VEŘEJNÝ SERVER LIST</span>
              <button onclick="MenuManager.refreshServers()" style="padding:5px 10px; background:#10b981; color:#042f2e; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">🔄 Obnovit</button>
            </div>
            <div id="serverListBox" style="max-height:155px; overflow-y:auto; margin-bottom:10px; font-size:12px;"></div>
            <div style="display:flex; gap:6px;">
              <input type="text" id="joinIdInput" placeholder="Přímé ID místnosti (např. CS-4821)" style="padding:7px 8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; flex:1; text-transform:uppercase;">
              <button onclick="NetworkManager.joinGame(document.getElementById('joinIdInput').value.trim().toUpperCase())" style="padding:7px 14px; background:#f59e0b; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Připojit</button>
            </div>
            <div id="netStatusText" style="font-size:12px; color:#facc15; margin-top:8px;">Stav: Připraveno k připojení</div>
          </div>

          <div id="tab_host" style="display:none;">
            <div style="display:flex; gap:8px; margin-bottom:10px;">
              <input type="text" id="srvNameInput" placeholder="Název serveru (např. CS 1.6 CZ)" style="padding:9px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:6px; flex:1;">
              <button onclick="NetworkManager.hostGame()" style="padding:9px 18px; background:#2563eb; color:#fff; font-weight:bold; border:none; border-radius:6px; cursor:pointer;">Vytvořit Místnost</button>
            </div>
            <div style="font-size:12px; color:#94a3b8;">Server se automaticky zapíše do Server Listu a otevře se předzápasové Lobby.</div>
          </div>

          <div id="tab_settings" style="display:none;">
            <div style="font-weight:bold; color:#38bdf8; margin-bottom:12px;">⚙ NASTAVENÍ OVLÁDÁNÍ A ZAMĚŘOVAČE</div>
            <div style="margin-bottom:14px; font-size:14px;">
              Citlivost myši / pohledu: <span id="sensValLabel" style="color:#f59e0b; font-weight:bold;">2.2</span>
              <input type="range" min="0.5" max="6.0" step="0.1" value="2.2" oninput="MenuManager.setSensitivity(this.value)" style="width:100%; margin-top:5px;">
            </div>
            <div style="margin-bottom:14px; font-size:14px; display:flex; align-items:center; justify-content:space-between;">
              <div>
                <div>Barva zaměřovače:</div>
                <div style="display:flex; gap:6px; margin-top:6px;">
                  <button onclick="MenuManager.setCrosshairColor('#00ff00')" style="padding:6px 10px; background:#00ff00; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Zelená</button>
                  <button onclick="MenuManager.setCrosshairColor('#38bdf8')" style="padding:6px 10px; background:#38bdf8; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Azurová</button>
                  <button onclick="MenuManager.setCrosshairColor('#facc15')" style="padding:6px 10px; background:#facc15; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Žlutá</button>
                  <button onclick="MenuManager.setCrosshairColor('#ef4444')" style="padding:6px 10px; background:#ef4444; color:#fff; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Červená</button>
                </div>
              </div>
              <div style="width:52px; height:52px; background:#0f172a; border:1px solid #475569; border-radius:6px; display:flex; align-items:center; justify-content:center;">
                <div id="crosshairPreview" style="width:18px; height:18px; position:relative; border:2px solid #00ff00; border-radius:50%;"></div>
              </div>
            </div>
            <div style="font-size:14px;">
              Dotykové ovládání (Mobil):
              <select onchange="TouchControls.setMode(this.value)" style="margin-left:6px; padding:5px 8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px;">
                <option value="auto">Auto (jen mobil)</option>
                <option value="on">Vždy zapnuto</option>
                <option value="off">Vypnuto</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- OBRAZOVKA 2: PŘEDZÁPASOVÉ LOBBY (DVOUSLOUPCOVÉ ROZLOŽENÍ TÝMŮ) -->
      <div id="screenLobby" onclick="event.stopPropagation()" style="display:none; background:rgba(15,23,42,0.95); border:2px solid #10b981; padding:20px; border-radius:8px; width:520px; max-width:95vw; box-shadow:0 15px 35px rgba(0,0,0,0.8);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h2 style="color:#10b981; font-size:20px;">🎮 PŘEDZÁPASOVÉ LOBBY</h2>
          <button id="btnCopyInvite" onclick="MenuManager.copyInviteLink()" style="padding:6px 12px; background:#6366f1; color:#fff; font-weight:bold; border:none; border-radius:6px; cursor:pointer;">🔗 Kopírovat odkaz</button>
        </div>
        <div id="lobbyInfoText" style="font-size:13px; color:#facc15; margin-bottom:12px;">Připravuji místnost...</div>

        <div style="display:flex; gap:12px; margin-bottom:14px;">
          <div style="flex:1; background:#1e293b; border:1px solid #38bdf8; border-radius:6px; padding:10px;">
            <div style="color:#38bdf8; font-weight:bold; font-size:13px; border-bottom:1px solid #38bdf8; padding-bottom:4px; margin-bottom:6px;">COUNTER-TERRORISTS</div>
            <div id="lobbyCtList" style="font-size:13px; color:#e2e8f0; line-height:1.6;"></div>
          </div>
          <div style="flex:1; background:#1e293b; border:1px solid #ef4444; border-radius:6px; padding:10px;">
            <div style="color:#ef4444; font-weight:bold; font-size:13px; border-bottom:1px solid #ef4444; padding-bottom:4px; margin-bottom:6px;">TERRORISTS</div>
            <div id="lobbyTList" style="font-size:13px; color:#e2e8f0; line-height:1.6;"></div>
          </div>
        </div>

        <div id="lobbyHostControls">
          <div style="display:flex; gap:8px; margin-bottom:8px;">
            <button onclick="MenuManager.swapLobbyTeams()" style="flex:1; padding:9px; background:#334155; color:#fff; font-weight:bold; border:1px solid #64748b; border-radius:6px; cursor:pointer;">⇄ Prohodit strany (CT ↔ T)</button>
          </div>
          <button onclick="RoundManager.startMultiplayerMatch()" style="width:100%; padding:13px; font-size:16px; font-weight:bold; background:#10b981; color:#042f2e; border:none; border-radius:6px; cursor:pointer;">▶ SPUSTIT ZÁPAS (FREEZE TIME 3s)</button>
        </div>
        <div id="lobbyClientWait" style="display:none; color:#facc15; font-weight:bold; padding:10px; background:#1e293b; border-radius:6px; text-align:center;">⏳ Čekám, až Hostitel spustí zápas...</div>
        <button onclick="NetworkManager.disconnect(); RoundManager.enterMenu();" style="margin-top:10px; padding:7px 14px; background:#475569; color:#fff; border:none; border-radius:6px; cursor:pointer;">← Opustit Lobby</button>
      </div>

      <!-- OBRAZOVKA 3: KOMPAKTNÍ PAUZA MENU BĚHEM ZÁPASU [ESC] -->
      <div id="screenPause" onclick="event.stopPropagation()" style="display:none; margin:auto; background:rgba(15,23,42,0.95); border:2px solid #f59e0b; padding:22px; border-radius:8px; width:360px; max-width:92vw; text-align:center; box-shadow:0 15px 40px rgba(0,0,0,0.85);">
        <h2 style="color:#f59e0b; margin-bottom:14px; font-size:22px;">⏸ HRA POZASTAVENA</h2>
        <button onclick="MenuManager.resumeGame()" style="width:100%; padding:12px; margin-bottom:10px; font-size:15px; font-weight:bold; background:#10b981; color:#042f2e; border:none; border-radius:6px; cursor:pointer;">↩ POKRAČOVAT VE HŘE</button>
        <div style="background:#1e293b; padding:10px; border-radius:6px; margin-bottom:12px; text-align:left; font-size:13px;">
          Citlivost myši: <span id="pauseSensLabel" style="color:#f59e0b; font-weight:bold;">2.2</span>
          <input type="range" min="0.5" max="6.0" step="0.1" value="2.2" oninput="MenuManager.setSensitivity(this.value)" style="width:100%; margin-top:4px;">
        </div>
        <button id="btnLeaveMatch" onclick="MenuManager.handleLeaveMatch()" style="width:100%; padding:10px; font-weight:bold; background:#dc2626; color:#fff; border:none; border-radius:6px; cursor:pointer;">🚪 Odpojit se do Hlavního Menu</button>
      </div>
    `;
    if (typeof RoundManager !== 'undefined') RoundManager.renderMapMenu();
  },

  syncScreenState() {
    const mainScr = document.getElementById('screenMainMenu');
    const lobbyScr = document.getElementById('screenLobby');
    const pauseScr = document.getElementById('screenPause');
    if (!mainScr || !lobbyScr || !pauseScr) return;

    const st = typeof RoundManager !== 'undefined' ? RoundManager.gameState : 'MENU';
    this.leaveConfirm = false;
    const leaveBtn = document.getElementById('btnLeaveMatch');
    if (leaveBtn) leaveBtn.textContent = '🚪 Odpojit se do Hlavního Menu';

    mainScr.style.display = st === 'MENU' ? 'flex' : 'none';
    lobbyScr.style.display = st === 'LOBBY' ? 'block' : 'none';
    pauseScr.style.display = (st !== 'MENU' && st !== 'LOBBY') ? 'block' : 'none';

    if (st === 'LOBBY') this.renderLobbyTeams();
  },

  renderLobbyTeams() {
    const ctBox = document.getElementById('lobbyCtList');
    const tBox = document.getElementById('lobbyTList');
    if (!ctBox || !tBox) return;

    const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Host';
    const pTeam = typeof RoundManager !== 'undefined' ? RoundManager.playerTeam : 'CT';
    const bCount = typeof RoundManager !== 'undefined' ? RoundManager.botCount : 0;

    const ctItems = [];
    const tItems = [];

    if (pTeam === 'CT') ctItems.push(`👤 <b>${myNick}</b> (Ty)`);
    else tItems.push(`👤 <b>${myNick}</b> (Ty)`);

    if (typeof NetworkManager !== 'undefined' && NetworkManager.conn?.open) {
      const remName = NetworkManager.remoteNick || 'Kámoš';
      if (NetworkManager.remoteTeam === 'CT') ctItems.push(`🌐 <b>${remName}</b>`);
      else tItems.push(`🌐 <b>${remName}</b>`);
    }

    if (bCount > 0) {
      if (pTeam === 'CT') tItems.push(`🤖 + ${bCount}× AI Boti`);
      else ctItems.push(`🤖 + ${bCount}× AI Boti`);
    }

    ctBox.innerHTML = ctItems.length ? ctItems.join('<br>') : '<span style="color:#64748b;">Prázdný tým</span>';
    tBox.innerHTML = tItems.length ? tItems.join('<br>') : '<span style="color:#64748b;">Prázdný tým</span>';
  },

  swapLobbyTeams() {
    if (typeof RoundManager === 'undefined') return;
    const nextTeam = RoundManager.playerTeam === 'CT' ? 'T' : 'CT';
    RoundManager.selectTeam(nextTeam);
    this.renderLobbyTeams();
  },

  resumeGame() {
    const overlay = document.getElementById('overlay');
    if (overlay) overlay.style.display = 'none';
    if (typeof TouchControls !== 'undefined' && TouchControls.isEnabled) return;
    document.body.requestPointerLock();
  },

  handleLeaveMatch() {
    if (!this.leaveConfirm) {
      this.leaveConfirm = true;
      const btn = document.getElementById('btnLeaveMatch');
      if (btn) btn.textContent = '⚠️ Klikni znovu pro odpojení!';
      return;
    }
    if (typeof NetworkManager !== 'undefined' && NetworkManager.isOnline) NetworkManager.disconnect();
    if (typeof RoundManager !== 'undefined') RoundManager.enterMenu();
  },

  openTab(tabName) {
    this.activeTab = tabName;
    ['single', 'servers', 'host', 'settings'].forEach(t => {
      const box = document.getElementById(`tab_${t}`);
      const btn = document.getElementById(`navBtn_${t}`);
      if (box) box.style.display = t === tabName ? 'block' : 'none';
      if (btn) {
        btn.style.background = t === tabName ? '#f59e0b' : '#1e293b';
        btn.style.color = t === tabName ? '#000' : '#e2e8f0';
      }
    });
    const shared = document.getElementById('sharedMatchSetup');
    if (shared) shared.style.display = (tabName === 'single' || tabName === 'host') ? 'block' : 'none';
  },

  setSensitivity(val) {
    const num = parseFloat(val) || 2.2;
    const l1 = document.getElementById('sensValLabel');
    const l2 = document.getElementById('pauseSensLabel');
    if (l1) l1.textContent = num.toFixed(1);
    if (l2) l2.textContent = num.toFixed(1);
    if (typeof PlayerController !== 'undefined') PlayerController.mouseSens = num * 0.001;
  },

  setCrosshairColor(hex) {
    this.crosshairColor = hex;
    const prev = document.getElementById('crosshairPreview');
    if (prev) prev.style.borderColor = hex;
    let st = document.getElementById('customCrosshairStyle');
    if (!st) {
      st = document.createElement('style');
      st.id = 'customCrosshairStyle';
      document.head.appendChild(st);
    }
    st.textContent = `
      #crosshair::before { background: linear-gradient(90deg, ${hex} 0%, ${hex} 35%, transparent 35%, transparent 65%, ${hex} 65%, ${hex} 100%) !important; }
      #crosshair::after { background: linear-gradient(180deg, ${hex} 0%, ${hex} 35%, transparent 35%, transparent 65%, ${hex} 65%, ${hex} 100%) !important; }
    `;
  },

  copyInviteLink() {
    if (!NetworkManager.myId) return;
    const url = `${location.origin}${location.pathname}?join=${NetworkManager.myId}`;
    navigator.clipboard?.writeText(url);
    this.showToast('✔ Pozvánka zkopírována do schránky!', '#6366f1');
    const btn = document.getElementById('btnCopyInvite');
    if (btn) {
      btn.textContent = '✔ Zkopírováno!';
      setTimeout(() => { btn.textContent = '🔗 Kopírovat odkaz'; }, 2000);
    }
  },

  async refreshServers() {
    const box = document.getElementById('serverListBox');
    if (!box) return;
    box.innerHTML = '<div style="color:#94a3b8; padding:6px;">Hledám aktivní servery...</div>';
    const servers = await NetworkManager.fetchServerList();
    if (servers.length === 0) {
      box.innerHTML = '<div style="color:#94a3b8; padding:6px;">Žádný aktivní server nenalezen.</div>';
      return;
    }
    box.innerHTML = servers.map(s => {
      const isMine = s.id === NetworkManager.myId;
      const actionBtn = isMine
        ? `<span style="color:#f59e0b; font-weight:bold;">TVŮJ SERVER</span>`
        : `<button onclick="NetworkManager.joinGame('${s.id}')" style="background:#f59e0b; color:#000; font-weight:bold; border:none; padding:4px 10px; border-radius:4px; cursor:pointer;">Připojit</button>`;
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:7px 9px; margin-bottom:5px; border-radius:4px; border:1px solid #334155;">
          <span><b>${s.name}</b> <span style="color:#94a3b8;">| ${s.map.toUpperCase()} (${s.players})</span></span>
          ${actionBtn}
        </div>
      `;
    }).join('');
  }
};