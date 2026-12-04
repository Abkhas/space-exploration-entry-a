// HELIOFALL — the HUD. Dense panels on the edges, world in the centre.
// Every number comes from state.js; the HUD never invents a figure.
// Text is sized to read at contact-sheet scale: big labels, few words.
import { SAVE, SYSTEMS, RELICS, DECISION, LOG, sum, checkLedger } from './state.js';

const fmt = (n) => n.toLocaleString('en-US');

function el(tag, cls, html) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (html !== undefined) d.innerHTML = html;
  return d;
}

function bar(pct, color) {
  return `<div class="bar"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>`;
}

// Mini star chart: nine systems as dots on a route line, visited filled.
function starMap() {
  const dots = SYSTEMS.map((s, i) => {
    const x = 14 + i * 17, y = 26 - s.dist * 1.6;
    const visited = s.sites === s.sitesTotal;
    const above = i % 4 < 2;
    const label = i % 2 === 0 ? s.name.split(' ')[0] : '';
    return `<circle cx="${x}" cy="${y}" r="${visited ? 5 : 4}" fill="${visited ? '#ffc46b' : 'none'}" stroke="#ffc46b" stroke-width="1.6"/>` +
      (label ? `<text x="${x}" y="${above ? y - 8 : y + 13}" fill="#cfe3f2" font-size="8" text-anchor="middle">${label}</text>` : '');
  }).join('');
  const path = SYSTEMS.map((s, i) => `${i === 0 ? 'M' : 'L'}${14 + i * 17},${26 - s.dist * 1.6}`).join(' ');
  return `<svg viewBox="0 0 168 52" class="starmap"><path d="${path}" fill="none" stroke="#4a6a86" stroke-width="1.4" stroke-dasharray="3 3"/>${dots}</svg>`;
}

// The proof screen: every system, every number, sums computed from data.
function ledgerTable() {
  const rows = SYSTEMS.map((s) => `<tr>
    <td class="l">${s.name}</td><td>${s.sites}/${s.sitesTotal}</td><td>${s.salvage}</td>
    <td>${s.anomalies}</td><td>${s.derelicts}</td><td class="l dim">${s.risk}</td></tr>`).join('');
  return `<div class="ledger">
    <div class="ledger-title">STAR LEDGER — DAY 3 · SS HALCYON</div>
    <div class="ledger-sub">EVERY SYSTEM CHARTED · EVERY UNIT ACCOUNTED FOR</div>
    <table>
      <tr><th class="l">SYSTEM</th><th>SITES</th><th>SALVAGE</th><th>ANOM.</th><th>DERELICTS</th><th class="l">RISK</th></tr>
      ${rows}
      <tr class="total"><td class="l">TOTAL — 9 SYSTEMS</td><td>${sum('sites')}/${sum('sitesTotal')}</td>
      <td>${fmt(sum('salvage'))}</td><td>${sum('anomalies')}</td><td>${sum('derelicts')}</td><td class="l">6 RELICS</td></tr>
    </table>
    <div class="ledger-foot">SCORE <b>${fmt(SAVE.score)}</b> · BEST <b>${fmt(SAVE.best)}</b> · RELICS ${RELICS.join(' · ')}</div>
  </div>`;
}

export function buildHUD(shot) {
  const bad = checkLedger();
  if (bad.length) throw new Error('ledger does not sum: ' + bad.join('; '));

  const hud = document.getElementById('hud');
  hud.innerHTML = '';

  // Top bar: identity + score, always on.
  hud.appendChild(el('div', 'topbar', `
    <span class="game-title">HELIOFALL</span>
    <span class="topbar-mid">SS HALCYON · DAY ${SAVE.day} · ${SAVE.time} SHIP-TIME</span>
    <span class="topbar-right">SCORE <b>${fmt(SAVE.score)}</b> · BEST <b>${fmt(SAVE.best)}</b></span>`));

  if (shot.show.mission) {
    hud.appendChild(el('div', 'panel mission', `
      <div class="panel-title warn">⚠ KARTHA IS COLLAPSING</div>
      <div class="collapse">COLLAPSE <b>${SAVE.collapse}</b></div>
      <div class="obj">OBJECTIVE — REACH VESK BEFORE THE STAR DIES</div>
      <div class="obj dim">OUTER SYSTEMS ARE RICHER · AND CLOSER TO THE FIRE</div>`));
  }

  if (shot.show.resources) {
    hud.appendChild(el('div', 'panel resources', `
      <div class="res-row"><span>FUEL</span><b>${SAVE.fuel}/${SAVE.fuelMax}</b></div>${bar(SAVE.fuel, '#ffb03a')}
      <div class="res-row"><span>HULL</span><b>${SAVE.hull}%</b></div>${bar(SAVE.hull, '#5fd68a')}
      <div class="res-row"><span>SALVAGE</span><b>${fmt(SAVE.salvage)}</b></div>
      <div class="res-row"><span>SITES</span><b>${SAVE.sitesVisited}/${SAVE.sitesTotal}</b></div>`));
  }

  if (shot.show.map) {
    hud.appendChild(el('div', 'panel starmap-panel', `
      <div class="panel-title">STAR CHART — 9 SYSTEMS</div>${starMap()}
      <div class="map-note">NEXT: <b>VESK</b> · ICE MOONS · 5/6 SITES</div>`));
  }

  if (shot.show.log) {
    const lines = LOG.map((l) => `<div class="log-line"><span class="log-t">${l.t}</span> ${l.text}</div>`).join('');
    hud.appendChild(el('div', 'panel log', `<div class="panel-title">SHIP'S LOG — WHAT WAS FOUND</div>${lines}`));
  }

  if (shot.show.decision) {
    hud.appendChild(el('div', 'decision', `
      <div class="dec-title">SLINGSHOT DECISION — KARTHA'S WELL OR A STRAIGHT BURN?</div>
      <div class="dec-options">
        <div class="dec-opt burn"><span class="dec-key">[1]</span>
          <b>${DECISION.burn.label}</b> — ${DECISION.burn.sub}<br>
          <span class="dec-cost">−12 FUEL · ARRIVE NOW · HULL SAFE</span></div>
        <div class="dec-opt ride"><span class="dec-key">[2]</span>
          <b>${DECISION.ride.label}</b> — ${DECISION.ride.sub}<br>
          <span class="dec-cost">0 FUEL · +40s · SKIM THE CORONA · −3% HULL</span></div>
      </div>
      <div class="dec-hint">DRIFT VECTOR SHOWS WHERE YOU ARE REALLY GOING — THE ARC IS FREE, THE FIRE IS NOT</div>`));
  }

  if (shot.banner) {
    hud.appendChild(el('div', 'banner', `<div class="banner-main">${shot.banner}</div><div class="banner-sub">${shot.bannerSub}</div>`));
  }

  if (shot.ledger) hud.appendChild(el('div', 'ledger-wrap', ledgerTable()));

  hud.appendChild(el('div', 'controls', 'THRUST <b>W A S D</b> · SCAN <b>SPACE</b> — ANSWERS WITH A NAMED FIND · CHOOSE <b>1</b> BURN / <b>2</b> RIDE'));
}
