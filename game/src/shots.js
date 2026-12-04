// HELIOFALL — shot presets. One consistent save state, four framings.
// The camera never moves between shots by accident: each shot is a fixed,
// named setup, so the contact sheet reads as one game in four moments.
import * as THREE from 'three';

// Ship sits near origin, nose toward VESK, diving past KARTHA's limb.
export const SHIP_POS = new THREE.Vector3(0, 2, 0);
export const SHIP_LOOK = new THREE.Vector3(60, -10, -120);

export const SHOTS = Object.freeze({
  cover: {
    label: 'COVER — dive past KARTHA',
    camera: new THREE.Vector3(28, 13, 54),
    lookAt: new THREE.Vector3(-35, 8, -55),
    fov: 62,
    shipPos: new THREE.Vector3(-14, 2, 6),
    shipLook: new THREE.Vector3(60, -10, -120),
    shipRotY: -0.55,
    show: { decision: true, log: true, map: true, resources: true, mission: true },
    banner: null,
    ledger: false,
    derelict: false,
    scanPulse: false,
    arcGlow: 1,
  },
  decision: {
    label: 'DECISION — the slingshot moment',
    camera: new THREE.Vector3(16, 8, 34),
    lookAt: new THREE.Vector3(-28, 10, -45),
    fov: 58,
    shipPos: new THREE.Vector3(-8, 2, 2),
    shipLook: new THREE.Vector3(60, -10, -120),
    shipRotY: -0.55,
    show: { decision: true, log: true, map: true, resources: true, mission: true },
    banner: null,
    ledger: false,
    derelict: false,
    scanPulse: true,
    arcGlow: 1.6,
  },
  ledger: {
    label: 'PROOF — the star ledger',
    camera: new THREE.Vector3(28, 13, 54),
    lookAt: new THREE.Vector3(-35, 8, -55),
    fov: 62,
    shipPos: new THREE.Vector3(-14, 2, 6),
    shipLook: new THREE.Vector3(60, -10, -120),
    shipRotY: -0.55,
    show: { decision: false, log: false, map: false, resources: true, mission: false },
    banner: null,
    ledger: true,
    derelict: false,
    scanPulse: false,
    arcGlow: 0.7,
  },
  discovery: {
    label: 'DISCOVERY — boarding the derelict',
    camera: new THREE.Vector3(46, 16, 0),
    lookAt: new THREE.Vector3(26, 8, -66),
    fov: 58,
    shipPos: new THREE.Vector3(4, 3, -52),
    shipLook: new THREE.Vector3(28, 10, -70),
    shipRotY: 0.25,
    show: { decision: false, log: true, map: false, resources: true, mission: true },
    banner: 'RELIC FOUND — THE HELIO CHART',
    bannerSub: 'DERELICT K-7 BOARDED · +250 SALVAGE · CHART COMPLETE 6/6',
    ledger: false,
    derelict: true,
    scanPulse: false,
    arcGlow: 0.7,
  },
});

export function shotNames() { return Object.keys(SHOTS); }
