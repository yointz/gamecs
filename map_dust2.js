// map_dust2.js - Detailní rekonstrukce DE_DUST2 z CS 1.6 (s rampami, schody, oblouky a sloupy)

registerMap('de_dust2', function(m) {
  m.setEnvironment(0x87ceeb, 30, 165);
  m.setFloor(124, 124, 'sand');

  // Obvodové hradby celé mapy
  m.addBox(124, 12, 2, 0, 6, -62, 'wall'); // Sever
  m.addBox(124, 12, 2, 0, 6, 62, 'wall');  // Jih
  m.addBox(2, 12, 124, -62, 6, 0, 'wall'); // Západ
  m.addBox(2, 12, 124, 62, 6, 0, 'wall');  // Východ

  // === 1. JIH: T-SPAWN (Vyvýšená terasa + plynulé rampy dolů) ===
  m.addBox(84, 1.8, 14, -4, 0.9, 53, 'dark');
  m.addShape('ramp', 12, 1.8, 8, -4, 0.9, 42, 0, 'dark');   // Rampa Suicide dolů na Top Mid
  m.addShape('ramp', 14, 1.8, 8, 26, 0.9, 42, 0, 'dark');   // Rampa k Long Doors
  m.addShape('ramp', 14, 1.8, 8, -34, 0.9, 42, 0, 'dark');  // Rampa k B-Tunelům

  // Dekorace na T-Spawnu a Top Midu (Palma + bedny)
  m.addShape('cylinder', 0.8, 6.5, 0.8, 12, 3.25, 34, 0, 'crate'); // Kmen palmy na Top Midu
  m.addBox(3.5, 2.2, 3.5, 12, 6.8, 34, 'green');                  // Koruna palmy
  m.addBox(3, 2.4, 3, -18, 2.9, 50, 'crate');

  // === 2. VÝCHOD: LONG DOORS, PIT, A-LONG & A-SITE ===
  // Domeček Long Doors s průchozím obloukem
  m.addBox(2, 9, 24, 18, 4.5, 24, 'wall');
  m.addBox(12, 9, 2, 24, 4.5, 35, 'wall');
  m.addShape('arch', 10, 6.5, 2, 35, 3.25, 35, 0, 'wall');        // Vstupní oblouk do Long Doors
  m.addBox(14, 9, 2, 34, 4.5, 21, 'wall');
  m.addBox(26, 0.7, 16, 31, 7.2, 28, 'roof');                     // Střecha domku
  m.addBox(3.6, 3.4, 3.6, 44, 1.7, 25, 'blue');                   // Modrý kontejner (Blue)

  // A-Long koridor + Jáma (Pit) s rampou nahoru
  m.addBox(2, 9, 54, 34, 4.5, -8, 'wall');
  m.addBox(18, 1.2, 12, 51, 0.6, 13, 'dark');                     // Vyvýšený okraj nad Pit
  m.addShape('ramp', 8, 1.2, 7, 46, 0.6, 4, 2, 'dark');           // Rampa z jámy Pit na A-Long
  m.addBox(2.8, 2.0, 5.2, 41, 1.0, -23, 'blue');                  // A-Car (vrak auta na Longu)
  m.addBox(2.2, 1.8, 2.2, 38, 0.9, -21, 'crate');

  // A-Site (Severovýchod + Goose + A-Ramp)
  m.addBox(32, 1.8, 22, 41, 0.9, -49, 'dark');                    // Plošina A-Site
  m.addShape('ramp', 12, 1.8, 9, 47, 0.9, -34, 0, 'dark');        // Plynulá A-Ramp z Longu na A-Site
  m.addBox(3.2, 3.2, 3.2, 39, 3.4, -47, 'crate');                 // Default bedny na A-Site
  m.addBox(2.6, 2.6, 2.6, 42.2, 3.1, -49, 'green');
  m.addBox(2.5, 2.5, 2.5, 39, 6.2, -47, 'green');
  m.addShape('cylinder', 1.4, 2.2, 1.4, 54, 2.9, -56, 0, 'blue'); // Sud v rohu Goose na A

  // === 3. STŘED: MID, XBOX, MID DOORS & CATWALK / SHORT ===
  m.addBox(8, 9, 44, -14, 4.5, 6, 'wall');                        // Středový blok mezi Midem a B-Tunely
  m.addBox(3.4, 2.1, 3.4, 8, 1.05, 6, 'crate');                   // Xbox uprostřed Midu

  // Catwalk & Short na A-Site (se schody od Xboxu)
  m.addBox(16, 2.0, 22, 24, 1.0, -3, 'dark');
  m.addShape('stairs', 7, 2.0, 7, 16, 1.0, 11.5, 0, 'dark');      // Schody na Catwalk u Xboxu
  m.addBox(18, 2.0, 16, 23, 1.0, -25, 'dark');
  m.addBox(1.2, 3.4, 36, 14.5, 1.7, -12, 'wall');                 // Zídka na Shortu
  m.addShape('stairs', 6, 1.8, 5, 25, 1.8, -36, 0, 'dark');       // Schody ze Shortu na A-Site

  // Mid Doors (Pootevřená plechová vrata)
  m.addBox(14, 9, 2, -5, 4.5, -14, 'wall');
  m.addBox(12, 9, 2, 16, 4.5, -14, 'wall');
  m.addBox(12, 2.8, 2, 6, 7.6, -14, 'wall');
  const dLeft = m.addBox(3.4, 6.0, 0.35, 2.8, 3.0, -14.7, 'metal');
  dLeft.rotation.y = 0.35;
  const dRight = m.addBox(3.4, 6.0, 0.35, 9.2, 3.0, -13.3, 'metal');
  dRight.rotation.y = -0.25;
  // === 4. SEVER: CT SPAWN (pod mostem) & CT MID ===
  m.addBox(24, 0.7, 9, 18, 4.2, -34, 'dark');                     // Most (Short Overpass) nad CT Spawnem
  m.addShape('cylinder', 1.8, 4.2, 1.8, 7, 2.1, -34, 0, 'wall');  // Kulatý pilíř mostu u CT Spawnu
  m.addShape('arch', 14, 7.5, 2, -4, 3.75, -36, 0, 'wall');       // Průchozí oblouk z CT Midu na B-Site
  m.addShape('ramp', 10, 1.8, 8, 25, 0.9, -48, 3, 'dark');        // Rampa z CT Spawnu nahoru na A-Site

  // === 5. ZÁPAD: B-TUNNELS (zastřešené se sloupy) & B-SITE ===
  m.addBox(2, 9, 50, -32, 4.5, 8, 'wall');
  m.addBox(28, 0.7, 50, -46, 6.6, 8, 'roof');                     // Střecha Upper B-Tunelu
  m.addShape('cylinder', 2.4, 6.6, 2.4, -46, 3.3, 12, 0, 'dark'); // Kulatý sloup uprostřed B-Tunelu
  m.addShape('stairs', 8, 1.4, 6, -46, 0.7, 30, 2, 'dark');       // Schody do Upper B-Tunelu

  // Lower B-Tunnel (propojka pod mostem na Mid)
  m.addBox(16, 0.7, 12, -24, 5.8, -2, 'roof');
  m.addShape('stairs', 6, 1.2, 5, -24, 0.6, -2, 3, 'dark');

  // B-Site (Severozápad: B-Doors, B-Window, Big Box, Back Plat, B-Car)
  m.addBox(16, 9, 2, -24, 4.5, -18, 'wall');
  m.addBox(10, 9, 2, -55, 4.5, -18, 'wall');
  m.addBox(14, 3.2, 2, -36, 7.4, -18, 'wall');                    // B-Window (Okno na B)
  m.addBox(14, 1.4, 2, -36, 0.7, -18, 'wall');                    // Parapet pod oknem B-Window
  m.addBox(18, 1.4, 12, -50, 0.7, -54, 'dark');                   // Back Plat na B-Site
  m.addShape('ramp', 6, 1.4, 5, -40, 0.7, -54, 1, 'dark');        // Rampa na Back Plat

  m.addBox(4.2, 3.8, 4.2, -36, 1.9, -38, 'green');                // Big Box uprostřed B-Site
  m.addBox(3.0, 2.4, 3.0, -32, 1.2, -36, 'crate');
  m.addBox(3.6, 2.2, 6.0, -53, 1.1, -28, 'blue');                 // B-Car (auto u výlezu z tunelu)
  m.addBox(2.4, 2.2, 2.4, -55, 1.1, -43, 'crate');                // Double stack bedny na B

  // === 6. SPAWN POINTY PRO CT A T ===
  m.addSpawn('CT', 12, 1.7, -42);   // CT Spawn pod mostem
  m.addSpawn('CT', 42, 2.6, -48);   // A-Site
  m.addSpawn('CT', -36, 1.7, -45);  // B-Site
  m.addSpawn('CT', 10, 1.7, -20);   // CT Mid za vraty
  m.addSpawn('CT', 24, 2.8, -18);   // A-Short

  m.addSpawn('T', -4, 2.6, 51);     // T-Spawn terasa
  m.addSpawn('T', 45, 1.7, 10);     // A-Long u Pit
  m.addSpawn('T', 6, 1.7, 14);      // Top Mid
  m.addSpawn('T', -46, 1.7, 18);    // Uvnitř B-Tunelu
  m.addSpawn('T', 28, 1.7, 28);     // Long Doors
  // === 7. NÁKUPNÍ ZÓNY (BUY ZONES) ===
  m.addBuyZone('CT', 26, 18, 14, 0, -44); // Celý CT Spawn pod mostem
  m.addBuyZone('T', 36, 14, -4, 1.8, 53); // Celá T-Spawn terasa
});
