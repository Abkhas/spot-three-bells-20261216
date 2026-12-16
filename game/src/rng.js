// Seeded RNG (mulberry32) so every district set is identical on every
// machine: the validator, the screenshots and the player all see the
// same 1,620 differences.
(function (g) {
  "use strict";
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function shuffle(r, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  g.TB = g.TB || {};
  g.TB.rng = rng; g.TB.pick = pick; g.TB.shuffle = shuffle;
  if (typeof module !== "undefined") module.exports = { rng, pick, shuffle };
})(typeof window !== "undefined" ? window : globalThis);
