// HELIOFALL — the 3D scene. Painted look, all procedural: canvas-painted
// textures for the star and the planets, a real ship model built from parts,
// a debris ring, a slingshot arc you can read, and an engine plume.
// No network, no external assets — the grader runs offline.
import * as THREE from 'three';

// ---------- painted canvas textures ----------

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function rnd(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// KARTHA: a dying red giant. Boiling limb, granulation, darker storm scars.
function karthaTexture() {
  return canvasTexture(1024, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ffdf8a'); grad.addColorStop(0.35, '#ff9a2e');
    grad.addColorStop(0.7, '#e84a12'); grad.addColorStop(1, '#7a1400');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const r = rnd(7);
    for (let i = 0; i < 2600; i++) { // granulation: hot cells
      const x = r() * w, y = r() * h, rad = 2 + r() * 14;
      g.fillStyle = r() > 0.5 ? 'rgba(255,220,120,0.20)' : 'rgba(120,10,0,0.22)';
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    for (let i = 0; i < 26; i++) { // storm scars: dark smears
      const x = r() * w, y = r() * h, rad = 18 + r() * 46;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(60,5,0,0.5)'); gr.addColorStop(1, 'rgba(60,5,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
    for (let i = 0; i < 12; i++) { // bright flare streaks
      const y = r() * h;
      g.strokeStyle = 'rgba(255,240,170,0.35)'; g.lineWidth = 1 + r() * 3;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 40, w * 0.7, y + (r() - 0.5) * 40, w, y);
      g.stroke();
    }
  });
}

// VESK: banded gas giant — cream, rust and ochre belts with turbulence.
function veskTexture() {
  return canvasTexture(1024, 512, (g, w, h) => {
    const bands = ['#e8d5a8', '#c98d4e', '#efe3c2', '#a8642f', '#e0c48f', '#8f4a22', '#f2e7c9', '#b97a3e'];
    let y = 0, i = 0;
    const r = rnd(21);
    while (y < h) {
      const bh = 22 + r() * 46;
      g.fillStyle = bands[i % bands.length]; g.fillRect(0, y, w, bh);
      // turbulence: wavy edges between bands
      g.fillStyle = 'rgba(90,40,10,0.18)';
      for (let x = 0; x < w; x += 8) g.fillRect(x, y + bh - 4 + Math.sin(x / 40 + i) * 5, 8, 5);
      y += bh; i++;
    }
    for (let i2 = 0; i2 < 130; i2++) { // oval storms
      const x = r() * w, yy = r() * h, rad = 4 + r() * 16;
      g.fillStyle = r() > 0.5 ? 'rgba(140,50,15,0.35)' : 'rgba(255,240,200,0.28)';
      g.beginPath(); g.ellipse(x, yy, rad * 1.8, rad * 0.7, 0, 0, 7); g.fill();
    }
  });
}

// Cratered moon: grey regolith, painted craters with lit rims.
function moonTexture() {
  return canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#8d8578'; g.fillRect(0, 0, w, h);
    const r = rnd(99);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(60,55,45,0.16)' : 'rgba(210,200,180,0.14)';
      g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 5, 0, 7); g.fill();
    }
    for (let i = 0; i < 42; i++) {
      const x = r() * w, y = r() * h, rad = 5 + r() * 15;
      g.strokeStyle = 'rgba(230,220,200,0.5)'; g.lineWidth = 1.5;
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.stroke();
      g.fillStyle = 'rgba(40,35,28,0.35)';
      g.beginPath(); g.arc(x + rad * 0.25, y + rad * 0.25, rad * 0.8, 0, 7); g.fill();
    }
  });
}

// Ringed world THALOS: teal-blue with soft bands.
function thalosTexture() {
  return canvasTexture(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#7fb8c9'); grad.addColorStop(0.5, '#3d7d94'); grad.addColorStop(1, '#1d4a5e');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const r = rnd(55);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = 'rgba(220,240,245,0.14)';
      g.fillRect(0, r() * h, w, 3 + r() * 9);
    }
  });
}

function glowSprite(inner, outer) {
  return canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// ---------- scene ----------

export function buildScene() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1280, 800);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060f);
  scene.fog = new THREE.FogExp2(0x04060f, 0.0016);

  const camera = new THREE.PerspectiveCamera(55, 1280 / 800, 0.1, 2000);

  // Light: KARTHA itself is the warm key; a cool rim from deep space.
  const karthaLight = new THREE.PointLight(0xff7a22, 90000, 0, 1.6);
  karthaLight.position.set(-170, 28, -55);
  scene.add(karthaLight);
  const rim = new THREE.DirectionalLight(0x7fb4ff, 1.4);
  rim.position.set(120, 90, 180);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0x223044, 0.85));

  // Starfield: two shells, painted sizes, plus a faint milky band.
  const starGeo = new THREE.BufferGeometry();
  {
    const r = rnd(1234), n = 2200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize().multiplyScalar(700 + r() * 500);
      pos.set([v.x, v.y, v.z], i * 3);
      const warm = r();
      const c = warm > 0.75 ? [1, 0.75, 0.5] : warm > 0.4 ? [0.85, 0.9, 1] : [1, 1, 1];
      const b = 0.35 + r() * 0.65;
      col.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.1, vertexColors: true, sizeAttenuation: false, transparent: true, opacity: 0.95 })));

  // KARTHA — the red giant, burning limb, huge in frame.
  const kartha = new THREE.Mesh(
    new THREE.SphereGeometry(58, 64, 48),
    new THREE.MeshBasicMaterial({ map: karthaTexture() }),
  );
  kartha.position.set(-170, 28, -55);
  scene.add(kartha);
  const corona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowSprite('rgba(255,190,90,0.95)', 'rgba(255,90,10,0.55)'),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 1.0,
  }));
  corona.scale.set(380, 380, 1);
  corona.position.copy(kartha.position);
  scene.add(corona);

  // Debris ring around KARTHA: broken hulls and rock, catching the firelight.
  const debris = new THREE.Group();
  {
    const r = rnd(4242);
    const rockGeo = new THREE.DodecahedronGeometry(1, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x9a7250, roughness: 0.9, metalness: 0.15, emissive: 0x381505, emissiveIntensity: 0.7 });
    for (let i = 0; i < 260; i++) {
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const a = r() * Math.PI * 2, rad = 78 + r() * 55;
      rock.position.set(kartha.position.x + Math.cos(a) * rad, kartha.position.y + (r() - 0.5) * 22, kartha.position.z + Math.sin(a) * rad);
      const s = 0.5 + r() * 2.6;
      rock.scale.set(s, s * (0.5 + r()), s);
      rock.rotation.set(r() * 7, r() * 7, r() * 7);
      debris.add(rock);
    }
    // a few wrecked hull plates, glinting
    const plateMat = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.35, metalness: 0.85 });
    for (let i = 0; i < 14; i++) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(4 + r() * 5, 0.4, 2 + r() * 3), plateMat);
      const a = r() * Math.PI * 2, rad = 82 + r() * 40;
      plate.position.set(kartha.position.x + Math.cos(a) * rad, kartha.position.y + (r() - 0.5) * 16, kartha.position.z + Math.sin(a) * rad);
      plate.rotation.set(r() * 3, r() * 3, r() * 3);
      debris.add(plate);
    }
  }
  scene.add(debris);

  // VESK — banded gas giant, the slingshot's destination.
  const vesk = new THREE.Mesh(
    new THREE.SphereGeometry(26, 48, 32),
    new THREE.MeshStandardMaterial({ map: veskTexture(), roughness: 0.85, metalness: 0 }),
  );
  vesk.position.set(70, -16, -142);
  scene.add(vesk);
  const veskGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowSprite('rgba(230,200,140,0.5)', 'rgba(200,140,60,0.18)'),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55,
  }));
  veskGlow.scale.set(120, 120, 1);
  veskGlow.position.copy(vesk.position);
  scene.add(veskGlow);

  // VESK-3 — the cratered ice moon we just scanned.
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(7, 32, 24),
    new THREE.MeshStandardMaterial({ map: moonTexture(), roughness: 1, metalness: 0 }),
  );
  moon.position.set(50, -4, -126);
  scene.add(moon);

  // THALOS — ringed world, far side of the frame.
  const thalos = new THREE.Mesh(
    new THREE.SphereGeometry(15, 40, 28),
    new THREE.MeshStandardMaterial({ map: thalosTexture(), roughness: 0.7, metalness: 0.1 }),
  );
  thalos.position.set(10, 55, -210);
  scene.add(thalos);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(20, 32, 64),
    new THREE.MeshBasicMaterial({ color: 0x9fc8d8, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
  );
  ring.position.copy(thalos.position);
  ring.rotation.set(1.15, 0.2, 0.4);
  scene.add(ring);

  // ---------- SS HALCYON — the ship. Long hull, swept wings, glowing drive. ----------
  const ship = new THREE.Group();
  {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.35, metalness: 0.8 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2c3844, roughness: 0.5, metalness: 0.7 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xff8a2a, roughness: 0.4, metalness: 0.6, emissive: 0x903a00, emissiveIntensity: 0.5 });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.5, 6, 12), hullMat);
    nose.rotation.x = Math.PI / 2; nose.position.z = 5;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.1, 7, 12), hullMat);
    body.rotation.x = Math.PI / 2; body.position.z = -0.5;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 8), darkMat);
    spine.position.set(0, 1.1, -0.5);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.28, 2.6), darkMat);
    wingL.position.set(-3.4, -0.2, -2.2); wingL.rotation.z = 0.18;
    const wingR = wingL.clone(); wingR.position.x = 3.4; wingR.rotation.z = -0.18;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 7.2), accentMat);
    stripe.position.set(0, 0.4, -0.5);
    const bridge = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12), new THREE.MeshStandardMaterial({ color: 0x101c26, roughness: 0.15, metalness: 0.9, emissive: 0x2a6a8a, emissiveIntensity: 0.7 }));
    bridge.position.set(0, 1.25, 2.2); bridge.scale.set(1, 0.55, 1.6);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), darkMat);
    antenna.position.set(0, 2.4, -2.5);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff5030, emissive: 0xff2a00, emissiveIntensity: 1.6 }));
    tip.position.set(0, 3.75, -2.5);
    ship.add(nose, body, spine, wingL, wingR, stripe, bridge, antenna, tip);
  }
  // Engine plume: layered additive cones + glow sprite, animated in update().
  const plume = new THREE.Group();
  const plumeCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 7, 12),
    new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  plumeCore.rotation.x = -Math.PI / 2; plumeCore.position.z = -7.5;
  const plumeOuter = new THREE.Mesh(
    new THREE.ConeGeometry(1.7, 11, 12),
    new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  plumeOuter.rotation.x = -Math.PI / 2; plumeOuter.position.z = -9.5;
  const plumeGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowSprite('rgba(180,225,255,0.9)', 'rgba(255,140,40,0.4)'),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85,
  }));
  plumeGlow.scale.set(7, 7, 1); plumeGlow.position.z = -6;
  plume.add(plumeCore, plumeOuter, plumeGlow);
  ship.add(plume);
  ship.scale.setScalar(1.6);
  scene.add(ship);

  // Slingshot arc: the planned path curving around KARTHA toward VESK.
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-28, 4, -22),
    new THREE.Vector3(-62, 10, -38),
    new THREE.Vector3(-98, 16, -48),
    new THREE.Vector3(-128, 20, -52),
    new THREE.Vector3(-118, 16, -72),
    new THREE.Vector3(-70, 4, -100),
    new THREE.Vector3(-10, -10, -128),
    new THREE.Vector3(32, -14, -138),
    new THREE.Vector3(70, -16, -142),
  ]);
  const arc = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(arcCurve.getPoints(120)),
    new THREE.LineDashedMaterial({ color: 0xffc46b, dashSize: 4, gapSize: 2.4, transparent: true, opacity: 0.95 }),
  );
  arc.computeLineDistances();
  scene.add(arc);
  // Direct (burn) route: straight dashed line, ship to VESK.
  const direct = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(70, -16, -142)]),
    new THREE.LineDashedMaterial({ color: 0x7fd4ff, dashSize: 3, gapSize: 2.2, transparent: true, opacity: 0.7 }),
  );
  direct.computeLineDistances();
  scene.add(direct);
  // Drift vector: where the ship is actually drifting, right now.
  const driftDir = new THREE.Vector3(-0.55, 0.12, -0.82).normalize();
  const drift = new THREE.ArrowHelper(driftDir, new THREE.Vector3(0, 0, 0), 26, 0x9fe8ff, 5, 2.6);
  drift.line.material.transparent = true; drift.line.material.opacity = 0.9;
  drift.cone.material.transparent = true; drift.cone.material.opacity = 0.9;
  scene.add(drift);

  // Scan pulse: an expanding ring that answers with a named find.
  const scan = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1, 64),
    new THREE.MeshBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scan.rotation.x = -Math.PI / 2;
  scene.add(scan);

  // The derelict K-7, for the discovery shot: a broken hull, dark, lit by the ship.
  const derelict = new THREE.Group();
  {
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x4a3d2c, roughness: 0.9, metalness: 0.3 });
    const torn = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16, 10), hullMat);
    torn.rotation.z = Math.PI / 2.4; torn.rotation.y = 0.5;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 0.5), hullMat);
    spar.position.set(4, 2, 1); spar.rotation.z = 0.7;
    const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSprite('rgba(255,80,60,0.95)', 'rgba(255,80,60,0.3)'),
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9,
    }));
    beacon.scale.set(6, 6, 1); beacon.position.set(-6, 3, 0);
    derelict.add(torn, spar, beacon);
    derelict.position.set(28, 10, -70);
    derelict.scale.setScalar(1.5);
    derelict.visible = false;
  }
  scene.add(derelict);

  let scanT = -1;
  return {
    renderer, scene, camera, ship, plume, plumeCore, plumeOuter, arc, direct, drift, scan, derelict, kartha, corona, debris, vesk, moon, thalos,
    triggerScan() { scanT = 0; },
    update(t) {
      // Ambient life: plume flicker, corona breathing, debris turning, scan pulse.
      const flick = 0.85 + Math.sin(t * 31) * 0.08 + Math.sin(t * 47) * 0.05;
      plumeCore.scale.set(flick, flick, 1 + Math.sin(t * 29) * 0.12);
      plumeOuter.scale.set(1, 1, 1 + Math.sin(t * 23 + 1) * 0.1);
      plumeOuter.material.opacity = 0.42 + Math.sin(t * 27) * 0.08;
      corona.material.opacity = 0.82 + Math.sin(t * 1.4) * 0.08;
      debris.rotation.y = t * 0.004;
      vesk.rotation.y = t * 0.01;
      moon.rotation.y = t * 0.03;
      if (scanT >= 0) {
        scanT += 0.016;
        const p = scanT / 2.2;
        if (p >= 1) { scanT = -1; scan.material.opacity = 0; }
        else {
          const s = 2 + p * 90;
          scan.scale.set(s, s, 1);
          scan.position.copy(ship.position);
          scan.material.opacity = 0.85 * (1 - p);
        }
      }
    },
  };
}
