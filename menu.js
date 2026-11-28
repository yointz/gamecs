// [VRSTVA 3 - MENU & LOBBY] menu.js - Levé taktické menu, samostatná okna, Lobby a Nastavení

const MenuManager = {
  activeTab: 'single', // 'single' | 'servers' | 'host' | 'settings'
  crosshairColor: '#00ff00',

  init() {
    this.renderLayout();
    this.openTab('single');
  },

  renderLayout() {
    const overlay = document.getElementById('overlay');
    if (!overlay) return;
    overlay.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.28); color:#fff; display:flex; align-items:center; justify-content:flex-start; padding-left:5vw; gap:28px; z-index:20; cursor:default; text-align:left;';

    overlay.innerHTML = `
      <!-- LEVÝ SLOUPEC MENU -->
      <div id="leftNavCol" onclick="event.stopPropagation()" style="width:270px; background:rgba(15,23,42,0.92); border:1px solid #334155; border-radius:8px; padding:20px; box-shadow:0 12px 30px rgba(0,0,0,0.6);">
        <h1 style="color:#f59e0b; font-size:28px; margin-bottom:10px; letter-spacing:1px;">COUNTER-WEB 1.6</h1>
        <div style="margin-bottom:14px;">
          <input type="text" id="playerNickInput" maxlength="18" value="${typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Hráč'}" oninput="ScoreboardManager.setNickname(this.value)" placeholder="Tvoje přezdívka (Nick)" style="width:100%; padding:7px 10px; background:#1e293b; color:#facc15; font-weight:bold; border:1px solid #475569; border-radius:6px;">
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <button id="navBtn_single" onclick="MenuManager.openTab('single')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#f59e0b; color:#000;">▶ Nová hra (Singleplayer)</button>
          <button id="navBtn_servers" onclick="MenuManager.openTab('servers'); MenuManager.refreshServers();" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">🌐 Najít server (List)</button>
          <button id="navBtn_host" onclick="MenuManager.openTab('host')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">➕ Založit server</button>
          <button id="navBtn_settings" onclick="MenuManager.openTab('settings')" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#1e293b; color:#e2e8f0;">⚙ Nastavení myši & křížku</button>
          <button onclick="importMapFolder()" style="text-align:left; padding:10px 14px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#10b981; color:#042f2e; margin-top:6px;">📂 Načíst mapy & skiny</button>
        </div>
        <div id="pauseResumeBox" style="display:none; margin-top:14px; padding-top:12px; border-top:1px solid #334155;">
          <button onclick="document.body.requestPointerLock()" style="width:100%; padding:10px; border-radius:6px; border:none; font-weight:bold; cursor:pointer; background:#38bdf8; color:#0f172a;">↩ Pokračovat ve hře</button>
        </div>
      </div>

      <!-- PRAVÝ PANEL (SAMOSTATNÁ OKNA + LOBBY) -->
      <div id="rightWindowCol" onclick="event.stopPropagation()" style="width:450px; max-width:90vw; background:rgba(15,23,42,0.94); border:1px solid #38bdf8; border-radius:8px; padding:20px; box-shadow:0 12px 30px rgba(0,0,0,0.6);">
        <div id="mainMenuPanel">
          <!-- Společný výběr týmu a mapy pro Singleplayer i Založení serveru -->
          <div id="sharedMatchSetup">
            <div style="font-size:13px; color:#94a3b8; margin-bottom:6px;">VYBER TÝM A MAPU:</div>
            <div style="display:flex; gap:10px; margin-bottom:10px;">
              <button id="btnTeamCT" onclick="selectTeam('CT')" style="flex:1; padding:9px; border-radius:6px; cursor:pointer; font-weight:bold; background:#2563eb; color:#fff; border:2px solid #fff;">1. Counter-Terrorists (CT)</button>
              <button id="btnTeamT" onclick="selectTeam('T')" style="flex:1; padding:9px; border-radius:6px; cursor:pointer; font-weight:bold; background:#dc2626; color:#fff; border:2px solid transparent;">2. Terrorists (T)</button>
            </div>
            <div id="mapButtonsBar" style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;"></div>
            <div style="margin-bottom:14px; font-size:14px; color:#e2e8f0;">
              Počet botů (0–10): 
              <input type="number" id="botCountInput" min="0" max="10" value="5" onchange="changeBotCount(this.value)" style="width:55px; padding:4px; border-radius:4px; font-weight:bold; text-align:center; background:#1e293b; color:#f59e0b; border:1px solid #f59e0b;">
            </div>
          </div>

          <!-- OKNO 1: SINGLEPLAYER -->
          <div id="tab_single">
            <button onclick="RoundManager.startSingleplayer()" style="width:100%; padding:12px; font-size:16px; font-weight:bold; background:#f59e0b; color:#000; border:none; border-radius:6px; cursor:pointer;">▶ SPUSTIT SINGLEPLAYER</button>
          </div>

          <!-- OKNO 2: SERVER LIST -->
          <div id="tab_servers" style="display:none;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span style="font-weight:bold; color:#38bdf8;">🌐 DOSTUPNÉ ONLINE SERVERY</span>
              <button onclick="MenuManager.refreshServers()" style="padding:5px 10px; background:#10b981; color:#042f2e; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">🔄 Obnovit</button>
            </div>
            <div id="serverListBox" style="max-height:140px; overflow-y:auto; margin-bottom:10px; font-size:12px;"></div>
            <div style="display:flex; gap:6px;">
              <input type="text" id="joinIdInput" placeholder="Přímé ID místnosti (např. CS-4821)" style="padding:6px 8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px; flex:1; text-transform:uppercase;">
              <button onclick="NetworkManager.joinGame(document.getElementById('joinIdInput').value.trim().toUpperCase())" style="padding:6px 12px; background:#f59e0b; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Připojit</button>
            </div>
            <div id="netStatusText" style="font-size:12px; color:#facc15; margin-top:8px;">Stav: Offline</div>
          </div>

          <!-- OKNO 3: ZALOŽIT SERVER -->
          <div id="tab_host" style="display:none;">
            <div style="display:flex; gap:8px; margin-bottom:10px;">
              <input type="text" id="srvNameInput" placeholder="Název serveru (např. CS 1.6 CZ)" style="padding:8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:6px; flex:1;">
              <button onclick="NetworkManager.hostGame()" style="padding:8px 16px; background:#2563eb; color:#fff; font-weight:bold; border:none; border-radius:6px; cursor:pointer;">Založit Server</button>
            </div>
            <div style="font-size:12px; color:#94a3b8;">Po založení se server zapíše do Server Listu a otevře se Lobby.</div>
          </div>

          <!-- OKNO 4: NASTAVENÍ -->
          <div id="tab_settings" style="display:none;">
            <div style="font-weight:bold; color:#38bdf8; margin-bottom:10px;">⚙ NASTAVENÍ OVLÁDÁNÍ A HUDU</div>
            <div style="margin-bottom:12px; font-size:14px;">
              Citlivost myši: <span id="sensValLabel" style="color:#f59e0b; font-weight:bold;">2.2</span>
              <input type="range" min="0.5" max="6.0" step="0.1" value="2.2" oninput="MenuManager.setSensitivity(this.value)" style="width:100%; margin-top:4px;">
            </div>
            <div style="font-size:14px;">
              Barva zaměřovače:
              <div style="display:flex; gap:8px; margin-top:6px;">
                <button onclick="MenuManager.setCrosshairColor('#00ff00')" style="padding:6px 12px; background:#00ff00; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Zelená</button>
                <button onclick="MenuManager.setCrosshairColor('#38bdf8')" style="padding:6px 12px; background:#38bdf8; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Azurová</button>
                <button onclick="MenuManager.setCrosshairColor('#facc15')" style="padding:6px 12px; background:#facc15; color:#000; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Žlutá</button>
                <button onclick="MenuManager.setCrosshairColor('#ef4444')" style="padding:6px 12px; background:#ef4444; color:#fff; font-weight:bold; border:none; border-radius:4px; cursor:pointer;">Červená</button>
              </div>
            </div>
            <div style="margin-top:12px; font-size:14px;">
              Dotykové ovládání (Mobil):
              <select onchange="TouchControls.setMode(this.value)" style="margin-left:6px; padding:4px 8px; background:#1e293b; color:#fff; border:1px solid #475569; border-radius:4px;">
                <option value="auto">Auto (jen mobil)</option>
                <option value="on">Vždy zapnuto</option>
                <option value="off">Vypnuto</option>
              </select>
            </div>
          </div>
        </div>

        <!-- LOBBY PANEL (ZOBRAZÍ SE PO ZALOŽENÍ NEBO PŘIPOJENÍ K SERVERU) -->
        <div id="lobbyPanel" style="display:none;">
          <h2 style="color:#10b981; margin-bottom:8px;">🎮 PŘEDZÁPASOVÉ LOBBY</h2>
          <div id="lobbyInfoText" style="font-size:14px; color:#e2e8f0; margin-bottom:12px;">Čekám na hráče...</div>
          <div style="display:flex; gap:8px; margin-bottom:12px;">
            <button onclick="MenuManager.copyInviteLink()" style="padding:7px 12px; background:#6366f1; color:#fff; font-weight:bold; border:none; border-radius:6px; cursor:pointer;">🔗 Kopírovat odkaz pro kámoše</button>
          </div>
          <div id="lobbyHostControls">
            <button onclick="RoundManager.startMultiplayerMatch()" style="width:100%; padding:12px; font-size:15px; font-weight:bold; background:#10b981; color:#042f2e; border:none; border-radius:6px; cursor:pointer;">▶ SPUSTIT ZÁPAS (FREEZE TIME 3s)</button>
          </div>
          <div id="lobbyClientWait" style="display:none; color:#facc15; font-weight:bold; padding:8px 0;">⏳ Čekám, až Hostitel spustí zápas...</div>
          <button onclick="NetworkManager.disconnect(); RoundManager.enterMenu();" style="margin-top:10px; padding:6px 14px; background:#475569; color:#fff; border:none; border-radius:6px; cursor:pointer;">Odpojit se zpět do Menu</button>
        </div>
      </div>
    `;
    if (typeof RoundManager !== 'undefined') RoundManager.renderMapMenu();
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
    document.getElementById('sensValLabel').textContent = num.toFixed(1);
    if (typeof PlayerController !== 'undefined') PlayerController.mouseSens = num * 0.001;
  },

  setCrosshairColor(hex) {
    this.crosshairColor = hex;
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
    alert(`Odkaz zkopírován do schránky! Pošli ho kámošovi:\n${url}`);
  },

  async refreshServers() {
    const box = document.getElementById('serverListBox');
    if (!box) return;
    box.innerHTML = '<div style="color:#94a3b8;">Hledám aktivní servery...</div>';
    const servers = await NetworkManager.fetchServerList();
    if (servers.length === 0) {
      box.innerHTML = '<div style="color:#94a3b8;">Žádný aktivní server nenalezen.</div>';
      return;
    }
    box.innerHTML = servers.map(s => {
      const isMine = s.id === NetworkManager.myId;
      const actionBtn = isMine
        ? `<span style="color:#f59e0b; font-weight:bold;">TVŮJ SERVER</span>`
        : `<button onclick="NetworkManager.joinGame('${s.id}')" style="background:#f59e0b; color:#000; font-weight:bold; border:none; padding:4px 10px; border-radius:4px; cursor:pointer;">Připojit</button>`;
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:6px 8px; margin-bottom:4px; border-radius:4px;">
          <span><b>${s.name}</b> | ${s.map} (${s.players})</span>
          ${actionBtn}
        </div>
      `;
    }).join('');
  }
};
