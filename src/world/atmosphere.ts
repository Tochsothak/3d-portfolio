import * as THREE from 'three';

export interface AtmosphereController {
  update: (elapsed: number, nightFactor: number) => void;
  setLanterns: (lamps: THREE.PointLight[], emissives: THREE.MeshStandardMaterial[]) => void;
}

export function createAtmosphere(scene: THREE.Scene): AtmosphereController {
  // Warm dawn-to-indigo sky dome shader (no dominant black!)
  const skyGeo = new THREE.SphereGeometry(160, 48, 32);
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#4a77a8') },
    uMidColor: { value: new THREE.Color('#d8a87e') },
    uHorizonColor: { value: new THREE.Color('#f7d5a8') },
    uSunDir: { value: new THREE.Vector3(-0.45, 0.36, -0.82).normalize() },
    uSunColor: { value: new THREE.Color('#ffe5a8') },
    uNight: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uNight;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.45, 0.65, h));
        col = mix(col, uTopColor, smoothstep(0.62, 0.95, h));

        // Real sun glow
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        float sunGlow = pow(sunAmt, 14.0) * 0.65 + pow(sunAmt, 160.0) * 1.1;
        col += uSunColor * sunGlow * (1.0 - uNight * 0.85);

        // Soft moon halo at night
        vec3 moonDir = normalize(vec3(0.42, 0.48, -0.76));
        float moonAmt = max(dot(dir, moonDir), 0.0);
        col += vec3(0.75, 0.84, 1.0) * (pow(moonAmt, 42.0) * 0.35 + pow(moonAmt, 450.0) * 0.95) * uNight;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Fog matching horizon
  const fog = new THREE.FogExp2('#c9b59d', 0.0075);
  scene.fog = fog;

  // Hemisphere + Directional Sun + Fill Light
  const hemiLight = new THREE.HemisphereLight('#ffe9c4', '#4e6644', 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#ffdfa8', 2.15);
  sunLight.position.set(-28, 26, -34);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 95;
  const d = 28;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight('#8ab4e8', 0.55);
  rimLight.position.set(24, 14, 24);
  scene.add(rimLight);

  // Starfield for Night Gate
  const starCount = 520;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.85 + 0.1);
    const r = 115 + Math.random() * 20;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#fff6dc',
    size: 0.68,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Organic rough clouds (clusters of varied puffs)
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#fff4e4',
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.84,
  });

  const clouds: { mesh: THREE.Group; speed: number; baseZ: number }[] = [];
  for (let c = 0; c < 9; c++) {
    const cg = new THREE.Group();
    const puffs = 5 + Math.floor(Math.random() * 4);
    for (let p = 0; p < puffs; p++) {
      const geo = new THREE.DodecahedronGeometry(1.6 + Math.random() * 1.8, 1);
      const puff = new THREE.Mesh(geo, cloudMat);
      puff.position.set(
        (p - puffs * 0.5) * 1.7 + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.3) * 0.9,
        (Math.random() - 0.5) * 1.4
      );
      puff.scale.set(1.2, 0.72, 1.0);
      cg.add(puff);
    }
    const angle = (c / 9) * Math.PI * 2;
    const dist = 36 + Math.random() * 28;
    cg.position.set(Math.cos(angle) * dist, 16 + Math.random() * 9, Math.sin(angle) * dist);
    cloudGroup.add(cg);
    clouds.push({ mesh: cg, speed: 0.012 + Math.random() * 0.015, baseZ: cg.position.z });
  }
  scene.add(cloudGroup);

  let lampLights: THREE.PointLight[] = [];
  let lampEmissives: THREE.MeshStandardMaterial[] = [];

  // Palette states for dawn -> twilight -> starry indigo night (no dominant black)
  const dayTop = new THREE.Color('#4a77a8');
  const dayMid = new THREE.Color('#d8a87e');
  const dayHor = new THREE.Color('#f7d5a8');
  const nightTop = new THREE.Color('#162447');
  const nightMid = new THREE.Color('#273963');
  const nightHor = new THREE.Color('#3c4d7a');

  const dayFog = new THREE.Color('#cbb69e');
  const nightFog = new THREE.Color('#233258');

  const daySun = new THREE.Color('#ffdfa8');
  const nightMoon = new THREE.Color('#8bb2e8');

  return {
    setLanterns(lamps, emissives) {
      lampLights = lamps;
      lampEmissives = emissives;
    },
    update(elapsed, nightFactor) {
      skyUniforms.uNight.value = nightFactor;
      skyUniforms.uTopColor.value.copy(dayTop).lerp(nightTop, nightFactor);
      skyUniforms.uMidColor.value.copy(dayMid).lerp(nightMid, nightFactor);
      skyUniforms.uHorizonColor.value.copy(dayHor).lerp(nightHor, nightFactor);

      fog.color.copy(dayFog).lerp(nightFog, nightFactor);
      fog.density = 0.0072 + nightFactor * 0.0025;

      sunLight.color.copy(daySun).lerp(nightMoon, nightFactor);
      sunLight.intensity = 2.15 - nightFactor * 1.35;
      hemiLight.intensity = 0.95 - nightFactor * 0.42;

      starMat.opacity = THREE.MathUtils.smoothstep(nightFactor, 0.35, 0.95) * (0.78 + Math.sin(elapsed * 1.4) * 0.14);
      stars.rotation.y = elapsed * 0.005;

      cloudMat.color.copy(new THREE.Color('#fff4e4')).lerp(new THREE.Color('#5a6b96'), nightFactor);
      cloudMat.opacity = 0.84 - nightFactor * 0.45;
      for (const c of clouds) {
        c.mesh.position.x += c.speed * 0.08;
        if (c.mesh.position.x > 65) c.mesh.position.x = -65;
      }

      // Warm stone lamps light up smoothly toward night
      const lampStrength = THREE.MathUtils.smoothstep(nightFactor, 0.18, 0.85);
      for (const light of lampLights) {
        light.intensity = lampStrength * (3.2 + Math.sin(elapsed * 4.5 + light.position.x) * 0.25);
      }
      for (const em of lampEmissives) {
        em.emissiveIntensity = 0.25 + lampStrength * 2.1;
      }
    },
  };
}
