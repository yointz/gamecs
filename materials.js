// [VRSTVA 1 - JÁDRO] materials.js - Sdílená paleta povrchů a materiálů mapy

const MapMaterials = {
  create() {
    return {
      sand:      new THREE.MeshLambertMaterial({ color: 0xd8be96 }),
      wall:      new THREE.MeshLambertMaterial({ color: 0xc2a278 }),
      dark:      new THREE.MeshLambertMaterial({ color: 0xa6865e }),
      roof:      new THREE.MeshLambertMaterial({ color: 0x8c6d46 }),
      crate:     new THREE.MeshLambertMaterial({ color: 0x8b5a2b }),
      green:     new THREE.MeshLambertMaterial({ color: 0x3f6212 }),
      metal:     new THREE.MeshLambertMaterial({ color: 0x475569 }),
      blue:      new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }),
      iceFloor:  new THREE.MeshLambertMaterial({ color: 0xe0f2fe }),
      ice:       new THREE.MeshLambertMaterial({ color: 0x38bdf8 }),
      snow:      new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      glass:     new THREE.MeshLambertMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 })
    };
  }
};
