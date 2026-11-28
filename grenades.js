// grenades.js - Fyzika granátů (HE, Flashbang, Smoke) a dýmových clon pro CS 1.6 WebGL

const GrenadeSystem = {
  update(dt, ctx) {
    const { scene, camera, obstacles, enemies, activeGrenades, activeSmokes, checkCollision, getFloorHeight, onTeamElimination } = ctx;

    // 1. Pohyb, odrazy a výbuchy letících granátů
    for (let i = activeGrenades.length - 1; i >= 0; i--) {
      const g = activeGrenades.at(i);
      g.userData.vel.y -= 19.8 * dt;
      const nextPos = g.position.clone().addScaledVector(g.userData.vel, dt);
      const floorY = getFloorHeight(nextPos.x, nextPos.z, nextPos.y) + 0.15;

      if (nextPos.y <= floorY) {
        nextPos.y = floorY;
        g.userData.vel.y *= -0.45;
        g.userData.vel.x *= 0.7;
        g.userData.vel.z *= 0.7;
      }
      if (checkCollision(new THREE.Vector3(nextPos.x, nextPos.y + 1.5, nextPos.z))) {
        g.userData.vel.x *= -0.5;
        g.userData.vel.z *= -0.5;
      } else {
        g.position.copy(nextPos);
      }

      g.userData.timer -= dt;
      if (g.userData.timer <= 0) {
        const gType = g.userData.type;

        if (gType === 'grenade') {
          AudioEngine.playShoot(55);
          const boom = new THREE.Mesh(
            new THREE.SphereGeometry(4.5, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.7 })
          );
          boom.position.copy(g.position);
          scene.add(boom);
          setTimeout(() => scene.remove(boom), 180);

          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies.at(j);
            const d = en.position.distanceTo(g.position);
            if (d < 10) {
              en.userData.hp -= Math.round(160 * (1 - d / 10));
              if (en.userData.hp <= 0) {
                const pTeam = en.userData.team === 'T' ? 'CT' : 'T';
                HudEngine.addKillFeed('Ty', pTeam, 'HE Granát', en.userData.name || 'Nepřítel', en.userData.team, false);
                BombSystem.onEnemyKilled(scene, en);
                scene.remove(en);
                enemies.splice(j, 1);
                PlayerController.score += 100;
                PlayerController.money += 300;
              }
            }
          }
          PlayerController.updateHud();
          onTeamElimination();

        } else if (gType === 'flash') {
          AudioEngine.playBeep(2200);
          const fRay = new THREE.Raycaster();
          enemies.forEach(en => {
            const d = en.position.distanceTo(g.position);
            if (d <= 16) {
              fRay.near = 0.1; fRay.far = d;
              fRay.set(en.position, new THREE.Vector3().subVectors(g.position, en.position).normalize());
              if (!fRay.intersectObjects(obstacles, false).at(0)) {
                en.userData.blindTimer = 3.8 * (1 - d / 18);
              }
            }
          });
          const dp = camera.position.distanceTo(g.position);
          if (dp <= 16) {
            const dirP = new THREE.Vector3().subVectors(g.position, camera.position).normalize();
            fRay.near = 0.1; fRay.far = dp;
            fRay.set(camera.position, dirP);
            if (!fRay.intersectObjects(obstacles, false).at(0)) {
              const face = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).dot(dirP);
              if (face > 0.1) {
                PlayerController.blindAlpha = Math.min(1.0, (0.5 + face * 0.7) * (1 - dp / 18));
              }
            }
          }

        } else if (gType === 'smoke') {
          AudioEngine.playShoot(90);
          const sm = new THREE.Mesh(
            new THREE.SphereGeometry(5.2, 16, 16),
            new THREE.MeshLambertMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.86, depthWrite: false })
          );
          sm.position.set(g.position.x, g.position.y + 2.0, g.position.z);
          sm.userData = { timer: 15.0 };
          scene.add(sm);
          activeSmokes.push(sm);
        }

        scene.remove(g);
        activeGrenades.splice(i, 1);
      }
    }

    // 2. Odeznívání oslepení hráče a odpočet dýmových clon
    if (PlayerController.blindAlpha > 0) {
      PlayerController.blindAlpha = Math.max(0, PlayerController.blindAlpha - dt * 0.35);
    }
    HudEngine.updateFlashOverlay(PlayerController.blindAlpha);

    for (let i = activeSmokes.length - 1; i >= 0; i--) {
      const sm = activeSmokes.at(i);
      sm.userData.timer -= dt;
      sm.rotation.y += dt * 0.3;
      if (sm.userData.timer < 3.0) sm.material.opacity = Math.max(0, (sm.userData.timer / 3.0) * 0.86);
      if (sm.userData.timer <= 0) {
        scene.remove(sm);
        activeSmokes.splice(i, 1);
      }
    }
  }
};
