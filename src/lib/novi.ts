// The 3D engine behind Novi. Only imported on demand, so pages without Novi never load three.js.
// The model is a trimmed copy of the original file: only the animations named here are in it.

import {
  AnimationMixer,
  Group,
  LoopOnce,
  LoopRepeat,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
  type AnimationAction,
  type Object3D,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const MODEL = "/models/novi.glb";

/** What Novi can do, as the clips that play one after the other. */
const ACTS = {
  hello: ["WaveHello"],
  notice: ["Notice"],
  connect: ["Key", "CheckInbox_In", "CheckInbox_Hold", "CheckInbox_Out"],
  extract: ["Search_In", "Search_Hold", "Search_Out"],
  calculate: ["Think", "Clipboard_In", "Clipboard_Hold", "Clipboard_Out"],
  answer: ["Talk", "Present_In", "Present_Hold", "Present_Out"],
  party: ["Celebrate"],
  peek: ["Peek_In", "Peek_Hold", "Peek_Out", "WaveHello"],
  poke1: ["Poke_A"],
  poke2: ["Poke_B"],
  poke3: ["Poke_C"],
  dizzy: ["Dizzy"],
  sleep: ["Sleep_In", "Sleep_Hold"],
  wake: ["Sleep_Out"],
} as const satisfies Record<string, readonly string[]>;
export type NoviAct = keyof typeof ACTS;

/** The frame that shows an act best when nothing may move. */
const POSES: Partial<Record<NoviAct, string>> = {
  connect: "CheckInbox_Hold",
  extract: "Search_Hold",
  calculate: "Clipboard_Hold",
  answer: "Present_Hold",
};

const FADE = 0.18;
const FOV = 20;
/** Sizes of one drawn pixel while Novi comes into focus after loading. */
const FOCUS = [18, 12, 8, 5, 3];
const FOCUS_MS = 90;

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
  private move = { from: 0, to: 0, at: 1 };
  private lift: { value: number; target: number };
  private focus = 0;
  private focusedAt = 0;

  private constructor(
    private readonly renderer: WebGLRenderer,
    root: Object3D,
    gltf: GLTF,
    private readonly options: NoviOptions,
  ) {
    const room = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(room, 0.04);
    this.scene.environment = environment.texture;
    room.dispose();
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
    const novi = new Novi(renderer, clone(gltf.scene), gltf, options);
    host.append(canvas);
    novi.measure(host);
    novi.listen(host);
    return novi;
  }

  /** Plays an act once, then calls `done`. Without another act Novi goes back to idling. */
  play(act: NoviAct, done?: () => void) {
    if (this.options.still) {
      this.pose(POSES[act] ?? "Idle");
      return;
    }
    this.queue = [...ACTS[act]];
    this.onDone = done ?? null;
    this.next();
  }

  /** Moves to a horizontal position given in CSS pixels from the left edge. */
  moveTo(px: number, instantly = false) {
    const to = ((px - this.width / 2) / this.height) * this.options.span;
    if (instantly || this.options.still) this.move = { from: to, to, at: 1 };
    else if (Math.abs(to - this.move.to) > 0.01) this.move = { from: this.rig.position.x, to, at: 0 };
    this.redraw();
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
    const resizer = new ResizeObserver(() => this.measure(host));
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
      this.focus = FOCUS.length;
      this.pose("Idle");
    } else this.next();
  }

  private measure(host: HTMLElement) {
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    this.width = box.width;
    this.height = box.height;
    this.resize();
  }

  private resize() {
    const { span, floor = 0.06 } = this.options;
    const sharp = this.focus >= FOCUS.length;
    this.renderer.domElement.style.imageRendering = sharp ? "" : "pixelated";
    this.renderer.setPixelRatio(sharp ? Math.min(window.devicePixelRatio || 1, 2) : 1 / FOCUS[this.focus]);
    this.renderer.setSize(this.width, this.height, false);
    const middle = span / 2 - floor;
    this.camera.aspect = this.width / this.height;
    this.camera.position.set(0, middle + 0.35, span / 2 / Math.tan((FOV * Math.PI) / 360));
    this.camera.lookAt(0, middle, 0);
    this.camera.updateProjectionMatrix();
    // Resizing clears the canvas, so it is drawn again before the next paint.
    this.draw(0);
  }

  private next(): void {
    const name = this.queue.shift();
    if (name) return this.start(name, false);
    // `done` may start the next act, which would replace the idle right away.
    const done = this.onDone;
    this.onDone = null;
    this.start("Idle", true);
    done?.();
  }

  private start(name: string, loop: boolean): void {
    const action = this.actions.get(name);
    if (!action) return this.next();
    const before = this.current;
    this.current = action;
    if (before === action && loop) return;
    // A held pose is short, so it plays twice before the next clip.
    const hold = name.endsWith("_Hold");
    if (name === "Sleep_Hold") loop = true;
    action.reset().setLoop(loop || hold ? LoopRepeat : LoopOnce, loop ? Infinity : hold ? 2 : 1);
    action.clampWhenFinished = true;
    action.enabled = true;
    action.setEffectiveWeight(1).play();
    if (before && before !== action) {
      before.fadeOut(FADE);
      action.fadeIn(FADE);
    }
  }

  private pose(name: string) {
    const action = this.actions.get(name);
    if (!action) return;
    this.mixer.stopAllAction();
    action.reset().play();
    action.time = action.getClip().duration / 2;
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
    if (this.focus < FOCUS.length) {
      this.focusedAt ||= now;
      const step = Math.min(Math.floor((now - this.focusedAt) / FOCUS_MS), FOCUS.length);
      if (step !== this.focus) {
        this.focus = step;
        this.resize();
      }
    }
    this.mixer.update(dt);
    this.draw(dt);
  };

  private draw(dt: number) {
    const { span, floor = 0.06, follow = 1 } = this.options;
    const { rig, move, lift } = this;

    move.at = Math.min(1, move.at + dt / 0.7);
    const ease = move.at * move.at * (3 - 2 * move.at);
    const hop = Math.sin(Math.PI * move.at);
    rig.position.x = move.from + (move.to - move.from) * ease;
    lift.value += (lift.target - lift.value) * (1 - Math.exp(-dt * 9));
    rig.position.y = hop * 0.16 - lift.value * (1.25 + floor);

    let yaw = 0;
    let pitch = 0;
    if (this.pointer) {
      const x = this.width / 2 + (rig.position.x / span) * this.height;
      yaw = Math.max(-1, Math.min(1, (this.pointer.x - x) / 420)) * 0.6 * follow;
      pitch = Math.max(-1, Math.min(1, (this.pointer.y - this.height * 0.6) / 420)) * 0.24 * follow;
    }
    yaw += Math.sign(move.to - move.from) * hop * 0.7;
    const k = 1 - Math.exp(-dt * 7);
    this.yaw += (yaw - this.yaw) * k;
    this.pitch += (pitch - this.pitch) * k;
    rig.rotation.set(this.pitch, this.yaw, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
