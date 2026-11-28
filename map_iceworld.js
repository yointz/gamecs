// map_iceworld.js - Aréna fy_iceworld

registerMap('fy_iceworld', function(m) {
  m.setEnvironment(0xbae6fd, 15, 85);
  m.setFloor(64, 64, 'iceFloor');

  m.addBox(64, 6, 2, 0, 3, -32, 'ice');
  m.addBox(64, 6, 2, 0, 3, 32, 'ice');
  m.addBox(2, 6, 64, -32, 3, 0, 'ice');
  m.addBox(2, 6, 64, 32, 3, 0, 'ice');

  m.addBox(6, 4.5, 6, -12, 2.25, -12, 'snow');
  m.addBox(6, 4.5, 6, 12, 2.25, -12, 'snow');
  m.addBox(6, 4.5, 6, -12, 2.25, 12, 'snow');
  m.addBox(6, 4.5, 6, 12, 2.25, 12, 'snow');
  m.addBox(3, 2.5, 3, 0, 1.25, 0, 'ice');

  m.addSpawn('CT', 0, 1.7, 25);
  m.addSpawn('CT', -18, 1.7, 22);
  m.addSpawn('CT', 18, 1.7, 22);

  m.addSpawn('T', 0, 1.7, -25);
  m.addSpawn('T', -18, 1.7, -22);
  m.addSpawn('T', 18, 1.7, -22);
});
