import * as THREE from 'three';
import { STOPS, type StopConfig } from '../data/portfolio';
import { createAtmosphere } from './atmosphere';
import { buildKhmerIsland } from './island';

export interface WorldLabelProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface WorldEngineCallbacks {
  onStopChange: (stop: StopConfig) => void;
  onLabelsUpdate: (labels: WorldLabelProjection[], currentIndex: number) => void;
}

export class WorldEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private atmosphere: ReturnType<typeof createAtmosphere>;
  private island: ReturnType<typeof buildKhmerIsland>;
  private callbacks: WorldEngineCallbacks;

  private currentIndex = 0;
  private targetCameraPos = new THREE.Vector3(...STOPS[0].cameraPos);
  private currentCameraPos = new THREE.Vector3(...STOPS[0].cameraPos);
  private targetLookAt = new THREE.Vector3(...STOPS[0].targetPos);
  private currentLookAt = new THREE.Vector3(...STOPS[0].targetPos);

  private currentNight = 0;
  private targetNight = 0;

  private pointerOffset = new THREE.Vector2(0, 0);
  private clock = new THREE.Clock();
  private rafId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: WorldEngineCallbacks) {
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.2,
      260
    );
    this.camera.position.copy(this.currentCameraPos);
    this.camera.lookAt(this.currentLookAt);

    this.atmosphere = createAtmosphere(this.scene);
    this.island = buildKhmerIsland();
    this.scene.add(this.island.group);
    this.atmosphere.setLanterns(this.island.lampLights, this.island.lampEmissives);

    this.bindEvents();
    this.rafId = requestAnimationFrame(this.animate);
  }

  public goToStop(index: number) {
    const clamped = Math.max(0, Math.min(STOPS.length - 1, index));
    if (clamped === this.currentIndex) return;
    this.currentIndex = clamped;
    const stop = STOPS[clamped];
    this.targetCameraPos.set(...stop.cameraPos);
    this.targetLookAt.set(...stop.targetPos);
    this.targetNight = stop.nightFactor;
    this.callbacks.onStopChange(stop);
  }

  public getCurrentIndex(): number {
    return this.currentIndex;
  }

  private onResize = () => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.camera.aspect = w / h;
    // Slightly wider FOV on portrait phones so the whole island fits nicely
    this.camera.fov = w < h ? 58 : 46;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.pointerOffset.set(nx * 0.65, ny * 0.35);
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.onResize();
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle floating island bobbing
    this.island.group.position.y = Math.sin(elapsed * 0.65) * 0.16;

    // Smooth camera flight (slow, cinematic damping)
    const lerpSpeed = 1 - Math.exp(-dt * 2.2);
    const desiredCam = this.targetCameraPos.clone();
    desiredCam.x += this.pointerOffset.x;
    desiredCam.y -= this.pointerOffset.y;

    this.currentCameraPos.lerp(desiredCam, lerpSpeed);
    this.currentLookAt.lerp(this.targetLookAt, lerpSpeed);

    this.camera.position.copy(this.currentCameraPos);
    this.camera.lookAt(this.currentLookAt);

    // Smooth dawn-to-night transition
    this.currentNight = THREE.MathUtils.lerp(this.currentNight, this.targetNight, 1 - Math.exp(-dt * 1.8));
    this.atmosphere.update(elapsed, this.currentNight);

    this.renderer.render(this.scene, this.camera);

    // Project 3D stop anchors to 2D screen coordinates for world labels
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    const tempV = new THREE.Vector3();
    const projections: WorldLabelProjection[] = STOPS.map((stop) => {
      tempV.set(
        stop.anchorPos[0],
        stop.anchorPos[1] + this.island.group.position.y,
        stop.anchorPos[2]
      );
      tempV.project(this.camera);
      const visible = tempV.z < 1 && tempV.z > -1;
      return {
        id: stop.id,
        x: (tempV.x * 0.5 + 0.5) * w,
        y: (-tempV.y * 0.5 + 0.5) * h,
        visible,
      };
    });
    this.callbacks.onLabelsUpdate(projections, this.currentIndex);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    this.renderer.dispose();
  }
}
