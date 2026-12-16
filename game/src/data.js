// THREE BELLS BEFORE MARA — world data and set generation.
// 18 harbour districts, each with 3 twin sets. Every set is generated
// deterministically from its seed: 72 painted props, 30 of which carry
// a real difference between the twins, 15 lookalike decoys that match
// on both sides, and 2 proven differences with a typed evidence entry.
// Totals are never written down here; dev/validate.mjs recounts them
// from these structures and fails loudly on any mismatch.
(function (g) {
  "use strict";
  const R = (typeof require !== "undefined" && typeof window === "undefined")
    ? require("./rng.js") : g.TB;
  const rng = R.rng, pick = R.pick, shuffle = R.shuffle;

  // Each district: name, two signature difference classes, a painted
  // palette (sky, far, ground, groundAlt, roof, wall, accent, water),
  // and the prop vocabulary its diorama is built from.
  const DISTRICTS = [
    ["BELL FOUNDRY", "ember/iron", ["bell mouth", "mould seam"], ["#4a2a1a", "#6e3b22", "#8a5230", "#9a5f38", "#3a3f4a", "#c97b4a", "#ffb347", "#2e1c12"], ["furnace", "bell", "chimney", "crane", "crate", "barrel", "lamp", "house"]],
    ["FISH MARKET", "dawn pink/teal", ["gill flash", "scale count"], ["#f7c8b8", "#e8909a", "#2e7f86", "#35939b", "#b84a5e", "#f2e3c9", "#ffd166", "#1d5f6e"], ["stall", "crate", "barrel", "awning", "lamp", "boat", "house", "sign"]],
    ["LIGHTHOUSE POINT", "slate/yellow", ["lamp arc", "gull perch"], ["#33415c", "#46587a", "#5c677d", "#6b7690", "#c0392b", "#e8e6df", "#ffd60a", "#22304a"], ["lighthouse", "house", "lamp", "crate", "tree", "sign", "barrel", "boat"]],
    ["ROPEWALK", "hemp/indigo", ["strand twist", "knot side"], ["#232946", "#353d66", "#8a7a5c", "#9a8a68", "#4a4e8a", "#d9c9a3", "#eebbc3", "#1a1f3a"], ["shed", "spool", "crate", "lamp", "house", "sign", "barrel", "crane"]],
    ["SAIL LOFT ROW", "canvas/coral", ["seam stitch", "patch corner"], ["#ffe8d6", "#f4b183", "#c97b5a", "#d68d68", "#e76f51", "#fff3e4", "#2a9d8f", "#8a5a44"], ["house", "awning", "spool", "crate", "sign", "lamp", "tree", "barrel"]],
    ["TIDE MILL", "moss/cream", ["wheel tooth", "sluice board"], ["#dfe8d0", "#a8c09a", "#5f7a52", "#6d8a5e", "#7a4a2e", "#f0ead2", "#e9c46a", "#3d5a66"], ["mill", "house", "tree", "barrel", "crate", "lamp", "sign", "boat"]],
    ["COPPER SMELTER", "verdigris/rust", ["patina bloom", "ingot stamp"], ["#16302b", "#1f4a42", "#3f7a6a", "#4c8a78", "#8a4a2a", "#c9a87a", "#7ae0c3", "#10221e"], ["furnace", "chimney", "crate", "barrel", "crane", "house", "lamp", "sign"]],
    ["NIGHT FERRY", "midnight/lantern", ["lantern swing", "wake notch"], ["#10182e", "#1c2a4a", "#2c3e63", "#36497a", "#54426e", "#d8c9a3", "#ffc857", "#0a1122"], ["boat", "lamp", "house", "sign", "crate", "barrel", "tree", "awning"]],
    ["SALT PANS", "white/rose", ["crust crack", "brine tint"], ["#fdeef2", "#f6cdd8", "#f2e6da", "#e8d8c8", "#c96f8a", "#ffffff", "#e4572e", "#b8d4dc"], ["shed", "spool", "crate", "sign", "lamp", "tree", "barrel", "house"]],
    ["CRANE YARD", "ochre/steel", ["hook height", "cable sag"], ["#f2d492", "#e0aa5e", "#8a6a42", "#9a7a4e", "#4a5568", "#e8dcc0", "#e4572e", "#5e7a8a"], ["crane", "crate", "barrel", "shed", "house", "lamp", "sign", "spool"]],
    ["ORCHARD QUAY", "apple/cream", ["fruit count", "blossom side"], ["#eaf4d3", "#b8d89a", "#6a9a52", "#7aaa5e", "#a8522e", "#fdf6e0", "#e63946", "#4a7a8a"], ["tree", "house", "crate", "barrel", "stall", "lamp", "sign", "boat"]],
    ["GLASSWORKS", "aqua/violet", ["bubble seed", "prism edge"], ["#d8f3f0", "#9ad8d0", "#5e8ab0", "#6e9ac0", "#6a4a8a", "#eef6f2", "#ff8fab", "#3a6a8a"], ["furnace", "chimney", "house", "crate", "lamp", "sign", "awning", "barrel"]],
    ["WINTER DOCK", "frost/red", ["icicle count", "sled track"], ["#dbe9f4", "#a9c6de", "#e8f0f6", "#d4e4f0", "#b83a3a", "#f6f2ea", "#e63946", "#7aa2c4"], ["house", "boat", "lamp", "tree", "crate", "sign", "barrel", "shed"]],
    ["SPICE STAIRS", "saffron/plum", ["sack stripe", "spoon heap"], ["#fdebd0", "#f2c078", "#a85a6e", "#b86a7e", "#6e2e4e", "#f7e3c0", "#ffb703", "#7a4a5e"], ["stall", "awning", "crate", "barrel", "house", "sign", "lamp", "tree"]],
    ["CLOCK TOWER", "brass/navy", ["hand minute", "gear tooth"], ["#1d2a4a", "#2e4470", "#4a5e8a", "#5a6e9a", "#8a6a2e", "#e8dcc0", "#ffd60a", "#16223c"], ["tower", "house", "lamp", "sign", "tree", "crate", "barrel", "awning"]],
    ["PEARL DIVERS", "lagoon/pearl", ["shell hinge", "rope buoy"], ["#c8f0e8", "#7ad0c0", "#2e8a9a", "#3a9aaa", "#e8a87a", "#f6f0e2", "#fff3b0", "#1d6a7a"], ["boat", "house", "crate", "barrel", "lamp", "sign", "tree", "stall"]],
    ["EMBER BAKERY", "crust/honey", ["loaf score", "oven glow"], ["#3a2418", "#5e3a24", "#8a5a36", "#9a6a42", "#c96f2e", "#f2ddba", "#ffb347", "#2a1a10"], ["house", "chimney", "stall", "crate", "sign", "lamp", "barrel", "awning"]],
    ["STAR CHARTS", "ink/starlight", ["star pin", "orbit ring"], ["#141428", "#23234a", "#34345e", "#40406e", "#54428a", "#e2dcf2", "#ffe66d", "#0e0e20"], ["tower", "house", "lamp", "sign", "tree", "crate", "spool", "awning"]],
  ];

  const MUTATIONS = ["recolour", "vanish", "grow", "shrink", "flip", "lit-toggle", "glyph-swap", "count-shift"];
  const GLYPHS = ["★", "◆", "●", "▲", "✚", "☾", "⚓", "✿"];

  // One twin set: a grid of painted props. `diff` marks the 30 real
  // differences (with class, mutation and a LAST FIND sentence),
  // `decoy` marks 15 lookalikes identical on both twins, `proven`
  // marks the evidence-log subset. The rest is honest scenery.
  function buildSet(di, si) {
    const d = DISTRICTS[di];
    const r = rng(91000 + di * 131 + si * 17);
    const cells = [];
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 9; gx++) cells.push([gx, gy]);
    const order = shuffle(r, cells);
    const props = order.map(function (c, i) {
      return {
        id: i, gx: c[0], gy: c[1],
        kind: pick(r, d[4]),
        tone: Math.floor(r() * 4),
        glyph: pick(r, GLYPHS),
        lit: r() < 0.5,
        scale: 0.85 + r() * 0.4,
        diff: null, decoy: false, proven: false,
      };
    });
    const idx = shuffle(r, props.map(function (p) { return p.id; }));
    const diffIds = idx.slice(0, 30), decoyIds = idx.slice(30, 45);
    diffIds.forEach(function (id, k) {
      const p = props[id];
      const cls = d[2][k % 2];
      const mut = MUTATIONS[Math.floor(r() * MUTATIONS.length)];
      p.diff = { cls: cls, mut: mut, note: noteFor(d[0], cls, mut, p.kind) };
      if (k % 15 === 0) p.proven = true; // 2 per set, 6 per district
    });
    decoyIds.forEach(function (id) { props[id].decoy = true; });
    return { district: di, set: si, props: props };
  }

  function noteFor(place, cls, mut, kind) {
    const verb = {
      "recolour": "changed colour", "vanish": "is missing on the twin",
      "grow": "grew taller", "shrink": "shrank", "flip": "faces the other way",
      "lit-toggle": "lit up (or went dark)", "glyph-swap": "swapped its painted glyph",
      "count-shift": "gained a twin mark",
    }[mut];
    return "the " + kind + " " + verb + " — a " + cls + " tell in " + place.toLowerCase();
  }

  const WORLD = DISTRICTS.map(function (d, di) {
    return {
      name: d[0], paletteName: d[1], classes: d[2], pal: d[3], kinds: d[4],
      sets: [buildSet(di, 0), buildSet(di, 1), buildSet(di, 2)],
    };
  });

  // Mara's deterministic race path: district indices in claim order.
  // The forecast shown on the sheet is read straight off this array,
  // and the validator re-simulates it turn by turn.
  const MARA_PATH = [9, 0, 6, 12, 3, 15, 1, 10, 5, 17, 8, 13, 2, 16, 4, 11, 7, 14];
  function maraForecast(step, bribeDelay) {
    // step = districts Mara has already claimed; arrival turns count
    // bells from now, one district per 2 bells, plus any bribe delay.
    const out = [];
    for (let i = 0; i < 3 && step + i < MARA_PATH.length; i++) {
      out.push({ district: MARA_PATH[step + i], inTurns: (i === 0 ? 2 : 2 * i + 1) + (bribeDelay || 0) });
    }
    return out;
  }

  const api = { DISTRICTS, WORLD, MUTATIONS, MARA_PATH, maraForecast, buildSet };
  g.TB = g.TB || {}; Object.assign(g.TB, api);
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
