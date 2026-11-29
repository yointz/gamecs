// [VRSTVA 2 - PROJEKTILY & GRANÁTY] grenades.js - Granáty (HE, Flash, Smoke, Molotov, Shockwave, Sonar, Zero-G) + Rakety RPG-7, BFG 9000, Crossbow a Kunai

const GrenadeSystem = {
  activeFires: [], // { mesh, x, y, z, radius, timer, tickTimer, ownerTeam, isLocal }

  clearFires(scene) {
    this.activeFires.forEach(f => scene.remove(f.mesh));
    this.activeFires.length = 0;
  },

  spawnFireZone(scene, x, y, z, ownerTeam = 'T', isLocal = true) {
    const fireMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.5, 0.35, 18),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.65 })
    );
    fireMesh.position.set(x, y + 0.18, z);
    scene.add(fireMesh);
    this.activeFires.push({ mesh: fireMesh, x, y, z, radius: 3.4, timer: 7.0, tickTimer: 0.4, ownerTeam, isLocal });
  },

  // Vytvoření letícího projektilu (RPG raketa, BFG koule, šíp z Crossbow, nůž Kunai)
  spawnProjectile(scene, activeGrenades, projType, pos, vel, ownerTeam = 'CT', isLocal = true) {
    let mesh;
    if (projType === 'rpg') {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.44, 12),
        new THREE.MeshStandardMaterial({ color: 0x3f6212, metalness: 0.5, roughness: 0.4 })
      );
      body.rotation.x = Math.PI / 2;
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.075, 0.22, 12),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 })
      );
      head.rotation.x = -Math.PI / 2;
      head.position.z = -0.32;
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xf97316 })
      );
      flame.position.z = 0.26;
      grp.add(body, head, flame);
      mesh = grp;
    } else if (projType === 'bfg') {
      const grp = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x4ade80 })
      );
      const aura = new THREE.Mesh(
        new THREE.SphereGeometry(0.58, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x16a34a, transparent: true, opacity: 0.45, wireframe: true })
      );
      grp.add(core, aura);
      mesh = grp;
    } else if (projType === 'bolt') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      mesh.rotation.x = Math.PI / 2;
    } else if (projType === 'kunai') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.25, 4), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      mesh.rotation.x = Math.PI / 2;
    } else {
      return;
    }

    mesh.position.copy(pos);
    mesh.lookAt(pos.clone().add(vel));
    mesh.userData = {
      type: projType,
      isProjectile: true,
      vel: vel.clone(),
      timer: projType === 'bfg' ? 4.5 : 3.5,
      zapTimer: 0.16,
      trailTimer: 0.03,
      ownerTeam,
      isLocal
    };
    scene.add(mesh);
    activeGrenades.push(mesh);
  },

  update(dt, ctx) {
    const { scene, camera, obstacles, enemies, activeGrenades, activeSmokes, checkCollision, getFloorHeight, onTeamElimination } = ctx;
    const myNick = typeof ScoreboardManager !== 'undefined' ? ScoreboardManager.nickname : 'Ty';

    // 1. Pohyb, odrazy a výbuchy letících granátů i projektilů
    for (let i = activeGrenades.length - 1; i >= 0; i--) {
      const g = activeGrenades.at(i);
      const gType = g.userData.type;
      const isLocal = g.userData.isLocal !== false;
      const ownerTeam = g.userData.ownerTeam || RoundManager.playerTeam;

      // === SPECIÁLNÍ PŘÍMÉ PROJEKTILY (RPG, BFG, Crossbow šíp, Jett Kunai) ===
      if (g.userData.isProjectile) {
        if (gType === 'bolt' || gType === 'kunai') g.userData.vel.y -= 4.5 * dt;
        const nextPos = g.position.clone().addScaledVector(g.userData.vel, dt);
        const floorY = getFloorHeight(nextPos.x, nextPos.z, nextPos.y);

        // Kouřová stopa za letící raketou RPG-7
        if (gType === 'rpg') {
          g.userData.trailTimer -= dt;
          if (g.userData.trailTimer <= 0) {
            g.userData.trailTimer = 0.035;
            const puff = new THREE.Mesh(
              new THREE.SphereGeometry(0.16, 8, 8),
              new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 })
            );
            puff.position.copy(g.position);
            scene.add(puff);
            setTimeout(() => scene.remove(puff), 260);
          }
        }

        // BFG 9000 během letu rotuje a šlehá zelené blesky po všech nepřátelích v dosahu 12 metrů
        if (gType === 'bfg') {
          g.rotation.z += dt * 8.0;
          g.rotation.y += dt * 5.0;
          g.userData.zapTimer -= dt;
          if (g.userData.zapTimer <= 0) {
            g.userData.zapTimer = 0.20;
            enemies.forEach(en => {
              if (en.userData.hp > 0 && en.userData.team !== ownerTeam && en.position.distanceTo(g.position) < 12.0) {
                PlayerController.spawnTracer(g.position, en.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 0x22c55e);
                en.userData.hp -= 42;
                if (en.userData.hp <= 0) {
                  HudEngine.addKillFeed(isLocal ? myNick : ownerTeam, ownerTeam, 'BFG 9000', en.userData.name || 'Bot', en.userData.team, false);
                  BombSystem.onEnemyKilled(scene, en);
                  en.userData.hp = 0; en.userData.isDying = true; en.userData.deathProgress = 0;
                  if (isLocal) { PlayerController.kills++; PlayerController.score += 100; PlayerController.money += 300; PlayerController.updateHud(); }
                  onTeamElimination();
                }
              }
            });
          }
        }

        // Kontrola přímého zásahu nepřítele nebo překážky/země
        let hitTarget = null;
        for (const en of enemies) {
          if (en.userData.hp > 0 && en.userData.team !== ownerTeam && en.position.distanceTo(nextPos) < 1.25) {
            hitTarget = en;
            break;
          }
        }

        const hitWall = nextPos.y <= floorY + 0.1 || checkCollision(new THREE.Vector3(nextPos.x, nextPos.y + 0.8, nextPos.z));
        g.position.copy(nextPos);
        g.userData.timer -= dt;

        if (hitTarget || hitWall || g.userData.timer <= 0) {
          if (gType === 'rpg' && typeof GadgetSystem !== 'undefined') {
            GadgetSystem.createExplosion(scene, g.position, 220, 7.5, 'RPG-7', ownerTeam, enemies, camera, isLocal);
          } else if (gType === 'bfg' && typeof GadgetSystem !== 'undefined') {
            // Zelená tlaková vlna BFG 9000
            const bfgWave = new THREE.Mesh(
              new THREE.SphereGeometry(8.5, 18, 18),
              new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.65 })
            );
            bfgWave.position.copy(g.position);
            scene.add(bfgWave);
            setTimeout(() => scene.remove(bfgWave), 280);
            GadgetSystem.createExplosion(scene, g.position, 320, 11.5, 'BFG 9000', ownerTeam, enemies, camera, isLocal);
          } else if (hitTarget && (gType === 'bolt' || gType === 'kunai')) {
            const dmg = gType === 'bolt' ? 115 : 65;
            const wName = gType === 'bolt' ? 'HL Crossbow' : 'Jett Kunai';
            AudioEngine.playHeadshot();
            hitTarget.userData.hp -= dmg;
            if (hitTarget.userData.hp <= 0) {
              HudEngine.addKillFeed(isLocal ? myNick : ownerTeam, ownerTeam, wName, hitTarget.userData.name || 'Bot', hitTarget.userData.team, false);
              BombSystem.onEnemyKilled(scene, hitTarget);
              hitTarget.userData.hp = 0; hitTarget.userData.isDying = true; hitTarget.userData.deathProgress = 0;
              if (isLocal) { PlayerController.kills++; PlayerController.score += 100; PlayerController.money += 300; PlayerController.updateHud(); }
              onTeamElimination();
            }
          }
          scene.remove(g);
          activeGrenades.splice(i, 1);
        }
        continue;
      }

      // === KLASICKÉ A SPECIÁLNÍ GRANÁTY ===
      g.userData.vel.y -= 19.8 * dt;
      const nextPos = g.position.clone().addScaledVector(g.userData.vel, dt);
      const floorY = getFloorHeight(nextPos.x, nextPos.z, nextPos.y) + 0.15;

      if (nextPos.y <= floorY) {
        nextPos.y = floorY;
        g.userData.vel.y *= -0.45;
        g.userData.vel.x *= 0.7;
        g.userData.vel.z *= 0.7;
        if (gType === 'molotov') g.userData.timer = 0;
      }
      if (checkCollision(new THREE.Vector3(nextPos.x, nextPos.y + 1.5, nextPos.z))) {
        g.userData.vel.x *= -0.5;
        g.userData.vel.z *= -0.5;
      } else {
        g.position.copy(nextPos);
      }

      g.userData.timer -= dt;
      if (g.userData.timer <= 0) {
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
            if (en.userData.hp <= 0) continue;
            const d = en.position.distanceTo(g.position);
            if (d < 10) {
              en.userData.hp -= Math.round(140 * (1 - d / 10));
              if (en.userData.hp <= 0) {
                const pTeam = en.userData.team === 'T' ? 'CT' : 'T';
                HudEngine.addKillFeed(isLocal ? myNick : pTeam, pTeam, 'HE Granát', en.userData.name || 'Nepřítel', en.userData.team, false);
                BombSystem.onEnemyKilled(scene, en);
                en.userData.hp = 0; en.userData.isDying = true; en.userData.deathProgress = 0;
                if (isLocal) { PlayerController.kills++; PlayerController.score += 100; PlayerController.money += 300; }
              }
            }
          }
          PlayerController.updateHud();
          onTeamElimination();

        } else if (gType === 'flash') {
          AudioEngine.playBeep(2200);
          const fRay = new THREE.Raycaster();
          enemies.forEach(en => {
            if (en.userData.hp <= 0) return;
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

        } else if (gType === 'molotov') {
          AudioEngine.playShoot(85);
          this.spawnFireZone(scene, g.position.x, g.position.y, g.position.z, ownerTeam, isLocal);

        } else if (gType === 'shockwave') {
          AudioEngine.playBeep(480);
          const wave = new THREE.Mesh(
            new THREE.SphereGeometry(5.5, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, wireframe: true })
          );
          wave.position.copy(g.position);
          scene.add(wave);
          setTimeout(() => scene.remove(wave), 200);

          if (!PlayerController.isDead && camera.position.distanceTo(g.position) < 7.5) {
            PlayerController.velY = 14.5;
            PlayerController.canJump = false;
          }
          enemies.forEach(en => {
            if (en.userData.hp > 0 && en.position.distanceTo(g.position) < 7.5) {
              const push = new THREE.Vector3().subVectors(en.position, g.position).normalize();
              en.position.x += push.x * 3.5;
              en.position.z += push.z * 3.5;
              en.position.y += 2.2;
            }
          });

        } else if (gType === 'sonar' && typeof GadgetSystem !== 'undefined') {
          GadgetSystem.triggerSonarPing(scene, g.position, enemies);

        } else if (gType === 'zerog' && typeof GadgetSystem !== 'undefined') {
          GadgetSystem.spawnZeroGZone(scene, g.position);
        }

        scene.remove(g);
        activeGrenades.splice(i, 1);
      }
    }

    // 2. Aktualizace ohnivých zón z Molotovu
    for (let i = this.activeFires.length - 1; i >= 0; i--) {
      const f = this.activeFires[i];
      f.timer -= dt;
      f.tickTimer -= dt;
      if (f.tickTimer <= 0) {
        f.tickTimer = 0.4;
        enemies.forEach(en => {
          if (en.userData.hp > 0 && Math.hypot(en.position.x - f.x, en.position.z - f.z) <= f.radius) {
            en.userData.hp -= 16;
            if (en.userData.hp <= 0) {
              HudEngine.addKillFeed(f.isLocal ? myNick : f.ownerTeam, f.ownerTeam, 'Molotov', en.userData.name || 'Bot', en.userData.team, false);
              BombSystem.onEnemyKilled(scene, en);
              en.userData.hp = 0; en.userData.isDying = true; en.userData.deathProgress = 0;
              if (f.isLocal) { PlayerController.kills++; PlayerController.score += 100; PlayerController.money += 300; PlayerController.updateHud(); }
              onTeamElimination();
            }
          }
        });
        if (!PlayerController.isDead && Math.hypot(camera.position.x - f.x, camera.position.z - f.z) <= f.radius && Math.abs(camera.position.y - f.y) < 2.8) {
          PlayerController.hp = Math.max(0, PlayerController.hp - 14);
          PlayerController.updateHud();
          if (PlayerController.hp <= 0) {
            HudEngine.addKillFeed(f.isLocal ? myNick : 'Nepřítel', f.ownerTeam, 'Molotov', myNick, RoundManager.playerTeam, false);
            PlayerController.enterDeathSpectator('Uhořel jsi v Molotovu!');
          }
        }
      }
      if (f.timer <= 0) {
        scene.remove(f.mesh);
        this.activeFires.splice(i, 1);
      }
    }

    // 3. Odeznívání oslepení hráče a odpočet dýmových clon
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