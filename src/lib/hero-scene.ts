import * as THREE from "three";
import { TAU, easeOut, fitDistance, light, loop, pad, phone, pointer, screens, stage } from "@/lib/devices-3d";

/**
 * The opening's devices: an iPhone in front and an iPad behind it, lit only
 * softly from the front so nothing shines that the night apron could not
 * light: their screens are the brightest thing on them. The phone spins in as the claim is written, the iPad slides up
 * behind it; both land square to you, then drift a little with the mouse and
 * rise away as the page is scrolled.
 */

/* where each rests, in scene units */
const PHONE = { x: -0.42, y: -0.22, z: 1.95 };
const PAD = { x: 0.5, y: 0.16, z: -1.7 };
/* the box the pair needs on screen */
const BOX = { w: 3.25, h: 3.15 };

export function mountHero(canvas: HTMLCanvasElement, { still, onReady }: { still: boolean; onReady: () => void }) {
  const st = stage(canvas, { fov: 26, env: 0.55, exposure: 1.05 });
  const { scene, camera, renderer } = st;
  const ph = phone();
  const pd = pad();
  scene.add(pd.root, ph.root);
  scene.add(light(0xffffff, 1.2, [-3, 1, 5]), light(0xffffff, 0.5, [3, 0, 5]));
  ph.root.visible = false;
  pd.root.visible = false;

  const ptr = pointer();
  let dead = false;
  let born = -1;
  let stop = () => {};
  const textures: THREE.Texture[] = [];

  Promise.all([screens(renderer, ["/screen-home.png"]), screens(renderer, ["/screen-ipad.png"])])
    .then(([a, b]) => {
      if (dead) {
        a.dispose();
        b.dispose();
        return;
      }
      ph.show(a);
      pd.show(b, 0.78);
      ph.root.visible = true;
      pd.root.visible = true;
      textures.push(a, b);
      stop = loop(canvas, frame);
      onReady();
    })
    .catch(() => {});

  const frame = (dt: number, time: number) => {
    if (born < 0) born = time;
    const since = time - born;
    ptr.step(dt);
    /* the camera looks level, so a device at rest is square to the screen */
    camera.position.set(0.05, 0, fitDistance(camera, BOX.w, BOX.h) + 0.9);
    camera.lookAt(0.05, 0, 0);

    /* the entrance: the phone turns in from behind, the iPad rises after it */
    const a = still ? 1 : easeOut((since - 0.35) / 2.4);
    const b = still ? 1 : easeOut((since - 0.6) / 2.2);
    /* the scroll: both rise out of the opening, the phone faster */
    const s = still ? 0 : Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
    const drift = still ? 0 : 1;
    const px = ptr.now.x * drift;

    ph.root.position.set(
      PHONE.x + px * 0.04,
      PHONE.y - (1 - a) * 0.55 + Math.sin(time * 0.9) * 0.025 * drift + s * 0.32,
      PHONE.z,
    );
    ph.root.rotation.set(0, -(1 - a) * TAU * 0.75, 0);
    ph.root.scale.setScalar(0.9 + 0.1 * a);

    pd.root.position.set(
      PAD.x + (1 - b) * 0.7 + px * 0.02,
      PAD.y - (1 - b) * 0.35 + Math.sin(time * 0.7 + 1.2) * 0.02 * drift + s * 0.12,
      PAD.z - (1 - b) * 1.2,
    );
    pd.root.rotation.set(0, -(1 - b) * 0.9, 0);
    st.render();
  };

  return () => {
    dead = true;
    stop();
    ptr.dispose();
    textures.forEach((t) => t.dispose());
    ph.dispose();
    pd.dispose();
    st.dispose();
  };
}
