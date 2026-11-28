// de_cust.js - Vygenerováno ve 3D Map Studiu
registerMap('de_cust', function(m) {
  m.setEnvironment(0x87ceeb, 25, 140);
  m.setFloor(100, 100, 'sand');

  m.addBox(1, 3, 50, 17, 1.50, 2, 'wall');
  m.addBox(1, 3, 50, -28, 1.50, 2, 'wall');
  m.addBox(50, 3, 1, -5, 1.50, 27, 'wall');
  m.addBox(50, 3, 1, -5, 1.50, -23, 'wall');
  m.addShape('ramp', 7, 3, 22, -22, 1.50, -10, 2, 'wall');
  m.addShape('stairs', 7, 3, 22, -15, 1.50, 12, 2, 'wall');
  m.addShape('cylinder', 4, 3, 8, -13, 1.50, -2, 2, 'wall');
  m.addShape('cylinder', 4, 3.5, 8, -12, 1.75, -7, 2, 'wall');
  m.addShape('cylinder', 4, 4.5, 8, -9, 2.25, -12, 2, 'wall');
  m.addShape('cylinder', 4, 5, 8, -7, 2.50, -6, 2, 'wall');
  m.addShape('cylinder', 2, 5.5, 8, -9, 2.75, -3, 2, 'wall');
  m.addShape('cylinder', 2, 6, 8, -9, 3.00, 0, 2, 'wall');
  m.addShape('cylinder', 2, 7, 8, -9, 3.50, 4, 2, 'wall');
  m.addShape('cylinder', 2, 7.5, 8, -7, 3.75, 6, 2, 'wall');
  m.addShape('cylinder', 2, 8, 8, -4, 4.00, 6, 2, 'wall');
  m.addShape('cylinder', 2, 8.5, 8, -3, 4.25, 3, 2, 'wall');
  m.addShape('cylinder', 2, 9, 8, -4, 4.50, 0, 2, 'wall');
  m.addShape('cylinder', 2, 9.5, 8, -3, 4.75, -5, 2, 'wall');
  m.addShape('cylinder', 2, 10, 8, -4, 5.00, -11, 2, 'wall');
  m.addShape('arch', 20, 10.5, 1, 1, 5.25, -2, 3, 'wall');
  m.addBox(1, 10.5, 20, 3, 5.25, -2, 'glass');
  m.addSpawn('CT', -15, 1.7, -17);
  m.addSpawn('T', -24, 1.7, 20);
});