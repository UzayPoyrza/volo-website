import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * An iPhone and an iPad, built from a few rounded slabs at Apple's sizes in
 * millimetres: a titanium band with softened edges, black glass at the front
 * with the screenshot lit from within and the room reflected over it, frosted
 * glass at the back with the cameras, the buttons on the sides. Shared by the
 * opening (hero-scene) and the features (tour-scene).
 */

export const TAU = Math.PI * 2;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);
/** frame-rate independent approach of `from` to `to` */
export const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));

/** scene units per millimetre: a phone stands about 1.5 tall */
const MM = 0.01;

/** a rectangle with continuous corners: the curve starts further out than a circle's and eases in */
function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  const k = Math.min(r * 1.28, x, y);
  const c = k * 0.26;
  s.moveTo(-x + k, -y);
  s.lineTo(x - k, -y);
  s.bezierCurveTo(x - c, -y, x, -y + c, x, -y + k);
  s.lineTo(x, y - k);
  s.bezierCurveTo(x, y - c, x - c, y, x - k, y);
  s.lineTo(-x + k, y);
  s.bezierCurveTo(-x + c, y, -x, y - c, -x, y - k);
  s.lineTo(-x, -y + k);
  s.bezierCurveTo(-x, -y + c, -x + c, -y, -x + k, -y);
  return s;
}

/** a flat rounded face whose texture spans it edge to edge */
function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(rounded(w, h, r), 24);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return g;
}

/** a rounded slab of `depth`, centred on z = 0, its edges softened by `edge` */
function slab(w: number, h: number, r: number, depth: number, edge: number, segments = 6) {
  const g = new THREE.ExtrudeGeometry(rounded(w - 2 * edge, h - 2 * edge, Math.max(r - edge, 0.5)), {
    depth: depth - 2 * edge,
    bevelEnabled: true,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: segments,
    curveSegments: 20,
  });
  g.translate(0, 0, -(depth - 2 * edge) / 2);
  return g;
}

function materials() {
  const screen = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.2, metalness: 0, envMapIntensity: 0 });
  /* the picture keeps its own colours: no tone mapping on the screen */
  screen.toneMapped = false;
  return {
    frame: new THREE.MeshPhysicalMaterial({ color: 0x2c2d31, metalness: 0.8, roughness: 0.55, envMapIntensity: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0 }),
    back: new THREE.MeshPhysicalMaterial({ color: 0x141518, metalness: 0, roughness: 0.42, envMapIntensity: 0.45 }),
    plateau: new THREE.MeshPhysicalMaterial({ color: 0x202125, metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7 }),
    ring: new THREE.MeshPhysicalMaterial({ color: 0x5a5c62, metalness: 1, roughness: 0.22 }),
    lens: new THREE.MeshPhysicalMaterial({ color: 0x040507, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }),
    coat: new THREE.MeshPhysicalMaterial({ color: 0x0c1430, metalness: 0.6, roughness: 0.1, iridescence: 0.5, iridescenceIOR: 1.6 }),
    flash: new THREE.MeshStandardMaterial({ color: 0xd8d1bf, roughness: 0.7 }),
    screen,
  };
}

type Mats = ReturnType<typeof materials>;

/** a button on a side: a flattened capsule, `along` the y axis or the x axis */
function button(m: Mats, length: number, along: "y" | "x" = "y") {
  const g = new THREE.CapsuleGeometry(1.5, Math.max(length - 3, 0.1), 6, 12);
  const mesh = new THREE.Mesh(g, m.frame);
  if (along === "x") mesh.rotation.z = Math.PI / 2;
  return mesh;
}

/** a camera lens on the back: a metal ring, black glass, a tinted coating in the middle */
function lens(m: Mats, r: number) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.4, 48), m.ring);
  ring.rotation.x = Math.PI / 2;
  ring.position.z = -0.7;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, r * 0.08, 10, 48), m.ring);
  lip.position.z = -1.42;
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 48), m.lens);
  glass.rotation.y = Math.PI;
  glass.position.z = -1.43;
  const coat = new THREE.Mesh(new THREE.CircleGeometry(r * 0.34, 32), m.coat);
  coat.rotation.y = Math.PI;
  coat.position.z = -1.45;
  g.add(ring, lip, glass, coat);
  return g;
}

/** a small round flush part on the back: the flash or the LiDAR */
function dot(mat: THREE.Material, r: number) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 32), mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.z = -0.15;
  return mesh;
}

export type Device = {
  /** pose this */
  root: THREE.Group;
  /** height and width in scene units */
  height: number;
  width: number;
  /** put a picture on the screen at a `brightness` (1 is as captured); a texture holding two screens side by side shows the left until `slide` moves it */
  show: (texture: THREE.Texture, brightness?: number) => void;
  /** 0 shows the left screen of a pair, 1 the right, between them the push of a swipe */
  slide: (t: number) => void;
  dispose: () => void;
};

type Spec = {
  width: number;
  depth: number;
  edge: number;
  bezel: number;
  /** the screenshot's width over its height */
  aspect: number;
  /** the screen's corner radius in millimetres */
  screenR: number;
  build: (m: Mats, back: THREE.Group, size: { w: number; h: number; d: number; gw: number; gh: number }) => void;
};

function device(spec: Spec): Device {
  const m = materials();
  const { width: W, depth: D, edge: E, bezel: B } = spec;
  const gw = W - 2 * E;
  const sw = gw - 2 * B;
  const sh = sw / spec.aspect;
  const gh = sh + 2 * B;
  const H = gh + 2 * E;
  const sr = spec.screenR;
  const gr = sr + B;
  const R = gr + E;

  const model = new THREE.Group();
  model.scale.setScalar(MM);

  const body = new THREE.Mesh(slab(W, H, R, D, E), [m.glass, m.frame]);
  const front = new THREE.Mesh(face(gw, gh, gr), m.glass);
  front.position.z = D / 2 + 0.05;
  const screen = new THREE.Mesh(face(sw, sh, sr), m.screen);
  screen.position.z = D / 2 + 0.1;
  const back = new THREE.Group();
  back.position.z = -D / 2 - 0.05;
  const backGlass = new THREE.Mesh(face(gw, gh, gr), m.back);
  backGlass.rotation.y = Math.PI;
  back.add(backGlass);
  model.add(body, front, screen, back);
  spec.build(m, back, { w: W, h: H, d: D, gw, gh });

  const root = new THREE.Group();
  root.add(model);

  let shown: THREE.Texture | null = null;
  return {
    root,
    height: H * MM,
    width: W * MM,
    show(texture, brightness = 1) {
      m.screen.emissiveIntensity = brightness;
      if (texture === shown) return;
      const first = !shown;
      shown = texture;
      m.screen.emissiveMap = texture;
      if (first) m.screen.needsUpdate = true;
    },
    slide(t) {
      if (shown && shown.repeat.x < 1) shown.offset.x = clamp01(t) * (1 - shown.repeat.x);
    },
    dispose() {
      model.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      Object.values(m).forEach((mat) => mat.dispose());
    },
  };
}

/** an iPhone Pro, 71.5 × 149 × 8.25 mm, its screen 402 points wide with 55-point corners */
export function phone() {
  return device({
    width: 71.5,
    depth: 8.25,
    edge: 1.25,
    bezel: 1.45,
    aspect: 1206 / 2622,
    screenR: (71.5 - 2.5 - 2.9) * (55 / 402),
    build(m, back, { w, h, gw, gh }) {
      /* the buttons: action and volume on the left, the side button and camera control on the right */
      const top = h / 2;
      const parts: [number, number, number][] = [
        [-1, 31, 7],
        [-1, 46, 12],
        [-1, 61, 12],
        [1, 50, 19],
        [1, 104, 11],
      ];
      for (const [side, from, len] of parts) {
        const b = button(m, len);
        b.scale.x = 0.42;
        b.position.set(side * (w / 2 - 0.1), top - from, 0);
        back.parent!.add(b);
      }
      /* the camera plateau, top left as seen from behind (so +x here) */
      const size = 35;
      const inset = 3.6;
      const plateau = new THREE.Mesh(slab(size, size, 9.5, 1.8, 0.6, 4), m.plateau);
      const cx = gw / 2 - inset - size / 2;
      const cy = gh / 2 - inset - size / 2;
      plateau.position.set(cx, cy, -0.9);
      back.add(plateau);
      const lid = -1.8;
      const at = (x: number, y: number, o: THREE.Object3D) => {
        o.position.x += cx - x; /* mirrored: seen from behind */
        o.position.y += cy + y;
        o.position.z += lid;
        back.add(o);
      };
      at(-8.4, 8.4, lens(m, 7.2));
      at(-8.4, -8.4, lens(m, 7.2));
      at(8.4, 0, lens(m, 7.2));
      at(8.6, 10.6, dot(m.flash, 2.3));
      at(8.6, -10.6, dot(m.lens, 2.3));
    },
  });
}

/** an iPad Pro 13-inch, 215.5 × 281.6 × 5.1 mm */
export function pad() {
  return device({
    width: 215.5,
    depth: 5.1,
    edge: 0.9,
    bezel: 7.55,
    aspect: 2064 / 2752,
    screenR: 9,
    build(m, back, { w, h, gw, gh }) {
      const top = button(m, 18, "x");
      top.scale.y = 0.42;
      top.position.set(w / 2 - 28, h / 2 - 0.1, 0);
      back.parent!.add(top);
      for (const from of [26, 44]) {
        const b = button(m, 14);
        b.scale.x = 0.42;
        b.position.set(w / 2 - 0.1, h / 2 - from, 0);
        back.parent!.add(b);
      }
      const pw = 17;
      const ph = 28;
      const inset = 8;
      const cx = gw / 2 - inset - pw / 2;
      const cy = gh / 2 - inset - ph / 2;
      const plateau = new THREE.Mesh(slab(pw, ph, 8.5, 1.4, 0.5, 4), m.plateau);
      plateau.position.set(cx, cy, -0.7);
      back.add(plateau);
      const l = lens(m, 6);
      l.position.set(cx, cy + 5, -1.4);
      back.add(l);
      const lidar = dot(m.lens, 2.2);
      lidar.position.set(cx + 3.6, cy - 8, -1.4 - 0.15);
      const flash = dot(m.flash, 1.8);
      flash.position.set(cx - 3.6, cy - 8, -1.4 - 0.15);
      back.add(lidar, flash);
    },
  });
}

export type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** the canvas's size in CSS pixels, read when it last changed */
  size: { w: number; h: number };
  render: () => void;
  dispose: () => void;
};

/** a transparent canvas lit by a soft studio room; throws when WebGL is not there */
export function stage(canvas: HTMLCanvasElement, { fov, env, exposure = 1 }: { fov: number; env: number; exposure?: number }): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = env;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.5, 60);
  const size = { w: 1, h: 1 };
  const fit = () => {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    if (w === size.w && h === size.h) return;
    size.w = w;
    size.h = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  fit();
  let lit = false;

  return {
    renderer,
    scene,
    camera,
    size,
    render() {
      /* scene.environment would override every material's envMapIntensity, so each material gets the room itself */
      if (!lit) {
        lit = true;
        scene.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          for (const mat of [o.material].flat())
            if (mat instanceof THREE.MeshStandardMaterial && !mat.envMap) {
              mat.envMap = envMap;
              mat.envMapIntensity *= env;
            }
        });
      }
      renderer.render(scene, camera);
    },
    dispose() {
      ro.disconnect();
      envMap.dispose();
      renderer.dispose();
    },
  };
}

/** the distance at which a box `w` × `h` (scene units) just fills the camera */
export function fitDistance(camera: THREE.PerspectiveCamera, w: number, h: number) {
  const t = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  return Math.max(h / t, w / (t * camera.aspect));
}

function picture(url: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  return img.decode().then(() => img);
}

/** one screenshot, or two side by side for a swipe between them, at most `tall` pixels high */
export async function screens(renderer: THREE.WebGLRenderer, urls: string[], tall = 1800) {
  const imgs = await Promise.all(urls.map(picture));
  const k = Math.min(1, tall / imgs[0].naturalHeight);
  const w = Math.round(imgs[0].naturalWidth * k);
  const h = Math.round(imgs[0].naturalHeight * k);
  const c = document.createElement("canvas");
  c.width = w * imgs.length;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  imgs.forEach((img, i) => ctx.drawImage(img, i * w, 0, w, h));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.repeat.set(1 / imgs.length, 1);
  return t;
}

/** a soft round shadow to lay under a device */
export function shadow(opacity: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,1)");
  grd.addColorStop(0.45, "rgba(0,0,0,0.45)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false, color: 0x0b1220 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  return {
    mesh,
    mat,
    dispose() {
      map.dispose();
      mat.dispose();
      mesh.geometry.dispose();
    },
  };
}

/** a light pointing at the origin from `at` */
export function light(color: THREE.ColorRepresentation, intensity: number, at: [number, number, number]) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(...at);
  return l;
}

/**
 * Run `frame` every animation frame while `el` is near the screen, and pass
 * it the seconds since the last frame and since the start.
 */
export function loop(el: Element, frame: (dt: number, time: number) => void) {
  let raf = 0;
  let last = 0;
  let on = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    frame(dt, now / 1000);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting && on) {
        on = false;
        cancelAnimationFrame(raf);
      }
    },
    { rootMargin: "120px 0px" },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    cancelAnimationFrame(raf);
  };
}

/** the mouse's place over the window, -1 to 1 on each axis, smoothed; a touch screen keeps it at rest */
export function pointer() {
  const target = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const move = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (fine) window.addEventListener("pointermove", move, { passive: true });
  return {
    now,
    step(dt: number) {
      now.x = damp(now.x, target.x, 3, dt);
      now.y = damp(now.y, target.y, 3, dt);
    },
    dispose: () => window.removeEventListener("pointermove", move),
  };
}
