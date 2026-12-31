// The 3D engine behind Novi. Only imported on demand, so pages without Novi never load three.js.
// The model is a trimmed copy of the original file: only the animations named here are in it.

import {
  AnimationMixer,
  Color,
  DoubleSide,
  Group,
  LoopOnce,
  LoopRepeat,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
  type AnimationAction,
  type Object3D,
} from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

import { clamp } from "./pixels";

const MODEL = "/models/novi.glb";

/** What Novi can do, as the clips that play one after the other. */
const ACTS = {
  hello: ["Welcome", "LookDown", "WaveHello"],
  proud: ["Nod", "Yay"],
  connect: ["Plug_In", "Plug_Hold", "Plug_Out"],
  extract: ["Receipt_In", "Receipt_Hold", "Receipt_Out"],
  calculate: ["Calc_In", "Calc_Hold", "Calc_Out"],
  answer: ["Book_In", "Book_Hold", "Book_Out"],
  rule: ["Stamp"],
  lock: ["Locked_In", "Locked_Hold", "Locked_Out"],
  swarm: ["Swarm"],
  party: ["Celebrate", "Bye"],
  peek: ["Peek_In", "Peek_Hold", "Peek_Out", "WaveHello"],
  poke1: ["Poke_A"],
  poke2: ["Poke_B"],
  poke3: ["Poke_C"],
  dizzy: ["Dizzy"],
  sleep: ["Sleep_In", "Sleep_Hold"],
  wake: ["Sleep_Out"],
  fidget1: ["Fidget_A"],
  fidget2: ["Fidget_B"],
  fidget3: ["Fidget_C"],
} as const satisfies Record<string, readonly string[]>;
export type NoviAct = keyof typeof ACTS;

/** The moment that shows an act best when nothing may move: the clip and how far into it, 0 to 1. */
const POSES: Partial<Record<NoviAct, [clip: string, at: number]>> = {
  connect: ["Plug_Hold", 0.5],
  extract: ["Receipt_Hold", 0.5],
  calculate: ["Calc_Hold", 0.6],
  answer: ["Book_Hold", 0.5],
  rule: ["Stamp", 0.67],
  lock: ["Locked_Hold", 0.5],
  swarm: ["Swarm", 0.3],
};

/** Clips that go on until something else is played. */
const ENDLESS = ["Idle", "Sleep_Hold", "Hop_Hold"];
/** Crouching before a hop, in ms. The length of "Hop_In". */
export const CROUCH_MS = 250;

const FADE = 0.18;
/** The clips of a hop are too short for the normal fade. */
const HOP_FADE = 0.06;
const FOV = 20;
/** Sizes of one drawn pixel while Novi comes into focus after loading. */
const FOCUS = [18, 12, 8, 5, 3, 1];
const FOCUS_MS = 90;
/** The same while Novi travels: 3D at rest, pixels on the way. */
const TRAVEL = [1, 4, 7, 10, 10, 10, 7, 4, 1];

/**
 * The lights of Novi's own app, so the colours are the same here: white and blue panels in a
 * grey room. They are only seen as reflections.
 */
const ROOM = 0.807;
const LIGHTS: { at: Vec; turn: [number, number, number, number]; w: number; h: number; watts: number; color?: Vec }[] = [
  { at: [-2.4, 3.6, 3.2], turn: [0.8976, -0.1024, 0.2992, 0.3071], w: 2.6, h: 1.8, watts: 230 },
  { at: [3.4, 1.2, 2.8], turn: [0.9015, 0.0336, -0.4255, 0.0712], w: 3.5, h: 3.5, watts: 45 },
  { at: [-3, 2.2, -2.4], turn: [0.4238, -0.1864, 0.8818, 0.0896], w: 1.2, h: 3, watts: 320 },
  { at: [3, 2.4, -2.2], turn: [0.4395, 0.2086, -0.8673, 0.1057], w: 1.2, h: 3, watts: 320 },
  { at: [0, 4.4, -0.6], turn: [0, 0.6511, -0.759, 0], w: 3.4, h: 2.2, watts: 100 },
  { at: [0.6, 2.2, 5], turn: [0.985, 0.0097, -0.0589, 0.1618], w: 5, h: 5, watts: 40 },
  { at: [0, 0.25, 4], turn: [-0.9995, 0, 0, 0.0312], w: 4, h: 4, watts: 250, color: [0.72, 0.84, 1] },
];
type Vec = [number, number, number];
const WHITE: Vec = [1, 1, 1];

function lightRoom() {
  const room = new Scene();
  room.background = new Color().setRGB(ROOM, ROOM, ROOM);
  for (const { at, turn, w, h, watts, color = WHITE } of LIGHTS) {
    const material = new MeshBasicMaterial({ side: DoubleSide });
    material.color.setRGB(...color).multiplyScalar((watts / (Math.PI * w * h)) * 0.18);
    const panel = new Mesh(new PlaneGeometry(w, h), material);
    panel.position.set(...at);
    panel.quaternion.set(...turn);
    room.add(panel);
  }
  return room;
}

let model: Promise<GLTF> | null = null;
function loadModel() {
  model ??= new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(MODEL)
    .catch((error) => {
      model = null;
      throw error;
    });
  return model;
}

export type NoviOptions = {
  /** World units that fit in the height of the canvas. Novi is about 1.17 tall with the antenna. */
  span: number;
  /** Space below the feet, in world units. */
  floor?: number;
  /** How far Novi turns towards the pointer, 0 to 1. */
  follow?: number;
  /** Starts below the canvas, see `rise`. */
  hidden?: boolean;
  /** Draws single poses instead of movement. */
  still?: boolean;
};

export class Novi {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  private readonly rig = new Group();
  private readonly mixer: AnimationMixer;
  private readonly actions = new Map<string, AnimationAction>();
  private readonly cleanups: (() => void)[] = [];
  private current: AnimationAction | null = null;
  private queue: string[] = [];
  private onDone: (() => void) | null = null;
  private frame = 0;
  private last = 0;
  private width = 1;
  private height = 1;
  private pointer: { x: number; y: number } | null = null;
  private yaw = 0;
  private pitch = 0;
  private trip: { turn: number; ms: number; start: number } | null = null;
  private lift: { value: number; target: number };
  private born = 0;
  /** Size of one drawn pixel, 1 is sharp. */
  private grain = FOCUS[0];

  private constructor(
    private readonly host: HTMLElement,
    private readonly renderer: WebGLRenderer,
    root: Object3D,
    gltf: GLTF,
    private readonly options: NoviOptions,
  ) {
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(lightRoom());
    this.scene.environment = environment.texture;
    pmrem.dispose();

    // Skinned parts leave the bounds of their rest pose, so they must not be culled by them.
    root.traverse((o) => (o.frustumCulled = false));
    this.rig.add(root);
    this.scene.add(this.rig);
    this.mixer = new AnimationMixer(root);
    for (const clip of gltf.animations) this.actions.set(clip.name, this.mixer.clipAction(clip));
    this.mixer.addEventListener("finished", (e) => {
      if (e.action === this.current) this.next();
    });
    this.lift = options.hidden ? { value: 1, target: 1 } : { value: 0, target: 0 };
    this.cleanups.push(() => environment.dispose());
  }

  /** Loads the model and starts drawing into `host`. Throws when WebGL is not available. */
  static async create(host: HTMLElement, options: NoviOptions, signal: AbortSignal): Promise<Novi | null> {
    const gltf = await loadModel();
    if (signal.aborted) return null;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    const novi = new Novi(host, renderer, clone(gltf.scene), gltf, options);
    host.append(canvas);
    novi.measure();
    novi.listen(host);
    return novi;
  }

  /** Plays an act once, then calls `done`. Without another act Novi goes back to idling. */
  play(act: NoviAct, done?: () => void) {
    if (this.options.still) {
      this.pose(...(POSES[act] ?? (["Idle", 0.5] as const)));
      return;
    }
    this.run(ACTS[act], done);
  }

  /** Like `play`, but Novi touches the ground first. */
  land(act: NoviAct, done?: () => void) {
    this.run(["Hop_Out", ...ACTS[act]], done);
  }

  /**
   * Turns towards the way (-1 to 1) and dissolves into pixels while the host is moved for `ms`.
   * With `crouch` Novi pushes off first, so the host has to wait for `CROUCH_MS`.
   */
  travel(turn: number, ms: number, crouch: boolean) {
    if (this.options.still) return;
    this.trip = { turn, ms, start: performance.now() + (crouch ? CROUCH_MS : 0) };
    this.run(crouch ? ["Hop_In", "Hop_Hold"] : ["Hop_Hold"]);
  }

  /** Comes up from below the canvas (0) or sinks back (1). Values between leave a part showing. */
  rise(target: number) {
    this.lift.target = target;
    if (this.options.still) this.lift.value = target;
    this.redraw();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    for (const fn of this.cleanups) fn();
    this.mixer.stopAllAction();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private listen(host: HTMLElement) {
    const resizer = new ResizeObserver(() => this.measure());
    resizer.observe(host);

    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(this.frame);
      if (!entry.isIntersecting || this.options.still) return;
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    });
    watcher.observe(host);

    const point = (e: PointerEvent) => {
      const box = host.getBoundingClientRect();
      this.pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("pointerdown", point, { passive: true });

    this.cleanups.push(
      () => resizer.disconnect(),
      () => watcher.disconnect(),
      () => window.removeEventListener("pointermove", point),
      () => window.removeEventListener("pointerdown", point),
    );
    if (this.options.still) {
      this.grain = 1;
      this.resize();
      this.pose("Idle");
    } else this.next();
  }

  /** Takes the size of the host. Also called by whoever moves the host to another place. */
  measure() {
    // Not the bounding box, which includes a running move.
    const { offsetWidth, offsetHeight } = this.host;
    if (!offsetWidth || !offsetHeight || (offsetWidth === this.width && offsetHeight === this.height)) return;
    this.width = offsetWidth;
    this.height = offsetHeight;
    this.resize();
  }

  private resize() {
    const { span, floor = 0.06 } = this.options;
    const sharp = this.grain === 1;
    this.renderer.domElement.style.imageRendering = sharp ? "" : "pixelated";
    this.renderer.setPixelRatio(sharp ? Math.min(window.devicePixelRatio || 1, 2) : 1 / this.grain);
    this.renderer.setSize(this.width, this.height, false);
    const middle = span / 2 - floor;
    this.camera.aspect = this.width / this.height;
    this.camera.position.set(0, middle + 0.35, span / 2 / Math.tan((FOV * Math.PI) / 360));
    this.camera.lookAt(0, middle, 0);
    this.camera.updateProjectionMatrix();
    // Resizing clears the canvas, so it is drawn again before the next paint.
    this.draw(0);
  }

  private run(clips: readonly string[], done?: () => void) {
    this.queue = [...clips];
    this.onDone = done ?? null;
    this.next();
  }

  private next(): void {
    const name = this.queue.shift();
    if (name) return this.start(name);
    // `done` may start the next act, which would replace the idle right away.
    const done = this.onDone;
    this.onDone = null;
    this.start("Idle");
    done?.();
  }

  private start(name: string): void {
    const action = this.actions.get(name);
    if (!action) return this.next();
    const before = this.current;
    this.current = action;
    const endless = ENDLESS.includes(name);
    if (before === action && endless) return;
    // A held pose is short, so it plays twice before the next clip.
    const times = endless ? Infinity : name.endsWith("_Hold") ? 2 : 1;
    action.reset().setLoop(times > 1 ? LoopRepeat : LoopOnce, times);
    action.clampWhenFinished = true;
    action.enabled = true;
    action.setEffectiveWeight(1).play();
    if (before && before !== action) {
      const fade = name.startsWith("Hop_") ? HOP_FADE : FADE;
      before.fadeOut(fade);
      action.fadeIn(fade);
    }
  }

  private pose(name: string, at = 0.5) {
    const action = this.actions.get(name);
    if (!action) return;
    this.mixer.stopAllAction();
    action.reset().play();
    action.time = action.getClip().duration * at;
    this.mixer.update(0);
    this.redraw();
  }

  /** Draws one frame when no loop is running to do it. */
  private redraw() {
    if (this.options.still) this.draw(0);
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.born ||= now;
    const way = this.trip ? (now - this.trip.start) / this.trip.ms : 1;
    if (way >= 1) this.trip = null;
    const grain = Math.max(
      FOCUS[Math.min(Math.floor((now - this.born) / FOCUS_MS), FOCUS.length - 1)],
      this.trip ? TRAVEL[Math.floor(clamp(way) * TRAVEL.length)] : 1,
    );
    if (grain !== this.grain) {
      this.grain = grain;
      this.resize();
    }
    this.mixer.update(dt);
    this.draw(dt);
  };

  private draw(dt: number) {
    const { floor = 0.06, follow = 1 } = this.options;
    const { rig, lift } = this;
    lift.value += (lift.target - lift.value) * (1 - Math.exp(-dt * 9));
    rig.position.y = -lift.value * (1.25 + floor);

    let yaw = 0;
    let pitch = 0;
    if (this.trip) yaw = this.trip.turn;
    else if (this.pointer) {
      yaw = clamp((this.pointer.x - this.width / 2) / 420, -1, 1) * 0.6 * follow;
      pitch = clamp((this.pointer.y - this.height * 0.6) / 420, -1, 1) * 0.24 * follow;
    }
    const k = 1 - Math.exp(-dt * 7);
    this.yaw += (yaw - this.yaw) * k;
    this.pitch += (pitch - this.pitch) * k;
    rig.rotation.set(this.pitch, this.yaw, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
