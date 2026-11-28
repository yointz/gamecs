// [VRSTVA 1 - JÁDRO] shapes.js - Sdílený stavitel 3D geometrií pro hru i obě studia

const ShapeBuilder = {
  // Základní geometrie dílů (box, cylinder, cone, sphere, wedge)
  createGeometry(shape, w, h, d) {
    if (shape === 'cylinder') {
      return new THREE.CylinderGeometry(w / 2, w / 2, h, 22);
    }
    if (shape === 'cone') {
      return new THREE.ConeGeometry(w / 2, h, 20);
    }
    if (shape === 'sphere') {
      const g = new THREE.SphereGeometry(0.5, 18, 18);
      g.scale(w, h, d);
      return g;
    }
    if (shape === 'wedge' || shape === 'ramp') {
      const s = new THREE.Shape();
      s.moveTo(-d / 2, -h / 2);
      s.lineTo(d / 2, -h / 2);
      s.lineTo(d / 2, h / 2);
      s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
      geo.rotateY(Math.PI / 2);
      geo.translate(-w / 2, 0, 0);
      return geo;
    }
    return new THREE.BoxGeometry(w, h, d);
  },

  // Složené 3D objekty mapy (stairs, arch, cylinder, ramp, box)
  createMapObject(shape, w, h, d, mat) {
    if (shape === 'stairs') {
      const grp = new THREE.Group();
      const steps = Math.max(3, Math.round(h * 3));
      const stepH = h / steps, stepD = d / steps;
      for (let i = 0; i < steps; i++) {
        const curH = stepH * (i + 1);
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, curH, stepD), mat);
        m.position.set(0, -h / 2 + curH / 2, -d / 2 + stepD * (i + 0.5));
        grp.add(m);
      }
      return grp;
    }
    if (shape === 'arch') {
      const grp = new THREE.Group();
      const pillarW = Math.min(w * 0.25, h * 0.35);
      const topH = Math.max(0.6, h * 0.28);
      const legH = h - topH;
      const lP = new THREE.Mesh(new THREE.BoxGeometry(pillarW, legH, d), mat);
      lP.position.set(-w / 2 + pillarW / 2, -h / 2 + legH / 2, 0);
      const rP = new THREE.Mesh(new THREE.BoxGeometry(pillarW, legH, d), mat);
      rP.position.set(w / 2 - pillarW / 2, -h / 2 + legH / 2, 0);
      const tB = new THREE.Mesh(new THREE.BoxGeometry(w, topH, d), mat);
      tB.position.set(0, h / 2 - topH / 2, 0);
      grp.add(lP, rP, tB);
      return grp;
    }
    return new THREE.Mesh(this.createGeometry(shape, w, h, d), mat);
  }
};
