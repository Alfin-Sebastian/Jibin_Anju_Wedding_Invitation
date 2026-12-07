import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraPose, WEDDING_STAGES, WeddingStageId } from './stageConfig';

interface SmokePuff {
  mesh: THREE.Mesh;
  age: number;
  maxAge: number;
  driftX: number;
  driftY: number;
}

interface TwinkleStar {
  mesh: THREE.Mesh;
  baseScale: number;
  phase: number;
  speed: number;
}

interface SwayTree {
  group: THREE.Group;
  phase: number;
  amplitude: number;
}

// Module-scope reusable scratch objects (zero GC inside animation loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 1.8, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createWatercolorWashTexture(
  baseHex: string,
  accentHex: string,
  verticalFade = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 24; i++) {
    const x = ((i * 73) % 220) + 18;
    const y = ((i * 59) % 190) + 16;
    const r = 38 + (i % 5) * 20;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, accentHex);
    grad.addColorStop(1, 'rgba(251, 248, 243, 0)');
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (verticalFade) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createLinearGradient(0, 0, 0, 256);
    mask.addColorStop(0, 'rgba(0,0,0,0.9)');
    mask.addColorStop(0.55, 'rgba(0,0,0,0.65)');
    mask.addColorStop(0.88, 'rgba(0,0,0,0.12)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = 'source-over';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const outerGlow = ctx.createRadialGradient(256, 256, 120, 256, 256, 245);
  outerGlow.addColorStop(0, 'rgba(243, 219, 185, 0.92)');
  outerGlow.addColorStop(0.62, 'rgba(245, 224, 194, 0.72)');
  outerGlow.addColorStop(0.72, 'rgba(245, 224, 194, 0.12)');
  outerGlow.addColorStop(1, 'rgba(251, 248, 243, 0)');
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, 512, 512);

  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 256, 165, 0, Math.PI * 2);
  ctx.clip();

  const innerGrad = ctx.createLinearGradient(140, 120, 380, 390);
  innerGrad.addColorStop(0, '#f8e6cb');
  innerGrad.addColorStop(0.55, '#efd3ad');
  innerGrad.addColorStop(1, '#e6c394');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(80, 80, 360, 360);

  ctx.fillStyle = 'rgba(205, 166, 114, 0.14)';
  [
    [210, 215, 38],
    [295, 265, 52],
    [235, 315, 28],
    [310, 195, 24],
  ].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.strokeStyle = 'rgba(182, 145, 76, 0.75)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(256, 256, 166, 0.25, Math.PI * 1.92);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.strokeStyle = '#b9934c';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;

  const rays = [
    [64, 12, 64, 116],
    [12, 64, 116, 64],
    [28, 28, 100, 100],
    [100, 28, 28, 100],
  ];
  rays.forEach(([x1, y1, x2, y2], idx) => {
    ctx.globalAlpha = idx < 2 ? 0.92 : 0.65;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTreeWatercolorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Soft watercolor trunk
  const trunkGrad = ctx.createLinearGradient(120, 260, 136, 480);
  trunkGrad.addColorStop(0, 'rgba(110, 96, 76, 0.5)');
  trunkGrad.addColorStop(1, 'rgba(110, 96, 76, 0)');
  ctx.fillStyle = trunkGrad;
  ctx.fillRect(122, 260, 12, 220);

  // Feathery overlapping watercolor foliage daubs (no sharp geometric triangles)
  const layers = 28;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1); // 0 top -> 1 bottom
    const cy = 54 + t * 380;
    const spread = 14 + t * 68;
    const blobs = i < 4 ? 1 : 3;

    for (let b = 0; b < blobs; b++) {
      const offsetFrac = blobs === 1 ? 0 : (b - 1) * 0.58;
      const jitter = Math.sin(i * 7.3 + b * 2.1) * 9;
      const cx = 128 + offsetFrac * spread + jitter;
      const radius = 16 + t * 24 + (b % 2) * 5;
      const alpha = (0.19 + (1 - t) * 0.14) * (1 - Math.max(0, t - 0.8) * 3.5);

      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
      grad.addColorStop(0, `rgba(102, 96, 68, ${Math.max(0.05, alpha)})`);
      grad.addColorStop(0.55, `rgba(128, 118, 86, ${Math.max(0.03, alpha * 0.72)})`);
      grad.addColorStop(1, 'rgba(251, 248, 243, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft hand-sketched gold-ink boughs & warm fairy lights
  ctx.strokeStyle = 'rgba(198, 162, 92, 0.52)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  [
    [128, 65, 148, 125],
    [125, 130, 102, 188],
    [130, 190, 162, 255],
    [124, 245, 92, 315],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 4, (y1 + y2) / 2 - 4, x2, y2);
    ctx.stroke();
  });

  const lights = [
    [122, 118],
    [142, 168],
    [106, 224],
    [152, 258],
    [124, 305],
    [94, 342],
    [158, 355],
  ];
  lights.forEach(([lx, ly]) => {
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 15);
    glow.addColorStop(0, 'rgba(252, 232, 178, 0.92)');
    glow.addColorStop(0.45, 'rgba(229, 193, 122, 0.42)');
    glow.addColorStop(1, 'rgba(229, 193, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 15, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class PaintedPaperWorld {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly startTimeMs = performance.now();
  private lastTickMs = performance.now();
  private readonly isSoftwareGl: boolean;

  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly stars: TwinkleStar[] = [];
  private readonly trees: SwayTree[] = [];
  private readonly smokePuffs: SmokePuff[] = [];
  private readonly trainWheels: THREE.Mesh[] = [];
  private readonly windowMeshes: THREE.MeshStandardMaterial[] = [];

  private moonMesh!: THREE.Mesh;
  private trainGroup!: THREE.Group;
  private smokeTimer = 0;
  private trainX = -1.6;

  private targetPose: CameraPose = WEDDING_STAGES[0].camera;
  private pointerX = 0;
  private pointerY = 0;

  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement, initialStage: WeddingStageId) {
    this.container = container;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, window.innerWidth, 1);
    const height = Math.max(container.clientHeight, window.innerHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.setClearColor(0xfbf8f3, 1);
    this.renderer.shadowMap.enabled = false;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xfbf8f3);
    this.scene.fog = new THREE.FogExp2(0xfbf8f3, 0.011);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmrem.dispose();

    const startStage =
      WEDDING_STAGES.find((s) => s.id === initialStage) ?? WEDDING_STAGES[0];
    this.targetPose = startStage.camera;

    this.camera = new THREE.PerspectiveCamera(
      startStage.camera.fov,
      width / height,
      0.1,
      160
    );
    this.camera.position.set(...startStage.camera.position);
    _currentLook.set(...startStage.camera.target);
    this.camera.lookAt(_currentLook);

    this.buildLighting();
    this.buildMoonAndStars();
    this.buildPaintedHills();
    this.buildSolomeoVillage();
    this.buildRailwayAndTrain();
    this.buildForegroundTrees();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });

    this.tick();
  }

  public setStage(stageId: WeddingStageId): void {
    const found = WEDDING_STAGES.find((s) => s.id === stageId);
    if (found) {
      this.targetPose = found.camera;
    }
  }

  private buildLighting(): void {
    const hemi = new THREE.HemisphereLight(0xfff9ee, 0xd9cbb4, 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 1.45);
    key.position.set(-10, 14, 18);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xe5d3b3, 0.65);
    rim.position.set(12, 8, -10);
    this.scene.add(rim);
  }

  private buildMoonAndStars(): void {
    const moonTex = createMoonTexture();
    moonTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(moonTex);

    const moonGeo = new THREE.PlaneGeometry(5.6, 5.6);
    const moonMat = new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      depthWrite: false,
    });
    this.disposables.push(moonGeo, moonMat);

    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.position.set(-5.9, 5.2, -12);
    this.scene.add(this.moonMesh);

    const starTex = createStarTexture();
    this.disposables.push(starTex);
    const starGeo = new THREE.PlaneGeometry(1, 1);
    const starMat = new THREE.MeshBasicMaterial({
      map: starTex,
      transparent: true,
      depthWrite: false,
    });
    this.disposables.push(starGeo, starMat);

    const starCoords: Array<[number, number, number, number]> = [
      [-12.5, 7.6, -10, 1.25],
      [-9.2, 6.2, -9, 0.52],
      [-2.1, 7.4, -11, 0.48],
      [2.6, 7.2, -10, 1.05],
      [4.9, 6.8, -9, 0.45],
      [7.5, 7.5, -11, 0.42],
      [11.4, 5.9, -9, 1.45],
      [13.2, 5.1, -10, 0.4],
      [-6.5, 3.8, -10, 0.38],
      [0.8, 5.2, -11, 0.44],
      [-14.0, 5.2, -11, 0.62],
      [8.8, 3.6, -10, 0.55],
    ];

    starCoords.forEach(([x, y, z, scale], idx) => {
      const m = new THREE.Mesh(starGeo, starMat);
      m.position.set(x, y, z);
      m.scale.setScalar(scale);
      m.rotation.z = idx * 0.4;
      this.scene.add(m);
      this.stars.push({
        mesh: m,
        baseScale: scale,
        phase: idx * 0.9,
        speed: 1.1 + (idx % 4) * 0.35,
      });
    });
  }

  private buildPaintedHills(): void {
    const hillConfigs = [
      {
        z: -14,
        baseColor: '#eee6d8',
        accent: '#d5c5ad',
        peaks: [
          [-26, -3.5],
          [-14, 3.2],
          [-5, 0.4],
          [3, 3.8],
          [11, 1.4],
          [19, 3.6],
          [28, -3.5],
        ],
      },
      {
        z: -8.5,
        baseColor: '#e9dfd0',
        accent: '#cbb89b',
        peaks: [
          [-26, -4],
          [-16, 1.6],
          [-6, -0.4],
          [2, 1.9],
          [12, 0.6],
          [24, -4],
        ],
      },
      {
        z: -2.5,
        baseColor: '#f2ece1',
        accent: '#d9ccb6',
        peaks: [
          [-26, -4.5],
          [-11, -0.6],
          [0, -1.6],
          [12, -0.3],
          [26, -4.5],
        ],
      },
    ];

    const goldLineMat = new THREE.LineBasicMaterial({
      color: 0xb9944c,
      transparent: true,
      opacity: 0.72,
    });
    this.disposables.push(goldLineMat);

    hillConfigs.forEach((cfg) => {
      const curvePts = cfg.peaks.map(([x, y]) => new THREE.Vector2(x, y));
      const spline = new THREE.SplineCurve(curvePts);
      const sampled = spline.getPoints(64);

      const shape = new THREE.Shape();
      shape.moveTo(-28, -9);
      sampled.forEach((p) => shape.lineTo(p.x, p.y));
      shape.lineTo(28, -9);
      shape.closePath();

      const tex = createWatercolorWashTexture(cfg.baseColor, cfg.accent, true);
      this.disposables.push(tex);
      const geo = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      this.disposables.push(geo, mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = cfg.z;
      this.scene.add(mesh);

      // Delicate antique-gold ink contour along ridge crest
      const linePts = sampled.slice(4, -4).map((p) => new THREE.Vector3(p.x, p.y + 0.03, cfg.z + 0.05));
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      this.disposables.push(lineGeo);
      const ridge = new THREE.Line(lineGeo, goldLineMat);
      this.scene.add(ridge);
    });
  }

  private buildSolomeoVillage(): void {
    // Composite multi-part Tuscan/Umbrian hilltop chapel & Villa Solomeo
    const village = new THREE.Group();
    village.position.set(5.4, 0.9, -7.2);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xe7dcc9,
      roughness: 0.88,
      metalness: 0.04,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0xb99d77,
      roughness: 0.75,
      metalness: 0.08,
    });
    const goldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xc59f57,
      roughness: 0.32,
      metalness: 0.75,
    });
    const cypressMat = new THREE.MeshStandardMaterial({
      color: 0x7c7a58,
      roughness: 0.9,
      metalness: 0.02,
    });
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: new THREE.Color(0xf7c96e),
      emissiveIntensity: 1.1,
      roughness: 0.4,
    });

    this.windowMeshes.push(windowMat);
    this.disposables.push(wallMat, roofMat, goldEdgeMat, cypressMat, windowMat);

    // 1. Main Chapel Nave
    const naveGeo = new THREE.BoxGeometry(1.5, 1.15, 1.0);
    const nave = new THREE.Mesh(naveGeo, wallMat);
    nave.position.set(0, 0.57, 0);
    village.add(nave);

    const naveRoofGeo = new THREE.ConeGeometry(1.15, 0.65, 4);
    const naveRoof = new THREE.Mesh(naveRoofGeo, roofMat);
    naveRoof.rotation.y = Math.PI / 4;
    naveRoof.position.set(0, 1.45, 0);
    village.add(naveRoof);

    // 2. Bell Tower & Spire
    const towerGeo = new THREE.BoxGeometry(0.65, 2.1, 0.65);
    const tower = new THREE.Mesh(towerGeo, wallMat);
    tower.position.set(-0.75, 1.05, -0.2);
    village.add(tower);

    const spireGeo = new THREE.ConeGeometry(0.48, 0.85, 4);
    const spire = new THREE.Mesh(spireGeo, goldEdgeMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(-0.75, 2.52, -0.2);
    village.add(spire);

    // 3. Villa Wings
    const wingPositions: Array<[number, number, number, number, number]> = [
      [1.35, 0.45, 0.15, 1.25, 0.9],
      [-1.75, 0.42, 0.25, 1.1, 0.84],
      [0.65, 0.38, 0.72, 1.0, 0.76],
      [-0.55, 0.36, 0.75, 0.95, 0.72],
    ];
    const wingGeo = new THREE.BoxGeometry(1, 1, 1);
    const wingRoofGeo = new THREE.ConeGeometry(0.75, 0.48, 4);
    const winGeo = new THREE.PlaneGeometry(0.14, 0.22);
    this.disposables.push(naveGeo, naveRoofGeo, towerGeo, spireGeo, wingGeo, wingRoofGeo, winGeo);

    wingPositions.forEach(([x, y, z, w, h]) => {
      const m = new THREE.Mesh(wingGeo, wallMat);
      m.scale.set(w, h, 0.85);
      m.position.set(x, y, z);
      village.add(m);

      const r = new THREE.Mesh(wingRoofGeo, roofMat);
      r.rotation.y = Math.PI / 4;
      r.scale.set(w * 0.95, 1, 0.95);
      r.position.set(x, y + h * 0.5 + 0.22, z);
      village.add(r);

      const win1 = new THREE.Mesh(winGeo, windowMat);
      win1.position.set(x - 0.16, y + 0.05, z + 0.44);
      const win2 = new THREE.Mesh(winGeo, windowMat);
      win2.position.set(x + 0.16, y + 0.05, z + 0.44);
      village.add(win1, win2);
    });

    // Chapel glowing windows
    const chapelWin = new THREE.Mesh(winGeo, windowMat);
    chapelWin.position.set(0, 0.65, 0.51);
    const towerWin = new THREE.Mesh(winGeo, windowMat);
    towerWin.position.set(-0.75, 1.68, 0.14);
    village.add(chapelWin, towerWin);

    // 4. Cypress silhouettes around the villa
    const cypressGeo = new THREE.ConeGeometry(0.18, 1.35, 8);
    this.disposables.push(cypressGeo);
    const cypressOffsets: Array<[number, number, number, number]> = [
      [-1.4, 0.65, -0.35, 1.0],
      [-2.35, 0.55, 0.15, 0.85],
      [0.95, 0.72, -0.38, 1.1],
      [2.15, 0.6, 0.22, 0.95],
      [2.45, 0.5, -0.1, 0.78],
    ];
    cypressOffsets.forEach(([x, y, z, s]) => {
      const c = new THREE.Mesh(cypressGeo, cypressMat);
      c.position.set(x, y, z);
      c.scale.setScalar(s);
      village.add(c);
    });

    this.scene.add(village);
  }

  private buildRailwayAndTrain(): void {
    // Track line stretching across the valley
    const trackGeo = new THREE.PlaneGeometry(46, 0.11);
    const trackMat = new THREE.MeshBasicMaterial({
      color: 0x9c8b70,
      transparent: true,
      opacity: 0.55,
    });
    this.disposables.push(trackGeo, trackMat);
    const track = new THREE.Mesh(trackGeo, trackMat);
    track.position.set(0, -1.72, 1.4);
    this.scene.add(track);

    // Composite Express Train Group (Locomotive + 3 Carriages)
    this.trainGroup = new THREE.Group();
    this.trainGroup.position.set(this.trainX, -1.65, 1.55);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xe6dac4,
      roughness: 0.78,
      metalness: 0.1,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc29c54,
      roughness: 0.3,
      metalness: 0.8,
    });
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x857865,
      roughness: 0.85,
      metalness: 0.15,
    });
    const glowWinMat = new THREE.MeshStandardMaterial({
      color: 0xffe5aa,
      emissive: new THREE.Color(0xf7c96e),
      emissiveIntensity: 1.05,
      roughness: 0.35,
    });
    this.windowMeshes.push(glowWinMat);
    this.disposables.push(bodyMat, goldTrimMat, chassisMat, glowWinMat);

    // Locomotive (facing +X)
    const locoGroup = new THREE.Group();
    const boilerGeo = new THREE.CylinderGeometry(0.32, 0.32, 1.35, 16);
    const boiler = new THREE.Mesh(boilerGeo, bodyMat);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.15, 0.52, 0);
    locoGroup.add(boiler);

    const bandGeo = new THREE.CylinderGeometry(0.335, 0.335, 0.08, 16);
    const band1 = new THREE.Mesh(bandGeo, goldTrimMat);
    band1.rotation.z = Math.PI / 2;
    band1.position.set(0.45, 0.52, 0);
    const band2 = new THREE.Mesh(bandGeo, goldTrimMat);
    band2.rotation.z = Math.PI / 2;
    band2.position.set(-0.05, 0.52, 0);
    locoGroup.add(band1, band2);

    const cabGeo = new THREE.BoxGeometry(0.85, 0.92, 0.68);
    const cab = new THREE.Mesh(cabGeo, bodyMat);
    cab.position.set(-0.72, 0.64, 0);
    locoGroup.add(cab);

    const roofGeo = new THREE.BoxGeometry(0.95, 0.09, 0.74);
    const cabRoof = new THREE.Mesh(roofGeo, goldTrimMat);
    cabRoof.position.set(-0.72, 1.12, 0);
    locoGroup.add(cabRoof);

    const stackGeo = new THREE.CylinderGeometry(0.12, 0.08, 0.42, 12);
    const stack = new THREE.Mesh(stackGeo, chassisMat);
    stack.position.set(0.58, 0.94, 0);
    locoGroup.add(stack);

    const baseGeo = new THREE.BoxGeometry(1.95, 0.16, 0.66);
    const base = new THREE.Mesh(baseGeo, chassisMat);
    base.position.set(-0.18, 0.22, 0);
    locoGroup.add(base);

    const wheelGeo = new THREE.TorusGeometry(0.16, 0.035, 8, 16);
    const wheelXs = [-0.85, -0.45, 0.05, 0.45];
    wheelXs.forEach((wx) => {
      const w = new THREE.Mesh(wheelGeo, goldTrimMat);
      w.position.set(wx, 0.16, 0.34);
      locoGroup.add(w);
      this.trainWheels.push(w);
    });

    this.disposables.push(boilerGeo, bandGeo, cabGeo, roofGeo, stackGeo, baseGeo, wheelGeo);
    this.trainGroup.add(locoGroup);

    // 3 Passenger Carriages trailing behind
    const carGeo = new THREE.BoxGeometry(2.05, 0.85, 0.66);
    const carRoofGeo = new THREE.BoxGeometry(2.14, 0.1, 0.72);
    const carWinGeo = new THREE.PlaneGeometry(0.2, 0.24);
    this.disposables.push(carGeo, carRoofGeo, carWinGeo);

    [-2.5, -4.85, -7.2].forEach((cx) => {
      const car = new THREE.Group();
      car.position.set(cx, 0, 0);

      const box = new THREE.Mesh(carGeo, bodyMat);
      box.position.set(0, 0.62, 0);
      car.add(box);

      const roof = new THREE.Mesh(carRoofGeo, goldTrimMat);
      roof.position.set(0, 1.08, 0);
      car.add(roof);

      [-0.68, -0.24, 0.22, 0.66].forEach((winX) => {
        const win = new THREE.Mesh(carWinGeo, glowWinMat);
        win.position.set(winX, 0.66, 0.34);
        car.add(win);
      });

      [-0.65, 0.65].forEach((wx) => {
        const w = new THREE.Mesh(wheelGeo, goldTrimMat);
        w.position.set(wx, 0.14, 0.34);
        car.add(w);
        this.trainWheels.push(w);
      });

      this.trainGroup.add(car);
    });

    this.scene.add(this.trainGroup);

    // Pre-allocate smoke puff geometry & material
    const puffGeo = new THREE.CircleGeometry(0.24, 16);
    const puffMat = new THREE.MeshBasicMaterial({
      color: 0xd5c8b4,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.disposables.push(puffGeo, puffMat);
    // Keep reference via userData on trainGroup
    this.trainGroup.userData.puffGeo = puffGeo;
    this.trainGroup.userData.puffMat = puffMat;
  }

  private buildForegroundTrees(): void {
    const treeTex = createTreeWatercolorTexture();
    treeTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(treeTex);

    const treeGeo = new THREE.PlaneGeometry(3.2, 6.2);
    // Shift pivot to bottom center so sway rotates naturally from the ground
    treeGeo.translate(0, 3.1, 0);
    const treeMat = new THREE.MeshBasicMaterial({
      map: treeTex,
      transparent: true,
      depthWrite: false,
    });
    this.disposables.push(treeGeo, treeMat);

    const placements: Array<[number, number, number, number]> = [
      [-10.2, -3.5, 4.2, 1.05],
      [-8.3, -3.6, 5.2, 0.92],
      [-6.8, -3.7, 3.5, 0.78],
      [7.4, -3.6, 3.9, 0.88],
      [9.5, -3.5, 5.0, 1.08],
      [11.4, -3.6, 3.4, 0.82],
    ];

    placements.forEach(([x, y, z, scale], idx) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.scale.setScalar(scale);

      const mesh = new THREE.Mesh(treeGeo, treeMat);
      group.add(mesh);
      this.scene.add(group);

      this.trees.push({
        group,
        phase: idx * 1.15,
        amplitude: 0.018 + (idx % 3) * 0.006,
      });
    });
  }

  private spawnSmokePuff(): void {
    if (!this.trainGroup || this.smokePuffs.length >= 16) return;
    const puffGeo = this.trainGroup.userData.puffGeo as THREE.BufferGeometry;
    const baseMat = this.trainGroup.userData.puffMat as THREE.MeshBasicMaterial;
    const mat = baseMat.clone();
    this.disposables.push(mat);

    const puff = new THREE.Mesh(puffGeo, mat);
    puff.position.set(
      this.trainGroup.position.x + 0.56,
      this.trainGroup.position.y + 1.18,
      this.trainGroup.position.z - 0.05
    );
    puff.scale.setScalar(0.55);
    this.scene.add(puff);

    this.smokePuffs.push({
      mesh: puff,
      age: 0,
      maxAge: 3.4,
      driftX: -0.95 - Math.random() * 0.45,
      driftY: 0.55 + Math.random() * 0.25,
    });
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, window.innerWidth, 1);
    const height = Math.max(this.container.clientHeight, window.innerHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (e.pointerType === 'touch') return;
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    this.pointerX = nx;
    this.pointerY = -ny;
  };

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const delta = Math.min((now - this.lastTickMs) / 1000, 0.1);
    this.lastTickMs = now;
    const elapsed = (now - this.startTimeMs) / 1000;

    // 1. Exponential camera dolly + subtle pointer parallax
    _targetPos.set(
      this.targetPose.position[0] + this.pointerX * 0.55,
      this.targetPose.position[1] + this.pointerY * 0.28,
      this.targetPose.position[2]
    );
    _targetLook.set(
      this.targetPose.target[0] + this.pointerX * 0.18,
      this.targetPose.target[1] + this.pointerY * 0.12,
      this.targetPose.target[2]
    );

    const dampFactor = 1 - Math.exp(-3.2 * delta);
    this.camera.position.lerp(_targetPos, dampFactor);
    _currentLook.lerp(_targetLook, dampFactor);
    this.camera.lookAt(_currentLook);

    const portraitBoost = this.camera.aspect < 0.85 ? 9 : 0;
    const desiredFov = this.targetPose.fov + portraitBoost;
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 3.2, delta);
      this.camera.updateProjectionMatrix();
    }

    // 2. Moon gentle breathing
    if (this.moonMesh) {
      const s = 1 + Math.sin(elapsed * 0.7) * 0.025;
      this.moonMesh.scale.setScalar(s);
    }

    // 3. Hand-drawn gold stars twinkling & rotating
    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      const twinkle = 0.85 + Math.sin(elapsed * star.speed + star.phase) * 0.18;
      star.mesh.scale.setScalar(star.baseScale * twinkle);
      star.mesh.rotation.z += delta * 0.12 * (i % 2 === 0 ? 1 : -1);
    }

    // 4. Foreground painted cypress/pine trees swaying
    for (let i = 0; i < this.trees.length; i++) {
      const tree = this.trees[i];
      tree.group.rotation.z = Math.sin(elapsed * 0.9 + tree.phase) * tree.amplitude;
    }

    // 5. Express train gliding across the valley + wheel spin + smoke puffs
    if (this.trainGroup) {
      this.trainX += delta * 1.15;
      if (this.trainX > 19) {
        this.trainX = -15;
      }
      this.trainGroup.position.x = this.trainX;

      for (let i = 0; i < this.trainWheels.length; i++) {
        this.trainWheels[i].rotation.z -= delta * 4.5;
      }

      this.smokeTimer += delta;
      if (this.smokeTimer >= 0.34) {
        this.smokeTimer = 0;
        this.spawnSmokePuff();
      }
    }

    // 6. Smoke puffs drifting & fading
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const puff = this.smokePuffs[i];
      puff.age += delta;
      const t = puff.age / puff.maxAge;
      if (t >= 1) {
        this.scene.remove(puff.mesh);
        (puff.mesh.material as THREE.Material).dispose();
        this.smokePuffs.splice(i, 1);
      } else {
        puff.mesh.position.x += puff.driftX * delta;
        puff.mesh.position.y += puff.driftY * delta;
        puff.mesh.scale.setScalar(0.55 + t * 2.2);
        (puff.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.36;
      }
    }

    // 7. Gentle warm flicker on Solomeo windows
    const glow = 0.95 + Math.sin(elapsed * 2.1) * 0.18;
    for (let i = 0; i < this.windowMeshes.length; i++) {
      this.windowMeshes[i].emissiveIntensity = glow;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      this.scene.remove(this.smokePuffs[i].mesh);
      (this.smokePuffs[i].mesh.material as THREE.Material).dispose();
    }
    this.smokePuffs.length = 0;

    for (let i = 0; i < this.disposables.length; i++) {
      this.disposables[i].dispose();
    }
    this.disposables.length = 0;

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
