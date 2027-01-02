// Types for cockpit-gen (src/index.js, bundle/cockpit.mjs, bundle/cockpit.js as window.CockpitGen).

/** The four ships, and "car": the HC-5 space car (480 wide at home: its box is its middle 400, so give it width 480 to see all of it). */
/** The five cockpits the engine carries. */
export type BuiltInShip = "cockpit1" | "cockpit4" | "cockpit5" | "cockpit6" | "car";
/** The ship types, each with a cockpit of her own in a pack (see addShip). */
export type ShipType = "shuttle" | "courier" | "tug" | "fighter" | "cutter" | "interceptor" | "hauler" | "gunship" | "freighter" | "corvette" | "destroyer" | "tanker" | "bulker" | "frigate" | "cruiser";
/** A side's paint: a faction's id, or the police's. */
export type PaintId = FactionId | "police";
/** A ship createCockpit() knows: one of the five, or a type once her pack is added, as herself or as "<type>@<paint>" in another side's colours. */
export type ShipKey = BuiltInShip | ShipType | `${ShipType}@${PaintId}`;
/** A ship type's cockpit: her glass maps and her wide art, lit and unlit. One of bundle/ships/<type>.mjs, or of bundle/fleet.mjs. */
export interface ShipPack { id: ShipType; data: { rle: string; panes: unknown[]; wide: unknown }; art: { wide: { on: string; off: string } } }
/**
 * Add a ship type's cockpit from her pack. Returns her ship key for createCockpit({ ship }) and setShip(): the type's id, or
 * "<type>@<paint>" when `side` (a faction's id or one of its old names, or "police") flies her in colours that are not her
 * maker's: the same windows and dash, repainted. Adding her again is harmless. Throws for what is not a pack or a side.
 */
/** The dash of a cockpit of your own: a slot per instrument, as controls() gives them back. Build it with DASH. */
export type DashSlot = { id: string; mod: string | null; kind: string; x: number; y: number; w: number; h: number; mount: string; [k: string]: unknown };
/**
 * A cockpit that is not on the list: the pack's glass maps and art (made from a wide mask of your own: prep.py --mask,
 * cockpits.cjs cabin/use/draw/save/glassMap), and what she is. paint: ramps dark to light (seven hull, seven frame,
 * seven steel, three accent); look: what a ship type's FLEET_LOOK has (steer, throttle, toggle, soft, body, bez...).
 */
export interface CustomShipPack { id: string; data: ShipPack["data"]; art: { wide: { on: string; off: string; /** What she shows of herself through her glass (720x300), drawn under the glass marks. */ out?: string } };
  ship: { name: string; ink: string; trim?: "civilian" | "utility" | "military" | "luxury"; type?: string; after?: string; /** How strong her glass is; laminated when left out. */ grade?: GlassGradeId; [k: string]: unknown };
  paint: { hull: string[]; frame: string[]; steel: string[]; accent: string[]; face?: string }; kit: DashSlot[]; look?: Record<string, unknown>;
  /** Her cabin for the layout "wrap": its own windows (data, art, as above) and a dash for each shape of view (the widest `from` that fits is used). None: she is always in the box. */
  wrapped?: { data: ShipPack["data"]; art: CustomShipPack["art"]; kit: { from: number; kit: DashSlot[] }[] } }
export type CockpitSize = "car" | "light" | "medium" | "heavy" | "capital";
/** The cockpit sizes, smallest first: the ship lengths each covers in metres (from <= length < to) and the sort of room it is. */
export const COCKPIT_SIZES: Record<CockpitSize, { name: string; room: "cabin" | "canopy" | "cockpit" | "flight deck" | "bridge"; from: number; to: number; damage: [far: number, near: number] }>;
/** The size of a ship's cockpit, by ship key (a type needs no pack for it) or by length in metres. null when it cannot be told.
 *  A cockpit of your own may say its size in its pack (ship.size); otherwise it goes by ship.len. */
export function cockpitSize(shipOrLength: string | number): CockpitSize | null;
/** How big damage is drawn in that cockpit, 1 as in a small one: far (windows, frame, ceiling, crew stations) and near (your own console).
 *  A pack of your own sets it by saying its size (ship.size); one whose size cannot be told is [1, 1]. */
export function damageScale(shipOrLength: string | number): [far: number, near: number];
export function addShip(pack: ShipPack, o?: { side?: string }): ShipKey;
/** A cockpit of your own: returns her id, the ship key to make her with. She has the one paint (no side). */
export function addShip(pack: CustomShipPack): string;
type DashPart = Omit<DashSlot, "x">;
/**
 * The dash builders the ship types are laid out with. Each part takes its y first: console(y, w, h), target(y, look?, flip?),
 * ownship(y, look?, flip?) (look "tab" | "side"), radar(y, d, look?) (look "hood" | "port"), range(y), mining(y),
 * stick(y, w, h), throttle(y, w, h), cooling(y, h?), weapons(y, upright?), caution(y, cols?) (2, 4 or 8), power(y, upright?),
 * nav(y, upright?), switches(y, upright?). A big ship's bridge has three more: decks(y) (the caution panel as a damage
 * control board, her four decks beside the tiles, each with a lamp: readings.lamps.deck0 .. deck3), comms(y) (a speaker, a
 * handset and a lamp: readings.lamps.comms) and plot(y, w, h) (the edge of a plot table, to stand a "port" radar in). row(x,
 * ...parts) stands them side by side a pixel apart (a number is a wider gap, a list a column); one(x, part) places one.
 * look.throttle "drives" is the engine telegraph with a board of four drives beside it (readings.drives, or the engine's).
 */
export const DASH: { row(x: number, ...items: (DashPart | DashPart[] | number)[]): DashSlot[]; one(x: number, p: DashPart): DashSlot;
  part(id: string, mod: string | null, kind: string, w: number, h: number, y: number, more?: object): DashPart } & Record<"console" | "target" | "ownship" | "radar" | "range" | "mining" | "stick" | "throttle" | "cooling" | "weapons" | "caution" | "power" | "nav" | "switches" | "decks" | "comms" | "plot", (y: number, ...more: any[]) => DashPart>;
/** The ship types there are packs for, smallest first. */
export const FLEET_IDS: ShipType[];
/** Each type's cockpit as SHIPS has the five: what she is named and cut after (`after`: the working vehicle her windows are drawn from). */
export const FLEET: Record<ShipType, { craft: "ship"; name: string; type: string; trim: "civilian" | "utility" | "military" | "luxury"; hull: ShipType; len: number; family: "round" | "straight"; glass: string; grade: GlassGradeId; door: string; ink: string; maker: FactionId; after: string }>;
/**
 * Each type's cockpit glass from outside, cut from the same windows: the port half of her canopy (the wing's end to the middle of
 * her windshield) laid aft to nose as a grid w x h of pane ids ("." hull, "a".. a pane), rows run-length coded ("12.5a") and joined
 * by "/". One frame for the whole fleet, so a small ship's canopy is small in it. A ship drawing kit copies src/cuts.js.
 */
export const CUTS: Record<ShipType, { w: number; h: number; sill: number; rows: string }>;
/** The same for the four cockpit ships and the carrier's bridge, by cockpit id. */
export const COCKPIT_CUTS: Record<ShipType, { w: number; h: number; sill: number; rows: string }>;
export type ModuleType = "scanner" | "cpu" | "power_core" | "engine" | "weapon" | "cooling" | "mining_laser" | "navigation" | "cargo" | "beam_weapon" | "ownship";
export type ScreenId = "radar" | "target" | "ownship" | "weapons";
export type CautionName = "FIRE" | "BREACH" | "HULL" | "AIR" | "ENGINE" | "WEAPONS" | "POLICE" | "LOCK";
export type Condition = "new" | "refurbished" | "malfunctioning" | "destroyed";
/** chip and scrape are light knocks: a pit or a scratch along the angle given to hit(), no instrument breaks. */
export type HitType = "bullet" | "laser" | "missile" | "collision" | "chip" | "scrape" | NewHitType;
/** The newer hits. plasma: molten and magenta, it splashes and runs. arc: electricity branches over the glass or the plate and the
 *  lights stutter. flame: soot, with fire licking at it; it breaks no instrument. flak: a peppering. emp: no mark at all, the
 *  lights and instruments go out for about 1.4 s and she boots again (event "emp"); your own power switch is not touched. */
export type NewHitType = "plasma" | "arc" | "flame" | "flak" | "emp";
/** The weapon systems a game can fit (SYSTEMS). */
export type SystemId = "blaster" | "scattergun" | "rotary" | "autocannon" | "flak" | "rail" | "mortar" | "laser" | "pulse" | "heavylaser" | "arc" | "plasma" | "flamer"
  | "swarm" | "shortrack" | "longrack" | "rockets" | "mine" | "emp";
export type FluidKind = "engine" | "reactor" | "hydraulics" | "leak";
/** What a fire burns: its flame colours and smoke. A module fire burns its module's fuel (MODULE_FUEL). */
export type Fuel = "plain" | "oil" | "electric" | "chemical";
/** Ask for one look of a mark or a fluid burst by name (see MARK_VARIANTS / FLUID_VARIANTS); omitted, it picks one from its seed. */
export interface VariantOptions { variant?: string }

export interface ScreenInfo { frame: number; phosphor: string[]; hull: number; energy: number; air: number; style: string;
  /** Which screen, the range knob (0 SHORT, 1 LONG), the selector (0 GUN, 1 BEAM, 2 MSL, 3 ALL), and whether it is booting. */
  id?: ScreenId; range?: 0 | 1; selector?: 0 | 1 | 2 | 3; booting?: boolean;
  /** What the selector's first three places say, only where setReadings({ arms }) named them. */ arms?: [string, string, string] }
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
  /** The view's width at 300 tall: 400 (4:3, the default) to 720, in steps of 8 (others are rounded). The 400x300 box
   *  stays in the middle and the cockpit carries on left and right of it; box coordinates never move, so the wings
   *  are x < 0 and x >= 400. Fixed for the cockpit's life: for a new shape, make a new cockpit and load() the old one's save(). */
  width?: number;
  /** "shut": armour shutters closed over every pane outside the box, so a wide cockpit asks the game to draw its world
   *  no wider than 4:3 (the wings are wall). Default "open". No effect at width 400. */
  wings?: "open" | "shut";
  /** "box": the instruments stand in the 4:3 middle, wherever the view ends. "wrap": they stand across the whole view, the
   *  outer ones turned toward the seat; every ship has it but the car and a cockpit of your own (cockpit.layout says which it is). Instruments and controls may then sit at x < 0 and x >= 400. Default "box". Fixed for the cockpit's life. */
  layout?: "box" | "wrap";
  /** Draw into this canvas (width x 300) instead of a new one. */
  canvas?: HTMLCanvasElement;
  /** "transparent" (default): intact glass is see-through so the game shows behind it. "space": a placeholder starfield. */
  background?: "transparent" | "space";
  /** Hits lower the hull by themselves (a standalone demo). Default false: the game sets the hull. */
  ownHull?: boolean;
  /** Default true. false: the engine never starts a fire itself (module hits, consoles blowing); the game calls fire() and extinguish(). */
  ownFires?: boolean;
  /** Default true. Heavy hits blast with the explosion kit: a missile (outside the glass on a pane, inside on the frame or
   *  console), a ram, a module blown, an instrument destroyed. At most 6 at once, one every 8 frames, none in a death.
   *  Flak pops small. Bullets, lasers, plasma, arcs, flames, chips and scrapes stay sparks and marks. false: none (blast() still works). */
  hitBlasts?: boolean;
  /** How strong her glass is. Default: the grade the shared list gives the ship shown (SHIPS[ship].grade). See GLASS_GRADES. */
  grade?: GlassGradeId;
  /** Draw a ship's damage as on another size of cockpit, by ship id: { cockpit4: "light" }. Default: her own size (COCKPIT_SIZES). */
  damageSize?: Partial<Record<string, keyof typeof COCKPIT_SIZES>>;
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
  images?: Partial<Record<ShipKey, { on: CanvasImageSource; off: CanvasImageSource; out?: CanvasImageSource; front?: { on: CanvasImageSource; off: CanvasImageSource } }>>;
  /** Canvas factory for hosts without a DOM (node-canvas). */
  env?: CockpitEnv;
}

/** A mending job: on a module's instrument, or at (x, y). t of need done. */
export interface WorkItem { module?: ModuleType; x?: number; y?: number; t: number; need: number; live?: boolean }

export interface Readings {
  engine?: number; weapon?: number; cooling?: number; beam?: number;
  /** A bridge's drive board: how hard each of her four drives is run, 0..1 (default: each follows the engine). */ drives?: number[];
  /** The car's FUEL gauge, 0..1 (default 0.7). */ fuel?: number;
  /** Fill of each cargo bay, 0..1. */
  cargo?: number[];
  /** What is fitted: the weapons panel's first three places (GUN, BEAM, MSL), each a weapon system's id ("plasma" prints PLAS) or a word
   *  of up to four letters and figures; null keeps that place's own word, and arms: null puts all three back. The fourth stays ALL,
   *  the selector still counts 0 to 3 and the lamps are still gun, beam and msl. The space car's set is painted on: hers stays as it is. */
  arms?: (SystemId | (string & {}) | null)[] | null;
  /** Degrees. */ heading?: number;
  /** Radians. */ roll?: number;
  /** Pixels the horizon sits off centre. */ pitch?: number;
  /** The caution panel, 0 off, 1 amber, 2 red (blinks). A lamp not given follows the cockpit's own state (fires, breach, hull, air, engine, weapons). */
  caution?: Partial<Record<CautionName, 0 | 1 | 2>>;
  /** The weapons panel's lamps. arm 0/1 (default: the MASTER ARM switch); gun, beam, msl 0 dark, 1 green ready, 2 amber loading (default 1);
   *  mining 0/1, the mining lamp (default 1 while the laser is fitted and working). */
  lamps?: { arm?: 0 | 1; gun?: 0 | 1 | 2; beam?: 0 | 1 | 2; msl?: 0 | 1 | 2; mining?: 0 | 1;
    /** A bridge's damage control board, a lamp a deck, and her comms lamp: 0 dark, 1 green, 2 amber (default 1). */ deck0?: 0 | 1 | 2; deck1?: 0 | 1 | 2; deck2?: 0 | 1 | 2; deck3?: 0 | 1 | 2; comms?: 0 | 1 | 2 };
}

export type ControlId = "master" | "masterGuard" | "arm" | "armGuard" | "selector" | "range" | "throttle" | "stick" | "pause" | "refit" | "repair"
  | "wipe" | "lamp" | "visorL" | "visorR"
  | "targetBtn0" | "targetBtn1" | "targetBtn2" | "targetBtn3" | "targetBtn4" | "ownBtn0" | "ownBtn1" | "ownBtn2" | "ownBtn3" | "ownBtn4";
/** A control's hit area on the 400x300 cockpit. */
export interface ControlRect {
  id: ControlId; kind: "toggle" | "guard" | "knob" | "lever" | "stick" | "button"; x: number; y: number; w: number; h: number;
  /** Positions of a knob or the lever. */ n?: number;
  /** Lever: screen y of each notch, 0 (STOP, bottom) .. 3 (FULL, top). */ notchY?: number[];
  /** Stick: its pivot (the car: the wheel's hub). */ cx?: number; cy?: number;
  /** The car's column lever: where its ball sits at each notch, 0 .. 3. */ notch?: [number, number][];
}
/** How the kit's controls look; the engine animates them there (they are mechanical: they move without power). */
export interface Controls {
  master?: 0 | 1; /** 1 = lifted */ masterGuard?: 0 | 1; arm?: 0 | 1; /** 1 = lifted */ armGuard?: 0 | 1;
  /** 0 GUN, 1 BEAM, 2 MSL, 3 ALL */ selector?: 0 | 1 | 2 | 3; /** 0 SHORT, 1 LONG */ range?: 0 | 1;
  /** 0 STOP, 1 SLOW, 2 CRUISE, 3 FULL */ throttle?: 0 | 1 | 2 | 3; /** -1..1 */ stick?: number;
  pause?: 0 | 1; refit?: 0 | 1; repair?: 0 | 1;
  /** 0 off, 1 lit, 2 blink; null = follow the switch. */ refitLamp?: 0 | 1 | 2 | null; repairLamp?: 0 | 1 | 2 | null;
  /** The space car's own. Its key is masterGuard (1 = turned on) and its column lever the throttle; the wheel (stick) turns
   *  60 degrees each way. wipe: the wipers run (with power) and clear the scuffs they pass; lamp: the headlamps (LAMP pulled);
   *  visorL, visorR: 1 = down (as she is drawn, how she comes), 0 = folded up to the roof. Other cockpits keep these and show nothing. */
  wipe?: 0 | 1; lamp?: 0 | 1; visorL?: 0 | 1; visorR?: 0 | 1;
}
export interface ScreenRect { id: "radar" | "target" | "ownship" | "weapons"; x: number; y: number; w: number; h: number; round?: boolean;
  /** Only on a turned screen (layout "wrap"): y is its left column's, and it steps down this many pixels for each one to the right. */ slope?: number }

export interface Instrument { module: ModuleType; type: string; x: number; y: number; level: 0 | 1 | 2 }
/** A kit slot (KIT[ship]): where a module sits. */
export interface KitSlot { id: string; mod: ModuleType | null; kind: string; x: number; y: number; w: number; h: number; mount: string; v?: boolean }

export interface CockpitState {
  hull: number; air: number; smoke: number; fires: number; blown: number[]; /** Panes cracking now, about to blow. */ cracking: number[]; crazed: number[]; marks: number; wires: number;
  damaged: boolean; fitted: ModuleType[];
  instruments: { module: ModuleType; type: string; level: 0 | 1 | 2 }[];
}

/** Opaque, versioned save data: store it as JSON, hand it back to load(). */
/** v 2 keeps the view's width (and shut wings); a v 1 save is a 4:3 one. Either loads at any width. */
export interface CockpitSave { v: 1 | 2; ship: ShipKey; width?: number; shut?: boolean; layout?: "wrap"; cabin?: number; [k: string]: unknown }

/** What her glass is made of, weakest first. Laminated is what every pane was before 0.6.0. No bullet wears "bulletproof". */
export type GlassGradeId = "plain" | "laminated" | "armoured" | "bulletproof";
/** What a pane goes through, whatever its grade: 0 whole, 1 cracked, 2 crazed, 3 gone (GLASS_STAGES names them). */
export type GlassStage = 0 | 1 | 2 | 3;
export interface CockpitEvents {
  /** A hit brought a pane to its next stage (1 cracked, 2 crazed), at (x, y). Gone is "crack", then "blowout". */
  glass: { pane: number; stage: 1 | 2; grade: GlassGradeId; x: number; y: number };
  /** A pane has started to give way: cracks race across it from (x, y), and it blows out `seconds` later (a creak, a crackle). */
  crack: { pane: number; x: number; y: number; seconds: number };
  /** The pane is gone: glass and bigger pieces fly out, the air goes (a bang, then a roar for about 4 s times force). */
  blowout: { pane: number; force: number; /** The middle of the pane. */ x: number; y: number };
  instrument: { module: ModuleType; level: 1 | 2; condition: "malfunctioning" | "destroyed" };
  wires: { x: number; y: number };
  /** scuff() marked the glass. */
  scuff: { x: number; y: number };
  /** The car's wipers came back to park after a sweep. */
  wipe: Record<string, never>;
  /** The car's headlamps went on or off. */
  lamps: { on: boolean };
  /** annihilate() began; it ends at full black about `seconds` later. */
  annihilate: { kind: Annihilation; x: number; y: number; seconds: number };
  /** A blast: outside on her hull (seen ahead, size shrinks with distance) or inside the cockpit (outside false: the cockpit
   *  going up, a surge, something in the wreck). Once per blast; recipe says what kind, flavour what burned. */
  explosion: { x: number; y: number; size: number; outside: boolean; recipe?: BlastRecipe; flavour?: BlastFlavour };
  /** A secondary pop inside a blast (at most one every 5 frames, so a game can thud without a wall of noise). */
  pop: { x: number; y: number; size: number; flavour: BlastFlavour; outside: boolean };
  /** An EMP put the lights out; they come back (the quick boot) after `seconds`. Not raised where she had no power to lose. */
  emp: { x: number; y: number; seconds: number };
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
  /** The canvas's width: 400 unless a wider view was asked for. */
  readonly width: number;
  readonly height: 300;
  /** Where the 400x300 box sits on the canvas. Every x the cockpit takes and gives is a box x: box x = canvas x - box.x. */
  readonly box: { x: number; y: 0; w: 400; h: 300 };
  /** "wrap" when this ship is shown in her wrapped cockpit, else "box". */
  readonly layout: "box" | "wrap";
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
  /** What her glass is made of and how each pane stands; left is the share of what it can take that it still has. */
  glass(): { grade: GlassGradeId; panes: { pane: number; stage: GlassStage; left: number; /** The middle of the pane. */ x: number; y: number }[] };
  /** Fit other glass (an upgrade), or null for the ship's own. A worn pane keeps the same share left. save() keeps it. */
  setGrade(grade: GlassGradeId | null): void;
  dropWires(x?: number): void;
  /** One repair stage: fires, fluids, panes, crazing, marks and instruments, burns. */
  repair(): void;
  repairAll(): void;
  /** Clear all damage; after annihilate() it brings the cockpit back. */
  reset(): void;
  /** Start again from a seed: undamaged, its dice, frame count and controls as if nothing had come before. The same seed, calls and step()s then give the same cockpit, so a flight can be played again from a record of it. */
  fresh(seed?: number): void;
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
  /** Restore a save (switches to its ship). Throws at once, and changes nothing, on an unknown version or ship or a save it
   *  cannot read; what it does not know (a newer mark, a pane this view lacks) is dropped. Resolves when the art is ready. */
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
  /** Where the controls are asked to be (a car comes with her key in, at S, on GUN, her visors down). */
  getControls(): Controls;
  /** Where each screen sits (radar is round). */
  screenRects(): ScreenRect[];
  /** True while the boot sequence runs. */
  readonly booting: boolean;
  on<E extends keyof CockpitEvents>(ev: E, fn: (e: CockpitEvents[E]) => void): () => void;
  /** What is at (x, y). */
  at(x: number, y: number): "glass" | "frame" | "console" | "outside";
}

export function createCockpit(options?: CockpitOptions): Cockpit;
/** The cockpit width for a screen (or window) of that shape: 300 tall, as wide as the screen is, 400 (4:3) to MAX_W, in steps of 8. */
export function viewWidth(screenWidth: number, screenHeight: number): number;
/** The widest view: 720 (2.4:1). Wider screens keep small bars. */
export const MAX_W: 720;
export const MODULES: ModuleType[];
export const MODULE_LABELS: Record<ModuleType, string>;
export const CONDITIONS: Record<Condition, 0 | 1 | 2>;
/**
 * The cockpits (the four ships of the shared list, and the car). craft: "ship" or "car". name: a navy-style designation, type letters and her length in metres
 * (PC-17 a patrol craft, 17.7 m); type spells it out; trim: this cockpit's fit; hull: her hull's id in ship-gen (the car's is "hardtop");
 * family, glass, door: her lines, canopy and airlock; ink: her instruments' colour; maker: whose lines she has.
 */
export const SHIPS: Record<BuiltInShip, { craft: "ship" | "car"; name: string; type: string; trim: "civilian" | "utility" | "military" | "luxury"; hull: string; len: number; family: "round" | "straight"; glass: string; grade: GlassGradeId; door: "plug" | "blast" | "iris" | "double" | "hinged"; ink: string; maker: FactionId }> & Partial<Record<ShipKey, { craft: "ship"; name: string; type: string; hull: string; len: number; ink: string; maker: FactionId; after: string; paint: PaintId }>>;

// ---- the shared list (universe-gen), as every kit of the family exports it ----
/** The grades of glass, weakest first. hold: how much a pane takes before it goes, laminated being 1. takes: the share of each kind of hit that counts against it (shot: bullets, beam: lasers, blast: missiles, ram: collisions, knock: chips and scrapes); 0 only marks it. plate: its thickness as plating, for ship-gen. */
export const GLASS_GRADES: Record<GlassGradeId, { name: string; hold: number; plate: number; takes: { shot: number; beam: number; blast: number; ram: number; knock: number }; about: string }>;
export const GLASS_STAGES: ["whole", "cracked", "crazed", "gone"];
/** The grade the shared list gives a ship, a vehicle or a capital ship, by id; "laminated" for one it does not know. */
export function gradeOf(id: string): GlassGradeId;
export type FactionId = "settlers" | "corp" | "pirates" | "cult" | "nomads" | "independent";
export type RoleId = "trade" | "war" | "law";
export type PlaceKind = "region" | "station" | "planet" | "deck" | "ship";
export interface Faction { name: string; short: string; colour: string; emblem: string; mark: string; motto: string; home: string; family: "round" | "straight"; glass: string; door: string }
export interface Place { name: string; kind: PlaceKind; in: string | null; system?: string; over?: string; owner: FactionId | null; about: string; ships?: string[] }
export interface ListedShip { name: string; len: number; role: RoleId; maker: FactionId; field: FactionId[]; livery?: string }
/** The list's VERSION this kit was built against. */
export const UNIVERSE_VERSION: number;
/** The whole list: FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, PLACE_KINDS, PLACES. */
export const UNIVERSE: Record<string, any>;
export const FACTIONS: Record<FactionId, Faction>;
export const FACTION_ALIAS: Record<string, FactionId>;
/** The list's own cockpit records (sentence-case type, role, field); SHIPS is the same five in this kit's words. */
export const COCKPITS: Record<BuiltInShip, { craft: "ship" | "car"; name: string; type: string; trim: string; hull: string; len: number; family: "round" | "straight"; glass: string; grade: GlassGradeId; door: string; ink: string; role: RoleId; maker: FactionId; field: FactionId[] }>;
export const PLACES: Record<string, Place>;
export const SHIP_TYPES: Record<string, ListedShip>;
/** What each cockpit is painted in, dark to light (seven shades; accent three): the cabin, the frame (her plating from outside), the fittings, the trim, the dials. */
export const COCKPIT_PAINT: Record<BuiltInShip, { hull: string[]; frame: string[]; steel: string[]; accent: string[]; face: string }>;
/** The cockpits that are ships: the four, not the car. */
export const SHIP_COCKPITS: Exclude<BuiltInShip, "car">[];
/** What each side paints a ship in, outside and in: her plating dark to light (seven), her trim (three), her lamp. */
export const SHIP_PAINT: Record<PaintId, { plating: string[]; trim: string[]; lamp: string }>;
/** Each type's cockpit: the working vehicle she is cut after, her trim, her screens' ink, and a tint her maker gives her frames. */
export const TYPE_COCKPITS: Record<ShipType, { after: string; trim: "civilian" | "utility" | "military" | "luxury"; ink: string; tint?: [string, number] }>;
/** Whose paint a type wears when `side` flies her: the side's, her maker's with no side, the police's on a ship in their livery. */
export function paintId(type: string, side?: string | null): PaintId;
/** A type's cabin in a side's paint, as COCKPIT_PAINT has the five. */
export function cabinPaint(type: string, side?: string | null): { hull: string[]; frame: string[]; steel: string[]; accent: string[]; face: string };
/** Every ship: the fifteen types, then the four cockpit ships by cockpit id (a car is not a ship). */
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
/** The weapon systems: name, family, the colours of its light (heart, body, edge), label (what the weapons panel prints) and hit (what it is when it strikes this cockpit: cockpit.hit(SYSTEMS.rail.hit)). */
export const SYSTEMS: Record<SystemId, { name: string; family: "ballistic" | "energy" | "missile" | "charge"; colours: [string, string, string]; label: string; hit: HitType }>;
export const WEAPONS: Record<HitType, { dmg: number; w: number; shake: number }>;
/** The looks each mark can take on the glass and on the frame: [name, weight] lists per weapon. */
export const MARK_VARIANTS: { glass: Record<string, [string, number][]>; frame: Record<string, [string, number][]> };
/** The looks each module burst can take: [name, weight] lists. */
export const FLUID_VARIANTS: Record<"engine" | "reactor" | "hydraulics", [string, number][]>;
export const FUELS: Record<Fuel, { pal: string[]; smoke: 0 | 1 | 2; arcs?: boolean }>;
export const MODULE_FUEL: Partial<Record<ModuleType, Fuel>>;
export const KIT: Record<ShipKey, KitSlot[]>;
export const CAUTIONS: CautionName[];

/** A monitor that swings in from a side on two arms or folds down from the frame overhead (src/popout.js). */
/** x, y in the canvas's pixels (on a wide cockpit: box x + cockpit.box.x). frame: the host's frame count, which paces the
 *  power lamp (without it the lamp counts draw() calls, so two monitors blink twice as fast). */
export interface PopoutMonitor { x: number; y: number; w: number; h: number; from: "left" | "right" | "top"; open: number; content?: CanvasImageSource; frame?: number }
export interface Popout {
  readonly ship: ShipKey;
  setShip(k: ShipKey): void;
  /** Where the glass of a monitor at that rect is: paint the picture there on a canvas the view's size (400x300, or width x 300) and pass it as content. */
  screen(r: { x: number; y: number; w: number; h: number }): { x: number; y: number; w: number; h: number };
  /** The casing (it reaches 4 px beyond the rect), its arms and the picture, turned in by open (0 stowed .. 1 facing us). */
  draw(ctx: CanvasRenderingContext2D, m: PopoutMonitor): void;
}
/** glare: false leaves out the glare streak across the glass (for a screen full of text). width: the canvas it draws on
 *  (cockpit.width, 400 to 720; default 400): the arms run to its edges and a monitor may sit in a wing. */
export function createPopout(o?: { env?: Pick<CockpitEnv, "createCanvas">; ship?: ShipKey; glare?: boolean; width?: number }): Popout;
