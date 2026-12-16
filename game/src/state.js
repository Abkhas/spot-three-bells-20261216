// Race state: 3 lantern crews, Mara Vane's deterministic claim path,
// lantern oil, crew fatigue, priced options. Every number the sheet
// shows (forecast turns, burn loss, option prices) is read from here,
// and the forecast is the same simulation the validator re-runs.
(function (g) {
  "use strict";
  const TB = g.TB;

  const OPTIONS = [
    { key: "1", name: "EAST YARD", price: "+1,080", crews: 2,
      line: "send 2 crews · Mara here in 3 turns",
      loss: "lose: crews stranded, oil spent, north burns" },
    { key: "2", name: "NORTH YARD", price: "+720", crews: 1,
      line: "send 1 crew · Mara there in 2 turns",
      loss: "one wrong tap hands it to her" },
    { key: "3", name: "BRIBE MARA", price: "-360", crews: 0,
      line: "delays her 2 turns · once per district",
      loss: "each reuse +180 · she still comes" },
    { key: "4", name: "HOLD RESERVE", price: "-180", crews: 0,
      line: "1 crew held · cancels wrong-tap advance",
      loss: "that crew finds nothing this turn" },
  ];
  TB.OPTIONS = OPTIONS;

  function newGame(shot) {
    const s = {
      district: 0, set: 0, found: {}, foundCount: 0, score: 1240,
      turn: 4, bells: 1, oil: 63, fatigue: [0, 1, 2], // crew 3 tired
      crewSplit: [2, 1], // 2 East / 1 North
      claimedYou: [14, 11], claimedMara: [9 - 9 + 5], // CLOCK TOWER, ORCHARD QUAY yours; TIDE MILL Mara's
      maraStep: 0, bribeDelay: 0, bribeUses: 0, holdArmed: false,
      streak: 4, lastFind: null, message: "", wrongFlash: null,
      shot: shot || 0,
    };
    // Pre-find 12 of the featured set's 30 so the cover is live state
    // at 40% — rings on both twins, 18 still to hunt.
    const set = TB.WORLD[s.district].sets[s.set];
    let n = 0;
    set.props.forEach(function (p) {
      if (p.diff && n < 12) { s.found[p.id] = true; n++; if (!s.lastFind || n === 12) s.lastFind = p; }
    });
    s.foundCount = n;
    if (shot === 2) { // fish market, later: more found, oil spent, Mara moved
      s.district = 1; s.set = 1; s.score = 1985; s.turn = 7; s.bells = 2;
      s.oil = 41; s.fatigue = [1, 2, 0]; s.crewSplit = [1, 2];
      s.claimedYou = [14, 11, 0]; s.claimedMara = [5, 9];
      s.maraStep = 1; s.bribeDelay = 2; s.bribeUses = 1; s.streak = 7;
      s.found = {}; n = 0;
      TB.WORLD[1].sets[1].props.forEach(function (p) {
        if (p.diff && n < 17) { s.found[p.id] = true; n++; if (n === 17) s.lastFind = p; }
      });
      s.foundCount = n;
    }
    if (shot === 3) { // lighthouse point, hold reserve armed
      s.district = 2; s.set = 2; s.score = 2610; s.turn = 9; s.bells = 3;
      s.oil = 28; s.fatigue = [2, 0, 1]; s.holdArmed = true; s.streak = 2;
      s.claimedYou = [14, 11, 0, 1]; s.claimedMara = [5, 9];
      s.maraStep = 2; s.found = {}; n = 0;
      TB.WORLD[2].sets[2].props.forEach(function (p) {
        if (p.diff && n < 14) { s.found[p.id] = true; n++; if (n === 14) s.lastFind = p; }
      });
      s.foundCount = n;
    }
    if (shot === 4) { // ropewalk, district nearly claimed
      s.district = 3; s.set = 0; s.score = 3345; s.turn = 12; s.bells = 3;
      s.oil = 52; s.fatigue = [0, 2, 2]; s.crewSplit = [3, 0]; s.streak = 9;
      s.claimedYou = [14, 11, 0, 1, 2]; s.claimedMara = [5, 9, 6];
      s.maraStep = 3; s.found = {}; n = 0;
      TB.WORLD[3].sets[0].props.forEach(function (p) {
        if (p.diff && n < 21) { s.found[p.id] = true; n++; if (n === 21) s.lastFind = p; }
      });
      s.foundCount = n;
    }
    return s;
  }
  TB.newGame = newGame;

  // A tap on a prop: real difference banks +25 (streak bonus while
  // racing Mara for this district); anything else is a wrong tap:
  // -150 and Mara advances one extra step, unless HOLD RESERVE is
  // armed, which cancels the advance exactly once.
  function tap(s, prop) {
    if (!prop) return "miss";
    if (prop.diff && !s.found[prop.id]) {
      s.found[prop.id] = true; s.foundCount++;
      const racing = TB.maraForecast(s.maraStep, s.bribeDelay)
        .some(function (f) { return f.district === s.district; });
      s.streak++;
      const gain = 25 + (racing ? Math.min(50, s.streak * 5) : 0);
      s.score += gain; s.lastFind = prop;
      s.message = "+" + gain + " — " + prop.diff.note;
      s.oil = Math.max(0, s.oil - 1);
      if (s.foundCount >= 30) advanceSet(s);
      return "found";
    }
    if (prop.diff && s.found[prop.id]) { s.message = "already ringed — no charge"; return "again"; }
    s.score -= 150; s.streak = 0;
    if (s.holdArmed) {
      s.holdArmed = false;
      s.message = "-150 wrong tap — HOLD RESERVE cancelled Mara's advance";
    } else {
      s.maraStep = Math.min(TB.MARA_PATH.length - 1, s.maraStep + 1);
      s.message = "-150 wrong tap — Mara advances 1 extra step";
    }
    s.wrongFlash = prop.id;
    return "wrong";
  }
  TB.tap = tap;

  function advanceSet(s) {
    if (s.set < 2) {
      s.set++; s.found = {}; s.foundCount = 0;
      s.message = "Set claimed — next twin pair in " + TB.WORLD[s.district].name;
    } else {
      s.claimedYou.push(s.district);
      const prize = s.crewSplit[0] >= 2 ? 1080 : 720;
      s.score += prize;
      s.message = TB.WORLD[s.district].name + " CLAIMED +" + prize + " — Mara cannot burn it now";
      s.district = (s.district + 1) % 18; s.set = 0; s.found = {}; s.foundCount = 0;
    }
    s.turn++; s.oil = Math.max(0, s.oil - 6);
  }
  TB.advanceSet = advanceSet;

  // The four priced options. None is free; each moves the race.
  function choose(s, i) {
    if (i === 0) { s.crewSplit = [2, 1]; s.fatigue[0]++; s.fatigue[1]++;
      s.message = "2 crews EAST (+1,080 race) — same crew twice running: half find rate, oil x2"; }
    if (i === 1) { s.crewSplit = [1, 2]; s.fatigue[2]++;
      s.message = "1 crew NORTH (+720 race) — Mara in 2 turns, one wrong tap hands it to her"; }
    if (i === 2) { const cost = 360 + 180 * s.bribeUses; s.score -= cost; s.bribeUses++;
      s.bribeDelay += 2; s.message = "BRIBE -" + cost + " — Mara delayed 2 turns (next bribe -" + (cost + 180) + ")"; }
    if (i === 3) { s.score -= 180; s.holdArmed = true;
      s.message = "HOLD RESERVE -180 — next wrong tap will not advance Mara; that crew finds nothing"; }
    s.turn++; s.oil = Math.max(0, s.oil - 4);
  }
  TB.choose = choose;

  // Bell toll: Mara claims the head of her forecast; its unsearched
  // finds burn at -25 each.
  function bell(s) {
    s.bells++;
    const f = TB.maraForecast(s.maraStep, s.bribeDelay)[0];
    if (f) {
      s.claimedMara.push(f.district); s.maraStep++;
      s.message = "BELL " + s.bells + " — Mara claims " + TB.WORLD[f.district].name + ", its last finds burn";
    }
  }
  TB.bell = bell;
})(typeof window !== "undefined" ? window : globalThis);
