import * as THREE from "three";
import { TAU, damp, fitDistance, light, loop, phone, screens, shadow, smooth, stage } from "@/lib/devices-3d";

/**
 * The features' phone: one iPhone standing on the section's ground, its
 * shadow under it, showing the screens of the tool being read. The scroll
 * drives it. Between one tool and the next it does a trick (a spin, a zoom
 * in that holds for a tool and a zoom back out, a flip), and the screen
 * changes out of sight: with its back to you, or dimmed halfway through a
 * zoom. A tool with two screens
 * swipes from the first to the second halfway through its words. At rest it
 * stands square to you, so the screen reads straight.
 */

/* the trick between tool k and k + 1 */
const TRICKS = ["spin", "zoom-in", "zoom-out", "flip"] as const;
/* how far either side of the change a trick runs, in tools */
const WINDOW = 0.24;
/* how much bigger the phone is up close: its top stays in the frame, its foot fades out of it */
const ZOOM = 1.55;
/* the camera looks level from this height, so the phone at rest is square on */
const EYE = -0.06;

export function mountTour(
  canvas: HTMLCanvasElement,
  { list, screens: shots, still, onReady }: { list: HTMLElement; screens: string[][]; still: boolean; onReady: () => void },
) {
  const st = stage(canvas, { fov: 24, env: 1, exposure: 1 });
  const { scene, camera, renderer } = st;
  const ph = phone();
  const floor = shadow(0.4);
  const FLOOR = -ph.height / 2 - 0.1;
  floor.mesh.position.y = FLOOR;
  scene.add(ph.root, floor.mesh);
  scene.add(light(0xffffff, 1.6, [-2.5, 1, 5]), light(0xffffff, 0.6, [3, 0, 4]));
  ph.root.visible = false;

  const blocks = Array.from(list.querySelectorAll<HTMLElement>("[data-feature]"));
  const n = blocks.length;
  const textures: THREE.Texture[] = [];
  let dead = false;
  let stop = () => {};
  let p = -1;

  /* how far through the tools: k.5 is halfway through tool k's words, k is when its top passes the middle of the screen */
  const progress = () => {
    const line = window.innerHeight / 2;
    let i = 0;
    for (let k = 0; k < n; k++) if (blocks[k].getBoundingClientRect().top <= line) i = k;
    const r = blocks[i].getBoundingClientRect();
    return Math.max(-1, i + (line - r.top) / Math.max(1, r.height));
  };

  Promise.all(shots.map((s) => screens(renderer, s)))
    .then((tex) => {
      if (dead) {
        tex.forEach((t) => t.dispose());
        return;
      }
      textures.push(...tex);
      p = progress();
      ph.show(textures[Math.max(0, Math.min(n - 1, Math.floor(p)))]);
      ph.root.visible = true;
      stop = loop(canvas, frame);
      onReady();
    })
    .catch(() => {});

  const frame = (dt: number, time: number) => {
    const target = progress();
    p = still ? target : damp(p, target, 4.5, dt);

    const z = fitDistance(camera, ph.width * 2.2, ph.height * 1.26);
    camera.position.set(0, EYE, z);
    camera.lookAt(0, EYE, 0);

    const i = Math.max(0, Math.min(n - 1, Math.floor(p)));
    const f = p - i;
    let ry = 0;
    let rx = 0;
    let rz = 0;
    let lift = 0;
    let zoom = 0;
    let size = 1;
    let glow = 1;
    let shade = 1;

    if (!still) {
      /* coming in: from edge-on, a little small */
      const e = smooth(-0.8, -0.05, p);
      ry -= (1 - e) * 1.5;
      size *= 0.9 + 0.1 * e;
      for (let k = 1; k < n; k++) {
        const s = smooth(k - WINDOW, k + WINDOW, p);
        if (s <= 0) continue;
        const bump = Math.sin(Math.PI * s);
        const trick = TRICKS[(k - 1) % TRICKS.length];
        if (trick === "spin" || trick === "flip") {
          if (trick === "spin") {
            ry += TAU * s;
            rz += bump * 0.14;
          } else rx -= TAU * s;
          lift += bump * 0.17;
          size *= 1 - bump * 0.1;
        } else {
          /* in, or back out to where it was; the screen goes dark halfway while it changes */
          zoom += trick === "zoom-in" ? s : -s;
          glow *= 1 - bump ** 12;
        }
      }
      /* up close: bigger, raised so the top of the phone sits just under the top of the frame */
      const close = Math.max(0, Math.min(1, zoom));
      const half = z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      size *= 1 + (ZOOM - 1) * close;
      lift += (EYE + half * 0.93 - (ph.height * ZOOM) / 2) * close;
      shade *= 1 - close;
      canvas.style.setProperty("--cut", `${(close * 26).toFixed(1)}%`);
    }

    /* a pair of screens swipes across halfway through */
    ph.show(textures[i], glow);
    ph.slide(shots[i].length > 1 ? (still ? (f > 0.5 ? 1 : 0) : smooth(0.32, 0.58, f)) : 0);
    if (!still) lift += Math.sin(time * 1.1) * 0.012;

    ph.root.position.y = lift;
    ph.root.rotation.set(rx, ry, rz);
    ph.root.scale.setScalar(size);
    const high = Math.max(0, lift);
    floor.mesh.scale.set(ph.width * 2.1 * (1 - high * 1.4), ph.width * 1.1 * (1 - high), 1);
    floor.mat.opacity = 0.4 * shade * Math.max(0.15, 1 - high * 3.2);
    st.render();
  };

  return () => {
    dead = true;
    stop();
    textures.forEach((t) => t.dispose());
    floor.dispose();
    ph.dispose();
    st.dispose();
  };
}
