// maps.js - Modulární Map Engine pro CS 1.6 WebGL

window.GAME_MAPS = {};

function registerMap(mapName, buildFn) {
  window.GAME_MAPS[mapName] = buildFn;
}
try {
  const localMaps = JSON.parse(localStorage.getItem('CS16_CUSTOM_MAPS') || '{}');
  Object.values(localMaps).forEach(codeText => new Function('registerMap', codeText)(registerMap));
} catch (e) {}

function buildGameMap(mapName, scene, obstacles) {
  obstacles.forEach(obs => scene.remove(obs));
  obstacles.length = 0;

  const oldFloor = scene.getObjectByName('mapFloor');
  if (oldFloor) scene.remove(oldFloor);

  const mats = MapMaterials.create();

  const mapData = {
    playerSpawn: new THREE.Vector3(0, 1.7, 0),
    enemySpawns: [],
    ctSpawns: [],
    tSpawns: [],
    bombSites: [],
    buyZones: []
  };

  const m = {
    mats,
    setEnvironment(skyHex = 0x87ceeb, fogNear = 25, fogFar = 150) {
      scene.background = new THREE.Color(skyHex);
      scene.fog = new THREE.Fog(skyHex, fogNear, fogFar);
    },
    setFloor(sizeX, sizeZ, matKey = 'sand') {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(sizeX, sizeZ), mats[matKey] || mats.sand);
      floor.rotation.x = -Math.PI / 2;
      floor.name = 'mapFloor';
      scene.add(floor);
    },
    addBox(w, h, d, x, y, z, matKey = 'wall') {
      const mKeyStr = typeof matKey === 'string' ? matKey : 'wall';
      const mat = typeof matKey === 'string' ? (mats[matKey] || mats.wall) : matKey;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.userData.matKey = mKeyStr;
      scene.add(mesh);
      obstacles.push(mesh);
      return mesh;
    },
    addShape(shape, w, h, d, x, y, z, rotStep = 0, matKey = 'wall') {
      const mat = typeof matKey === 'string' ? (mats[matKey] || mats.wall) : matKey;
      const obj = ShapeBuilder.createMapObject(shape, w, h, d, mat);
      if (shape === 'ramp') obj.userData.ramp = { w, h, d, x, y, z, rotStep: rotStep % 4 };
      if (shape === 'cylinder') obj.userData.cylinder = { radius: w / 2 };

      obj.position.set(x, y, z);
      obj.rotation.y = (rotStep * Math.PI) / 2;
      obj.userData.matKey = typeof matKey === 'string' ? matKey : 'wall';
      scene.add(obj);
      obstacles.push(obj);
      return obj;
    },

    addSpawn(team, x, y, z) {
      if (team === 'CT') mapData.ctSpawns.push(new THREE.Vector3(x, y, z));
      else mapData.tSpawns.push(new THREE.Vector3(x, y, z));
    },
    addBombSite(letter, x, y, z) {
      mapData.bombSites.push({ name: letter, pos: new THREE.Vector3(x, y, z) });
    },
    addBuyZone(team, w, d, x, y, z) {
      mapData.buyZones.push({ team, w, d, x, y, z });
    }
  };

  const mapBuilder = window.GAME_MAPS[mapName] || Object.values(window.GAME_MAPS).at(0);
  if (mapBuilder) mapBuilder(m);

  if (mapData.ctSpawns.length === 0) mapData.ctSpawns.push(new THREE.Vector3(0, 1.7, 20));
  if (mapData.tSpawns.length === 0) mapData.tSpawns.push(new THREE.Vector3(0, 1.7, -20));

  mapData.playerSpawn = mapData.ctSpawns.at(0);
  mapData.enemySpawns = mapData.tSpawns;
  return mapData;
}

// Načtení všech mapových .js souborů ze složky (ignoruje systémové skripty)
async function loadMapsFromDirectory(onDoneCallback) {
  if (!window.showDirectoryPicker) {
    alert('Tvůj prohlížeč nepodporuje přímý výběr složky (použij Chrome nebo Edge).');
    return;
  }
  const systemFiles = ['maps.js', 'guns.js', 'enemy.js', 'bomb.js'];
  try {
    const dirHandle = await window.showDirectoryPicker();
    let loadedCount = 0;
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file' && entry.name.endsWith('.js') && !systemFiles.includes(entry.name)) {
        const file = await entry.getFile();
        const codeText = await file.text();
        if (codeText.includes('registerMap(') || codeText.includes('registerSkin(') || codeText.includes('registerGunSkin(')) {
          new Function(codeText)();
          loadedCount++;
        }
      }
    }
    if (onDoneCallback) onDoneCallback(loadedCount);
  } catch (err) {
    console.log('Výběr složky zrušen nebo chyba:', err);
  }
}
