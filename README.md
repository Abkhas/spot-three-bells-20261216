# THREE BELLS BEFORE MARA

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/spot-three-bells-20261216/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/spot-three-bells-20261216/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261216-0400)

Spot-the-difference as a positional race. You command **3 lantern
crews** across **18 painted harbour districts** — bell foundry, fish
market, lighthouse point, ropewalk and 14 more, each its own isometric
diorama and palette. Every district holds 3 twin sets; a set fully
searched locks, a district fully searched is **claimed** and Mara
Vane can never burn it.

**Scale, validator-recounted:** 18 districts × 90 = **1,620
differences** (54 sets × 30) against **810 lookalike decoys**, sorted
into **36 signature classes** (2 per district, 45 each, taxonomy
ledger on the sheet sums to 1,620), **108 proven** differences carrying
a typed evidence-log entry. 18 painted district templates, procedural
sets dealt deterministically from seed — `node dev/validate.mjs`
recounts everything from the shipped data and fails loudly on any
mismatch, including re-simulating Mara's forecast turn by turn.

**The race is priced.** Mara's forecast is exact and printed on the
sheet (next district, arrival turns). Four numbered options, none
free: **1. EAST YARD +1,080** (2 crews, Mara here in 3 turns; lose and
the crews are stranded, oil spent, north burns), **2. NORTH YARD
+720** (1 crew, Mara there in 2; one wrong tap hands it to her),
**3. BRIBE MARA −360** (delays her forecast 2 turns, once per
district, +180 each reuse), **4. HOLD RESERVE −180** (cancels the next
wrong-tap advance, but that crew finds nothing). A wrong tap costs
**−150 and Mara advances one extra step** — blind pressing visibly
feeds her. Her claim burns a district's last 18 finds (−450). Crew
fatigue (same crew twice running = half find rate, oil ×2) and lantern
oil deplete on the sheet; streaks pay only inside a district you are
actively racing her for. Every find rings gold on both twins with a
+25 pop, and the LAST FIND card names the tell you just caught.

Play: open `game/index.html` in desktop Chrome (no network). Click a
difference on either twin; keys 1–4 take a priced option; B tolls a
bell. Source is split one job per file: `game/src/rng.js` (seeded
dealing), `data.js` (18 districts, set generation, Mara's path),
`scene.js` (isometric painter), `state.js` (race rules), `render.js`
(the sheet), `main.js` (input and bell clock).
