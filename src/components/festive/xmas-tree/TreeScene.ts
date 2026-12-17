/**
 * The 3D Christmas tree (three.js), framework-free so it can be imported
 * dynamically by ChristmasTreeSection only when the section is near the
 * viewport.
 *
 * Performance notes (mobile Lighthouse budget):
 * - every visitor decoration of a type is ONE InstancedMesh draw call;
 * - fairy lights are a single Points cloud;
 * - the render loop only runs while the canvas is on screen and the tab is visible;
 * - prefers-reduced-motion: no auto-rotation, no twinkle.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  CurvePath,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  LineCurve3,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  TorusGeometry,
  SpriteMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DECORATIONS, TREE_BOUNDS, type DecorationId, type TreeOrnament } from "@/lib/xmasTree";

type Vec3 = [number, number, number];

export interface TreeSceneOptions {
  mobile: boolean;
  reducedMotion: boolean;
  /** Called when the visitor taps a valid spot while placing (null = cleared). */
  onPick?: (pos: Vec3 | null) => void;
  /** Called with the name under the pointer (desktop hover), or null. */
  onHover?: (name: string | null, clientX: number, clientY: number) => void;
}

// ---- Tree shape (tree-local units, ground at y = 0) -------------------------
// Seven overlapping branch tiers; each gets drooping, snow-dusted branch tips.
const TIERS = [
  { base: 0.62, h: 1.45, r: 1.95 },
  { base: 1.12, h: 1.35, r: 1.68 },
  { base: 1.62, h: 1.2, r: 1.4 },
  { base: 2.1, h: 1.08, r: 1.12 },
  { base: 2.55, h: 0.95, r: 0.86 },
  { base: 2.98, h: 0.82, r: 0.6 },
  { base: 3.36, h: 0.7, r: 0.36 },
];
const TREE_TOP = 4.06;
const GROUND_R = 3.4;
const GIFT_RING = { min: 1.05, max: 2.45 };

/** Outer radius of the tree silhouette at height y. */
function treeRadiusAt(y: number): number {
  let r = 0;
  for (const t of TIERS) {
    if (y >= t.base && y <= t.base + t.h) r = Math.max(r, t.r * (1 - (y - t.base) / t.h));
  }
  return r;
}

/**
 * Moves a spot out to just beyond the tree's outer surface at that height
 * (including the jagged branch tips and any lower tier), so a decoration
 * never sinks into the branches.
 */
function onBranchTips(x: number, y: number, z: number): Vec3 {
  const d = Math.hypot(x, z) || 1;
  const r = Math.max(d, treeRadiusAt(y) * 1.1 + 0.05);
  const yy = Math.min(TREE_BOUNDS.yMax, Math.max(TREE_BOUNDS.yMin, y));
  return [(x / d) * r, yy, (z / d) * r];
}

/** Small deterministic hash → [0, 1). */
function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

function glowTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.75)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function stripeTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fdfdfd";
  g.fillRect(0, 0, 64, 16);
  g.fillStyle = "#e11d48";
  for (let x = -16; x < 80; x += 16) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 7, 0);
    g.lineTo(x + 15, 16);
    g.lineTo(x + 8, 16);
    g.closePath();
    g.fill();
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(6, 1);
  return tex;
}

function starShape(outer: number, inner: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

/** Merges geometries (indexed or not) into one, so a multi-piece shape is one draw call. */
function merge(geos: BufferGeometry[]): BufferGeometry {
  const list = geos.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    if (!n.getAttribute("uv")) n.setAttribute("uv", new BufferAttribute(new Float32Array(n.getAttribute("position").count * 2), 2));
    return n;
  });
  const out = mergeGeometries(list, false);
  if (!out) throw new Error("mergeGeometries failed");
  return out;
}

/** Applies translate / rotate-Z / rotate-X to a geometry and returns it. */
function placed(g: BufferGeometry, x: number, y: number, z: number, rz = 0, rx = 0): BufferGeometry {
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function heartShape(): Shape {
  const h = new Shape();
  h.moveTo(0, -0.1);
  h.bezierCurveTo(0.02, -0.065, 0.125, -0.025, 0.125, 0.04);
  h.bezierCurveTo(0.125, 0.105, 0.05, 0.125, 0, 0.065);
  h.bezierCurveTo(-0.05, 0.125, -0.125, 0.105, -0.125, 0.04);
  h.bezierCurveTo(-0.125, -0.025, -0.02, -0.065, 0, -0.1);
  return h;
}

/** A decoration is built from parts; each part becomes one InstancedMesh. */
interface Part {
  geometry: BufferGeometry;
  material: MeshStandardMaterial;
  offset: Matrix4;
  /** Per-instance colour palette (gift boxes). */
  palette?: string[];
}

function buildParts(): Record<DecorationId, Part[]> {
  const gold = new MeshStandardMaterial({ color: "#d9a520", metalness: 0.85, roughness: 0.28 });
  const red = new MeshStandardMaterial({ color: "#c81e1e", metalness: 0.45, roughness: 0.22 });
  const silver = new MeshStandardMaterial({ color: "#d9dde3", metalness: 0.9, roughness: 0.3 });
  const starGold = new MeshStandardMaterial({
    color: "#ffcc33",
    emissive: "#ffae00",
    emissiveIntensity: 0.55,
    metalness: 0.6,
    roughness: 0.3,
  });
  const cane = new MeshStandardMaterial({ map: stripeTexture(), roughness: 0.35, metalness: 0.05 });
  const giftBody = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.55, metalness: 0.05 });
  const ribbon = new MeshStandardMaterial({ color: "#f4c542", metalness: 0.55, roughness: 0.3 });

  const I = new Matrix4();
  const at = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);

  const bauble = new SphereGeometry(0.115, 20, 14);
  const cap = new CylinderGeometry(0.032, 0.032, 0.045, 10);

  const bell = new LatheGeometry(
    [
      new Vector2(0.0, 0.13),
      new Vector2(0.035, 0.125),
      new Vector2(0.06, 0.09),
      new Vector2(0.075, 0.03),
      new Vector2(0.11, -0.04),
      new Vector2(0.118, -0.055),
      new Vector2(0.1, -0.05),
    ],
    18,
  );
  const clapper = new SphereGeometry(0.03, 10, 8);

  const star = new ExtrudeGeometry(starShape(0.14, 0.06), {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  star.center();

  const canePath = new CurvePath<Vector3>();
  canePath.add(new LineCurve3(new Vector3(0, -0.17, 0), new Vector3(0, 0.07, 0)));
  canePath.add(
    new QuadraticBezierCurve3(new Vector3(0, 0.07, 0), new Vector3(0, 0.17, 0), new Vector3(0.075, 0.15, 0)),
  );
  canePath.add(new LineCurve3(new Vector3(0.075, 0.15, 0), new Vector3(0.1, 0.1, 0)));
  const caneGeo = new TubeGeometry(canePath, 40, 0.022, 8, false);

  const box = new BoxGeometry(0.34, 0.28, 0.34);
  const ribbonA = new BoxGeometry(0.36, 0.285, 0.07);
  const ribbonB = new BoxGeometry(0.07, 0.285, 0.36);
  const bow = new SphereGeometry(0.05, 10, 8);

  // ---- new hanging decorations
  const snowflakeMat = new MeshStandardMaterial({
    color: "#e8f2ff",
    emissive: "#9cc7ff",
    emissiveIntensity: 0.35,
    metalness: 0.7,
    roughness: 0.2,
  });
  const flakeBits: BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) flakeBits.push(placed(new BoxGeometry(0.3, 0.026, 0.02), 0, 0, 0, (i * Math.PI) / 3));
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cx = Math.cos(a) * 0.09;
    const cy = Math.sin(a) * 0.09;
    for (const side of [1, -1]) {
      flakeBits.push(placed(new BoxGeometry(0.06, 0.018, 0.018), cx + Math.cos(a + side * 0.8) * 0.025, cy + Math.sin(a + side * 0.8) * 0.025, 0, a + side * 0.8));
    }
  }
  flakeBits.push(new SphereGeometry(0.03, 10, 8));
  const snowflake = merge(flakeBits);

  const heart = new ExtrudeGeometry(heartShape(), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 18,
  }).center();
  const heartMat = new MeshStandardMaterial({ color: "#d1123f", metalness: 0.35, roughness: 0.22 });

  const teardrop = new LatheGeometry(
    [
      new Vector2(0.0, -0.17),
      new Vector2(0.025, -0.13),
      new Vector2(0.06, -0.07),
      new Vector2(0.085, -0.01),
      new Vector2(0.08, 0.04),
      new Vector2(0.055, 0.075),
      new Vector2(0.025, 0.095),
      new Vector2(0.0, 0.1),
    ],
    22,
  );
  const glassPurple = new MeshStandardMaterial({ color: "#7c3aed", metalness: 0.55, roughness: 0.12, emissive: "#3b0764", emissiveIntensity: 0.25 });

  const ginger = merge([
    placed(new CylinderGeometry(0.048, 0.048, 0.035, 18), 0, 0.085, 0, 0, Math.PI / 2), // head
    placed(new CapsuleGeometry(0.045, 0.06, 4, 10), 0, 0.0, 0), // body
    placed(new CapsuleGeometry(0.022, 0.07, 4, 8), -0.065, 0.02, 0, Math.PI / 2 - 0.35), // arms
    placed(new CapsuleGeometry(0.022, 0.07, 4, 8), 0.065, 0.02, 0, -(Math.PI / 2 - 0.35)),
    placed(new CapsuleGeometry(0.025, 0.07, 4, 8), -0.035, -0.085, 0, 0.3), // legs
    placed(new CapsuleGeometry(0.025, 0.07, 4, 8), 0.035, -0.085, 0, -0.3),
  ]);
  const gingerMat = new MeshStandardMaterial({ color: "#a0612b", roughness: 0.85, metalness: 0 });
  const icing = merge([
    placed(new SphereGeometry(0.009, 6, 5), -0.016, 0.095, 0.02), // eyes
    placed(new SphereGeometry(0.009, 6, 5), 0.016, 0.095, 0.02),
    placed(new SphereGeometry(0.011, 6, 5), 0, 0.03, 0.045), // buttons
    placed(new SphereGeometry(0.011, 6, 5), 0, -0.005, 0.047),
    placed(new TorusGeometry(0.02, 0.005, 5, 12, Math.PI), 0, 0.078, 0.022, Math.PI), // smile
  ]);
  const icingMat = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });

  // ---- new gifts & a snowman (under the tree)
  const tallBox = new BoxGeometry(0.24, 0.44, 0.24);
  const tallRibbonA = new BoxGeometry(0.255, 0.445, 0.055);
  const tallRibbonB = new BoxGeometry(0.055, 0.445, 0.255);
  const bowLoops = merge([
    placed(new TorusGeometry(0.045, 0.014, 8, 18), -0.04, 0, 0, 0.5, Math.PI / 2),
    placed(new TorusGeometry(0.045, 0.014, 8, 18), 0.04, 0, 0, -0.5, Math.PI / 2),
    new SphereGeometry(0.022, 8, 6),
  ]);
  const silverRibbon = new MeshStandardMaterial({ color: "#e5e7eb", metalness: 0.8, roughness: 0.25 });

  const drum = new CylinderGeometry(0.17, 0.17, 0.2, 28);
  const lid = new CylinderGeometry(0.182, 0.182, 0.055, 28);
  const drumBand = new CylinderGeometry(0.173, 0.173, 0.04, 28);

  const snowBody = merge([
    placed(new SphereGeometry(0.15, 18, 14), 0, 0.14, 0),
    placed(new SphereGeometry(0.11, 18, 14), 0, 0.36, 0),
    placed(new SphereGeometry(0.08, 18, 14), 0, 0.52, 0),
  ]);
  const snowMat = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, metalness: 0 });
  const coal = merge([
    placed(new SphereGeometry(0.012, 6, 5), -0.028, 0.545, 0.07),
    placed(new SphereGeometry(0.012, 6, 5), 0.028, 0.545, 0.07),
    placed(new SphereGeometry(0.014, 6, 5), 0, 0.4, 0.105),
    placed(new SphereGeometry(0.014, 6, 5), 0, 0.33, 0.108),
    placed(new CylinderGeometry(0.1, 0.1, 0.015, 18), 0, 0.59, 0), // hat brim
    placed(new CylinderGeometry(0.06, 0.065, 0.09, 18), 0, 0.64, 0), // hat
  ]);
  const coalMat = new MeshStandardMaterial({ color: "#1f2937", roughness: 0.6 });
  const carrot = placed(new ConeGeometry(0.018, 0.08, 10), 0, 0.515, 0.11, 0, Math.PI / 2);
  const carrotMat = new MeshStandardMaterial({ color: "#f97316", roughness: 0.6 });
  const scarf = placed(new TorusGeometry(0.085, 0.025, 8, 20), 0, 0.455, 0, 0, Math.PI / 2);
  const scarfMat = new MeshStandardMaterial({ color: "#dc2626", roughness: 0.75 });

  const GIFT_PALETTE = ["#b91c1c", "#1d4ed8", "#15803d", "#7e22ce", "#be185d", "#0f766e"];

  return {
    snowflake: [{ geometry: snowflake, material: snowflakeMat, offset: I }],
    heart: [
      { geometry: heart, material: heartMat, offset: I },
      { geometry: cap, material: gold, offset: at(0, 0.075, -0.01) },
    ],
    teardrop: [
      { geometry: teardrop, material: glassPurple, offset: I },
      { geometry: cap, material: gold, offset: at(0, 0.11, 0) },
    ],
    gingerbread: [
      { geometry: ginger, material: gingerMat, offset: I },
      { geometry: icing, material: icingMat, offset: I },
    ],
    gift_tall: [
      {
        geometry: tallBox,
        material: giftBody,
        offset: at(0, 0.22, 0),
        palette: ["#0f766e", "#f8fafc", "#1e3a8a", "#b45309", "#9d174d", "#166534"],
      },
      { geometry: tallRibbonA, material: silverRibbon, offset: at(0, 0.22, 0) },
      { geometry: tallRibbonB, material: silverRibbon, offset: at(0, 0.22, 0) },
      { geometry: bowLoops, material: silverRibbon, offset: at(0, 0.46, 0) },
    ],
    gift_round: [
      { geometry: drum, material: giftBody, offset: at(0, 0.1, 0), palette: ["#be185d", "#7e22ce", "#1d4ed8", "#0f766e", "#b91c1c"] },
      { geometry: lid, material: ribbon, offset: at(0, 0.215, 0) },
      { geometry: drumBand, material: ribbon, offset: at(0, 0.1, 0) },
      { geometry: bowLoops, material: ribbon, offset: at(0, 0.26, 0) },
    ],
    snowman: [
      { geometry: snowBody, material: snowMat, offset: I },
      { geometry: coal, material: coalMat, offset: I },
      { geometry: carrot, material: carrotMat, offset: I },
      { geometry: scarf, material: scarfMat, offset: I },
    ],
    bauble_red: [
      { geometry: bauble, material: red, offset: I },
      { geometry: cap, material: gold, offset: at(0, 0.115, 0) },
    ],
    bauble_gold: [
      { geometry: bauble, material: gold, offset: I },
      { geometry: cap, material: silver, offset: at(0, 0.115, 0) },
    ],
    star: [{ geometry: star, material: starGold, offset: I }],
    bell: [
      { geometry: bell, material: gold, offset: I },
      { geometry: clapper, material: silver, offset: at(0, -0.06, 0) },
    ],
    candy_cane: [{ geometry: caneGeo, material: cane, offset: I }],
    gift: [
      {
        geometry: box,
        material: giftBody,
        offset: at(0, 0.14, 0),
        palette: GIFT_PALETTE,
      },
      { geometry: ribbonA, material: ribbon, offset: at(0, 0.14, 0) },
      { geometry: ribbonB, material: ribbon, offset: at(0, 0.14, 0) },
      { geometry: bow, material: ribbon, offset: at(0, 0.3, 0) },
    ],
  };
}

const PLACEMENT: Record<DecorationId, "hang" | "ground"> = Object.fromEntries(
  DECORATIONS.map((d) => [d.id, d.placement]),
) as Record<DecorationId, "hang" | "ground">;

export class TreeScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(35, 1, 0.1, 60);
  private tree = new Group();
  private tierMeshes: Mesh[] = [];
  private ground: Mesh;
  private parts = buildParts();
  private decoGroup = new Group();
  /** Primary instanced mesh per type → ornaments in instance order (for hover names). */
  private hoverTargets: { mesh: InstancedMesh; list: TreeOrnament[] }[] = [];
  private lights!: Points;
  private lightPhase: Float32Array = new Float32Array(0);
  private lightBase: Float32Array = new Float32Array(0);
  private glowTex = glowTexture();
  private topGlow: Sprite;
  private mineGlow: Sprite;
  private ghost: Group | null = null;
  private ghostType: DecorationId | null = null;
  private candidate: Vec3 | null = null;
  private placing: DecorationId | null = null;
  private raycaster = new Raycaster();
  private ndc = new Vector2();
  private pmrem: PMREMGenerator;
  private raf = 0;
  private running = false;
  private onScreen = false;
  private lastT = 0;
  private time = 0;
  private dragging = false;
  private moved = 0;
  private lastX = 0;
  private downX = 0;
  private downY = 0;
  private idleSince = 0;
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private disposed = false;

  constructor(
    private container: HTMLElement,
    private opts: TreeSceneOptions,
  ) {
    this.renderer = new WebGLRenderer({
      antialias: !opts.mobile,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.5 : 1.75));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = SRGBColorSpace;
    const canvas = this.renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y"; // vertical scroll still works on phones
    canvas.style.cursor = "grab";
    container.appendChild(canvas);

    this.pmrem = new PMREMGenerator(this.renderer);
    this.scene.environment = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;

    this.scene.add(new HemisphereLight("#dfe9ff", "#1a2c44", 0.8));
    const key = new DirectionalLight("#ffe2b0", 1.6);
    key.position.set(4, 6, 6);
    this.scene.add(key);
    const rim = new DirectionalLight("#a9c8ff", 1.1);
    rim.position.set(-5, 3, -4);
    this.scene.add(rim);

    this.scene.add(this.tree);
    this.buildTree();
    this.ground = this.buildGround();
    this.tree.add(this.decoGroup);

    this.topGlow = new Sprite(
      new SpriteMaterial({ map: this.glowTex, color: "#ffd36b", blending: AdditiveBlending, depthWrite: false }),
    );
    this.topGlow.scale.setScalar(1.3);
    this.topGlow.position.set(0, TREE_TOP + 0.2, 0);
    this.tree.add(this.topGlow);

    this.mineGlow = new Sprite(
      new SpriteMaterial({ map: this.glowTex, color: "#fff1a8", blending: AdditiveBlending, depthWrite: false }),
    );
    this.mineGlow.visible = false;
    this.tree.add(this.mineGlow);

    this.addEvents();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();

    this.io = new IntersectionObserver(
      ([e]) => {
        this.onScreen = e.isIntersecting;
        this.updateRunning();
      },
      { rootMargin: "100px" },
    );
    this.io.observe(container);
    document.addEventListener("visibilitychange", this.updateRunning);
    this.renderOnce();
  }

  // ---------------------------------------------------------------- building
  private buildTree() {
    const dark = new Color("#06260f");
    const mid = new Color("#14522a");
    const tip = new Color("#2f7a42");
    const snow = new Color("#f2f7ff");
    const c = new Color();
    TIERS.forEach((t, ti) => {
      const LOBES = 9 + (ti % 3);
      const seed = ti * 1.7;
      const geo = new ConeGeometry(t.r, t.h, 44, 5);
      const pos = geo.attributes.position as BufferAttribute;
      const colors = new Float32Array(pos.count * 3);
      // Vertices of the bottom cap (drawn as group 1) stay dark and snow-free.
      const capVerts = new Set<number>();
      const idx = geo.index!;
      const capGroup = geo.groups[1];
      if (capGroup) for (let i = capGroup.start; i < capGroup.start + capGroup.count; i++) capVerts.add(idx.getX(i));

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = pos.getY(i);
        const u = (t.h / 2 - y) / t.h; // 0 at the tip of the cone, 1 at its rim
        const ang = Math.atan2(z, x);
        // Periodic in angle (integer frequencies), so seam vertices move together.
        const lobe = Math.pow(Math.max(0, Math.cos(ang * LOBES + seed)), 2.2);
        const noise = 0.5 + 0.5 * Math.sin(ang * 7 + seed * 3) * Math.sin(ang * 3 - y * 9 + seed);
        const k = 1 + lobe * 0.17 * u - (1 - lobe) * 0.06 * u + (noise - 0.5) * 0.04 * u;
        const droop = lobe * 0.16 * u * u;
        pos.setXYZ(i, x * k, y - droop, z * k);

        if (capVerts.has(i)) {
          c.copy(dark).multiplyScalar(0.7);
        } else {
          c.copy(dark).lerp(mid, Math.min(1, 0.35 + u * 0.8)).lerp(tip, lobe * u * 0.7);
          c.multiplyScalar(0.85 + noise * 0.3);
          // Snow settles on the upper side of the drooping tips, plus a few patches.
          const snowAmt =
            Math.min(1, Math.max(0, (lobe * u - 0.72) * 3.2)) * 0.8 + (noise > 0.9 && u > 0.3 && u < 0.8 ? 0.3 : 0);
          c.lerp(snow, Math.min(0.8, snowAmt));
        }
        colors.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute("color", new BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      const mesh = new Mesh(
        geo,
        new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, flatShading: true }),
      );
      mesh.position.y = t.base + t.h / 2;
      mesh.rotation.y = ti * 0.37;
      this.tree.add(mesh);
      this.tierMeshes.push(mesh);
    });

    const trunk = new Mesh(
      new CylinderGeometry(0.22, 0.3, 0.75, 10),
      new MeshStandardMaterial({ color: "#6b4226", roughness: 0.9 }),
    );
    trunk.position.y = 0.37;
    this.tree.add(trunk);

    const topper = new Mesh(
      new ExtrudeGeometry(starShape(0.34, 0.15), {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelSegments: 2,
      }).center(),
      new MeshStandardMaterial({
        color: "#ffd04a",
        emissive: "#ffb000",
        emissiveIntensity: 0.9,
        metalness: 0.6,
        roughness: 0.25,
      }),
    );
    topper.position.y = TREE_TOP + 0.2;
    this.tree.add(topper);

    // Fairy lights: one Points cloud spiralling round the tree.
    const n = this.opts.mobile ? 70 : 96;
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    this.lightPhase = new Float32Array(n);
    this.lightBase = new Float32Array(n * 3);
    const palette = ["#ffe9a8", "#ffd36b", "#ff6b6b", "#7cc6ff", "#ffe9a8", "#b8ff8a"].map((c) => new Color(c));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = 0.78 + t * (TREE_TOP - 0.95);
      const a = t * Math.PI * 2 * 5.5;
      const r = treeRadiusAt(y) * 0.97 + 0.06;
      positions.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      const c = palette[i % palette.length];
      this.lightBase.set([c.r, c.g, c.b], i * 3);
      colors.set([c.r, c.g, c.b], i * 3);
      this.lightPhase[i] = Math.random() * Math.PI * 2;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(positions, 3));
    g.setAttribute("color", new BufferAttribute(colors, 3));
    this.lights = new Points(
      g,
      new PointsMaterial({
        size: 0.46,
        map: this.glowTex,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    this.tree.add(this.lights);
  }

  private buildGround(): Mesh {
    // Snow mound that fades out at the edge, so it melts into the page's snowfield.
    const fade = (inner: number, alpha: number) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const g = cv.getContext("2d")!;
      // alphaMap reads the green channel, so draw the fade as grey on black.
      const v = Math.round(alpha * 255);
      g.fillStyle = "#000";
      g.fillRect(0, 0, 128, 128);
      const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, `rgb(${v},${v},${v})`);
      grad.addColorStop(inner, `rgb(${v},${v},${v})`);
      grad.addColorStop(1, "#000");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      return new CanvasTexture(cv);
    };
    const ground = new Mesh(
      new CircleGeometry(GROUND_R, 64),
      new MeshStandardMaterial({ color: "#eef3fa", roughness: 1, metalness: 0, alphaMap: fade(0.45, 1), transparent: true }),
    );
    ground.rotation.x = -Math.PI / 2;
    this.tree.add(ground);

    // Soft contact shadow under the branches.
    const shadow = new Mesh(
      new CircleGeometry(1.9, 48),
      new MeshBasicMaterial({ color: "#1d2b45", alphaMap: fade(0.1, 0.3), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    this.tree.add(shadow);

    // A few soft snow drifts.
    const moundMat = new MeshStandardMaterial({ color: "#f8fbff", roughness: 1 });
    const moundGeo = new SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    [
      [2.25, -0.7, 0.5],
      [-2.15, 0.85, 0.42],
      [0.6, 2.3, 0.3],
      [-1.1, -2.2, 0.45],
      [1.6, 1.5, 0.22],
    ].forEach(([x, z, sc]) => {
      const m = new Mesh(moundGeo, moundMat);
      m.position.set(x, 0, z);
      m.scale.set(sc, sc * 0.4, sc);
      this.tree.add(m);
    });
    return ground;
  }

  private placeMatrix(o: { t: DecorationId; p: Vec3; k: string }, out: Matrix4): Matrix4 {
    const [x, y, z] = PLACEMENT[o.t] === "hang" ? onBranchTips(...o.p) : o.p;
    // Hanging decorations and the snowman face outwards; gifts get a random turn.
    const faceOut = PLACEMENT[o.t] === "hang" || o.t === "snowman";
    const yaw = faceOut ? Math.atan2(x, z) : hash01(o.k) * Math.PI * 2;
    return out.compose(new Vector3(x, y, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw), new Vector3(1, 1, 1));
  }

  /** Replaces all visitor decorations. `mineKey` gets a soft glow. */
  setOrnaments(list: TreeOrnament[], mineKey?: string | null) {
    for (const child of [...this.decoGroup.children]) {
      this.decoGroup.remove(child);
      (child as InstancedMesh).dispose?.();
    }
    this.hoverTargets = [];

    const valid = list.filter(
      (o) =>
        o &&
        this.parts[o.t] &&
        Array.isArray(o.p) &&
        o.p.length === 3 &&
        o.p.every((v) => Number.isFinite(v)) &&
        Math.abs(o.p[0]) <= TREE_BOUNDS.xz &&
        Math.abs(o.p[2]) <= TREE_BOUNDS.xz,
    );

    const base = new Matrix4();
    const m = new Matrix4();
    const col = new Color();
    for (const type of Object.keys(this.parts) as DecorationId[]) {
      const items = valid.filter((o) => o.t === type);
      if (!items.length) continue;
      this.parts[type].forEach((part, pi) => {
        const mesh = new InstancedMesh(part.geometry, part.material, items.length);
        items.forEach((o, i) => {
          this.placeMatrix(o, base);
          mesh.setMatrixAt(i, m.multiplyMatrices(base, part.offset));
          if (part.palette) mesh.setColorAt(i, col.set(part.palette[Math.floor(hash01(o.k + "c") * part.palette.length)]));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
        this.decoGroup.add(mesh);
        if (pi === 0) this.hoverTargets.push({ mesh, list: items });
      });
    }

    const mine = mineKey ? valid.find((o) => o.k === mineKey) : undefined;
    this.mineGlow.visible = !!mine;
    if (mine) {
      const [mx, my, mz] = PLACEMENT[mine.t] === "hang" ? onBranchTips(...mine.p) : mine.p;
      this.mineGlow.position.set(mx, my + (PLACEMENT[mine.t] === "ground" ? 0.2 : 0), mz);
    }
    this.renderOnce();
  }

  /** Enter placement mode for a decoration type (null = leave it). */
  setPlacing(type: DecorationId | null) {
    this.placing = type;
    this.candidate = null;
    this.setGhost(type, null);
    this.renderer.domElement.style.cursor = type ? "crosshair" : "grab";
    this.renderOnce();
  }

  private setGhost(type: DecorationId | null, pos: Vec3 | null) {
    if (this.ghostType !== type) {
      if (this.ghost) this.tree.remove(this.ghost);
      this.ghost = null;
      this.ghostType = type;
      if (type) {
        const g = new Group();
        for (const part of this.parts[type]) {
          const mat = part.material.clone() as MeshStandardMaterial;
          if (part.palette) mat.color.set(part.palette[0]);
          mat.emissive = new Color("#fff4c2");
          mat.emissiveIntensity = 0.25;
          const mesh = new Mesh(part.geometry, mat);
          mesh.applyMatrix4(part.offset);
          g.add(mesh);
        }
        g.visible = false;
        this.ghost = g;
        this.tree.add(g);
      }
    }
    if (this.ghost && type) {
      if (pos) {
        this.ghost.visible = true;
        this.placeMatrix({ t: type, p: pos, k: "ghost" }, this.ghost.matrix);
        this.ghost.matrix.decompose(this.ghost.position, this.ghost.quaternion, this.ghost.scale);
        this.ghost.scale.setScalar(1.25);
      } else {
        this.ghost.visible = false;
      }
    }
  }

  // ----------------------------------------------------------------- picking
  private setNdc(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
  }

  /** Tree-local spot for the current placing type under the pointer, or null. */
  private pick(e: PointerEvent): Vec3 | null {
    if (!this.placing) return null;
    this.setNdc(e);
    this.tree.updateMatrixWorld();
    if (PLACEMENT[this.placing] === "ground") {
      const hit = this.raycaster.intersectObject(this.ground, false)[0];
      if (!hit) return null;
      const p = this.tree.worldToLocal(hit.point.clone());
      const d = Math.hypot(p.x, p.z);
      if (d < GIFT_RING.min || d > GIFT_RING.max) return null;
      return [p.x, 0, p.z];
    }
    const hit = this.raycaster.intersectObjects(this.tierMeshes, false)[0];
    if (!hit) return null;
    const p = this.tree.worldToLocal(hit.point.clone());
    if (p.y < 0.85 || p.y > TREE_TOP - 0.25) return null;
    return onBranchTips(p.x, p.y, p.z);
  }

  private hover(e: PointerEvent) {
    if (!this.opts.onHover || !this.hoverTargets.length) return;
    this.setNdc(e);
    const hit = this.raycaster.intersectObjects(
      this.hoverTargets.map((h) => h.mesh),
      false,
    )[0];
    if (hit && hit.instanceId !== undefined) {
      const target = this.hoverTargets.find((h) => h.mesh === hit.object);
      const name = target?.list[hit.instanceId]?.n;
      this.opts.onHover(name || null, e.clientX, e.clientY);
      return;
    }
    this.opts.onHover(null, 0, 0);
  }

  private onDown = (e: PointerEvent) => {
    this.dragging = true;
    this.moved = 0;
    this.lastX = this.downX = e.clientX;
    this.downY = e.clientY;
    this.idleSince = performance.now();
    if (e.pointerType === "mouse") this.renderer.domElement.style.cursor = this.placing ? "crosshair" : "grabbing";
  };

  private onMove = (e: PointerEvent) => {
    if (this.dragging) {
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.moved = Math.max(this.moved, Math.hypot(e.clientX - this.downX, e.clientY - this.downY));
      if (this.moved > 6) {
        this.tree.rotation.y += dx * 0.009;
        this.idleSince = performance.now();
        this.renderOnce();
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    if (this.placing && !this.candidate) {
      this.setGhost(this.placing, this.pick(e));
      this.renderOnce();
    } else if (!this.placing) {
      this.hover(e);
    }
  };

  private onUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    if (e.pointerType === "mouse") this.renderer.domElement.style.cursor = this.placing ? "crosshair" : "grab";
    if (this.moved > 6 || !this.placing) return;
    const pos = this.pick(e);
    if (!pos) return;
    this.candidate = pos;
    this.setGhost(this.placing, pos);
    this.opts.onPick?.(pos);
    this.renderOnce();
  };

  private onLeave = () => {
    this.dragging = false;
    this.opts.onHover?.(null, 0, 0);
    if (this.placing && !this.candidate) {
      this.setGhost(this.placing, null);
      this.renderOnce();
    }
  };

  /** Clears a tapped spot so the visitor can choose another. */
  clearCandidate() {
    this.candidate = null;
    if (this.placing) this.setGhost(this.placing, null);
    this.renderOnce();
  }

  private addEvents() {
    const c = this.renderer.domElement;
    c.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onLeave);
    c.addEventListener("pointerleave", this.onLeave);
  }

  // --------------------------------------------------------------- rendering
  private resize() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // Fit the tree (height ≈ 4.7) and the gift ring (width ≈ 5.4) in view.
    const vFov = (this.camera.fov * Math.PI) / 180;
    const distH = 5.0 / 2 / Math.tan(vFov / 2);
    const distW = 5.6 / 2 / Math.tan(vFov / 2) / aspect;
    const dist = Math.max(distH, distW) + 0.6;
    this.camera.position.set(0, 2.9, dist);
    this.camera.lookAt(0, 1.95, 0);
    this.camera.updateProjectionMatrix();
    this.renderOnce();
  }

  private updateRunning = () => {
    const shouldRun = this.onScreen && document.visibilityState === "visible" && !this.disposed;
    if (shouldRun && !this.running) {
      this.running = true;
      this.lastT = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    } else if (!shouldRun && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
  };

  private frame = (now: number) => {
    if (!this.running) return;
    const dt = Math.min(0.1, (now - this.lastT) / 1000);
    this.lastT = now;
    this.time += dt;

    const animate = !this.opts.reducedMotion;
    if (animate && !this.dragging && !this.candidate && !this.placing && now - this.idleSince > 1500) {
      this.tree.rotation.y += dt * 0.35; // about one turn every 18 s
    }

    if (animate) {
      const col = this.lights.geometry.attributes.color as BufferAttribute;
      for (let i = 0; i < this.lightPhase.length; i++) {
        const b = 0.55 + 0.75 * (0.5 + 0.5 * Math.sin(this.time * 2.2 + this.lightPhase[i]));
        col.setXYZ(i, this.lightBase[i * 3] * b, this.lightBase[i * 3 + 1] * b, this.lightBase[i * 3 + 2] * b);
      }
      col.needsUpdate = true;
      this.topGlow.scale.setScalar(1.25 + Math.sin(this.time * 1.6) * 0.12);
      if (this.mineGlow.visible) this.mineGlow.scale.setScalar(0.55 + Math.sin(this.time * 3) * 0.12);
      if (this.ghost?.visible) this.ghost.scale.setScalar(1.2 + Math.sin(this.time * 5) * 0.08);
    } else if (this.mineGlow.visible) {
      this.mineGlow.scale.setScalar(0.6);
    }

    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.frame);
  };

  private renderOnce() {
    if (!this.running && !this.disposed) this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.updateRunning);
    const c = this.renderer.domElement;
    c.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onLeave);
    c.removeEventListener("pointerleave", this.onLeave);

    const geos = new Set<BufferGeometry>();
    const mats = new Set<Material>();
    this.scene.traverse((o: Object3D) => {
      const mesh = o as Mesh;
      if (mesh.geometry) geos.add(mesh.geometry);
      const m = mesh.material as Material | Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => mats.add(x));
      else if (m) mats.add(m);
    });
    Object.values(this.parts).forEach((ps) =>
      ps.forEach((p) => {
        geos.add(p.geometry);
        mats.add(p.material);
      }),
    );
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => {
      (m as MeshStandardMaterial).map?.dispose();
      m.dispose();
    });
    this.glowTex.dispose();
    this.scene.environment?.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    c.remove();
  }
}


/** A random valid spot – used when WebGL is unavailable and the visitor can't tap. */
export function randomSpot(type: DecorationId): Vec3 {
  const a = Math.random() * Math.PI * 2;
  if (PLACEMENT[type] === "ground") {
    const d = GIFT_RING.min + Math.random() * (GIFT_RING.max - GIFT_RING.min);
    return [Math.cos(a) * d, 0, Math.sin(a) * d];
  }
  const y = 1.0 + Math.random() * (TREE_TOP - 1.4);
  return onBranchTips(Math.cos(a), y, Math.sin(a));
}
