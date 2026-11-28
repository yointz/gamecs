// physics.js - Kolize, gravitace, rampy, schody, válce a průchozí oblouky

const PhysicsEngine = {
  // Výpočet výšky šikmé rampy podle polohy (x, z) a natočení rotStep (0..3)
  getRampSurfaceY(obs, x, z) {
    const r = obs.userData.ramp;
    const box = new THREE.Box3().setFromObject(obs);
    if (x < box.min.x - 0.3 || x > box.max.x + 0.3 || z < box.min.z - 0.3 || z > box.max.z + 0.3) return null;

    let t = 0;
    if (r.rotStep === 0) t = (box.max.z - z) / (box.max.z - box.min.z);
    else if (r.rotStep === 1) t = (box.max.x - x) / (box.max.x - box.min.x);
    else if (r.rotStep === 2) t = (z - box.min.z) / (box.max.z - box.min.z);
    else if (r.rotStep === 3) t = (x - box.min.x) / (box.max.x - box.min.x);

    t = Math.max(0, Math.min(1, t));
    return box.min.y + t * r.h;
  },

  // Zjištění nejvyšší podlahy pod hráčem/objektem
  getFloorHeight(obstacles, x, z, currentFeetY) {
    let maxFloor = 0;
    for (let obs of obstacles) {
      if (obs.userData.ramp) {
        const rampY = this.getRampSurfaceY(obs, x, z);
        if (rampY !== null && currentFeetY >= rampY - 1.15) maxFloor = Math.max(maxFloor, rampY);
        continue;
      }
      const parts = obs.isGroup ? obs.children : [obs];
      for (let part of parts) {
        const box = new THREE.Box3().setFromObject(part);
        if (x >= box.min.x - 0.25 && x <= box.max.x + 0.25 && z >= box.min.z - 0.25 && z <= box.max.z + 0.25) {
          if (currentFeetY >= box.max.y - 1.15) maxFloor = Math.max(maxFloor, box.max.y);
        }
      }
    }
    return maxFloor;
  },

  // Kontrola kolizí se zdmi, bednami, válci a skupinami objektů
  checkCollision(obstacles, pos, currentEyeHeight = 1.7) {
    const feetY = pos.y - currentEyeHeight;
    const pBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(pos.x, feetY + (currentEyeHeight * 0.65), pos.z),
      new THREE.Vector3(0.7, currentEyeHeight * 0.75, 0.7)
    );

    for (let obs of obstacles) {
      if (obs.userData.ramp) {
        const rampY = this.getRampSurfaceY(obs, pos.x, pos.z);
        if (rampY !== null && feetY >= rampY - 1.15) continue;
      }

      if (obs.userData.cylinder) {
        const cBox = new THREE.Box3().setFromObject(obs);
        if (cBox.max.y - feetY > 1.15 && feetY < cBox.max.y) {
          const dist = Math.hypot(pos.x - obs.position.x, pos.z - obs.position.z);
          if (dist < obs.userData.cylinder.radius + 0.35) return true;
        }
        continue;
      }

      const parts = obs.isGroup ? obs.children : [obs];
      for (let part of parts) {
        const oBox = new THREE.Box3().setFromObject(part);
        if (oBox.max.y - feetY <= 1.15) continue;
        if (pBox.intersectsBox(oBox)) return true;
      }
    }
    return false;
  }
};
