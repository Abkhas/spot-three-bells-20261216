// Painted isometric diorama painter. One district set is drawn twice
// (west twin / east twin); on the east twin the 30 difference props
// are mutated by their typed class mutation, decoys and scenery are
// painted identically. Everything is canvas vector painting — no
// images, no network.
(function (g) {
  "use strict";
  const TB = g.TB;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
    const gg = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
    const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
    return "rgb(" + r + "," + gg + "," + b + ")";
  }
  TB.shade = shade;

  // Isometric projection for a 9x8 prop grid inside a panel.
  function proj(gx, gy, w) {
    return [w / 2 + (gx - gy) * 28, 74 + (gx + gy) * 16.5];
  }
  TB.proj = proj;

  function poly(ctx, pts, fill) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }

  // An isometric box: top, left and right faces from a ground point.
  function box(ctx, x, y, hw, hh, height, top, left, right) {
    poly(ctx, [[x, y - hh], [x + hw, y - hh / 2], [x, y], [x - hw, y - hh / 2]], top);
    poly(ctx, [[x - hw, y - hh / 2], [x, y], [x, y - height], [x - hw, y - hh / 2 - height]], left);
    poly(ctx, [[x, y], [x + hw, y - hh / 2], [x + hw, y - hh / 2 - height], [x, y - height]], right);
    // redraw top at height
    poly(ctx, [[x, y - hh - height], [x + hw, y - hh / 2 - height], [x, y - height], [x - hw, y - hh / 2 - height]], top);
  }

  function roof(ctx, x, y, hw, hh, rise, col, col2) {
    poly(ctx, [[x - hw, y - hh / 2], [x, y - hh - rise], [x, y], [x - hw, y - hh / 2]], col);
    poly(ctx, [[x, y - hh - rise], [x + hw, y - hh / 2], [x, y]], col2);
    poly(ctx, [[x - hw, y - hh / 2], [x, y - hh - rise], [x + hw, y - hh / 2], [x, y]], shade2(col, 1.12));
  }
  function shade2(c, f) { return c[0] === "#" ? shade(c, f) : c; }

  function windows(ctx, x, y, lit, accent, extra) {
    ctx.fillStyle = lit ? accent : "rgba(20,24,40,0.75)";
    const n = extra ? 3 : 2;
    for (let i = 0; i < n; i++) ctx.fillRect(x - 12 + i * 9, y - 16, 5, 7);
  }

  function drawProp(ctx, p, pal, side) {
    const mut = side === 1 && p.diff ? p.diff.mut : null;
    if (mut === "vanish") { const v = proj(p.gx, p.gy, 496); return [v[0], v[1] + 2]; }
    let scale = p.scale * 0.78;
    if (mut === "grow") scale *= 1.38;
    if (mut === "shrink") scale *= 0.62;
    const toneCols = [pal[5], pal[4], pal[3], pal[1]];
    let body = toneCols[p.tone];
    if (mut === "recolour") body = pal[6] === body ? pal[4] : pal[6];
    const lit = mut === "lit-toggle" ? !p.lit : p.lit;
    const glyph = mut === "glyph-swap" ? (p.glyph === "★" ? "☾" : "★") : p.glyph;
    const flip = mut === "flip" ? -1 : 1;
    const extra = mut === "count-shift";
    const pt = proj(p.gx, p.gy, 496);
    const x = pt[0], y = pt[1] + 26;
    ctx.save();
    ctx.translate(x, y); ctx.scale(scale * flip, scale);
    // contact shadow
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath(); ctx.ellipse(0, 2, 24, 7, 0, 0, 7); ctx.fill();
    const roofC = pal[4], wallC = body, acc = pal[6];
    switch (p.kind) {
      case "house": case "shed": case "mill": {
        const h = p.kind === "mill" ? 52 : 34;
        box(ctx, 0, 0, 24, 24, h, shade2(wallC, 1.15), shade2(wallC, 0.78), shade2(wallC, 0.95));
        roof(ctx, 0, -h, 27, 27, 15, roofC, shade2(roofC, 0.75));
        windows(ctx, 0, -h + 22, lit, acc, extra);
        ctx.fillStyle = shade2(roofC, 0.6); ctx.fillRect(-4, -18, 8, 18);
        if (p.kind === "mill") { // waterwheel
          ctx.strokeStyle = shade2(roofC, 0.8); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(26, -14, 13, 0, 7); ctx.stroke();
          for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + (extra ? 0.4 : 0);
            ctx.beginPath(); ctx.moveTo(26 - 13 * Math.cos(a), -14 - 13 * Math.sin(a));
            ctx.lineTo(26 + 13 * Math.cos(a), -14 + 13 * Math.sin(a)); ctx.stroke(); }
        }
        break;
      }
      case "tower": case "lighthouse": {
        const h = p.kind === "tower" ? 78 : 88;
        box(ctx, 0, 0, 15, 15, h, shade2(wallC, 1.15), shade2(wallC, 0.8), shade2(wallC, 0.97));
        ctx.fillStyle = acc; ctx.fillRect(-15, -h + 18, 30, 7);
        if (extra) ctx.fillRect(-15, -h + 34, 30, 7);
        roof(ctx, 0, -h, 18, 18, 16, roofC, shade2(roofC, 0.75));
        ctx.fillStyle = lit ? "#ffe66d" : "rgba(20,24,40,0.8)";
        ctx.beginPath(); ctx.arc(0, -h - 4, 6, 0, 7); ctx.fill();
        if (lit) { ctx.fillStyle = "rgba(255,230,109,0.20)";
          poly(ctx, [[0, -h - 4], [44, -h - 16], [44, -h + 8]], "rgba(255,230,109,0.20)"); }
        ctx.fillStyle = "#fff"; ctx.font = "bold 11px Georgia"; ctx.textAlign = "center";
        ctx.fillText(glyph, 0, -h + 44);
        break;
      }
      case "furnace": case "chimney": {
        box(ctx, 0, 0, 20, 20, 30, shade2(wallC, 1.1), shade2(wallC, 0.75), shade2(wallC, 0.92));
        ctx.fillStyle = shade2(roofC, 0.85); ctx.fillRect(6, -72, 11, 46);
        ctx.fillStyle = "rgba(240,240,240,0.55)";
        const puffs = extra ? 4 : 3;
        for (let i = 0; i < puffs; i++) { ctx.beginPath();
          ctx.arc(11 + i * 5, -78 - i * 9, 6 + i * 2.4, 0, 7); ctx.fill(); }
        ctx.fillStyle = lit ? "#ff9f1c" : "#3a2a20";
        ctx.beginPath(); ctx.arc(-4, -12, 8, 0, 7); ctx.fill();
        ctx.fillStyle = lit ? "#ffe66d" : "#57453a";
        ctx.beginPath(); ctx.arc(-4, -12, 4, 0, 7); ctx.fill();
        break;
      }
      case "bell": {
        ctx.strokeStyle = shade2(roofC, 0.8); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -52); ctx.lineTo(18, -52); ctx.lineTo(18, 0); ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath(); ctx.moveTo(-11, -20); ctx.quadraticCurveTo(-11, -46, 0, -48);
        ctx.quadraticCurveTo(11, -46, 11, -20); ctx.lineTo(14, -14); ctx.lineTo(-14, -14);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = shade2(acc, 0.7); ctx.beginPath(); ctx.arc(0, -10, 4, 0, 7); ctx.fill();
        if (extra) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(20, -16, 6, 0, 7); ctx.fill(); }
        break;
      }
      case "crane": {
        ctx.strokeStyle = shade2(roofC, 0.85); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -74); ctx.lineTo(40, -74); ctx.stroke();
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(40, -58); ctx.stroke();
        const drop = extra ? 30 : 18;
        ctx.beginPath(); ctx.moveTo(36, -74); ctx.lineTo(36, -74 + drop); ctx.stroke();
        box(ctx, 36, -62 + drop, 11, 11, 12, shade2(acc, 1.1), shade2(acc, 0.75), shade2(acc, 0.92));
        box(ctx, -6, 0, 14, 14, 10, shade2(wallC, 1.1), shade2(wallC, 0.8), shade2(wallC, 0.95));
        break;
      }
      case "stall": case "awning": {
        box(ctx, 0, 0, 24, 24, 20, shade2(wallC, 1.12), shade2(wallC, 0.8), shade2(wallC, 0.95));
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i % 2 ? acc : "#fff6e8";
          poly(ctx, [[-28 + i * 11, -34], [-17 + i * 11, -40], [-17 + i * 11, -26], [-28 + i * 11, -20]], ctx.fillStyle);
        }
        ctx.fillStyle = acc;
        const dots = extra ? 6 : 4;
        for (let i = 0; i < dots; i++) { ctx.beginPath(); ctx.arc(-14 + i * 6, -12, 3, 0, 7); ctx.fill(); }
        break;
      }
      case "boat": {
        poly(ctx, [[-30, -8], [30, -8], [20, 6], [-20, 6]], shade2(roofC, 0.9));
        poly(ctx, [[-30, -8], [30, -8], [26, -14], [-26, -14]], acc);
        ctx.strokeStyle = "#5e4630"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -58); ctx.stroke();
        poly(ctx, [[2, -56], [2, -16], [24, -16]], lit ? "#fff6e8" : shade2(wallC, 1.05));
        if (extra) poly(ctx, [[-2, -50], [-2, -16], [-20, -16]], acc);
        ctx.fillStyle = acc; poly(ctx, [[0, -58], [14, -54], [0, -50]], acc);
        break;
      }
      case "tree": {
        ctx.fillStyle = "#5e4630"; ctx.fillRect(-3, -22, 6, 22);
        const greens = [shade2(acc, 0.9), shade2(body, 1.05), shade2(pal[2], 1.25)];
        [[0, -44, 19], [-13, -32, 13], [13, -32, 13]].forEach(function (c, i) {
          ctx.fillStyle = greens[i % 3]; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill();
        });
        ctx.fillStyle = acc;
        const fruit = extra ? 9 : 6;
        for (let i = 0; i < fruit; i++) { ctx.beginPath();
          ctx.arc(-14 + (i * 37) % 28, -52 + (i * 23) % 26, 2.6, 0, 7); ctx.fill(); }
        break;
      }
      case "lamp": {
        ctx.strokeStyle = "#2e2a33"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
        if (lit) { ctx.fillStyle = "rgba(255,214,90,0.30)";
          ctx.beginPath(); ctx.arc(0, -52, 17, 0, 7); ctx.fill(); }
        ctx.fillStyle = lit ? "#ffd65a" : "#8a8f9a";
        ctx.beginPath(); ctx.arc(0, -52, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = "#2e2a33"; ctx.lineWidth = 2;
        ctx.strokeRect(-7, -60, 14, 16);
        if (extra) { ctx.fillStyle = lit ? "#ffd65a" : "#8a8f9a";
          ctx.beginPath(); ctx.arc(13, -40, 5, 0, 7); ctx.fill(); }
        break;
      }
      case "crate": {
        box(ctx, 0, 0, 19, 19, 20, shade2(wallC, 1.18), shade2(wallC, 0.8), shade2(wallC, 0.97));
        ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-19, -29); ctx.lineTo(0, -20); ctx.lineTo(19, -29); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "bold 12px Georgia"; ctx.textAlign = "center";
        ctx.fillText(glyph, 0, -4);
        if (extra) box(ctx, 14, -16, 11, 11, 12, shade2(acc, 1.1), shade2(acc, 0.8), shade2(acc, 0.95));
        break;
      }
      case "barrel": {
        ctx.fillStyle = shade2(wallC, 0.95);
        ctx.beginPath(); ctx.ellipse(0, -26, 13, 5, 0, 0, 7); ctx.fill();
        ctx.fillRect(-13, -26, 26, 26);
        ctx.fillStyle = shade2(wallC, 1.18);
        ctx.beginPath(); ctx.ellipse(0, -26, 13, 5, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
        [-20, -9].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(-13, yy); ctx.lineTo(13, yy); ctx.stroke(); });
        if (extra) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(0, -26, 4, 0, 7); ctx.fill(); }
        break;
      }
      case "spool": {
        ctx.fillStyle = shade2(roofC, 0.9);
        ctx.beginPath(); ctx.ellipse(0, -30, 15, 6, 0, 0, 7); ctx.fill();
        ctx.fillRect(-15, -30, 30, 30);
        ctx.fillStyle = acc; ctx.fillRect(-11, -24, 22, 17);
        ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-11, -21 + i * 4); ctx.lineTo(11, -21 + i * 4); ctx.stroke(); }
        ctx.fillStyle = shade2(roofC, 1.1);
        ctx.beginPath(); ctx.ellipse(0, -30, 15, 6, 0, 0, 7); ctx.fill();
        break;
      }
      case "sign": {
        ctx.fillStyle = "#4a3826"; ctx.fillRect(-2, -38, 4, 38);
        box(ctx, 0, -34, 17, 10, 16, shade2(wallC, 1.15), shade2(wallC, 0.82), shade2(wallC, 0.97));
        ctx.fillStyle = "#fff"; ctx.font = "bold 14px Georgia"; ctx.textAlign = "center";
        ctx.fillText(glyph, 0, -38);
        if (extra) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(14, -52, 4, 0, 7); ctx.fill(); }
        break;
      }
      default: {
        box(ctx, 0, 0, 20, 20, 26, shade2(wallC, 1.12), shade2(wallC, 0.8), shade2(wallC, 0.95));
        windows(ctx, 0, -4, lit, acc, extra);
      }
    }
    ctx.restore();
    return [x, y - 24 * scale];
  }

  // Full twin panel: sky, far skyline, iso ground, water edge, props
  // back-to-front. Returns prop screen centres for rings and clicks.
  function drawPanel(ctx, district, set, side, w, h) {
    const pal = district.pal;
    ctx.fillStyle = pal[0]; ctx.fillRect(0, 0, w, 92);
    ctx.fillStyle = pal[1]; ctx.fillRect(0, 92, w, 104);
    ctx.fillStyle = pal[2]; ctx.fillRect(0, 196, w, h - 196);
    // sun/moon disc and far skyline silhouettes
    ctx.fillStyle = "rgba(255,240,200,0.85)";
    ctx.beginPath(); ctx.arc(side ? w - 48 : 48, 40, 16, 0, 7); ctx.fill();
    ctx.fillStyle = shade(pal[1], 0.72);
    for (let i = 0; i < 14; i++) {
      const bw = 26 + ((i * 53) % 30), bh = 22 + ((i * 37) % 34);
      ctx.fillRect(i * 37 - 6, 100 - bh, bw, bh);
      poly(ctx, [[i * 37 - 8, 100 - bh], [i * 37 + bw / 2 - 6, 86 - bh], [i * 37 + bw - 4, 100 - bh]], shade(pal[1], 0.6));
    }
    // isometric ground diamond with chequered tiles
    poly(ctx, [[w / 2, 38], [w - 4, 192], [w / 2, 354], [4, 192]], pal[2]);
    for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 9; gx++) {
      if ((gx + gy) % 2) continue;
      const c = proj(gx, gy, w);
      poly(ctx, [[c[0], c[1] + 2], [c[0] + 27, c[1] + 17], [c[0], c[1] + 32], [c[0] - 27, c[1] + 17]], pal[3]);
    }
    // harbour water along the near edge
    ctx.fillStyle = pal[7]; ctx.fillRect(0, h - 30, w, 30);
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(30 + i * 56 + (side ? 18 : 0), h - 16 + (i % 2) * 7, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    const sorted = set.props.slice().sort(function (a, b) { return (a.gx + a.gy) - (b.gx + b.gy); });
    const centres = {};
    sorted.forEach(function (p) { centres[p.id] = drawProp(ctx, p, pal, side); });
    return centres;
  }
  TB.drawPanel = drawPanel;
})(typeof window !== "undefined" ? window : globalThis);
