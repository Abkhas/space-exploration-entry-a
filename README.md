# HELIOFALL — gravity-slingshot space salvage

**Bounty:** best-space-exploration-game-20261204-1200 ($175, free, top 50 paid).
**Ship:** SS HALCYON · **Day 3, 14:22** · Fuel 68/100 · Hull 71% · Salvage 1,240 ·
Sites 31/42 · Score 24,760 · Best 28,940.

## The game

Red giant **KARTHA is collapsing in 04:12**. Every route is fuel-vs-time: burn
fuel to go direct, or ride a planet's gravity well free but slow, skimming the
corona. Nine star systems, 42 salvage sites, 24 anomalies, 18 derelicts
boarded, 6 relics — outer systems are richer and closer to the fire.

- **Slingshot decision (live, priced):** `[1]` BURN 12 FUEL — direct to VESK,
  arrive now, hull safe · `[2]` RIDE THE WELL — 0 fuel, +40s, skim the corona,
  −3% hull.
- **Scan:** `Space` fires a pulse that answers with a named find and writes it
  to the ship's log. **Thrust:** `W A S D` — the plume and the drift vector
  show where you are really going.
- **The proof:** shot 3 is the Star Ledger — every system, every unit,
  sums exact. **The discovery:** shot 4 boards derelict K-7 and finds
  THE HELIO CHART.

## Play it

```
node serve.ts 8080
# open http://localhost:8080
# ?shot=cover | decision | ledger | discovery — the four judged framings,
# all on the one save state above.
```

## Files

- `main.ts` — the entrypoint: hands game/ + screenshots/ to the grader and
  writes dossier.json. Node-only; it never launches a browser.
- `game/index.html` — canvas + HUD.
- `game/src/state.js` — the save state and the star chart (one source of truth).
- `game/src/scene.js` — the 3D scene: KARTHA, VESK, THALOS, the moon, the
  debris ring, SS HALCYON, the slingshot arc.
- `game/src/hud.js` — the HUD panels and the Star Ledger.
- `game/src/shots.js` — the four shot framings.
- `game/src/main.js` — bootstrap, game loop, input.
- `game/vendor/three.module.min.js` + `three.core.min.js` — Three.js r187,
  vendored (offline grader).
- `screenshots/` — the four judged shots, live-canvas captures at 1280×800.
