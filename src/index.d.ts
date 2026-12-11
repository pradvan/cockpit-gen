// Types for cockpit-gen (src/index.js, bundle/cockpit.mjs, bundle/cockpit.js as window.CockpitGen).

export type ShipKey = "cockpit1" | "cockpit4" | "cockpit5" | "cockpit6";
export type ModuleType = "scanner" | "cpu" | "power_core" | "engine" | "weapon" | "cooling" | "mining_laser" | "navigation" | "cargo" | "beam_weapon" | "ownship";
export type ScreenId = "radar" | "target" | "ownship" | "weapons";
export type CautionName = "FIRE" | "BREACH" | "HULL" | "AIR" | "ENGINE" | "WEAPONS" | "POLICE" | "LOCK";
export type Condition = "new" | "refurbished" | "malfunctioning" | "destroyed";
/** chip and scrape are light knocks: a pit or a scratch along the angle given to hit(), no instrument breaks. */
export type HitType = "bullet" | "laser" | "missile" | "collision" | "chip" | "scrape";
export type FluidKind = "engine" | "reactor" | "hydraulics" | "leak";
/** What a fire burns: its flame colours and smoke. A module fire burns its module's fuel (MODULE_FUEL). */
export type Fuel = "plain" | "oil" | "electric" | "chemical";
/** Ask for one look of a mark or a fluid burst by name (see MARK_VARIANTS / FLUID_VARIANTS); omitted, it picks one from its seed. */
export interface VariantOptions { variant?: string }

export interface ScreenInfo { frame: number; phosphor: string[]; hull: number; energy: number; air: number; style: string;
  /** Which screen, the range knob (0 SHORT, 1 LONG), the selector (0 GUN, 1 BEAM, 2 MSL, 3 ALL), and whether it is booting. */
  id?: ScreenId; range?: 0 | 1; selector?: 0 | 1 | 2 | 3; booting?: boolean }
/** Draws at the screen's own size (screenRects()), laid on 1:1. */
export type ScreenPainter = (ctx: CanvasRenderingContext2D, w: number, h: number, info: ScreenInfo) => void;

export interface CockpitEnv {
  createCanvas(w: number, h: number): HTMLCanvasElement;
  createImageData(w: number, h: number): ImageData;
  loadImage(src: string): Promise<CanvasImageSource>;
}

export interface CockpitOptions {
  ship?: ShipKey;
  /** Seed for every random choice: same seed + same calls = same pixels. */
  seed?: number;
  /** Draw into this 400x300 canvas instead of a new one. */
  canvas?: HTMLCanvasElement;
  /** "transparent" (default): intact glass is see-through so the game shows behind it. "space": a placeholder starfield. */
  background?: "transparent" | "space";
  /** Hits lower the hull by themselves (a standalone demo). Default false: the game sets the hull. */
  ownHull?: boolean;
  /** Default true. false: the engine never starts a fire itself (module hits, consoles blowing); the game calls fire() and extinguish(). */
  ownFires?: boolean;
  /** Default true. Heavy hits blast with the explosion kit: a missile (outside the glass on a pane, inside on the frame or
   *  console), a ram, a module blown, an instrument destroyed. At most 6 at once, one every 8 frames, none in a death.
   *  Bullets, lasers, chips and scrapes stay sparks and marks. false: none (blast() still works). */
  hitBlasts?: boolean;
  /** Default true. false leaves off the console's foot strip (the trim along the bottom edge), for a game's own keys there. */
  foot?: boolean;
  /** Default true: broken instruments spit sparks and wrecked ones smoke. false leaves them out (the frames are then exactly as without crew parts). */
  wear?: boolean;
  /** "reduced": no kick, no edge flash, no low-hull pulse, no recoil and no shake. Default "full". */
  motion?: "full" | "reduced";
  /** Module type -> condition; null = not fitted. Omitted = every module fitted and new. */
  modules?: Partial<Record<ModuleType, Condition | null>>;
  screens?: Partial<Record<ScreenId, ScreenPainter>>;
  /** Rename the printed labels (up to 6 letters each), e.g. { refit: "DOCK" }. The control ids stay the same. */
  labels?: Partial<Record<"pause" | "refit" | "repair" | "long" | "short" | "mine", string>>;
  /** Already-loaded art to use instead of the embedded PNGs. */
  images?: Partial<Record<ShipKey, { on: CanvasImageSource; off: CanvasImageSource }>>;
  /** Canvas factory for hosts without a DOM (node-canvas). */
  env?: CockpitEnv;
}

/** A mending job: on a module's instrument, or at (x, y). t of need done. */
export interface WorkItem { module?: ModuleType; x?: number; y?: number; t: number; need: number; live?: boolean }

export interface Readings {
  engine?: number; weapon?: number; cooling?: number; beam?: number;
  /** Fill of each cargo bay, 0..1. */
  cargo?: number[];
  /** Degrees. */ heading?: number;
  /** Radians. */ roll?: number;
  /** Pixels the horizon sits off centre. */ pitch?: number;
  /** The caution panel, 0 off, 1 amber, 2 red (blinks). A lamp not given follows the cockpit's own state (fires, breach, hull, air, engine, weapons). */
  caution?: Partial<Record<CautionName, 0 | 1 | 2>>;
  /** The weapons panel's lamps. arm 0/1 (default: the MASTER ARM switch); gun, beam, msl 0 dark, 1 green ready, 2 amber loading (default 1). */
  lamps?: { arm?: 0 | 1; gun?: 0 | 1 | 2; beam?: 0 | 1 | 2; msl?: 0 | 1 | 2 };
}

export type ControlId = "master" | "masterGuard" | "arm" | "armGuard" | "selector" | "range" | "throttle" | "stick" | "pause" | "refit" | "repair"
  | "targetBtn0" | "targetBtn1" | "targetBtn2" | "targetBtn3" | "targetBtn4" | "ownBtn0" | "ownBtn1" | "ownBtn2" | "ownBtn3" | "ownBtn4";
/** A control's hit area on the 400x300 cockpit. */
export interface ControlRect {
  id: ControlId; kind: "toggle" | "guard" | "knob" | "lever" | "stick" | "button"; x: number; y: number; w: number; h: number;
  /** Positions of a knob or the lever. */ n?: number;
  /** Lever: screen y of each notch, 0 (STOP, bottom) .. 3 (FULL, top). */ notchY?: number[];
  /** Stick: its pivot. */ cx?: number; cy?: number;
}
/** How the kit's controls look; the engine animates them there (they are mechanical: they move without power). */
export interface Controls {
  master?: 0 | 1; /** 1 = lifted */ masterGuard?: 0 | 1; arm?: 0 | 1; /** 1 = lifted */ armGuard?: 0 | 1;
  /** 0 GUN, 1 BEAM, 2 MSL, 3 ALL */ selector?: 0 | 1 | 2 | 3; /** 0 SHORT, 1 LONG */ range?: 0 | 1;
  /** 0 STOP, 1 SLOW, 2 CRUISE, 3 FULL */ throttle?: 0 | 1 | 2 | 3; /** -1..1 */ stick?: number;
  pause?: 0 | 1; refit?: 0 | 1; repair?: 0 | 1;
  /** 0 off, 1 lit, 2 blink; null = follow the switch. */ refitLamp?: 0 | 1 | 2 | null; repairLamp?: 0 | 1 | 2 | null;
}
export interface ScreenRect { id: "radar" | "target" | "ownship" | "weapons"; x: number; y: number; w: number; h: number; round?: boolean }

export interface Instrument { module: ModuleType; type: string; x: number; y: number; level: 0 | 1 | 2 }
/** A kit slot (KIT[ship]): where a module sits. */
export interface KitSlot { id: string; mod: ModuleType | null; kind: string; x: number; y: number; w: number; h: number; mount: string; v?: boolean }

export interface CockpitState {
  hull: number; air: number; smoke: number; fires: number; blown: number[]; /** Panes cracking now, about to blow. */ cracking: number[]; crazed: number[]; marks: number; wires: number;
  damaged: boolean; fitted: ModuleType[];
  instruments: { module: ModuleType; type: string; level: 0 | 1 | 2 }[];
}

/** Opaque, versioned save data: store it as JSON, hand it back to load(). */
export interface CockpitSave { v: 1; ship: ShipKey; [k: string]: unknown }

export interface CockpitEvents {
  /** A pane has started to give way: cracks race across it from (x, y), and it blows out `seconds` later (a creak, a crackle). */
  crack: { pane: number; x: number; y: number; seconds: number };
  /** The pane is gone: glass and bigger pieces fly out, the air goes (a bang, then a roar for about 4 s times force). */
  blowout: { pane: number; force: number; /** The middle of the pane. */ x: number; y: number };
  instrument: { module: ModuleType; level: 1 | 2; condition: "malfunctioning" | "destroyed" };
  wires: { x: number; y: number };
  /** scuff() marked the glass. */
  scuff: { x: number; y: number };
  /** annihilate() began; it ends at full black about `seconds` later. */
  annihilate: { kind: Annihilation; x: number; y: number; seconds: number };
  /** A blast: outside on her hull (seen ahead, size shrinks with distance) or inside the cockpit (outside false: the cockpit
   *  going up, a surge, something in the wreck). Once per blast; recipe says what kind, flavour what burned. */
  explosion: { x: number; y: number; size: number; outside: boolean; recipe?: BlastRecipe; flavour?: BlastFlavour };
  /** A secondary pop inside a blast (at most one every 5 frames, so a game can thud without a wall of noise). */
  pop: { x: number; y: number; size: number; flavour: BlastFlavour; outside: boolean };
  /** A heavy hit blew up (hitBlasts): where, how, and whether just outside the glass. For a sound of the game's own. */
  blast: { x: number; y: number; recipe: BlastRecipe; flavour: BlastFlavour; size: number; outside: boolean };
  /** A shock ring starts from a blast. */
  ring: { x: number; y: number; outside: boolean };
  /** One of her parts torn off and thrown out ahead of us (where it starts on the screen, clamped to it). */
  eject: { part: "plate" | "slab" | "girder" | "gun" | "nose" | "pod" | "dish" | "bit" | "tank" | "crate" | "engine" | "fins" | "pipe" | "rib" | "core"; x: number; y: number };
  /** One of her lines ruptured behind the console: oil, coolant or hydraulic fluid sprays over the glass ("leak": a slow run). */
  burst: { kind: "engine" | "reactor" | "hydraulics" | "leak" };
  /** A piece of her thrown back hit the glass. */
  pelt: { x: number; y: number; big: boolean };
  /** The glass has gone (all of it, one side, or pane by pane). */
  breach: {};
  /** The hulk: her power has failed. */
  powerdown: {};
  /** The cockpit came apart into `pieces` (0 in reduced motion: it dissolves instead). */
  breakup: { pieces: number };
  /** The fade to black has begun. */
  dark: {};
  /** Full black: show your respawn or game over. The view stays black until reset(). */
  gone: { kind: Annihilation };
}

/** The ways the ship can go. core: the power core, a white-out, small bits. chain: blasts walk down her hull, parts tear
 *  off ahead, the glass goes pane by pane. shear: she snaps and rolls, the cockpit splits into a few big pieces. impact: one
 *  huge hit from a side. hulk: she dies in one piece, dark and rolling. */
export type Annihilation = "core" | "chain" | "shear" | "impact" | "hulk";
/** What a blast is made of: pop (small), burst (core, pops, a ring), fuel (big, lopsided, black smoke, keeps burning),
 *  string (pops in a line), reactor (blue-white, a double ring, white vapour), crackle (electric), rupture (flame tongues first). */
export type BlastRecipe = "pop" | "burst" | "fuel" | "string" | "reactor" | "crackle" | "rupture";
/** What burned: the fire's colours and its smoke (fuel and oil black, reactor white, electric pale, chemical green-grey). */
export type BlastFlavour = "fuel" | "oil" | "reactor" | "electric" | "chemical";
export interface AnnihilateOptions {
  kind?: Annihilation;
  /** Where it starts on the view (pixels). */ x?: number; y?: number;
  /** false: a game drawing its own world behind the glass makes her outside happen there. The engine then draws none of
   *  her parts thrown out ahead, the parts from behind us, the blasts on her hull or the debris flying at the glass, and
   *  she does not roll (roll stays 0). Everything inside the cockpit is unchanged (bursts, panes, flash, break-up or hulk,
   *  fade, gone) and every event still comes: explosion (outside true), eject (with the part), pelt (its mark is still
   *  left on the glass). Default true. */
  outside?: boolean;
  /** For a game on the ground: the screen direction of the ground now, [x, y] (asked every frame, so a view that rolls
   *  can turn it). The cockpit's pieces are thrown by the blasts, then fall that way and out of the view; none stays
   *  hanging round us as a wreck field does in space. */
  down?: () => [number, number];
}
export const ANNIHILATIONS: Annihilation[];
/** The explosion kit itself, for a game's own canvas: fireballs painted 1:1 at RADII, recipes of steps over time.
 *  K: { canvasOf(w, h), emit(name, e), calm(): boolean, envKey?: object (shares painted sprites) }. */
export function createBlasts(K: { canvasOf: (w: number, h: number) => any; emit: (name: string, e: any) => void; calm?: () => boolean; envKey?: object }, onBlast?: (x: number, y: number, strength: number, reach: number, flav: BlastFlavour, layer: "in" | "out", B: any) => void): {
  add(recipe: BlastRecipe, x: number, y: number, o?: { R?: number; flav?: BlastFlavour; delay?: number; dir?: number; layer?: "in" | "out"; seed?: number; quiet?: boolean }): any;
  puff(x: number, y: number, flav: BlastFlavour, vx?: number, vy?: number, si?: number, max?: number, layer?: "in" | "out"): void;
  want(flav: BlastFlavour, R: number): void; warm(budgetPx: number): void; step(): void;
  draw(ctx: any, layer: "in" | "out", which?: "all" | "young" | "old"): void; clear(): void;
  readonly count: number; readonly smoke: number; readonly list: any[];
};
export const FLAVOURS: Record<BlastFlavour, { pal: number[][]; smoke: number[][] }>;
export const RECIPE_NAMES: BlastRecipe[];
export const RADII: number[];

export interface Cockpit {
  readonly canvas: HTMLCanvasElement;
  readonly width: 400;
  readonly height: 300;
  /** Resolves when the ship's art has loaded. */
  readonly ready: Promise<void>;
  readonly ship: ShipKey;
  readonly hull: number;
  /** Power switch on, energy left and a working power core. */
  readonly online: boolean;
  /** A summary of the damage (scans the cockpit: not for every frame). */
  readonly state: CockpitState;
  setShip(k: ShipKey): Promise<void>;
  /** Advance by dtMs of real time in whole 60 Hz frames (at most 4) and draw the last one. Returns the frames run
   *  (0 when no frame was due: the canvas is unchanged and need not be drawn again). */
  update(dtMs?: number): number;
  step(): void;
  /** Switches for measuring. cache false: every kept picture is drawn again each frame (the same pixels, at the old cost).
   *  lighting false: no cabin light or shade. stats true: each frame is timed for the stats reading. */
  setPerf(p: { cache?: boolean; lighting?: boolean; stats?: boolean }): void;
  /** The cost of the last frame in ms, by part, once setPerf({ stats: true }) is on (zeros before): the whole frame, the rules
   *  and damage layers, the glass and the art, the instruments, the cabin light, and fire, sparks, smoke, wires and flashes. */
  readonly stats: { ms: number; step: number; cabin: number; instruments: number; light: number; effects: number };
  /** A hit at (x, y) in cockpit pixels, or (without x, y) on the side given by angle in radians, or anywhere. With x, y the angle is the way the mark runs (a scrape's line). */
  hit(type?: HitType, x?: number | null, y?: number | null, angle?: number, opts?: VariantOptions): void;
  /** A hit from a screen direction: radians, 0 = from the right, PI/2 = from below. */
  hitFrom(type: HitType, angle: number, opts?: VariantOptions): void;
  moduleHit(kind: FluidKind, opts?: VariantOptions): void;
  /** Start a fire at that module's instrument (or by the console if it has none), or at (x, y). Returns its id. */
  fire(at: { module?: ModuleType; x?: number; y?: number; intensity?: number; fuel?: Fuel }): number;
  fire(x?: number, y?: number, intensity?: number, fuel?: Fuel): number;
  /** Put out every fire, the fire with that id, or the fires at that module, with a foam puff. Returns how many. */
  extinguish(which?: number | ModuleType): number;
  /** The fitted instruments, where each sits on the 400x300 cockpit, and how broken it is. */
  instruments(): Instrument[];
  /** A hit that lands on that module's instrument (or that instrument type of it); emits "instrument" when it breaks. False when none is fitted. */
  hitInstrument(module: ModuleType, type?: string): boolean;
  setMotion(m: "full" | "reduced"): void;
  readonly motion: "full" | "reduced";
  /** Shake the cockpit (docking, a blast nearby): about amount/2 pixels, easing off over amount frames. Ignored in reduced motion. */
  shake(amount?: number): void;
  /** Our own guns jolt the seat: a shudder of about amount pixels that dies away in half a second. Ignored in reduced motion. */
  recoil(amount?: number): void;
  /** This frame's recoil offset [x, y]; a host may move its view outside by half of it so the cockpit moves against the world. */
  readonly jolt: [number, number];
  /** A red flash round the edge of the view with no direction (16 = a full hit). Under a quarter hull the edge also pulses by itself. */
  hurt(amount?: number): void;
  /** Debris ticking off the canopy: a small scuff on the glass at (x, y) that fades over 4 s. False if (x, y) is not glass. */
  scuff(x: number, y: number): boolean;
  /** Our gun on side 0 (left) or 1 (right) fires: a flash at its muzzle under the glass, and its light in the cabin. */
  muzzle(side?: 0 | 1): void;
  /** The cutter's emitter under the nose, lit or dark. */
  emitter(on: boolean): void;
  /** This ship's gun muzzles and nose emitter on the 400x300 screen (on open glass, measured from its frame). */
  mounts(): { guns: [{ x: number; y: number }, { x: number; y: number }]; nose: { x: number; y: number } };
  /** Mending in hand: a bar on each instrument (bright while live, dim when put down), the welder at the live one.
   *  brackets: true also marks every broken instrument and fire with blinking brackets. */
  setWork(list: WorkItem[] | null, opts?: { brackets?: boolean; /** No extinguishers left: the fire brackets show dim. */ empty?: boolean }): void;
  /** The repair rig: its carriage runs on a rail along the top of this ship's frame, a two-member arm puts the torch at (x, y).
   *  spark > 0 = welding (a flare, sparks, blue light). stowed = folded up at the carriage. null hides the arm; the rail stays once used. */
  rig(r: { x: number; y: number; spark?: number; stowed?: boolean } | null): void;
  /** Run n repair stages, stopping early when nothing is left. Returns how many ran. */
  repairStages(n?: number): number;
  /** Blow out a pane (the biggest whole one if left out). It cracks first and goes about 0.43 s later (the "crack" event);
   *  { now: true } skips the cracking. */
  blowout(pane?: number, opts?: { now?: boolean }): void;
  /** Which way is down in the cabin, in screen pixels ([0, 1] upright): wires, sparks, debris, foam and drips follow it; flames, embers and smoke lean away. */
  setDown(v?: [number, number] | null): void;
  /** The way that is down now, a unit vector. */
  readonly down: [number, number];
  dropWires(x?: number): void;
  /** One repair stage: fires, fluids, panes, crazing, marks and instruments, burns. */
  repair(): void;
  repairAll(): void;
  /** Clear all damage; after annihilate() it brings the cockpit back. */
  reset(): void;
  /** The end of the ship: one of five deaths (picked from the seed unless kind is given), starting at (x, y). Plays by itself
   *  for 4.8 to 7 s, her own parts thrown out ahead, and ends at full black ("gone"). A second call while it runs does nothing.
   *  Returns the kind. Not kept by save(). With outside: false the engine draws nothing of hers outside the cockpit and
   *  does not roll; every event still comes, for a game to make it happen in its own world. */
  annihilate(o?: Annihilation | AnnihilateOptions): Annihilation;
  /** A kit blast for the game: at view (x, y); outside true puts it just outside the glass (behind the frame). Not during a
   *  death. false when it was not made (a death, or 10 already playing). */
  blast(recipe: BlastRecipe, x: number, y: number, o?: { R?: number; flav?: BlastFlavour; outside?: boolean; dir?: number; delay?: number }): boolean;
  /** Kit blasts from hits and blast() now playing. */
  readonly blasts: number;
  /** null, or the end under way. */
  /** How far she has tumbled during annihilate() (radians, shear and hulk). The cockpit holds still and the world outside
   *  turns: a game drawing its own world behind the glass rotates it by -roll about the middle of the view. 0 otherwise. */
  readonly roll: number;
  readonly annihilation: null | { kind: Annihilation; outside: boolean; stage: "meltdown" | "breakup" | "dark" | "gone"; seconds: number; parts: number; pieces: number; blasts: number; smoke: number; fade: number };
  /** The lasting damage as plain JSON; in-flight sparks, rings and shake are not kept. */
  save(): CockpitSave;
  /** Restore a save (switches to its ship). Throws on an unknown version. */
  load(save: CockpitSave): Promise<void>;
  /** power going on runs the boot sequence (kit: about 3 s, or 1 s with quick: true). */
  set(s: { hull?: number; energy?: number; power?: boolean; quick?: boolean }): void;
  setReadings(r: Readings): void;
  setModules(map: Partial<Record<ModuleType, Condition | null>>, replace?: boolean): void;
  setScreens(s: Partial<Record<ScreenId, ScreenPainter>> | null): void;
  /** The controls' hit areas. */
  controls(): ControlRect[];
  /** Set how the controls look. */
  setControls(c: Controls): void;
  /** Where each screen sits (radar is round). */
  screenRects(): ScreenRect[];
  /** True while the boot sequence runs. */
  readonly booting: boolean;
  on<E extends keyof CockpitEvents>(ev: E, fn: (e: CockpitEvents[E]) => void): () => void;
  /** What is at (x, y). */
  at(x: number, y: number): "glass" | "frame" | "console" | "outside";
}

export function createCockpit(options?: CockpitOptions): Cockpit;
export const MODULES: ModuleType[];
export const MODULE_LABELS: Record<ModuleType, string>;
export const CONDITIONS: Record<Condition, 0 | 1 | 2>;
/**
 * The four cockpit ships, from the shared list. name: a navy-style designation, type letters and her length in metres
 * (PC-17 a patrol craft, 17.7 m); type spells it out; trim: this cockpit's fit; hull: her hull's id in ship-gen;
 * family, glass, door: her lines, canopy and airlock; ink: her instruments' colour; maker: whose lines she has.
 */
export const SHIPS: Record<ShipKey, { name: string; type: string; trim: "civilian" | "utility" | "military" | "luxury"; hull: string; len: number; family: "round" | "straight"; glass: string; door: "plug" | "blast" | "iris" | "double"; ink: string; maker: FactionId }>;
/** The dock is this place of the atlas: PLACES[DOCK_PLACE] is the Hangar Bay. */
export const DOCK_PLACE: "hangar";

// ---- the shared list (universe-gen), as every kit of the family exports it ----
export type FactionId = "settlers" | "corp" | "pirates" | "cult" | "nomads" | "independent";
export type RoleId = "trade" | "war" | "law";
export type PlaceKind = "region" | "station" | "planet" | "deck";
export interface Faction { name: string; short: string; colour: string; emblem: string; mark: string; motto: string; home: string; family: "round" | "straight"; glass: string; door: string }
export interface Place { name: string; kind: PlaceKind; in: string | null; owner: FactionId | null; about: string; ships?: string[] }
export interface ListedShip { name: string; len: number; role: RoleId; maker: FactionId; field: FactionId[]; livery?: string }
/** The list's VERSION this kit was built against. */
export const UNIVERSE_VERSION: number;
/** The whole list: FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, SHIP_TYPES, SHIP_IDS, PLACE_KINDS, PLACES. */
export const UNIVERSE: Record<string, any>;
export const FACTIONS: Record<FactionId, Faction>;
export const FACTION_ALIAS: Record<string, FactionId>;
/** The list's own cockpit records (sentence-case type, role, field); SHIPS is the same four in this kit's words. */
export const COCKPITS: Record<ShipKey, { name: string; type: string; trim: string; hull: string; len: number; family: "round" | "straight"; glass: string; door: string; ink: string; role: RoleId; maker: FactionId; field: FactionId[] }>;
export const PLACES: Record<string, Place>;
export const SHIP_TYPES: Record<string, ListedShip>;
/** Every ship: the fifteen types, then the four cockpit ships by cockpit id. */
export const SHIP_IDS: string[];
export const ROLES: Record<RoleId, string>;
/** Any faction id or alias ("merc") to the faction id; null when there is none. */
export function factionId(key: string | null | undefined): FactionId | null;
export function factionOf(key: string | null | undefined): (Faction & { id: FactionId }) | null;
/** A ship by type id, cockpit id, hull id or designation: { id, kind: "type" | "cockpit", ... }. */
export function shipOf(key: string | null | undefined): ({ id: string; kind: "type" | "cockpit"; name: string; len: number; role: RoleId; maker: FactionId; field: FactionId[]; [k: string]: unknown }) | null;
export function placesOf(kind: PlaceKind): string[];
export function decksIn(place: string): string[];
/** A place, then what it stands in, outward. */
export function whereIs(place: string): string[];
export function regionOf(place: string): string | null;
export function upper(name: string): string;
export const WEAPONS: Record<HitType, { dmg: number; w: number; shake: number }>;
/** The looks each mark can take on the glass and on the frame: [name, weight] lists per weapon. */
export const MARK_VARIANTS: { glass: Record<string, [string, number][]>; frame: Record<string, [string, number][]> };
/** The looks each module burst can take: [name, weight] lists. */
export const FLUID_VARIANTS: Record<"engine" | "reactor" | "hydraulics", [string, number][]>;
export const FUELS: Record<Fuel, { pal: string[]; smoke: 0 | 1 | 2; arcs?: boolean }>;
export const MODULE_FUEL: Partial<Record<ModuleType, Fuel>>;
export const KIT: Record<ShipKey, KitSlot[]>;
export const CAUTIONS: CautionName[];

/** Boarding (src/entry.js, src/bay.js): the pilot picks a ship at the bay's terminal (ships slide in and out), walks to the lift and
 *  rides up to her door, her door opens on her own picture, he steps in, it shuts, she wakes to him (her canopy lights, her lamps hold), the view
 *  goes dark. The film is cut beat by beat: wide, twice as close along the deck and up the lift, three times on her door, wide again.
 *  play() runs a scene of the same bay: she wakes and lifts off her skids, she goes, she comes home. */
export type EntryStage = "dock" | "approach" | "doors" | "dark" | "awake" | "done" | "scene";
/** A scene of the bay. wake: her engines light, her clamps let go, she lifts off her skids, gear up. depart: full burn, gone to the right.
 *  arrive: she comes in from the left nose first, gear down, settles, her engines die; her door opens, the pilot steps out onto the lift,
 *  rides it down and walks to the terminal; then it is the dock again. */
export type EntryScene = "wake" | "depart" | "arrive";
export type EntryEvent = "select" | "board" | "step" | "lift" | "doors" | "unlock" | "vent" | "move" | "open" | "inside" | "shut" | "engines" | "alive" | "dark" | "aboard" | "done"
  | "clamps" | "hover" | "gearUp" | "burn" | "away" | "inbound" | "gearDown" | "touchdown" | "spool" | "sceneEnd" | "home";
/** How boarding wants a person drawn: which way they face, a walk phase (0..1) or null standing, what they are doing, a bob of a pixel. */
export interface EntryPose { facing: "front" | "back" | "left" | "right"; walk: number | null; act?: "key" | "weld" | "chat" | "search" | "wave" | null; bob?: number }
/** The game draws people for boarding: who is "pilot" or a crew name ("crew0" ...); x their middle, soles the row their feet stand on. */
export type EntryPerson = (ctx: CanvasRenderingContext2D, who: string, x: number, soles: number, pose: EntryPose) => void;
export interface Entry {
  readonly ship: ShipKey;
  readonly stage: EntryStage;
  /** True while boarding or a scene fills the view (the game need not draw under it); false from "aboard" on, and once a scene is over
   *  (after "arrive" the dock fills it again). In reduced motion "wake" and "depart" never cover. */
  readonly covers: boolean;
  /** The scene that plays now, or "". */
  readonly scene: EntryScene | "";
  /** Her door on the dock picture. */
  readonly door: { x: number; y: number; w: number; h: number };
  select(k: ShipKey): void;
  next(): void;
  prev(): void;
  /** Board the ship at the dock (reduced motion: straight to the fade). short: the short cut for a pilot who has seen it
   *  (he walks and rides half as fast again, she wakes sooner); the same events. */
  board(q?: { short?: boolean }): boolean;
  /** Play a scene over the whole view (stage "scene"); false if it cannot start (unknown, or boarding is under way). Events, in order:
   *  wake: engines, clamps, hover, gearUp. depart: burn, away. arrive: inbound, gearDown, touchdown, spool, lift, unlock, vent, move, open,
   *  step, step, shut, lift, step (his footfalls to the terminal). Each ends with sceneEnd ({ scene }); arrive then gives home.
   *  wake and depart end in stage "done" (the game's view), arrive in "dock". short: the short cut (wake in SCENE_TIMES.wakeShort; arrive: the
   *  pilot's part in one wide shot, half as fast again). hull (arrive): 0..1, how whole she comes home: below 1 she is scorched and holed
   *  and smokes, and stays so at the dock until reset(), a pick or board(). Reduced motion: nothing is shown, only the closing events come,
   *  on the next step. */
  play(name: EntryScene, q?: { short?: boolean; hull?: number }): boolean;
  /** Skip the rest of boarding: straight to the fade. In a scene: to its end, with every event it still owed. */
  skip(): void;
  /** Back to the dock: she stands cold on her skids, whole; no scene. */
  reset(): void;
  setMotion(m: "full" | "reduced"): void;
  /** { cache: false } draws boarding without its kept pictures (the same pixels, slower): for a comparison. */
  setPerf(p: { cache?: boolean }): void;
  /** A tap at (x, y): "prev", "next" or "board" at the dock (a tap on her door boards too), "skip" while boarding. */
  press(x: number, y: number, q?: { short?: boolean }): "prev" | "next" | "board" | "skip" | null;
  move(x: number, y: number): void;
  /** Advance dt seconds; "aboard" on the step the view is fully dark (start the game behind it then). */
  step(dt: number): "aboard" | null;
  /** Draw over the 400x300 view: the whole picture while it covers, then a thinning black over the game. */
  draw(ctx: CanvasRenderingContext2D, info?: { best?: number | string }): void;
  on(ev: EntryEvent, fn: (d: { ship: ShipKey; stage: EntryStage; scene?: EntryScene }) => void): () => void;
}
/** A game's own picture of a ship at the dock (400x300, transparent round her), for createEntry({ art }). */
export interface DockArt {
  canvas: any;
  /** Optional: her picture with her gear up, set where the standing one is (her door in the same place): what flies in the scenes. Without it she flies as she stands. */
  flight?: any;
  /** Her side door on the picture: the dock's beacon sits by it, the lift rises to its sill and it opens there. */
  door: { x: number; y: number; w: number; h: number };
  /** Optional: how her door opens (else the kit ship's own: ENTRY[k].door). */
  kind?: "plug" | "blast" | "iris" | "double";
  /** Optional: a 400x300 mask (opaque where her glass is) and its box, for the glint that sweeps her canopy. */
  glass?: any; glassBox?: { x0: number; y0: number; x1: number; y1: number };
  /** Optional lamps: red on her tail, green at her nose, the strobe under her; engines: where each exhaust starts (it streams left). */
  tail?: [number, number]; nose?: [number, number]; belly?: [number, number]; engines?: [number, number][];
}
/** art(k): the game's picture of ship k at the dock, or null for the kit's own. */
export function createEntry(o?: { env?: Pick<CockpitEnv, "createCanvas">; ship?: ShipKey; motion?: "full" | "reduced"; person?: EntryPerson; /** false: her engines stay cold after she is boarded (a game that starts cold and dark). */ engines?: boolean; art?: (k: ShipKey) => DockArt | null }): Entry;
export const ENTRY_BUTTONS: Record<"prev" | "next" | "board", { x: number; y: number; w: number; h: number }>;
export const ENTRY_TIMES: { slide: number; approach: number; doors: number; inside: number; dark: number; awake: number };
/** Seconds: the wake scene and its short cut, the depart scene, and how long she takes to come in and settle in arrive before the pilot comes out. */
export const SCENE_TIMES: { wake: number; wakeShort: number; depart: number; down: number };
export const DOOR_EVENTS: Record<"plug" | "blast" | "iris" | "double", [number, "unlock" | "vent" | "move" | "open"][]>;
export const ENTRY: Record<ShipKey, { door: "plug" | "blast" | "iris" | "double"; light: string; lamps: string; haz: [string, string, string]; bay: string; top: [number, number][]; bot: [number, number][]; panes: [number, number][][]; parts?: { c: string; p: [number, number][]; armour?: boolean }[]; spine?: { u: [number, number]; h: number; aft: number; fore: number; round?: boolean; vents: number }; intake?: { u: number; v: number; len: number; h: number } }>;

/** A monitor that swings in from a side on two arms or folds down from the frame overhead (src/popout.js). */
export interface PopoutMonitor { x: number; y: number; w: number; h: number; from: "left" | "right" | "top"; open: number; content?: CanvasImageSource }
export interface Popout {
  readonly ship: ShipKey;
  setShip(k: ShipKey): void;
  /** Where the glass of a monitor at that rect is: paint the picture there on a 400x300 canvas and pass it as content. */
  screen(r: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number };
  /** The casing (it reaches 4 px beyond the rect), its arms and the picture, turned in by open (0 stowed .. 1 facing us). */
  draw(ctx: CanvasRenderingContext2D, m: PopoutMonitor): void;
}
/** glare: false leaves out the glare streak across the glass (for a screen full of text). */
export function createPopout(o?: { env?: Pick<CockpitEnv, "createCanvas">; ship?: ShipKey; glare?: boolean }): Popout;
