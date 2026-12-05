// WebGL scene for the "Scale your delivery with agentic AI" section.
// A small 3D world of the delivery lifecycle: sprint board → orchestrator → agent sessions →
// you (plan and merge approvals) → CI/CD → production. Cards fly between stations; when there are
// more sessions than one person can review, approvals pile up on the inbox tray.
// Generic by design: no client, project or tool names.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Lang } from '../i18n';

export type Mode = 'before' | 'after';
export interface DeliveryApi {
  setState(mode: Mode, sessions: number): void;
  setPlaying(playing: boolean): void;
  restart(): void;
}

type V3 = THREE.Vector3;
type Stage = { k: string; c: number; gate?: boolean };

const STAGES: Stage[] = [
  { k: 'board', c: 0x9ab0b6 },
  { k: 'plan', c: 0x4fd6c4 },
  { k: 'pa', c: 0xf27ab8, gate: true },
  { k: 'code', c: 0x6ea8ff },
  { k: 'tests', c: 0xb5cc5e },
  { k: 'review', c: 0xf5b85a },
  { k: 'ci', c: 0xa78bfa },
  { k: 'merge', c: 0xf27ab8, gate: true },
  { k: 'deploy', c: 0x4fd6c4 },
];
const SI: Record<string, number> = Object.fromEntries(STAGES.map((s, i) => [s.k, i]));
const MONO = "'JetBrains Mono', ui-monospace, monospace";

// Everything in the scene that reaches the screen: 3D labels, screen textures and the activity log.
// `before` is the one-developer, no-AI scenario.
const STRINGS = {
  en: {
    stages: { board: 'board', plan: 'plan', pa: 'plan ●', code: 'code', tests: 'tests', review: 'AI review', ci: 'CI/CD', merge: 'merge ●', deploy: 'deploy' } as Record<string, string>,
    titles: [
      'Password reset flow', 'Export invoices to CSV', 'Timezone bug in reports', 'Audit log for admins',
      'Accessibility pass on forms', 'Rate-limit the login API', 'Upgrade payment SDK', 'Dark mode for dashboard',
      'Retry failed webhooks', 'Search filters for orders', 'Paginate the users table', 'Email receipts after checkout',
      'Session timeout warning', 'Bulk import contacts', 'Cache product catalog', 'Two-factor enrollment',
      'Archive old projects', 'Health check endpoint', 'Feature flag for beta', 'Localize date formats',
      'Fix flaky upload test', 'Download statements as PDF', 'Webhook signature check', 'Slow query on reports',
    ],
    // 3D labels
    board: 'Sprint board',
    toDo: (n: number) => `${n} to do`,
    orch: 'Orchestrator',
    orchSub: 'hands out cards',
    session: (n: number) => `Session ${n}`,
    developer: 'Developer',
    you: 'You · approvals',
    peer: 'Peer reviewer · approvals',
    waiting: (n: number) => `${n} waiting`,
    inbox: 'approval inbox',
    ciSub: 'build · tests · scan',
    prod: 'Production',
    shipped: (n: number) => `${n} shipped`,
    idle: 'idle',
    done: 'done',
    waitReview: 'waiting on review',
    waitYou: 'waiting on you',
    // Activity log: names
    agent: 'Agent',
    sprint: 'Sprint',
    aiReviewer: 'AI reviewer',
    reviewer: 'Reviewer',
    youName: 'You',
    // Activity log: lines (the name in bold comes first)
    live: (id: number, title: string) => `#${id} "${title}" is live.`,
    sprintSolo: 'A new sprint starts: one developer, no AI.',
    sprintAgents: (n: number) => `A new sprint starts with ${n} agent session${n > 1 ? 's' : ''}.`,
    picked: (id: number, title: string) => `picked #${id} "${title}" from the board.`,
    handed: (id: number, title: string, s: number) => `handed #${id} "${title}" to session ${s}.`,
    planned: (id: number, before: boolean) => `wrote a plan for #${id} and is waiting for ${before ? 'a reviewer' : 'you'}.`,
    tested: (id: number) => `wrote and ran the tests for #${id}: all green.`,
    reviewed: (id: number) => `checked #${id} for quality, security and accessibility.`,
    built: (id: number, before: boolean) => `built and verified #${id}; the merge waits for ${before ? 'a reviewer' : 'you'}.`,
    approved: (kind: string, id: number, left: number, _before: boolean) => `approved the ${kind} for #${id}${left ? ` · ${left} still waiting` : ''}.`,
    setTeam: (n: number) => `set the team to ${n} agent session${n > 1 ? 's' : ''}${n > 5 ? ' (past the healthy range)' : ''}.`,
    // Agent screens
    scrDev: 'developer',
    scrAgent: (n: number) => `agent ${n}`,
    scrNoCard: '· waiting for a card',
    scrIdle: '$ idle',
    scrPick: '$ pick next card',
    scrFromBoard: '… from the board',
    scrFromOrch: '… from orchestrator',
    scrReadAc: '· read acceptance criteria',
    scrMapFiles: '· map files to change',
    scrPlanReady: '$ plan ready',
    scrWaitReviewer: 'waiting for a reviewer',
    scrWaitApproval: 'waiting for your approval',
    scrCode: (id: number) => `$ code  src/ · branch ${id}`,
    scrRunTests: '$ run tests',
    scrTests: ['unit 42/42', 'regression 18/18', 'integration 7/7'],
    scrSelfReview: '$ self review',
    scrAiReview: '$ ai review',
    scrChecks: ['security', 'privacy', 'a11y'],
    // Your screens
    scrQueue: 'approval queue',
    scrMore: (n: number) => `+${n} more`,
    scrReview: 'review',
    scrPr: 'pull request',
    scrApprovePlan: 'approve plan',
    scrApproveMerge: 'approve merge',
    scrNext: 'next item…',
    scrNothing: 'nothing to review',
  },
  es: {
    stages: { board: 'board', plan: 'plan', pa: 'plan ●', code: 'código', tests: 'tests', review: 'revisión IA', ci: 'CI/CD', merge: 'merge ●', deploy: 'deploy' } as Record<string, string>,
    titles: [
      'Restablecer contraseña', 'Exportar facturas a CSV', 'Bug de zona horaria en reportes', 'Bitácora de auditoría',
      'Accesibilidad en formularios', 'Rate limit en la API de login', 'Actualizar SDK de pagos', 'Modo oscuro en el dashboard',
      'Reintentar webhooks fallidos', 'Filtros de búsqueda en pedidos', 'Paginar la tabla de usuarios', 'Recibo por correo al comprar',
      'Aviso de sesión por expirar', 'Importar contactos en lote', 'Cachear el catálogo', 'Activar doble factor',
      'Archivar proyectos viejos', 'Endpoint de health check', 'Feature flag para la beta', 'Fechas en formato local',
      'Corregir test inestable', 'Estados de cuenta en PDF', 'Validar firma de webhooks', 'Query lenta en reportes',
    ],
    board: 'Board del sprint',
    toDo: (n: number) => `${n} por hacer`,
    orch: 'Orquestador',
    orchSub: 'reparte tarjetas',
    session: (n: number) => `Sesión ${n}`,
    developer: 'Desarrollador',
    you: 'Tú · aprobaciones',
    peer: 'Revisor · aprobaciones',
    waiting: (n: number) => `${n} en espera`,
    inbox: 'bandeja de aprobación',
    ciSub: 'build · tests · escaneo',
    prod: 'Producción',
    shipped: (n: number) => `${n} en prod`,
    idle: 'libre',
    done: 'sin pendientes',
    waitReview: 'espera revisión',
    waitYou: 'te espera',
    agent: 'Agente',
    sprint: 'Sprint',
    aiReviewer: 'Revisor IA',
    reviewer: 'Revisor',
    youName: 'Tú',
    live: (id: number, title: string) => `#${id} "${title}" ya está en producción.`,
    sprintSolo: 'Arranca un nuevo sprint: un desarrollador, sin IA.',
    sprintAgents: (n: number) => `Arranca un nuevo sprint con ${n} ${n > 1 ? 'sesiones de agentes' : 'sesión de agente'}.`,
    picked: (id: number, title: string) => `tomó #${id} "${title}" del board.`,
    handed: (id: number, title: string, s: number) => `le pasó #${id} "${title}" a la sesión ${s}.`,
    planned: (id: number, before: boolean) => `escribió el plan de #${id} y ${before ? 'espera a un revisor' : 'te está esperando'}.`,
    tested: (id: number) => `escribió y corrió los tests de #${id}: todo en verde.`,
    reviewed: (id: number) => `revisó calidad, seguridad y accesibilidad de #${id}.`,
    built: (id: number, before: boolean) => `compiló y verificó #${id}; el merge ${before ? 'espera a un revisor' : 'te espera'}.`,
    approved: (kind: string, id: number, left: number, before: boolean) =>
      `${before ? 'aprobó' : 'aprobaste'} el ${kind} de #${id}${left ? ` · ${left} más en espera` : ''}.`,
    setTeam: (n: number) =>
      `ajustaste el equipo a ${n} ${n > 1 ? 'sesiones de agentes' : 'sesión de agente'}${n > 5 ? ' (fuera del rango sano)' : ''}.`,
    // "dev" keeps the screen header as short as the English one.
    scrDev: 'dev',
    scrAgent: (n: number) => `agente ${n}`,
    scrNoCard: '· esperando tarjeta',
    scrIdle: '$ en espera',
    scrPick: '$ tomar la siguiente',
    scrFromBoard: '… del board',
    scrFromOrch: '… del orquestador',
    scrReadAc: '· leer criterios de aceptación',
    scrMapFiles: '· ubicar archivos a cambiar',
    scrPlanReady: '$ plan listo',
    scrWaitReviewer: 'esperando a un revisor',
    scrWaitApproval: 'esperando tu aprobación',
    scrCode: (id: number) => `$ code  src/ · rama ${id}`,
    scrRunTests: '$ correr tests',
    scrTests: ['unitarios 42/42', 'regresión 18/18', 'integración 7/7'],
    scrSelfReview: '$ autorrevisión',
    scrAiReview: '$ revisión IA',
    scrChecks: ['seguridad', 'privacidad', 'a11y'],
    scrQueue: 'cola de aprobación',
    scrMore: (n: number) => `+${n} más`,
    scrReview: 'revisión',
    scrPr: 'pull request',
    scrApprovePlan: 'aprobar plan',
    scrApproveMerge: 'aprobar merge',
    scrNext: 'siguiente…',
    scrNothing: 'nada que revisar',
  },
};
export type DeliveryStrings = (typeof STRINGS)['en'];
// Seconds per step. One person reviews each plan and each merge (T.human), so past ~5 sessions the queue grows.
const T = { fetch1: 0.8, hold: 0.35, fetch2: 0.85, plan: 2.2, code: 3.2, tests: 2.0, review: 2.0, toQ: 1.0, back: 0.8, toCI: 1.0, ci: 1.8, human: 1.3, deploy: 1.5 } as const;
const VIEWS: Record<string, { p: [number, number, number]; t: [number, number, number] }> = {
  home: { p: [4.3, 13.5, 24.5], t: [4.3, 2.6, -0.3] },
  board: { p: [-12, 5.2, 9.5], t: [-12.5, 1.6, -1] },
  agents: { p: [-1, 8.5, 13], t: [-1, 1.4, -0.5] },
  you: { p: [8.2, 6.6, 13.2], t: [8.6, 1.6, 1.8] },
  ship: { p: [16.5, 6.5, 10], t: [16.5, 1.4, -1] },
};
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

interface Card {
  id: number; title: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial; g: THREE.Sprite; stage: string;
  target: V3; flight: { a: V3; b: V3; k: number; dur: number; lift: number; cb?: () => void } | null;
  station: Station | null; kind?: 'plan' | 'merge'; hold: number | null; afterHold?: () => void;
  wait0: number; inQ?: boolean; pendingQ?: boolean; inCI?: boolean; ciT: number; hT: number; reviewing?: boolean;
}
interface Station {
  i: number; g: THREE.Group; ring: THREE.MeshBasicMaterial; scr: Screen; agMat: THREE.MeshStandardMaterial; ag: THREE.Group;
  desk: V3; lbl: Label; on: boolean; retiring: boolean; scale: number; state: 'off' | 'idle' | 'fetch' | 'work' | 'wait';
  card: Card | null; t: number; dur: number; stage: string; dirty: boolean;
}
interface Screen { c: HTMLCanvasElement; x: CanvasRenderingContext2D; tex: THREE.CanvasTexture; m: THREE.Mesh }
interface Label { pos: V3; el: HTMLElement; w: number; h: number; on: boolean }

export function mountDelivery(root: HTMLElement, maxSessions = 7, lang: Lang = 'en'): DeliveryApi | null {
  const S: DeliveryStrings = STRINGS[lang];
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const labelsEl = root.querySelector<HTMLElement>('[data-labels]')!;
  const warnEl = root.querySelector<HTMLElement>('[data-d3-warn]');
  const qEl = root.querySelector<HTMLElement>('[data-d3-q]');
  const loadEl = root.querySelector<HTMLElement>('[data-d3-load]');
  const meterEl = root.querySelector<HTMLElement>('[data-d3-meter]');
  const shipEl = root.querySelector<HTMLElement>('[data-d3-ship]');
  const viewBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-d3-view]')];
  const stageEl = root.querySelector<HTMLElement>('[data-d3-stage]') ?? root;
  const logEl = root.querySelector<HTMLElement>('[data-d3-log]');

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050c0e, 30, 70);
  const camera = new THREE.PerspectiveCamera(38, 2, 0.1, 200);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, minDistance: 6, maxDistance: 52, maxPolarAngle: 1.38, minPolarAngle: 0.12, rotateSpeed: 0.7, zoomSpeed: 0.9,});
  camera.position.set(...VIEWS.home.p);
  controls.target.set(...VIEWS.home.t);

  // Lights (physically based intensities, hence the π factors).
  scene.add(new THREE.HemisphereLight(0xcfeef0, 0x020606, 0.42 * Math.PI));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75 * Math.PI);
  sun.position.set(6, 22, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x4fd6c4, 0.35 * Math.PI);
  rim.position.set(-14, 8, -16);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x010405, roughness: 0.8, metalness: 0.3 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(120, 120, 0x123036, 0x0a1a1d);
  grid.position.y = 0.005;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.55;
  scene.add(grid);

  // ---------- helpers ----------
  const std = (c: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.15, ...o });
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = scene) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
  const edges = (m: THREE.Mesh, c = 0x9fe7dc, o = 0.18) => {
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o })));
    return m;
  };
  const pad = (x: number, z: number, r: number, c: number, parent: THREE.Object3D = scene) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    parent.add(g);
    mesh(new THREE.CylinderGeometry(r, r * 1.02, 0.14, 64), std(0x0f2227, { roughness: 0.7 }), 0, 0.07, 0, g, false);
    const ringMat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.06, r + 0.02, 72), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.15;
    g.add(ring);
    return ringMat;
  };
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const glow = (c: number, s: number, parent: THREE.Object3D = scene) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(s, s, 1);
    parent.add(sp);
    return sp;
  };
  const screen = (w: number, h: number, pxW = 512): Screen => {
    const c = document.createElement('canvas');
    c.width = pxW;
    c.height = Math.round((pxW * h) / w);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    return { c, x: c.getContext('2d')!, tex, m };
  };
  const figure = (color: number, scale = 1, seated = false) => {
    const g = new THREE.Group();
    const mat = std(color, { roughness: 0.45, emissive: color, emissiveIntensity: 0 });
    mesh(new THREE.CylinderGeometry(0.34, 0.44, seated ? 0.75 : 1.05, 28), mat, 0, seated ? 1.0 : 0.62, 0, g);
    mesh(new THREE.SphereGeometry(0.3, 28, 18), std(0xdfeeee, { roughness: 0.35 }), 0, seated ? 1.68 : 1.48, 0, g);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.05), new THREE.MeshBasicMaterial({ color }));
    visor.position.set(0, seated ? 1.71 : 1.51, 0.27);
    g.add(visor);
    g.scale.setScalar(scale);
    return { g, mat };
  };

  const labels: Label[] = [];
  const addLabel = (pos: V3, html: string, cls = ''): Label => {
    const el = document.createElement('div');
    el.className = `d3-lbl${cls ? ` ${cls}` : ''}`;
    el.innerHTML = html;
    labelsEl.appendChild(el);
    const l = { pos, el, w: 0, h: 0, on: true };
    labels.push(l);
    return l;
  };
  const pickables: { obj: THREE.Object3D; view: string }[] = [];

  // ---------- sprint board ----------
  const BOARD = new THREE.Vector3(-12.5, 0, -1.2);
  pad(BOARD.x, BOARD.z + 0.6, 3.1, 0x9ab0b6);
  const boardG = new THREE.Group();
  boardG.position.copy(BOARD);
  boardG.rotation.y = 0.32;
  scene.add(boardG);
  edges(box(4.6, 3, 0.16, std(0x12252b), 0, 2.05, 0, boardG), 0x9fe7dc, 0.25);
  box(0.12, 0.6, 0.12, std(0x2b3b42), -1.8, 0.3, 0, boardG);
  box(0.12, 0.6, 0.12, std(0x2b3b42), 1.8, 0.3, 0, boardG);
  const colX = [-1.5, 0, 1.5];
  colX.forEach((x) => box(1.35, 2.6, 0.04, std(0x0f1d22), x, 2.0, 0.1, boardG));
  const boardCards = Array.from({ length: 8 }, (_, i) => {
    const m = box(1.1, 0.26, 0.05, std(0x9ab0b6, { emissive: 0x9ab0b6, emissiveIntensity: 0.12 }), colX[0], 3.05 - i * 0.29, 0.14, boardG);
    m.castShadow = false;
    return m;
  });
  const doneCards = Array.from({ length: 8 }, (_, i) => {
    const m = box(1.1, 0.26, 0.05, std(0xb5cc5e, { emissive: 0xb5cc5e, emissiveIntensity: 0.25 }), colX[2], 3.05 - i * 0.29, 0.14, boardG);
    m.castShadow = false;
    m.visible = false;
    return m;
  });
  const lblBoard = addLabel(new THREE.Vector3(BOARD.x, 4.0, BOARD.z), `${S.board}<small>${S.toDo(0)}</small>`);
  pickables.push({ obj: boardG, view: 'board' });

  // ---------- orchestrator ----------
  const ORCH = new THREE.Vector3(-1, 0, 3.4);
  const orchG = new THREE.Group();
  scene.add(orchG);
  pad(ORCH.x, ORCH.z, 1.6, 0x4fd6c4, orchG);
  const orch = figure(0x4fd6c4, 1.25);
  orch.g.position.set(ORCH.x, 0.14, ORCH.z);
  orchG.add(orch.g);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 10, 64), new THREE.MeshBasicMaterial({ color: 0x4fd6c4, transparent: true, opacity: 0.8 }));
  halo.rotation.x = Math.PI / 2;
  halo.position.set(ORCH.x, 2.45, ORCH.z);
  orchG.add(halo);
  const orchGlow = glow(0x4fd6c4, 2.2, orchG);
  orchGlow.position.set(ORCH.x, 1.6, ORCH.z);
  const lblOrch = addLabel(new THREE.Vector3(ORCH.x, 3.0, ORCH.z), `${S.orch}<small>${S.orchSub}</small>`);
  pickables.push({ obj: orch.g, view: 'agents' });
  const HAND = new THREE.Vector3(ORCH.x + 0.55, 1.75, ORCH.z + 0.2);

  // ---------- agent sessions on an arc ----------
  const MAXS = Math.min(7, maxSessions);
  const ORDER = [3, 2, 4, 1, 5, 0, 6];
  const camHome = new THREE.Vector3(...VIEWS.home.p);
  const stations: Station[] = [];
  for (let s = 0; s < 7; s++) {
    const a = THREE.MathUtils.degToRad(160 - s * (140 / 6));
    const x = ORCH.x + 6.9 * Math.cos(a);
    const z = ORCH.z - 6.9 * Math.sin(a);
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    g.rotation.y = Math.atan2(camHome.x - x, camHome.z - z) * 0.75 + Math.atan2(ORCH.x - x, ORCH.z - z) * 0.25;
    const ring = pad(0, 0, 1.75, 0x4fd6c4, g);
    edges(box(2.3, 0.08, 1.1, std(0x16282e, { roughness: 0.6 }), 0, 0.95, -0.15, g), 0x9fe7dc, 0.12);
    [[-1.05, -0.6], [1.05, -0.6], [-1.05, 0.3], [1.05, 0.3]].forEach(([lx, lz]) => box(0.07, 0.9, 0.07, std(0x22343a), lx, 0.47, lz, g));
    box(0.08, 0.5, 0.08, std(0x2b3b42, { metalness: 0.6, roughness: 0.3 }), 0, 1.24, -0.5, g);
    edges(box(1.82, 1.12, 0.07, std(0x0a1013, { metalness: 0.4, roughness: 0.35 }), 0, 1.95, -0.52, g), 0x4fd6c4, 0.25);
    const scr = screen(1.72, 1.02, 512);
    scr.m.position.set(0, 1.95, -0.48);
    g.add(scr.m);
    box(0.9, 0.04, 0.3, std(0x0d1518), -0.1, 1.0, 0.12, g).castShadow = false;
    const ag = figure(0x4fd6c4, 0.95);
    ag.g.position.set(-1.55, 0.14, 0.35);
    ag.g.rotation.y = 0.9;
    g.add(ag.g);
    const lbl = addLabel(new THREE.Vector3(x, 3.25, z), `${S.session(s + 1)}<small>${S.idle}</small>`, 'sm');
    g.scale.setScalar(0.001);
    g.visible = false;
    stations.push({ i: s, g, ring, scr, agMat: ag.mat, ag: ag.g, desk: new THREE.Vector3(0.55, 1.08, 0.1), lbl, on: false, retiring: false, scale: 0, state: 'off', card: null, t: 0, dur: 1, stage: 'board', dirty: true });
    pickables.push({ obj: g, view: 'agents' });
  }

  // ---------- you: desk seen from behind the chair ----------
  const YOU = new THREE.Vector3(9.4, 0, 1.6);
  pad(YOU.x, YOU.z + 0.6, 3.2, 0xf27ab8);
  const youG = new THREE.Group();
  youG.position.copy(YOU);
  youG.rotation.y = -0.18;
  scene.add(youG);
  edges(box(3.6, 0.1, 1.4, std(0x1a2d33, { roughness: 0.55 }), 0, 1.0, 0, youG), 0xf6bfdc, 0.15);
  [[-1.65, -0.55], [1.65, -0.55], [-1.65, 0.55], [1.65, 0.55]].forEach(([lx, lz]) => box(0.08, 0.95, 0.08, std(0x22343a), lx, 0.5, lz, youG));
  box(0.1, 2.2, 0.1, std(0x2b3b42, { metalness: 0.6, roughness: 0.3 }), 0, 2.1, -0.55, youG);
  const youScrTop = screen(2.3, 1.1, 640);
  const youScrBot = screen(2.5, 1.25, 640);
  edges(box(2.42, 1.2, 0.08, std(0x0a1013, { metalness: 0.4, roughness: 0.35 }), 0, 3.25, -0.6, youG), 0xf27ab8, 0.3);
  youScrTop.m.position.set(0, 3.25, -0.555);
  youG.add(youScrTop.m);
  edges(box(2.62, 1.35, 0.08, std(0x0a1013, { metalness: 0.4, roughness: 0.35 }), 0, 1.95, -0.5, youG), 0xf27ab8, 0.3);
  youScrBot.m.position.set(0, 1.95, -0.455);
  youG.add(youScrBot.m);
  const lap = new THREE.Group();
  lap.position.set(1.35, 1.06, 0.05);
  lap.rotation.y = -0.5;
  youG.add(lap);
  box(0.8, 0.03, 0.55, std(0x2a3a40, { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, lap);
  box(0.8, 0.5, 0.02, std(0x0b1a1f, { emissive: 0x0f2a2e, emissiveIntensity: 0.8 }), 0, 0.26, -0.27, lap).rotation.x = -0.18;
  box(1.0, 0.04, 0.34, std(0x0d1518), -0.3, 1.07, 0.25, youG);
  const chair = new THREE.Group();
  chair.position.set(0, 0, 1.05);
  youG.add(chair);
  box(0.9, 0.1, 0.85, std(0x121c20), 0, 0.85, 0, chair);
  box(0.9, 1.0, 0.1, std(0x121c20), 0, 1.4, 0.42, chair);
  box(0.08, 0.8, 0.08, std(0x2b3b42), 0, 0.42, 0, chair);
  const you = figure(0xf27ab8, 1, true);
  you.g.position.set(0, 0.05, 0.95);
  you.g.rotation.y = Math.PI;
  youG.add(you.g);
  const youGlow = glow(0xf27ab8, 3.2, youG);
  youGlow.position.set(0, 2.2, -0.4);
  const INSPECT = youG.localToWorld(new THREE.Vector3(-0.55, 1.12, 0.15));
  const lblYou = addLabel(new THREE.Vector3(YOU.x, 4.35, YOU.z - 0.6), `${S.you}<small>${S.waiting(0)}</small>`, 'you');
  pickables.push({ obj: youG, view: 'you' });
  const QBASE = new THREE.Vector3(5.55, 0, 4.15);
  edges(box(2.9, 0.12, 2.2, std(0x1a1016, { roughness: 0.6 }), QBASE.x + 1.1, 0.75, QBASE.z + 0.75), 0xf27ab8, 0.45);
  [[-1.35, -1], [1.35, -1], [-1.35, 1], [1.35, 1]].forEach(([dx, dz]) => box(0.07, 0.72, 0.07, std(0x22343a), QBASE.x + 1.1 + dx, 0.36, QBASE.z + 0.75 + dz));
  addLabel(new THREE.Vector3(QBASE.x + 1.1, 1.25, QBASE.z + 2.0), S.inbox, 'sm');
  const qSlot = (i: number, out: V3) => out.set(QBASE.x + (i % 5) * 0.55, 0.9 + Math.floor(i / 20) * 0.13, QBASE.z + (Math.floor(i / 5) % 4) * 0.5);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.9), new THREE.MeshBasicMaterial({ color: 0xf27ab8, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  beam.visible = false;
  scene.add(beam);

  // ---------- CI/CD gate ----------
  const CI = new THREE.Vector3(14.2, 0, -1.6);
  pad(CI.x, CI.z, 2.4, 0xa78bfa);
  const ciG = new THREE.Group();
  ciG.position.copy(CI);
  ciG.rotation.y = -0.25;
  scene.add(ciG);
  box(0.32, 2.8, 0.32, std(0x2b3b42, { metalness: 0.5, roughness: 0.35 }), -1.45, 1.4, 0, ciG);
  box(0.32, 2.8, 0.32, std(0x2b3b42, { metalness: 0.5, roughness: 0.35 }), 1.45, 1.4, 0, ciG);
  edges(box(3.3, 0.32, 0.55, std(0x1d2a30, { metalness: 0.5, roughness: 0.35 }), 0, 2.85, 0, ciG), 0xa78bfa, 0.4);
  const ciLights = [0, 1, 2, 3].map((i) => {
    const mat = std(0x3a465e);
    const m = mesh(new THREE.SphereGeometry(0.16, 20, 14), mat, -1.05 + i * 0.7, 3.15, 0, ciG);
    const gl = glow(0xb5cc5e, 1.1, ciG);
    gl.position.copy(m.position);
    gl.material.opacity = 0;
    return { mat, gl };
  });
  const ciFloorMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
  const ciFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.2), ciFloorMat);
  ciFloor.rotation.x = -Math.PI / 2;
  ciFloor.position.set(0, 0.16, 0);
  ciG.add(ciFloor);
  addLabel(new THREE.Vector3(CI.x, 3.9, CI.z), `CI/CD<small>${S.ciSub}</small>`);
  pickables.push({ obj: ciG, view: 'ship' });
  const ciSlot = (i: number, out: V3) => ciG.localToWorld(out.set(-0.8 + (i % 4) * 0.55, 0.55 + Math.floor(i / 4) * 0.2, 0));

  // ---------- production ----------
  const PROD = new THREE.Vector3(19.4, 0, -0.4);
  pad(PROD.x, PROD.z, 3.0, 0xb5cc5e);
  const prodG = new THREE.Group();
  prodG.position.copy(PROD);
  prodG.rotation.y = -0.35;
  scene.add(prodG);
  const leds: THREE.MeshBasicMaterial[] = [];
  for (let r = 0; r < 3; r++) {
    edges(box(1.15, 2.6, 1.0, std(0x111d21, { metalness: 0.5, roughness: 0.4 }), -1.4 + r * 1.4, 1.45, 0, prodG), 0x9fe7dc, 0.15);
    for (let u = 0; u < 8; u++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x1b3640 });
      box(0.8, 0.06, 0.02, mat, -1.4 + r * 1.4, 0.45 + u * 0.29, 0.51, prodG).castShadow = false;
      leds.push(mat);
    }
  }
  const cloud = new THREE.Group();
  cloud.position.set(0, 4.2, 0);
  prodG.add(cloud);
  [[0, 0, 0, 1], [0.95, -0.1, 0.1, 0.8], [-0.95, -0.15, 0, 0.75], [0.45, 0.38, -0.1, 0.7], [-0.4, 0.32, 0.15, 0.65]].forEach(([a, b, c, r]) =>
    mesh(new THREE.SphereGeometry(r * 0.95, 24, 18), std(0xdff5f2, { transparent: true, opacity: 0.14, roughness: 0.2 }), a, b, c, cloud, false),
  );
  const prodGlow = glow(0xb5cc5e, 5, prodG);
  prodGlow.position.set(0, 1.5, 0.6);
  prodGlow.material.opacity = 0;
  const lblProd = addLabel(new THREE.Vector3(PROD.x, 5.6, PROD.z), `${S.prod}<small>${S.shipped(0)}</small>`);
  pickables.push({ obj: prodG, view: 'ship' });
  const PROD_IN = new THREE.Vector3(PROD.x, 1.6, PROD.z + 0.9);

  // ---------- routes and travelling pulses ----------
  const route = (pts: number[][], c = 0x2c5a60) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(120)), new THREE.LineDashedMaterial({ color: c, dashSize: 0.28, gapSize: 0.22, transparent: true, opacity: 0.8 }));
    l.computeLineDistances();
    scene.add(l);
  };
  route([[BOARD.x + 1.5, 0.18, BOARD.z + 1.8], [-6, 0.18, 4.2], [ORCH.x - 1.6, 0.18, ORCH.z]]);
  route([[YOU.x + 1.8, 0.18, YOU.z + 0.6], [12, 0.18, 0], [CI.x - 2.4, 0.18, CI.z + 0.4]], 0x4a3a66);
  route([[CI.x + 2.4, 0.18, CI.z + 0.2], [17, 0.18, -0.3], [PROD.x - 3, 0.18, PROD.z]], 0x3d5a2a);
  const flowCurve = new THREE.CatmullRomCurve3(
    [[BOARD.x, 0.25, BOARD.z + 1.5], [-6, 0.25, 4.4], [ORCH.x, 0.25, ORCH.z + 1.8], [4, 0.25, 4.6], [YOU.x, 0.25, YOU.z + 2.4], [12, 0.25, 0.6], [CI.x, 0.25, CI.z + 0.4], [PROD.x, 0.25, PROD.z + 0.8]].map((p) => new THREE.Vector3(p[0], p[1], p[2])),
  );
  const pulses = Array.from({ length: 14 }, (_, i) => {
    const s = glow(0x4fd6c4, 0.45);
    s.material.opacity = 0.5;
    return { s, u: i / 14 };
  });

  // ---------- simulation ----------
  const cardGeo = new THREE.BoxGeometry(0.62, 0.09, 0.44);
  const cardEdges = new THREE.EdgesGeometry(cardGeo);
  const cards: Card[] = [];
  let mode: Mode = 'after';
  let N = 4;
  let simT = 0;
  let playing = !reduce;
  let backlog: { id: number; title: string }[] = [];
  let queue: Card[] = [];
  let current: Card | null = null;
  let shipped = 0;
  let ciBusy: Card[] = [];
  let loadEMA = 0;
  let doneAt = 0;
  let flash = 0;
  const tmp = new THREE.Vector3();

  // Activity log: what is happening, in plain words (newest first, last 40 lines).
  const who = (s: Station | null) => (mode === 'before' ? S.developer : s ? S.session(s.i + 1) : S.agent);
  const log = (name: string, cls: 'ag' | 'hu' | 'pr' | 'or', text: string) => {
    if (!logEl) return;
    const li = document.createElement('li');
    const d = document.createElement('span');
    d.className = 'd';
    const sec = Math.floor(simT);
    d.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    const b = document.createElement('b');
    b.className = cls;
    b.textContent = name;
    const body = document.createElement('span');
    body.append(b, ` ${text}`);
    li.append(d, body);
    logEl.prepend(li);
    while (logEl.children.length > 40) logEl.lastElementChild!.remove();
  };

  const setStage = (card: Card, k: string) => {
    card.stage = k;
    const c = STAGES[SI[k]].c;
    card.mat.color.setHex(c);
    card.mat.emissive.setHex(c);
    card.g.material.color.setHex(c);
  };
  const makeCard = (id: number, title: string): Card => {
    const mat = new THREE.MeshStandardMaterial({ color: STAGES[0].c, emissive: STAGES[0].c, emissiveIntensity: 0.45, roughness: 0.35 });
    const m = mesh(cardGeo, mat, 0, 0, 0, scene, true);
    m.add(new THREE.LineSegments(cardEdges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })));
    const g = glow(STAGES[0].c, 1.1);
    g.material.opacity = 0.55;
    const card: Card = { id, title, m, mat, g, stage: 'board', target: new THREE.Vector3(), flight: null, station: null, hold: null, wait0: 0, ciT: 0, hT: 0 };
    cards.push(card);
    return card;
  };
  const removeCard = (c: Card) => {
    scene.remove(c.m);
    scene.remove(c.g);
    c.mat.dispose();
    c.g.material.dispose();
    const i = cards.indexOf(c);
    if (i >= 0) cards.splice(i, 1);
  };
  const fly = (card: Card, to: V3, dur: number, lift: number, cb?: () => void) => {
    card.flight = { a: card.m.position.clone(), b: to.clone(), k: 0, dur, lift, cb };
  };
  const stationWorld = (s: Station, out: V3) => s.g.localToWorld(out.copy(s.desk));
  const work = (s: Station, k: keyof typeof T & string) => {
    s.state = 'work';
    s.stage = k;
    s.t = 0;
    s.dur = T[k as keyof typeof T];
    s.dirty = true;
    if (s.card) setStage(s.card, k);
  };
  const pendingQ = () => cards.filter((c) => c.pendingQ).length;
  const toQueue = (card: Card, kind: 'plan' | 'merge') => {
    card.kind = kind;
    setStage(card, kind === 'plan' ? 'pa' : 'merge');
    card.pendingQ = true;
    fly(card, qSlot(queue.length + pendingQ() - 1, new THREE.Vector3()), T.toQ, 2.4, () => {
      card.pendingQ = false;
      card.inQ = true;
      card.wait0 = simT;
      queue.push(card);
    });
  };
  const ship = (c: Card) => {
    leds[shipped % leds.length].color.setHex(0xb5cc5e);
    if (shipped < doneCards.length) doneCards[shipped].visible = true;
    shipped += 1;
    flash = 1;
    log(S.prod, 'pr', S.live(c.id, c.title));
    removeCard(c);
  };

  const applyN = () => {
    stations.forEach((s) => {
      const want = ORDER.indexOf(s.i) < N;
      if (want) {
        s.on = true;
        s.retiring = false;
        if (s.state === 'off') s.state = 'idle';
      } else if (s.on) s.retiring = true;
      s.dirty = true;
    });
    orchG.visible = mode === 'after';
    lblOrch.on = mode === 'after';
    lblYou.el.firstChild!.textContent = mode === 'before' ? S.peer : S.you;
  };
  const reset = () => {
    [...cards].forEach(removeCard);
    backlog = S.titles.map((t, i) => ({ id: 101 + i, title: t }));
    queue = [];
    current = null;
    shipped = 0;
    ciBusy = [];
    loadEMA = 0;
    simT = 0;
    doneAt = 0;
    stations.forEach((s) => {
      s.state = s.on ? 'idle' : 'off';
      s.card = null;
      s.stage = 'board';
      s.dirty = true;
    });
    leds.forEach((l) => l.color.setHex(0x1b3640));
    doneCards.forEach((d) => (d.visible = false));
    applyN();
    if (logEl) logEl.textContent = '';
    log(S.sprint, 'pr', mode === 'before' ? S.sprintSolo : S.sprintAgents(N));
  };

  const step = (dt: number) => {
    simT += dt;
    for (const s of stations) {
      if (s.state === 'idle' && s.retiring) {
        s.state = 'off';
        s.on = false;
        s.dirty = true;
        continue;
      }
      if (s.state === 'idle' && backlog.length) {
        const b = backlog.shift()!;
        const card = makeCard(b.id, b.title);
        boardG.localToWorld(card.m.position.set(colX[0], 3.05, 0.3));
        card.target.copy(card.m.position);
        s.card = card;
        card.station = s;
        s.state = 'fetch';
        s.stage = 'board';
        s.dirty = true;
        if (mode === 'before') log(S.developer, 'ag', S.picked(b.id, b.title));
        else log(S.orch, 'or', S.handed(b.id, b.title, s.i + 1));
        const toDesk = () =>
          fly(card, stationWorld(s, tmp), T.fetch2, 1.6, () => {
            card.target.copy(stationWorld(s, tmp));
            work(s, 'plan');
          });
        if (mode === 'before') fly(card, stationWorld(s, tmp), T.fetch1 + T.fetch2, 2, () => { card.target.copy(stationWorld(s, tmp)); work(s, 'plan'); });
        else
          fly(card, HAND, T.fetch1, 1.6, () => {
            card.target.copy(HAND);
            card.hold = T.hold;
            card.afterHold = toDesk;
          });
      }
      if (s.state === 'work' && s.card) {
        // Without AI, one developer is slower at every step.
        s.t += mode === 'before' ? dt * 0.45 : dt;
        s.dirty = true;
        if (s.t >= s.dur) {
          const k = s.stage;
          if (k === 'plan') {
            log(who(s), 'ag', S.planned(s.card.id, mode === 'before'));
            toQueue(s.card, 'plan');
            s.state = 'wait';
            s.stage = 'pa';
          } else if (k === 'code') work(s, 'tests');
          else if (k === 'tests') {
            log(who(s), 'ag', S.tested(s.card.id));
            work(s, 'review');
          } else if (k === 'review') {
            const card = s.card;
            log(mode === 'before' ? S.developer : S.aiReviewer, 'ag', S.reviewed(card.id));
            s.card = null;
            card.station = null;
            s.state = 'idle';
            s.stage = 'board';
            setStage(card, 'ci');
            ciBusy.push(card);
            fly(card, ciSlot(ciBusy.length - 1, new THREE.Vector3()), T.toCI, 2.2, () => {
              card.ciT = 0;
              card.inCI = true;
            });
          }
        }
      }
    }
    for (const c of [...ciBusy]) {
      if (c.flight || !c.inCI) continue;
      c.ciT += dt;
      if (c.ciT >= T.ci) {
        c.inCI = false;
        ciBusy.splice(ciBusy.indexOf(c), 1);
        log('CI/CD', 'pr', S.built(c.id, mode === 'before'));
        toQueue(c, 'merge');
      }
    }
    ciBusy.forEach((c, i) => {
      if (!c.flight) ciSlot(i, c.target);
    });
    let busy = 0;
    if (!current && queue.length) {
      const c = queue.shift()!;
      current = c;
      c.inQ = false;
      c.hT = 0;
      fly(c, INSPECT, 0.45, 0.6, () => {
        c.reviewing = true;
      });
    }
    if (current) {
      busy = 1;
      const c = current;
      if (c.reviewing) {
        c.hT += dt;
        if (c.hT >= T.human) {
          current = null;
          c.reviewing = false;
          log(mode === 'before' ? S.reviewer : S.youName, 'hu', S.approved(c.kind!, c.id, queue.length, mode === 'before'));
          if (c.kind === 'plan' && c.station) {
            const s = c.station;
            setStage(c, 'code');
            s.stage = 'code';
            s.dirty = true;
            fly(c, stationWorld(s, tmp), T.back, 1.8, () => {
              c.target.copy(stationWorld(s, tmp));
              work(s, 'code');
            });
          } else {
            setStage(c, 'deploy');
            fly(c, PROD_IN, T.deploy, 3.2, () => ship(c));
          }
        }
      }
    }
    loadEMA += (busy - loadEMA) * Math.min(1, dt / 6);
    queue.forEach((c, i) => {
      if (!c.flight) qSlot(i, c.target);
    });
    if (!backlog.length && !cards.length && !current) {
      if (!doneAt) doneAt = simT;
      if (simT - doneAt > 3) reset();
    }
  };

  // ---------- screens ----------
  const drawAgentScreen = (s: Station) => {
    const { x, c, tex } = s.scr;
    const W = c.width, H = c.height;
    x.fillStyle = '#0b1a1f';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#0f2228';
    x.fillRect(0, 0, W, 44);
    x.fillStyle = '#16303a';
    x.fillRect(0, 44, W, 2);
    x.fillStyle = '#26434c';
    [18, 40].forEach((cx) => {
      x.beginPath();
      x.arc(cx, 22, 6, 0, 7);
      x.fill();
    });
    x.font = `700 20px ${MONO}`;
    x.fillStyle = '#4fd6c4';
    x.fillText(mode === 'before' ? S.scrDev : S.scrAgent(s.i + 1), 58, 29);
    const card = s.card;
    x.font = `400 17px ${MONO}`;
    x.fillStyle = '#9ab0b6';
    x.fillText((card ? `· #${card.id} ${card.title}` : S.scrNoCard).slice(0, 30), mode === 'before' ? 190 : 168, 29);
    const k = s.stage, si = SI[k];
    x.font = `500 21px ${MONO}`;
    const L = (t: string, col: string, y: number) => {
      x.fillStyle = col;
      x.fillText(t, 22, y);
    };
    const p = s.t / s.dur;
    if (!card) L(S.scrIdle, '#7f979e', 92);
    else if (k === 'board') {
      L(S.scrPick, '#c9d6d9', 92);
      L(mode === 'before' ? S.scrFromBoard : S.scrFromOrch, '#7f979e', 126);
    } else if (k === 'plan') {
      L('$ plan --from-spec', '#c9d6d9', 92);
      L(S.scrReadAc, '#9ab0b6', 126);
      L(S.scrMapFiles, '#9ab0b6', 158);
    } else if (k === 'pa') {
      L(S.scrPlanReady, '#c9d6d9', 92);
      x.strokeStyle = '#f27ab8';
      x.lineWidth = 3;
      x.strokeRect(22, 116, W - 44, 68);
      x.fillStyle = '#f27ab8';
      x.font = `700 20px ${MONO}`;
      x.fillText(mode === 'before' ? S.scrWaitReviewer : S.scrWaitApproval, 40, 157);
    } else if (k === 'code') {
      L(S.scrCode(card.id), '#c9d6d9', 92);
      ([[0.7, '#2b5a50', 0], [0.55, '#1b3640', 30], [0.6, '#1b3640', 30], [0.45, '#5a3046', 60], [0.35, '#2b5a50', 60]] as [number, string, number][]).forEach(([w, col, ind], i) => {
        x.fillStyle = col;
        x.fillRect(22 + ind, 112 + i * 22, (W - 80) * w * Math.min(1, p * 1.6 + 0.2), 11);
      });
    } else if (k === 'tests') {
      L(S.scrRunTests, '#c9d6d9', 92);
      (S.scrTests.map((t, i) => [t, [0.2, 0.5, 0.8][i]]) as [string, number][]).forEach(([t, at], i) => {
        if (p >= at) {
          x.fillStyle = '#b5cc5e';
          x.fillText(`✓ ${t}`, 22, 128 + i * 30);
        }
      });
    } else if (k === 'review') {
      L(mode === 'before' ? S.scrSelfReview : S.scrAiReview, '#c9d6d9', 92);
      S.scrChecks.forEach((t, i) => {
        const ok = p > 0.25 + i * 0.25;
        x.fillStyle = ok ? '#b5cc5e' : '#7f979e';
        x.fillText(`${ok ? '✓' : '…'} ${t}`, 22 + i * 160, 132);
      });
    }
    x.font = `400 15px ${MONO}`;
    x.fillStyle = '#7f979e';
    const label = `${Math.max(1, si + 1)}/${STAGES.length} · ${S.stages[STAGES[si].k]}`;
    x.fillText(label, W - 22 - x.measureText(label).width, H - 36);
    const bw = (W - 44 - 7 * 6) / 8;
    for (let i = 0; i < 8; i++) {
      const st = STAGES[i + 1];
      let col = st.gate ? '#3a2433' : '#1b3640';
      if (i + 1 < si) col = '#2b5a50';
      if (i + 1 === si) col = st.gate ? '#f27ab8' : '#4fd6c4';
      x.fillStyle = col;
      x.fillRect(22 + i * (bw + 6), H - 22, bw, 7);
    }
    tex.needsUpdate = true;
  };
  const drawYouScreens = () => {
    {
      const { x, c, tex } = youScrTop;
      const W = c.width;
      x.fillStyle = '#0b1a1f';
      x.fillRect(0, 0, W, c.height);
      x.fillStyle = '#0f2228';
      x.fillRect(0, 0, W, 46);
      x.font = `700 22px ${MONO}`;
      x.fillStyle = '#f27ab8';
      x.fillText(S.scrQueue, 22, 31);
      x.font = `400 18px ${MONO}`;
      x.fillStyle = '#9ab0b6';
      x.fillText(S.waiting(queue.length), W - 150, 31);
      queue.slice(0, 6).forEach((q, i) => {
        x.fillStyle = q.kind === 'plan' ? '#4fd6c4' : '#a78bfa';
        x.fillRect(22, 66 + i * 36, 8, 22);
        x.fillStyle = '#c9d6d9';
        x.fillText(`${q.kind === 'plan' ? 'plan ' : 'merge'} #${q.id} ${q.title}`.slice(0, 40), 42, 84 + i * 36);
      });
      if (queue.length > 6) {
        x.fillStyle = '#ff8a80';
        x.fillText(S.scrMore(queue.length - 6), 42, 84 + 6 * 36);
      }
      tex.needsUpdate = true;
    }
    {
      const { x, c, tex } = youScrBot;
      const W = c.width, H = c.height;
      x.fillStyle = '#0b1a1f';
      x.fillRect(0, 0, W, H);
      x.fillStyle = '#0f2228';
      x.fillRect(0, 0, W, 46);
      x.font = `700 22px ${MONO}`;
      x.fillStyle = '#e7eef0';
      x.fillText(S.scrReview, 22, 31);
      x.font = `400 19px ${MONO}`;
      if (current) {
        x.fillStyle = '#9ab0b6';
        x.fillText(`${current.kind === 'plan' ? 'plan' : S.scrPr} #${current.id}`, 22, 86);
        x.fillStyle = '#e7eef0';
        x.fillText(current.title.slice(0, 34), 22, 116);
        ([[0.62, 'rgba(255,138,128,.35)'], [0.8, 'rgba(181,204,94,.4)'], [0.5, 'rgba(181,204,94,.4)'], [0.7, '#173039']] as [number, string][]).forEach(([w, col], i) => {
          x.fillStyle = col;
          x.fillRect(22, 140 + i * 22, (W - 44) * w, 12);
        });
        const p = current.reviewing ? Math.min(1, current.hT / T.human) : 0;
        x.strokeStyle = '#f27ab8';
        x.lineWidth = 3;
        x.strokeRect(22, H - 74, W - 44, 48);
        x.fillStyle = 'rgba(242,122,184,.25)';
        x.fillRect(24, H - 72, (W - 48) * p, 44);
        x.fillStyle = '#f27ab8';
        x.font = `700 19px ${MONO}`;
        x.fillText(current.kind === 'plan' ? S.scrApprovePlan : S.scrApproveMerge, 40, H - 43);
      } else {
        x.fillStyle = '#7f979e';
        x.fillText(queue.length ? S.scrNext : S.scrNothing, 22, 86);
      }
      tex.needsUpdate = true;
    }
  };

  // ---------- camera ----------
  let tween: { p0: V3; t0: V3; p1: V3; t1: V3; k: number } | null = null;
  const setPressed = (v: string | null) => viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.d3View === v)));
  const flyTo = (p: number[], t: number[], v: string | null) => {
    tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(p[0], p[1], p[2]), t1: new THREE.Vector3(t[0], t[1], t[2]), k: 0 };
    setPressed(v);
  };
  // Narrower viewports pull the overview camera back so the whole floor stays in frame.
  let homeScale = 1;
  const viewPos = (v: string) => {
    const { p, t } = VIEWS[v];
    const k = v === 'home' ? homeScale : 1;
    return p.map((x, i) => t[i] + (x - t[i]) * k);
  };
  let untouched = true;
  const flyView = (v: string) => flyTo(viewPos(v), VIEWS[v].t, v);
  viewBtns.forEach((b) =>
    b.addEventListener('click', () => {
      untouched = false;
      flyView(b.dataset.d3View!);
    }),
  );
  controls.addEventListener('start', () => {
    tween = null;
    untouched = false;
    setPressed(null);
  });
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  canvas.addEventListener('dblclick', (e) => {
    ndc.set((e.offsetX / canvas.clientWidth) * 2 - 1, -(e.offsetY / canvas.clientHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables.map((p) => p.obj), true);
    if (!hits.length) return flyView('home');
    let o: THREE.Object3D | null = hits[0].object;
    while (o && !pickables.find((p) => p.obj === o)) o = o.parent;
    const pk = pickables.find((p) => p.obj === o);
    if (!pk) return;
    const st = stations.find((s) => s.g === o);
    if (st) {
      const c = st.g.localToWorld(new THREE.Vector3(0, 1.9, -0.5));
      const f = st.g.localToWorld(new THREE.Vector3(0.2, 2.6, 4.2));
      flyTo(f.toArray(), c.toArray(), null);
    } else flyView(pk.view);
  });

  // ---------- size and visibility ----------
  let W = 1, H = 1;
  const resize = () => {
    // Layout size in CSS px (clientWidth ignores page zoom, which large monitors use); the zoom only
    // raises the drawing-buffer resolution so the scene stays sharp.
    W = Math.max(1, stageEl.clientWidth);
    H = Math.max(1, stageEl.clientHeight);
    const zoom = stageEl.getBoundingClientRect().width / W || 1;
    renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * zoom, 2.5));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = W / H < 1.2 ? 52 : 38;
    camera.updateProjectionMatrix();
    homeScale = Math.max(1, 2.0 / camera.aspect);
    const fog = scene.fog as THREE.Fog;
    fog.near = 30 * homeScale;
    fog.far = 70 * homeScale;
    if (untouched && !tween) camera.position.set(...(viewPos('home') as [number, number, number]));
    labels.forEach((l) => (l.w = 0));
  };
  new ResizeObserver(resize).observe(stageEl);
  resize();
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stageEl);

  reset();
  if (reduce) for (let i = 0; i < 200; i++) step(0.1);
  document.fonts?.ready.then(() => stations.forEach((s) => (s.dirty = true)));

  // ---------- frame loop ----------
  const clock = new THREE.Clock();
  let scrTick = 0;
  const frame = () => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, clock.getDelta());
    if (!visible || document.hidden || root.offsetParent === null) return;
    if (playing) step(dt);
    const t = clock.elapsedTime;

    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 1.3);
      const k = ease(tween.k);
      camera.position.lerpVectors(tween.p0, tween.p1, k);
      controls.target.lerpVectors(tween.t0, tween.t1, k);
      if (tween.k >= 1) tween = null;
    }
    // Idle motion: a gentle sway around the overview until the visitor takes the camera.
    if (untouched && !tween && !reduce) {
      const home = viewPos('home');
      const tx = VIEWS.home.t;
      const dx = home[0] - tx[0], dz = home[2] - tx[2];
      const r = Math.hypot(dx, dz);
      const az = Math.atan2(dx, dz) + 0.14 * Math.sin(t * 0.18);
      camera.position.set(tx[0] + r * Math.sin(az), home[1], tx[2] + r * Math.cos(az));
    }
    controls.update();

    for (const c of [...cards]) {
      if (c.flight) {
        const f = c.flight;
        f.k = Math.min(1, f.k + (playing ? dt : 0) / f.dur);
        const k = ease(f.k);
        c.m.position.lerpVectors(f.a, f.b, k);
        c.m.position.y += Math.sin(Math.PI * k) * f.lift;
        c.m.rotation.y = reduce ? 0 : k * Math.PI * 2;
        if (f.k >= 1) {
          c.flight = null;
          c.m.rotation.y = 0;
          c.target.copy(f.b);
          f.cb?.();
        }
      } else {
        if (c.hold != null && playing) {
          c.hold -= dt;
          if (c.hold <= 0) {
            c.hold = null;
            c.afterHold?.();
          }
        }
        c.m.position.lerp(c.target, 1 - Math.exp(-dt * 10));
      }
      c.g.position.copy(c.m.position);
      c.g.position.y += 0.05;
      c.g.material.opacity = c.stage === 'pa' || c.stage === 'merge' ? 0.45 + 0.25 * Math.sin(t * 5) : 0.5;
      const fk = c.flight?.k ?? 0;
      c.m.scale.setScalar(c.flight && c.stage === 'deploy' && fk > 0.85 ? Math.max(0.05, (1 - fk) / 0.15) : 1);
    }

    for (const s of stations) {
      s.scale += ((s.on ? 1 : 0) - s.scale) * (1 - Math.exp(-dt * 6));
      s.g.visible = s.scale > 0.01;
      s.g.scale.setScalar(Math.max(0.001, ease(s.scale)));
      s.lbl.on = s.scale > 0.5;
      const active = s.state === 'work' || s.state === 'fetch';
      s.agMat.emissiveIntensity = active ? 0.45 : 0;
      s.ag.position.y = 0.14 + (active && !reduce ? 0.06 * Math.abs(Math.sin(t * 5 + s.i)) : 0);
      s.ring.opacity = s.state === 'wait' ? 0.35 + 0.3 * Math.sin(t * 5) : active ? 0.65 : 0.25;
      s.ring.color.setHex(s.state === 'wait' ? 0xf27ab8 : 0x4fd6c4);
      if (s.dirty && s.g.visible) {
        s.dirty = false;
        drawAgentScreen(s);
        const st = s.state === 'wait' ? (mode === 'before' ? S.waitReview : S.waitYou) : s.state === 'idle' ? (backlog.length ? S.idle : S.done) : S.stages[s.stage];
        s.lbl.el.innerHTML = `${mode === 'before' ? S.developer : S.session(s.i + 1)}<small>${st}</small>`;
      }
    }

    const handing = cards.some((c) => c.hold != null || c.station?.state === 'fetch');
    orch.mat.emissiveIntensity = handing ? 0.5 : 0.15;
    halo.rotation.z += dt * (handing ? 2.4 : 0.6);
    halo.position.y = 2.45 + Math.sin(t * 2) * 0.05;
    orchGlow.material.opacity = handing ? 0.45 : 0.2;
    you.mat.emissiveIntensity = current ? 0.45 : 0.1;
    youGlow.material.opacity = Math.min(0.6, queue.length * 0.07) * (0.75 + 0.25 * Math.sin(t * 4));
    beam.visible = !!current?.reviewing;
    if (current?.reviewing) {
      const p = current.hT / T.human;
      beam.position.set(INSPECT.x - 0.35 + 0.7 * ((p * 2) % 1), INSPECT.y + 0.2, INSPECT.z);
      beam.rotation.y = youG.rotation.y;
    }
    const ciP = ciBusy.reduce((m, c) => Math.max(m, c.inCI ? c.ciT / T.ci : 0), 0);
    ciLights.forEach((l, i) => {
      const on = ciP > (i + 0.3) / 4;
      l.mat.color.setHex(on ? 0xb5cc5e : 0x3a465e);
      l.mat.emissive.setHex(on ? 0xb5cc5e : 0);
      l.mat.emissiveIntensity = on ? 0.9 : 0;
      l.gl.material.opacity = on ? 0.6 : 0;
    });
    ciFloorMat.opacity = ciBusy.length ? 0.18 + 0.08 * Math.sin(t * 6) : 0.08;
    flash = Math.max(0, flash - dt * 1.5);
    prodGlow.material.opacity = flash * 0.8;
    cloud.position.y = 4.2 + Math.sin(t * 0.8) * 0.12;
    boardCards.forEach((m, i) => (m.visible = i < backlog.length));
    pulses.forEach((p) => {
      if (!reduce) p.u = (p.u + dt * 0.03) % 1;
      flowCurve.getPointAt(p.u, p.s.position);
    });

    scrTick += dt;
    if (scrTick > 0.25) {
      scrTick = 0;
      drawYouScreens();
      (lblBoard.el.lastChild as HTMLElement).textContent = S.toDo(backlog.length);
      (lblYou.el.lastChild as HTMLElement).textContent = S.waiting(queue.length);
      (lblProd.el.lastChild as HTMLElement).textContent = S.shipped(shipped);
      if (qEl) qEl.textContent = String(queue.length);
      if (shipEl) shipEl.textContent = String(shipped);
      const load = Math.round(loadEMA * 100);
      if (loadEl) loadEl.textContent = `${load}%`;
      if (meterEl) {
        meterEl.style.width = `${load}%`;
        meterEl.style.background = load > 85 ? 'var(--red)' : load > 65 ? 'var(--amber)' : 'var(--green)';
      }
      warnEl?.classList.toggle('on', mode === 'after' && (N > 5 || queue.length >= 7));
    }

    const placed: { x: number; y: number; w: number; h: number }[] = [];
    for (const l of labels) {
      tmp.copy(l.pos).project(camera);
      if (!l.on || tmp.z > 1 || Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1) {
        l.el.style.opacity = '0';
        continue;
      }
      if (!l.w) {
        l.w = l.el.offsetWidth;
        l.h = l.el.offsetHeight;
      }
      const r = { x: (tmp.x * 0.5 + 0.5) * W - l.w / 2, y: (-tmp.y * 0.5 + 0.5) * H - l.h, w: l.w, h: l.h };
      for (let pass = 0; pass < 6; pass++) {
        const hit = placed.find((o) => r.x < o.x + o.w + 4 && r.x + r.w + 4 > o.x && r.y < o.y + o.h + 2 && r.y + r.h + 2 > o.y);
        if (!hit) break;
        r.y = hit.y - r.h - 3;
      }
      placed.push(r);
      l.el.style.opacity = '1';
      l.el.style.transform = `translate(${Math.round(r.x)}px,${Math.round(r.y)}px)`;
      if (l.el.offsetWidth !== l.w) l.w = l.el.offsetWidth;
    }
    renderer.render(scene, camera);
  };
  frame();

  return {
    setState(m, sessions) {
      const changedMode = m !== mode;
      const prevN = N;
      mode = m;
      N = m === 'before' ? 1 : Math.max(1, Math.min(MAXS, sessions));
      if (changedMode) reset();
      else if (N !== prevN) {
        applyN();
        if (m === 'after') log(S.youName, 'hu', S.setTeam(N));
      }
    },
    setPlaying(p) {
      playing = p;
    },
    restart() {
      reset();
    },
  };
}
