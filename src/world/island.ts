import * as THREE from 'three';
import {
  createGrassTexture,
  createSandstoneTexture,
  createWoodTexture,
  createHammeredGoldTexture,
  createKbachTexture,
  createWaterBumpTexture,
} from './textures';

export interface IslandBuildResult {
  group: THREE.Group;
  lampLights: THREE.PointLight[];
  lampEmissives: THREE.MeshStandardMaterial[];
  lotusGroup: THREE.Group;
}

export function buildKhmerIsland(): IslandBuildResult {
  const root = new THREE.Group();
  const lampLights: THREE.PointLight[] = [];
  const lampEmissives: THREE.MeshStandardMaterial[] = [];

  // Shared realistic materials
  const grassTex = createGrassTexture(7);
  const sandstoneTex = createSandstoneTexture(3, 2);
  const woodTex = createWoodTexture(2, 2);
  const goldTex = createHammeredGoldTexture();
  const kbachTex = createKbachTexture(8, 1);
  const waterBump = createWaterBumpTexture();

  const grassMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    roughness: 0.92,
    metalness: 0.02,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.88,
    metalness: 0.05,
  });

  const darkStoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    color: '#6b6257',
    roughness: 0.94,
    metalness: 0.04,
  });

  const kbachMat = new THREE.MeshStandardMaterial({
    map: kbachTex,
    roughness: 0.72,
    metalness: 0.18,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.82,
    metalness: 0.04,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    map: goldTex,
    color: '#f2c15a',
    roughness: 0.28,
    metalness: 0.86,
  });

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#2e6f7e',
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    bumpMap: waterBump,
    bumpScale: 0.06,
    transparent: true,
    opacity: 0.9,
  });

  // Helper to enable shadows
  function shadowify(obj: THREE.Object3D, cast = true, receive = true) {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = cast;
        child.receiveShadow = receive;
      }
    });
  }

  // Helper to add a stone lantern with point light
  function addLantern(x: number, y: number, z: number, withLight = true) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.45, 6), stoneMat);
    base.position.y = 0.22;
    g.add(base);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.9, 6), stoneMat);
    post.position.y = 0.88;
    g.add(post);

    const coreMat = new THREE.MeshStandardMaterial({
      color: '#ffdf9e',
      emissive: '#ff9d3b',
      emissiveIntensity: 0.3,
      roughness: 0.4,
    });
    lampEmissives.push(coreMat);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 6), coreMat);
    core.position.y = 1.48;
    g.add(core);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 6), stoneMat);
    cap.position.y = 1.8;
    g.add(cap);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), goldMat);
    finial.position.y = 2.02;
    g.add(finial);

    if (withLight) {
      const pt = new THREE.PointLight('#ffaa4c', 0, 12, 1.8);
      pt.position.set(0, 1.55, 0);
      g.add(pt);
      lampLights.push(pt);
    }

    shadowify(g, true, true);
    root.add(g);
  }

  // 1. FLOATING ISLAND BASE (grass plateau + rocky crags underneath)
  const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(23.5, 22.8, 1.4, 36), grassMat);
  islandTop.position.y = -0.7;
  shadowify(islandTop, false, true);
  root.add(islandTop);

  // Subtle rolling grass mounds
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + 0.3;
    const dist = 14 + (i % 3) * 2.5;
    const mound = new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 10), grassMat);
    mound.scale.set(1.3, 0.22, 1.1);
    mound.position.set(Math.cos(angle) * dist, -0.35, Math.sin(angle) * dist);
    shadowify(mound, false, true);
    root.add(mound);
  }

  // Tapered rocky underside
  const underRockGeo = new THREE.ConeGeometry(22.6, 13.5, 20, 4);
  const posAttr = underRockGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const n = Math.sin(vx * 0.45) * Math.cos(vz * 0.45) * 1.35;
    posAttr.setXYZ(i, vx + n * 0.4, vy, vz + n * 0.4);
  }
  underRockGeo.computeVertexNormals();
  const underRock = new THREE.Mesh(underRockGeo, darkStoneMat);
  underRock.rotation.x = Math.PI;
  underRock.position.y = -8.1;
  shadowify(underRock, true, true);
  root.add(underRock);

  // Secondary floating rock shards
  const shardCoords: [number, number, number, number][] = [
    [-19, -5.5, 11, 2.1],
    [20, -4.8, 10, 1.8],
    [-18, -6.2, -13, 2.3],
    [17, -5.0, -14, 1.9],
    [2, -10.5, 18, 1.5],
  ];
  for (const [sx, sy, sz, sr] of shardCoords) {
    const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), darkStoneMat);
    shard.scale.set(1, 1.45, 1);
    shard.position.set(sx, sy, sz);
    shard.rotation.set(Math.random(), Math.random(), 0);
    root.add(shard);
  }

  // 2. MOAT & LOTUS POND
  const moatRim = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.45, 17.8), stoneMat);
  moatRim.position.set(0, -0.1, -0.5);
  shadowify(moatRim, false, true);
  root.add(moatRim);

  const moatWater = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.48, 16.8), waterMat);
  moatWater.position.set(0, -0.05, -0.5);
  moatWater.receiveShadow = true;
  root.add(moatWater);

  // Lotus pads & blossoms in moat + Learning pond
  const lotusGroup = new THREE.Group();
  const padMat = new THREE.MeshStandardMaterial({ color: '#457842', roughness: 0.72 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: '#f7c5d3', roughness: 0.55 });

  const lotusSpots: [number, number][] = [
    [-6.2, 5.2], [-7.0, 2.0], [6.4, 4.8], [6.8, -2.5],
    [-5.8, -6.4], [5.4, -6.5], [-4.4, 6.2], [4.2, 6.1],
    [10.8, -8.8], [12.4, -8.4], [11.6, -9.5],
  ];
  for (const [lx, lz] of lotusSpots) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), padMat);
    pad.position.set(lx, 0.21, lz);
    lotusGroup.add(pad);

    if (Math.random() > 0.35) {
      const flower = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 7), blossomMat);
      flower.rotation.x = Math.PI;
      flower.position.set(lx + 0.08, 0.32, lz);
      lotusGroup.add(flower);
    }
  }
  root.add(lotusGroup);

  // 3. NAGA-RAILED CAUSEWAY (from Night Gate z=16.5 across moat to Gopura z=8.2)
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 11.5), stoneMat);
  causeway.position.set(0, 0.22, 11.2);
  shadowify(causeway, true, true);
  root.add(causeway);

  // Kbach side trim along causeway
  for (const side of [-1.68, 1.68]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 11.2), kbachMat);
    rail.position.set(side, 0.65, 11.2);
    shadowify(rail, true, true);
    root.add(rail);

    // Sculpted Naga head fan at causeway entrance
    const nagaHeadGroup = new THREE.Group();
    nagaHeadGroup.position.set(side, 0.95, 16.5);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 8), stoneMat);
    neck.rotation.x = 0.25;
    nagaHeadGroup.add(neck);

    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.26, 0.22, 9), kbachMat);
    hood.rotation.x = Math.PI * 0.45;
    hood.position.set(0, 0.48, 0.14);
    nagaHeadGroup.add(hood);

    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 6), goldMat);
    crest.position.set(0, 0.85, 0.15);
    nagaHeadGroup.add(crest);

    shadowify(nagaHeadGroup, true, true);
    root.add(nagaHeadGroup);
  }

  // 4. THREE CARVED TERRACES + GOPURA + LIBRARY SHRINES + 5 LOTUS-BUD PRASAT TOWERS
  const templeGroup = new THREE.Group();
  templeGroup.position.set(0, 0, -0.5);

  const terraceSpecs: [number, number, number][] = [
    [13.4, 0.9, 13.4],
    [10.2, 1.1, 10.2],
    [7.2, 1.2, 7.2],
  ];
  let currentY = 0.2;
  for (let t = 0; t < terraceSpecs.length; t++) {
    const [w, h, d] = terraceSpecs[t];
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat);
    terrace.position.y = currentY + h * 0.5;
    templeGroup.add(terrace);

    // Kbach frieze band
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.26, d + 0.14), kbachMat);
    frieze.position.y = currentY + h - 0.16;
    templeGroup.add(frieze);

    // Corner golden finials on terraces
    for (const cx of [-w * 0.47, w * 0.47]) {
      for (const cz of [-d * 0.47, d * 0.47]) {
        const cornerFin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 6), goldMat);
        cornerFin.position.set(cx, currentY + h + 0.24, cz);
        templeGroup.add(cornerFin);
      }
    }
    currentY += h;
  }

  // Front stone staircase up the 3 terraces
  for (let s = 0; s < 10; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.32, 0.55), stoneMat);
    step.position.set(0, 0.32 + s * 0.31, 6.95 - s * 0.38);
    templeGroup.add(step);
  }

  // Gopura entrance gate at front of first terrace
  const gopura = new THREE.Group();
  gopura.position.set(0, 1.1, 6.2);
  for (const gx of [-1.35, 1.35]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 0.9), stoneMat);
    pillar.position.set(gx, 1.1, 0);
    gopura.add(pillar);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 1.1), kbachMat);
  lintel.position.set(0, 2.35, 0);
  gopura.add(lintel);
  const gopuraRoof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.4, 4), stoneMat);
  gopuraRoof.rotation.y = Math.PI * 0.25;
  gopuraRoof.position.set(0, 3.3, 0);
  gopura.add(gopuraRoof);
  const gopuraGold = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 8), goldMat);
  gopuraGold.position.set(0, 4.2, 0);
  gopura.add(gopuraGold);
  templeGroup.add(gopura);

  // Two Library Shrines on lower terrace flanks
  for (const lx of [-4.9, 4.9]) {
    const lib = new THREE.Group();
    lib.position.set(lx, 1.1, 3.8);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 2.2), stoneMat);
    body.position.y = 0.7;
    lib.add(body);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1.25, 1.0, 4), kbachMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = 1.9;
    lib.add(roof);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), goldMat);
    tip.position.y = 2.55;
    lib.add(tip);
    templeGroup.add(lib);
  }

  // Helper to build a Khmer Lotus-Bud Prasat Tower
  function buildPrasatTower(x: number, y: number, z: number, scale: number) {
    const tower = new THREE.Group();
    tower.position.set(x, y, z);
    tower.scale.setScalar(scale);

    // Sanctum base
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), stoneMat);
    base.position.y = 1.1;
    tower.add(base);

    // False doors / kbach reliefs on 4 faces
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.42, 2.54), kbachMat);
    trim.position.y = 2.05;
    tower.add(trim);

    // Diminishing sandstone & gold-ringed lotus tiers (5 tiers)
    let ty = 2.2;
    for (let tier = 0; tier < 5; tier++) {
      const w = 2.15 - tier * 0.34;
      const h = 0.78 - tier * 0.07;
      const tierMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), stoneMat);
      tierMesh.position.y = ty + h * 0.5;
      tower.add(tierMesh);

      // Gold ring accent on each tier
      const goldRing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, 0.11, w + 0.09), goldMat);
      goldRing.position.y = ty + h - 0.05;
      tower.add(goldRing);

      ty += h;
    }

    // Crowned Lotus-Bud Spire + Hammered Gold Finial
    const lotusBud = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), goldMat);
    lotusBud.scale.set(1, 1.55, 1);
    lotusBud.position.y = ty + 0.52;
    tower.add(lotusBud);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.25, 10), goldMat);
    spire.position.y = ty + 1.55;
    tower.add(spire);

    templeGroup.add(tower);
  }

  // Five Prasat Towers in Quincunx (on top of the 3rd terrace, y = 3.4)
  buildPrasatTower(0, 3.4, 0, 1.28); // Tall central prasat
  buildPrasatTower(-2.45, 3.4, 2.45, 0.84);
  buildPrasatTower(2.45, 3.4, 2.45, 0.84);
  buildPrasatTower(-2.45, 3.4, -2.45, 0.84);
  buildPrasatTower(2.45, 3.4, -2.45, 0.84);

  shadowify(templeGroup, true, true);
  root.add(templeGroup);

  // 5. STOP LANDMARKS (Origin, Creative Lab, Projects, Learning, Night Gate)
  // Stop 2: Origin Pavilion (-11.5, 0, 7.5)
  const originGroup = new THREE.Group();
  originGroup.position.set(-11.5, 0, 7.5);
  const originBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.45, 8), stoneMat);
  originBase.position.y = 0.22;
  originGroup.add(originBase);
  for (const px of [-1.6, 1.6]) {
    for (const pz of [-1.6, 1.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.4, 8), woodMat);
      post.position.set(px, 1.5, pz);
      originGroup.add(post);
    }
  }
  const originRoof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 1.35, 4), woodMat);
  originRoof.rotation.y = Math.PI * 0.25;
  originRoof.position.y = 3.25;
  originGroup.add(originRoof);
  // Machine-shop gear & anvil tribute on table
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.8), woodMat);
  bench.position.set(0, 0.75, 0);
  originGroup.add(bench);
  const gear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 12), goldMat);
  gear.rotation.x = Math.PI * 0.5;
  gear.position.set(0, 1.15, 0);
  originGroup.add(gear);
  shadowify(originGroup, true, true);
  root.add(originGroup);
  addLantern(-9.2, 0, 9.2);

  // Stop 3: Creative Lab Pavilion (11.5, 0, 7.0)
  const labGroup = new THREE.Group();
  labGroup.position.set(11.5, 0, 7.0);
  const labBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.45, 8), stoneMat);
  labBase.position.y = 0.22;
  labGroup.add(labBase);
  for (const px of [-1.7, 1.7]) {
    for (const pz of [-1.5, 1.5]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.5, 8), woodMat);
      post.position.set(px, 1.5, pz);
      labGroup.add(post);
    }
  }
  const labRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.4, 4), kbachMat);
  labRoof.rotation.y = Math.PI * 0.25;
  labRoof.position.y = 3.35;
  labGroup.add(labRoof);
  // Laptop / studio desk silhouette
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 0.85), woodMat);
  desk.position.set(0, 0.75, 0);
  labGroup.add(desk);
  const screenMat = new THREE.MeshStandardMaterial({
    color: '#cce8ff',
    emissive: '#6cb8ff',
    emissiveIntensity: 0.9,
  });
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.05), screenMat);
  screen.position.set(0, 1.36, -0.15);
  screen.rotation.x = -0.15;
  labGroup.add(screen);
  shadowify(labGroup, true, true);
  root.add(labGroup);
  addLantern(9.2, 0, 8.8);

  // Stop 4: Projects Gallery Courtyard (-11.5, 0, -6.5)
  const projGroup = new THREE.Group();
  projGroup.position.set(-11.5, 0, -6.5);
  const projBase = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.45, 12), stoneMat);
  projBase.position.y = 0.22;
  projGroup.add(projBase);
  // 7 golden-capped steles arranged in a crescent
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    const stele = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.5 + (i % 2) * 0.35, 0.45), stoneMat);
    stele.position.set(Math.cos(a) * 2.3, 1.15, Math.sin(a) * 2.3);
    projGroup.add(stele);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.4, 4), goldMat);
    cap.rotation.y = Math.PI * 0.25;
    cap.position.set(Math.cos(a) * 2.3, 2.08 + (i % 2) * 0.35, Math.sin(a) * 2.3);
    projGroup.add(cap);
  }
  shadowify(projGroup, true, true);
  root.add(projGroup);
  addLantern(-8.8, 0, -4.5);

  // Stop 5: Learning Scholar Pavilion + Lotus Pond (11.5, 0, -6.5)
  const learnGroup = new THREE.Group();
  learnGroup.position.set(11.5, 0, -6.5);
  const learnBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.45, 10), stoneMat);
  learnBase.position.y = 0.22;
  learnGroup.add(learnBase);
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.22, 18), waterMat);
  pond.position.set(0, 0.14, -2.5);
  learnGroup.add(pond);
  for (const px of [-1.4, 1.4]) {
    for (const pz of [-1.2, 1.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.3, 8), woodMat);
      post.position.set(px, 1.4, pz);
      learnGroup.add(post);
    }
  }
  const learnRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 6), woodMat);
  learnRoof.position.y = 3.1;
  learnGroup.add(learnRoof);
  shadowify(learnGroup, true, true);
  root.add(learnGroup);
  addLantern(9.2, 0, -4.8);

  // Stop 7: Night Gate — Contact (0, 0, 16.5)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 16.5);
  for (const gx of [-2.1, 2.1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.2, 0.95), stoneMat);
    col.position.set(gx, 1.6, 0);
    gateGroup.add(col);
    const colCap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.8, 4), kbachMat);
    colCap.rotation.y = Math.PI * 0.25;
    colCap.position.set(gx, 3.55, 0);
    gateGroup.add(colCap);
  }
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.72, 1.15), kbachMat);
  gateArch.position.set(0, 3.3, 0);
  gateGroup.add(gateArch);
  const gatePeak = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.4, 4), stoneMat);
  gatePeak.rotation.y = Math.PI * 0.25;
  gatePeak.position.set(0, 4.35, 0);
  gateGroup.add(gatePeak);
  const gateFinial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 8), goldMat);
  gateFinial.position.set(0, 5.2, 0);
  gateGroup.add(gateFinial);
  shadowify(gateGroup, true, true);
  root.add(gateGroup);

  // Twin Night Gate Lanterns (brightest at night!)
  addLantern(-3.0, 0, 17.2, true);
  addLantern(3.0, 0, 17.2, true);
  addLantern(-2.2, 0, 12.2, true);
  addLantern(2.2, 0, 12.2, true);

  // 6. SUGAR PALMS & ROUGH TROPICAL TREES
  const palmPositions: [number, number, number][] = [
    [-16.5, 0, 13.0],
    [-18.2, 0, 2.0],
    [-15.8, 0, -13.5],
    [16.2, 0, 12.8],
    [18.0, 0, 1.5],
    [15.6, 0, -13.0],
    [-7.5, 0, -16.5],
    [7.8, 0, -16.2],
  ];

  const frondMat = new THREE.MeshStandardMaterial({ color: '#476e35', roughness: 0.85, side: THREE.DoubleSide });

  for (const [px, py, pz] of palmPositions) {
    const palm = new THREE.Group();
    palm.position.set(px, py, pz);
    const height = 5.4 + Math.random() * 2.2;
    const lean = (Math.random() - 0.5) * 0.14;

    const segs = 7;
    for (let s = 0; s < segs; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 - s * 0.012, 0.22 - s * 0.012, height / segs + 0.08, 7),
        woodMat
      );
      seg.position.set(lean * s * 0.6, (s + 0.5) * (height / segs), 0);
      seg.rotation.z = -lean * 0.25;
      palm.add(seg);
    }

    const crownY = height;
    const crownX = lean * (segs - 1) * 0.6;
    for (let f = 0; f < 9; f++) {
      const fa = (f / 9) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 4), frondMat);
      frond.scale.set(0.9, 1.0, 0.22);
      frond.position.set(crownX + Math.cos(fa) * 0.9, crownY + 0.15, Math.sin(fa) * 0.9);
      frond.rotation.order = 'YXZ';
      frond.rotation.y = -fa + Math.PI * 0.5;
      frond.rotation.x = 1.05;
      palm.add(frond);
    }

    shadowify(palm, true, true);
    root.add(palm);
  }

  // Rough organic canopy trees
  const treeCoords: [number, number][] = [
    [-14.5, 11.5], [-15.2, -1.5], [-13.5, -12.0],
    [14.8, 11.2], [15.0, -1.0], [13.8, -11.5],
    [-6.5, 14.5], [6.5, 14.5],
  ];
  const canopyMat = new THREE.MeshStandardMaterial({ color: '#3f6332', roughness: 0.92 });
  for (const [tx, tz] of treeCoords) {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 7), woodMat);
    trunk.position.y = 1.1;
    tree.add(trunk);

    for (let c = 0; c < 4; c++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + Math.random() * 0.45, 0), canopyMat);
      puff.position.set((Math.random() - 0.5) * 0.9, 2.3 + Math.random() * 0.7, (Math.random() - 0.5) * 0.9);
      puff.rotation.set(Math.random(), Math.random(), 0);
      tree.add(puff);
    }
    shadowify(tree, true, true);
    root.add(tree);
  }

  return { group: root, lampLights, lampEmissives, lotusGroup };
}
