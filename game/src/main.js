// Boot, input and the bell clock. Click either twin to ring a
// difference; keys 1-4 (or clicking a card) take a priced option;
// every 45 seconds a bell tolls and Mara claims her forecast head.
// ?shot=1..4 opens the four staged live states used for screenshots.
(function () {
  "use strict";
  const TB = window.TB;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const shot = parseInt(new URLSearchParams(location.search).get("shot") || "1", 10);
  const s = TB.newGame(shot >= 1 && shot <= 4 ? shot : 1);
  let centres = TB.draw(ctx, s);

  function redraw() { centres = TB.draw(ctx, s); }
  function pos(ev) {
    const r = canvas.getBoundingClientRect();
    return [(ev.clientX - r.left) * 1024 / r.width,
            (ev.clientY - r.top) * 640 / r.height];
  }
  canvas.addEventListener("click", function (ev) {
    const pt = pos(ev), x = pt[0], y = pt[1];
    if (y >= 424 && y <= 488) { // priced option cards
      TB.choose(s, Math.min(3, Math.floor((x - 6) / 256)));
      s.wrongFlash = null; redraw(); return;
    }
    const side = x >= TB.PANEL.x2 ? 1 : 0;
    const px = side ? TB.PANEL.x2 : TB.PANEL.x1;
    if (y < TB.PANEL.y || y > TB.PANEL.y + TB.PANEL.h) return;
    const lx = x - px, ly = y - TB.PANEL.y;
    const set = TB.WORLD[s.district].sets[s.set];
    let best = null, bestD = 30;
    set.props.forEach(function (p) {
      const c = centres[side][p.id];
      const d = Math.hypot(c[0] - lx, c[1] - ly);
      if (d < bestD) { bestD = d; best = p; }
    });
    TB.tap(s, best);
    redraw();
    if (s.wrongFlash !== null) setTimeout(function () { s.wrongFlash = null; redraw(); }, 900);
  });
  window.addEventListener("keydown", function (ev) {
    const i = ["1", "2", "3", "4"].indexOf(ev.key);
    if (i >= 0) { TB.choose(s, i); redraw(); }
    if (ev.key === "b" || ev.key === "B") { TB.bell(s); redraw(); }
  });
  setInterval(function () { TB.bell(s); redraw(); }, 45000);
})();
