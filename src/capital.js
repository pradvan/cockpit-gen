// The capital ships' bridges: too big to be a ship type, each her own, and not among the list's cockpits. A bridge is a
// cockpit like any other: a pack (bundle/ships/<id>.mjs) that says what she is, handed to addShip() as a host's own
// cockpit is. This file is what each one is made of; capital.cjs paints her and scripts/embed.mjs writes her pack.
import { DASH as D } from "./data.js";

/**
 * ship: what SHIPS says of her. paint: her cabin's ramps, dark to light (hull, frame and steel seven each, three for
 * the hazard stripes, the dial face). look: her fittings. kit: her dash. cut: [frame px round her glass, round the
 * rest, how round her cabin is]. seed: her art's own. deck: what she sees of herself through her glass (capital.cjs).
 */
export const CAPITALS = {
  // HSC-07, the drop carrier of Hardstep, 275 m: her bridge is a glass box at the top of the island on her starboard
  // roof, out over her side. Navy-grey steel, amber ink. The helm and the plot table stand in the middle under the
  // glass, the engine telegraph with the board of her four drives at the right hand, comms at the left; overhead the
  // damage control board with her four decks, and the weapons panel.
  kestrel: {
    ship: { name: "HSC-07", type: "DROP CARRIER", trim: "military", len: 275, hull: "kestrel", ink: "#ffb840", after: "Carrier island bridge" },
    paint: {
      hull: ["#0a0e15", "#121923", "#1b2531", "#273442", "#364657", "#4a5c70", "#66798f"],
      frame: ["#0d1117", "#1a2029", "#29323d", "#3b4653", "#515e6d", "#6c7b8c", "#92a1b1"],
      steel: ["#0c0d10", "#1a1c21", "#2c3038", "#444a54", "#626a76", "#8a929e", "#b8c0ca"],
      accent: ["#3a2206", "#c8841a", "#ffc24a"], face: "#0a0e14",
    },
    look: { steer: "helm", throttle: "drives", toggle: "rocker", hood: false, lamp: "a", body: "S", bez: "FR", knob: "H", soft: -1, paint: "#ffd890", red: "#ff4a3a", guard: ["#e8b020", "#14161c"] },
    kit: [
      ...D.row(4, D.weapons(3, false), 3, D.power(4)), D.one(148, D.decks(2)), ...D.row(256, D.nav(4), D.switches(9), D.cooling(3, 40)),
      D.one(2, D.console(236, 396, 64)),
      ...D.row(4, D.comms(205), 3, D.range(203), 3, D.mining(208)),
      D.one(150, D.plot(204, 100, 40)), D.one(169, D.radar(214, 62, "port")),
      D.one(2, D.target(238, "tab")), D.one(90, D.stick(239, 58, 60)), D.one(252, D.throttle(234, 62, 64)), D.one(316, D.ownship(238, "tab")),
    ],
    cut: [8, 8, 0], seed: 7007,
  },
};
export const CAPITAL_IDS = Object.keys(CAPITALS);
