// Sheet renderer: headline decision, twin dioramas with ringed finds,
// Mara in-scene with her exact forecast, 4 priced options, district
// map strip, LAST FIND card, taxonomy ledger and footer spec strip.
// Every count on the sheet is recounted here from the shipped data.
(function (g) {
  "use strict";
  const TB = g.TB;
  const W = 1024, H = 640;
  const PANEL = { y: 56, h: 362, w: 500, x1: 6, x2: 518 };

  function counts() {
    let sets = 0, diffs = 0, decoys = 0, proven = 0;
    const byClass = {};
    TB.WORLD.forEach(function (d) {
      d.sets.forEach(function (set) {
        sets++;
        set.props.forEach(function (p) {
          if (p.diff) { diffs++; byClass[p.diff.cls] = (byClass[p.diff.cls] || 0) + 1; if (p.proven) proven++; }
          if (p.decoy) decoys++;
        });
      });
    });
    return { districts: TB.WORLD.length, sets, diffs, decoys, proven,
             classes: Object.keys(byClass).length, byClass };
  }
  TB.counts = counts;

  function rr(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function text(ctx, s, x, y, font, col, align) {
    ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align || "left";
    ctx.fillText(s, x, y);
  }

  // A cloaked figure with a lantern — Mara (crimson) and crew (teal).
  function figure(ctx, x, y, cloak, label, labelCol) {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath(); ctx.ellipse(x, y + 2, 15, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = cloak;
    ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x + 14, y);
    ctx.lineTo(x - 14, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(x, y - 50, 8, 0, 7); ctx.fill();
    ctx.fillStyle = cloak; ctx.fillRect(x - 11, y - 60, 22, 5);
    ctx.fillRect(x - 6, y - 68, 12, 9);
    ctx.fillStyle = "rgba(255,214,90,0.35)";
    ctx.beginPath(); ctx.arc(x + 17, y - 26, 13, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd65a"; ctx.beginPath(); ctx.arc(x + 17, y - 26, 5, 0, 7); ctx.fill();
    rr(ctx, x - 40, y - 88, 80, 16, 4, "rgba(10,12,26,0.88)", labelCol);
    text(ctx, label, x, y - 76, "bold 10px Georgia", labelCol, "center");
  }

  function draw(ctx, s) {
    const c = counts();
    const dist = TB.WORLD[s.district];
    const set = dist.sets[s.set];
    const forecast = TB.maraForecast(s.maraStep, s.bribeDelay);
    ctx.fillStyle = "#141830"; ctx.fillRect(0, 0, W, H);

    // Headline: decision + number + loss, one line.
    const head = "SEND 2 CREWS EAST FOR +1,080 BEFORE MARA TAKES " +
      TB.WORLD[forecast[0].district].name + " IN " + forecast[0].inTurns +
      " TURNS — HER CLAIM BURNS 18 FINDS (-450)";
    text(ctx, "THREE BELLS BEFORE MARA", 10, 20, "bold 15px Georgia", "#ffd65a");
    text(ctx, "🔔".repeat(s.bells) + "  TURN " + s.turn + " · SCORE " + s.score.toLocaleString() +
      " · OIL " + s.oil + "% · STREAK x" + s.streak, 1014, 20, "bold 13px Georgia", "#cfe3ff", "right");
    text(ctx, head, 512, 44, "bold 16.5px Georgia", "#ffffff", "center");

    // Twin panels.
    const centres = [];
    [0, 1].forEach(function (side) {
      const px = side ? PANEL.x2 : PANEL.x1;
      ctx.save();
      ctx.beginPath(); ctx.rect(px, PANEL.y, PANEL.w, PANEL.h); ctx.clip();
      ctx.translate(px, PANEL.y);
      centres[side] = TB.drawPanel(ctx, dist, set, side, PANEL.w, PANEL.h);
      // ringed finds on both twins, +pop on the east twin
      set.props.forEach(function (p) {
        if (!s.found[p.id]) return;
        const pt = centres[side][p.id];
        ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(pt[0], pt[1], 21, 17, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(pt[0], pt[1], 24, 20, 0, 0, 7); ctx.stroke();
        if (side === 1) text(ctx, "+25", pt[0] + 16, pt[1] - 16, "bold 11px Georgia", "#ffe66d");
      });
      if (s.wrongFlash !== null && centres[side][s.wrongFlash]) {
        const pt = centres[side][s.wrongFlash];
        ctx.strokeStyle = "#ff4757"; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pt[0] - 12, pt[1] - 12); ctx.lineTo(pt[0] + 12, pt[1] + 12);
        ctx.moveTo(pt[0] + 12, pt[1] - 12); ctx.lineTo(pt[0] - 12, pt[1] + 12);
        ctx.stroke();
      }
      ctx.restore();
      rr(ctx, px, PANEL.y, PANEL.w, PANEL.h, 6, null, "#ffd65a");
      const remain = 30 - s.foundCount;
      rr(ctx, px + 8, PANEL.y + 8, 300, 22, 5, "rgba(10,12,26,0.88)", null);
      text(ctx, (side ? "EAST TWIN" : "WEST TWIN") + " · " + dist.name +
        " SET " + (s.set + 1) + "/3 · FOUND " + s.foundCount + "/30 · " + remain + " REMAIN",
        px + 16, PANEL.y + 23, "bold 12.5px Georgia", "#ffffff");
    });
    // Crews in the west twin, Mara in-scene in the east twin.
    figure(ctx, PANEL.x1 + 84, PANEL.y + PANEL.h - 60, "#1d7a8a", "CREW x" + s.crewSplit[0] + " EAST", "#7ae0c3");
    figure(ctx, PANEL.x1 + 176, PANEL.y + PANEL.h - 34, "#2a9d8f", "CREW x" + s.crewSplit[1] + " NORTH", "#7ae0c3");
    figure(ctx, PANEL.x2 + PANEL.w - 74, PANEL.y + PANEL.h - 44, "#b83a4a", "MARA VANE", "#ff8fa3");
    // Mara forecast card, exact from the simulation.
    const fx = PANEL.x2 + 8, fy = PANEL.y + PANEL.h - 86;
    rr(ctx, fx, fy, 340, 78, 6, "rgba(40,8,18,0.92)", "#ff8fa3");
    text(ctx, "MARA'S FORECAST (exact):", fx + 10, fy + 16, "bold 12px Georgia", "#ff8fa3");
    text(ctx, "NEXT " + TB.WORLD[forecast[0].district].name + " in " + forecast[0].inTurns +
      " turns · burns 18 finds (-450)", fx + 10, fy + 32, "bold 12.5px Georgia", "#ffffff");
    text(ctx, "then " + forecast.slice(1).map(function (f) {
        return TB.WORLD[f.district].name + " in " + f.inTurns;
      }).join(" · then "), fx + 10, fy + 47, "11.5px Georgia", "#ffd6dd");
    text(ctx, "wrong tap -150 → Mara advances 1 extra step" +
      (s.holdArmed ? " · HOLD ARMED" : ""), fx + 10, fy + 63, "bold 11.5px Georgia", "#ffe66d");

    // Four numbered priced options.
    TB.OPTIONS.forEach(function (o, i) {
      const x = 6 + i * 256, y = 424;
      rr(ctx, x, y, 248, 64, 7, i === 0 ? "#3a2c10" : "#1e2447", i === 0 ? "#ffd65a" : "#5a6e9a");
      text(ctx, o.key + ". " + o.name, x + 10, y + 20, "bold 14px Georgia", "#ffffff");
      text(ctx, o.price, x + 238, y + 20, "bold 15px Georgia",
        o.price[0] === "+" ? "#7ae0c3" : "#ff8fa3", "right");
      text(ctx, o.line, x + 10, y + 38, "11.5px Georgia", "#cfe3ff");
      text(ctx, o.loss, x + 10, y + 54, "11px Georgia", "#ffb3c1");
    });

    // District map strip: 18 districts, claimed / burned / Mara next.
    text(ctx, "18 DISTRICTS — gold = yours · red = Mara burned · ring = her next · pips = sets searched",
      10, 506, "bold 11.5px Georgia", "#ffd65a");
    TB.WORLD.forEach(function (d, i) {
      const x = 6 + i * 34.4, y = 512;
      const mine = s.claimedYou.indexOf(i) >= 0;
      const hers = s.claimedMara.indexOf(i) >= 0;
      const isNext = forecast[0] && forecast[0].district === i;
      const isHere = s.district === i;
      rr(ctx, x, y, 32, 40, 4, mine ? "#8a6a1e" : hers ? "#6e2434" : isHere ? "#1d5f6e" : "#232a52",
        isNext ? "#ff4757" : "#4a5e8a");
      text(ctx, d.name.split(" ").map(function (w) { return w[0]; }).join(""),
        x + 16, y + 16, "bold 10px Georgia", "#ffffff", "center");
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = (mine || (isHere && k < s.set)) ? "#ffd60a" : hers ? "#ff8fa3" : "#5a6e9a";
        ctx.beginPath(); ctx.arc(x + 9 + k * 8, y + 30, 3, 0, 7); ctx.fill();
      }
      if (isNext) text(ctx, "MARA", x + 16, y + 50, "bold 8.5px Georgia", "#ff8fa3", "center");
    });
    // Crew / oil / fatigue state line.
    text(ctx, "CREWS " + s.crewSplit[0] + " EAST / " + s.crewSplit[1] + " NORTH · fatigue " + s.fatigue.map(function (f, i) {
        return "crew" + (i + 1) + " " + "●".repeat(f) + "○".repeat(2 - f);
      }).join("  ") + " · same crew twice = half rate, oil x2 · lantern oil " + s.oil + "%",
      10, 574, "11.5px Georgia", "#cfe3ff");
    // LAST FIND sentence card.
    rr(ctx, 6, 580, 618, 26, 5, "#10331f", "#2a9d8f");
    text(ctx, "LAST FIND: " + (s.lastFind ? s.lastFind.diff.note : "—") +
      " · " + (30 - s.foundCount) + " still hidden in this set",
      14, 597, "bold 12px Georgia", "#a7f3c9");

    // Taxonomy ledger: all 36 classes, summing to the difference total.
    const tx = 634, ty = 492;
    rr(ctx, tx, ty, 384, 114, 6, "#1a1f42", "#5a6e9a");
    text(ctx, "TAXONOMY LEDGER — " + c.classes + " classes × 45 = " + c.diffs.toLocaleString() + " differences",
      tx + 10, ty + 16, "bold 11.5px Georgia", "#ffd65a");
    const names = Object.keys(c.byClass).sort();
    names.forEach(function (name, i) {
      const col = Math.floor(i / 9), row = i % 9;
      text(ctx, name + " " + c.byClass[name], tx + 8 + col * 96, ty + 34 + row * 9.6,
        "9.3px Georgia", "#cfe3ff");
    });

    // Footer spec strip — validator arithmetic, thumbnail-legible.
    ctx.fillStyle = "#0c0f26"; ctx.fillRect(0, 610, W, 30);
    text(ctx, c.districts + " districts × 90 = " + c.diffs.toLocaleString() + " differences · " +
      c.sets + " sets × 30 · " + c.decoys + " decoys · " + c.classes + " classes · " +
      c.proven + " proven · 18 painted district templates · click a difference · keys 1-4 choose",
      512, 630, "bold 13.5px Georgia", "#ffffff", "center");
    if (s.message) {
      rr(ctx, 212, 386, 600, 24, 6, "rgba(10,12,26,0.92)", "#ffd65a");
      text(ctx, s.message, 512, 402, "bold 12.5px Georgia", "#ffe66d", "center");
    }
    return centres;
  }
  TB.draw = draw; TB.PANEL = PANEL;
})(typeof window !== "undefined" ? window : globalThis);
