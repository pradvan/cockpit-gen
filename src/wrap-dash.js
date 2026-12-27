// The wrapped cockpits' dashes: built into each pack (scripts/embed.mjs), so the engine does not carry them.
import { DASH as D } from "./data.js";

const at = (x, p, slope) => ({ ...p, x, ...(slope ? { slope } : {}) });
const breakers = (y, w, h, n = "") => D.part("breakers" + n, null, "breakers", w, h, y), grille = (y, w, h, n = "") => D.part("grille" + n, null, "grille", w, h, y);
const slab = (y, w, h, n) => ({ ...D.console(y, w, h), id: "console" + n });
/**
 * Each ship's wrapped dash, by how wide the view is (from: the narrowest it is for). x is a box x, so the wings are x < 0
 * and x >= 400; y is where a part's higher end is; slope turns it toward the seat: how far it steps down for each pixel out.
 */
const T = 0.15, U = 0.3; // turned toward you, and turned hard, past your elbows
const mids = (x, w, p) => x + ((w - p.w) >> 1); // the middle of a place w wide

/** A small ship's: warnings and dials overhead, a screen at each hand. steer, lever: how big her stick and her throttle are; scope: the radar's housing. */
function small({ steer = [48, 60], lever = 30, scope } = {}) {
  const stick = D.stick(299 - steer[1], ...steer), thr = D.throttle(228, lever, 70), dish = D.radar(206, 76, scope);
  const over = [at(46, D.nav(3)), at(94, D.power(3)), at(140, D.caution(3)), at(265, D.weapons(1, false))];
  const mid = [at(84, D.range(236)), at(85, D.mining(273)), at(mids(111, 50, stick), stick), at(162, dish), at(160, D.switches(282)), at(mids(242, 30, thr), thr), at(276, D.cooling(244))];
  const screens = [at(-15, D.target(231, "side", true), -T), at(299, D.ownship(231, "side"), T)];
  const sides = [at(-68, slab(224, 150, 90, "-l"), -T), at(292, slab(224, 176, 90, "-r"), T), at(80, slab(234, 214, 66, ""))];
  const near = [at(-66, breakers(243, 46, 40), -T), at(397, D.comms(247), T), at(399, grille(279, 50, 18), T)];
  return [
    { from: 400, kit: [...over, at(-6, slab(222, 108, 90, "-l"), -T), at(298, slab(222, 108, 90, "-r"), T), at(98, slab(234, 204, 66, "")),
      at(6, D.target(229, "side", true), -T), at(102, D.range(236)), at(103, D.mining(273)), at(mids(128, 50, stick), stick), at(178, dish), at(176, D.switches(282)), at(mids(257, 30, thr), thr), at(288, D.cooling(244)), at(301, D.ownship(229, "side"), T)] },
    { from: 520, kit: [...over, ...sides, ...screens, ...mid, ...near] },
    { from: 620, kit: [...over, at(-168, slab(247, 98, 90, "-ll"), -U), at(470, slab(247, 98, 90, "-rr"), U), ...sides, ...screens, ...mid, ...near,
      at(-120, breakers(255, 46, 40, "-ll"), -U), at(476, grille(256, 60, 30, "-rr"), U)] },
  ];
}
/** A bridge's: the plot table in the middle with the scope in it, the helm and the telegraph beside it, the rest of the panels overhead. decks: a damage control board for her caution panel. */
function bridge({ steer = [58, 60], lever = 30, scope = "port", decks = false } = {}) {
  const over = (x, p, n, s) => (decks ? [at(x[0], D.weapons(3, false)), at(x[1], D.decks(2)), at(x[2], D.power(4)), at(x[3], D.nav(4)), at(x[4], D.switches(9))] : [at(p, D.weapons(3, false)), at(p + 94, D.caution(4)), at(p + 217, D.power(4)), at(n, D.nav(4)), at(s, D.switches(9))]);
  const w = Math.min(50, steer[0]), h = steer[1], thr = D.throttle(lever > 30 ? 234 : 228, lever, lever > 30 ? 64 : 70);
  return [
    { from: 400, kit: [...over([8, 104, 211, 254, 302], 5, 264, 310),
      at(-6, slab(224, 94, 90, "-l"), -T), at(312, slab(224, 94, 90, "-r"), T), at(84, slab(238, 232, 66, "")),
      at(3, D.target(227, "tab"), -T), at(87, D.range(236)), at(88, D.mining(272)), at(mids(113, 50, { w }), D.stick(300 - h, w, h)), at(163, D.plot(204, 78, 40)), at(171, D.radar(214, 62, scope)), at(mids(240, 62, thr), thr), at(303, D.cooling(246, 50)), at(316, D.ownship(227, "tab"), T)] },
    { from: 520, kit: [...over([53, 149, 256, 299, 346], 38, 297, 343), at(-68, slab(226, 152, 90, "-l"), -T), at(316, slab(226, 152, 90, "-r"), T), at(80, slab(238, 240, 66, "")),
      at(-3, D.target(229, "tab"), -T), at(-61, D.comms(245), -T), at(mids(82, 58, { w: steer[0] }), D.stick(299 - h, ...steer)), at(140, D.cooling(246, 50)), at(154, D.plot(204, 92, 40)), at(169, D.radar(214, 62, scope)), at(mids(254, 62, thr), thr),
      at(321, D.ownship(229, "tab"), T), at(407, D.range(243), T), at(436, D.mining(249), T)] },
  ];
}
export const WRAP_DASH = {
  cockpit6: small(), cockpit1: small({ steer: [26, 66], lever: 22, scope: "port" }), cockpit5: small({ steer: [50, 58], lever: 22 }),
  shuttle: small({ steer: [50, 58], lever: 22 }), courier: small({ steer: [50, 60] }), tug: small({ steer: [50, 56], scope: "hood" }), fighter: small({ steer: [26, 66], lever: 22, scope: "port" }),
  cutter: small({ steer: [26, 66], lever: 22 }), interceptor: small({ steer: [22, 50] }), hauler: small({ steer: [50, 58], lever: 22 }), gunship: small({ steer: [26, 66], lever: 22, scope: "hood" }),
  freighter: small({ steer: [50, 60] }), corvette: small({ steer: [50, 58] }),
  kestrel: bridge({ lever: 62, decks: true }), cockpit4: bridge({ steer: [26, 66], lever: 22, scope: "hood" }), destroyer: bridge({ steer: [22, 50], lever: 22 }), tanker: bridge({ lever: 44, scope: "hood" }),
  bulker: bridge({ lever: 22 }), frigate: bridge({ steer: [54, 60] }), cruiser: bridge({ lever: 44, scope: "hood" }),
};
