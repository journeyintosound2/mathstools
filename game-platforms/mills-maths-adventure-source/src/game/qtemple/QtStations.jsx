import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { Q_STONES, Q_WALL, SANCTUM_PILLARS, SANCTUM_OBELISK } from "../../data/quotient/quotientLayout.js";
import {
  STATIONS, stationOf, stationIndex, FAMILY, medalFor, allBestsQ, stationOpenQ, fastTrackOpen, nextStationQ, readDivStats,
  factState, divKey, squareSummaryQ, dayNumber, readSettings, isActiveStation, sanctumOpenQ, sealDone,
} from "../../data/quotient/quotientTables.js";
import { SANCTUM, QT_HALL, DAIS } from "../../data/qtemple/qtempleWorld.js";
import { useQuotientUI } from "../quotient/quotientStore.js";
import { isAdminMode } from "../../data/adminMode.js";
import { QBox, QCyl, mat } from "./qtKit.jsx";
import { qtMat, getQtTextures } from "./qtMaterials.js";

/**
 * THE QUOTIENT TEMPLE'S STATIONS IN THE WORLD (2026-12-13):
 *   • the nineteen carved stones (fifteen stations + four trials) — each crown
 *     gem shows locked / open / fast track / 🥉🥈🥇, and the NEXT station's gem
 *     floats under a slow golden ring so it can be spotted down a corridor
 *   • the QUOTIENT WALL at the foot of the Grand Descent (the 144-cell square,
 *     repainted as facts become fluent)
 *   • the great ÷ door's two bronze leaves (they swing open when the Sanctum
 *     does) + fifteen sockets in an arch lit by the station medals
 *   • the Sanctum of Trials' columns and its floating golden ÷
 *   • a slow glow round the Quotient Seal until its lesson is learnt
 */

const FONT = '"MMA Rounded", "Baloo 2", system-ui, sans-serif';
const GEM = { locked: "#7a6a58", open: "#b98cff", fast: "#ffd166", bronze: "#cd7f32", silver: "#dfe6ee", gold: "#ffcc33" };

function canvas(w, h, draw) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { cv, tex: t };
}
function carve(g, text, x, y, size, { color = "#3a2410", weight = 900 } = {}) {
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "rgba(255, 244, 214, 0.7)";
  g.fillText(text, x + 2, y + 3);
  g.fillStyle = color;
  g.fillText(text, x, y);
}

const faces = new Map();
function stoneFace(key) {
  if (faces.has(key)) return faces.get(key);
  const st = stationOf(key);
  const fam = FAMILY[st.family];
  const trial = st.kind === "trial";
  const tall = st.kind !== "table";
  const out = canvas(256, tall ? 448 : 384, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, trial ? "#efe1fb" : st.kind === "grand" ? "#ffe9a8" : "#f1e6cf");
    grd.addColorStop(1, trial ? "#c9a7e6" : st.kind === "grand" ? "#e3b552" : "#cdbb98");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${80 + (i % 7) * 10}, ${60 + (i % 5) * 8}, 40, ${0.04 + (i % 3) * 0.03})`;
      g.fillRect((i * 97) % w, (i * 57 + (i % 11) * 13) % h, 2, 2);
    }
    g.strokeStyle = fam.color;
    g.lineWidth = 10;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = "rgba(60, 36, 14, 0.45)";
    g.lineWidth = 3;
    g.strokeRect(26, 26, w - 52, h - 52);
    if (trial) {
      carve(g, "TRIAL", w / 2, 60, 34, { color: fam.color });
      carve(g, st.icon, w / 2, h * 0.36, 92, { color: "#4a1f6b" });
      const words = st.name.toUpperCase().split(" ");
      words.forEach((wd, i) => carve(g, wd, w / 2, h * 0.62 + i * 44, 38, { weight: 800 }));
    } else if (st.kind === "table") {
      carve(g, `${stationIndex(key) + 1}`, w / 2, 58, 34, { color: fam.color });
      carve(g, `÷${st.table}`, w / 2, h * 0.47, st.table >= 10 ? 100 : 122);
      carve(g, `DIVIDE BY ${st.table}`, w / 2, h * 0.8, 30, { weight: 800 });
    } else {
      carve(g, `${stationIndex(key) + 1}`, w / 2, 58, 34, { color: fam.color });
      carve(g, fam.icon, w / 2, h * 0.34, 70);
      carve(g, st.kind === "grand" ? "GRAND" : "MIX", w / 2, h * 0.55, 66);
      carve(g, st.kind === "grand" ? "EVERY ÷ FACT" : st.newTables.map((t) => `÷${t}`).join(" "), w / 2, h * 0.74, st.kind === "grand" ? 30 : 36, { weight: 800 });
    }
  });
  faces.set(key, out);
  return out;
}

function useStoneStates() {
  const version = useQuotientUI((s) => s.version);
  return useMemo(() => {
    const settings = readSettings();
    const bests = allBestsQ();
    const admin = isAdminMode();
    const nxt = sealDone() || admin ? nextStationQ({ bests, admin, settings }) : null;
    const out = {};
    for (const t of Q_STONES) {
      const st = stationOf(t.key);
      const active = isActiveStation(t.key, settings);
      const m = medalFor(st, bests[t.key] || 0, settings);
      const open = active && stationOpenQ(t.key, { bests, admin, settings });
      const fast = active && !open && fastTrackOpen(t.key, { bests, admin, settings });
      out[t.key] = { gem: m ? m.id : open ? "open" : fast ? "fast" : "locked", next: Boolean(nxt && nxt.key === t.key), open: open || fast, active };
    }
    return out;
  }, [version]);
}

function Stone({ stone, state }) {
  const st = stationOf(stone.key);
  const tall = Boolean(stone.tall);
  const [x, z] = stone.position;
  const y = stone.y;
  const face = stoneFace(stone.key);
  const gem = useRef();
  const ring = useRef();
  const W = tall ? 1.9 : 1.5, H = tall ? 3.3 : 2.4, D = tall ? 0.6 : 0.45, P = tall ? 0.5 : 0.4;
  const topY = P + H;
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (gem.current) {
      const lift = state.next ? 0.35 + Math.sin(t * 2.2) * 0.12 : state.gem === "locked" ? -0.35 : 0;
      gem.current.position.y = topY + (tall ? 1.15 : 0.95) + lift;
      gem.current.scale.setScalar(state.gem === "locked" ? 0.6 : 1);
      gem.current.rotation.y = t * (state.next ? 1.6 : 0.4);
    }
    if (ring.current) {
      ring.current.rotation.z = t * 0.8;
      ring.current.position.y = topY + (tall ? 1.95 : 1.75) + Math.sin(t * 2.2) * 0.12;
    }
  });
  const gemMat = useMemo(() => {
    const c = GEM[state.gem] || GEM.open;
    const glow = state.gem !== "locked";
    return new THREE.MeshStandardMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: glow ? 0.6 : 0.05, roughness: 0.25, metalness: ["gold", "silver", "bronze"].includes(state.gem) ? 0.6 : 0.1, flatShading: true });
  }, [state.gem]);
  const faceMat = useMemo(() => (face ? new THREE.MeshStandardMaterial({ map: face.tex, roughness: 0.9, color: state.open ? "#ffffff" : "#b8a890" }) : null), [face, state.open]);
  const body = st.kind === "trial" ? "#8a6aa8" : st.kind === "grand" ? "#e9c25a" : "#d9ccb0";
  if (!state.active) return null;
  return (
    <group position={[x, y, z]} rotation={[0, stone.rotationY, 0]}>
      <QBox p={[0, P / 2 - 0.15, 0]} s={[W + 0.55, P + 0.3, D + 0.5]} m="marble" tile={1.2} />
      <QBox p={[0, P + H / 2, 0]} s={[W, H, D]} m={qtMat(body, { rough: 0.8, metal: st.kind === "grand" ? 0.3 : 0 })} />
      {tall ? (
        <mesh position={[0, topY + 0.45, 0]} rotation={[0, Math.PI / 4, 0]} material={mat(st.kind === "grand" || st.kind === "trial" ? "gold" : "stone")} castShadow>
          <coneGeometry args={[W * 0.74, 0.9, 4]} />
        </mesh>
      ) : (
        <mesh position={[0, topY, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("stone")} castShadow>
          <cylinderGeometry args={[W / 2, W / 2, D, 20, 1, false, 0, Math.PI]} />
        </mesh>
      )}
      {faceMat && [1, -1].map((s) => (
        <mesh key={s} position={[0, P + H / 2, s * (D / 2 + 0.006)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={faceMat}>
          <planeGeometry args={[W * 0.9, H * 0.92]} />
        </mesh>
      ))}
      <mesh ref={gem} position={[0, topY + 0.95, 0]} material={gemMat} castShadow>
        <octahedronGeometry args={[tall ? 0.42 : 0.34, 0]} />
      </mesh>
      {state.next && (
        <mesh ref={ring} position={[0, topY + 1.75, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat("gold")}>
          <torusGeometry args={[0.62, 0.06, 8, 32]} />
        </mesh>
      )}
      {!state.open && (
        <group position={[0, P + 0.42, D / 2 + 0.14]}>
          <QBox p={[0, 0, 0]} s={[0.36, 0.3, 0.14]} m="iron" />
          <mesh position={[0, 0.2, 0]} material={mat("iron")}><torusGeometry args={[0.11, 0.035, 6, 14, Math.PI]} /></mesh>
        </group>
      )}
    </group>
  );
}

// ---------------------------------------------------------------------------
// The Quotient Wall: the division square, painted from the fact records.
// ---------------------------------------------------------------------------
const CELL = { fluent: "#ffcc33", learning: "#f3dfb2", missed: "#f29a84", unseen: "#5a3e5e" };
function paintSquare(g, w, h) {
  const settings = readSettings();
  const stats = readDivStats();
  const today = dayNumber();
  const sum = squareSummaryQ(stats, today, settings);
  g.fillStyle = "#2e1a38";
  g.fillRect(0, 0, w, h);
  const pad = 26, top = 92;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `900 46px ${FONT}`;
  g.fillStyle = "#ffd98a";
  g.fillText("QUOTIENT WALL", w / 2, 40);
  g.font = `800 24px ${FONT}`;
  g.fillStyle = "#e9d6f5";
  g.fillText(`${sum.fluent} of ${sum.total} division facts fluent`, w / 2, 74);
  const N = settings.range;
  const n = N + 1;
  const cs = Math.min((w - pad * 2) / n, (h - top - pad) / n);
  const x0 = (w - cs * n) / 2;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = x0 + c * cs, y = top + r * cs;
      let fill, text = "", col = "#2e1a38";
      if (r === 0 && c === 0) { fill = "#c99a1a"; text = "÷"; col = "#2e1a38"; }
      else if (r === 0) { fill = "#1d0f26"; text = String(c); col = "#ffd98a"; }
      else if (c === 0) { fill = "#1d0f26"; text = `÷${r}`; col = "#ffd98a"; }
      else {
        const fs = factState(stats[divKey(r * c, r)], today);
        fill = CELL[fs.state];
        if (fs.state !== "unseen") text = String(r * c);
        col = fs.state === "fluent" ? "#4a2d00" : "#2e1a38";
      }
      g.fillStyle = fill;
      g.fillRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
      if (text) {
        g.font = `800 ${Math.round(cs * (c === 0 && r > 0 ? 0.34 : 0.4))}px ${FONT}`;
        g.fillStyle = col;
        g.fillText(text, x + cs / 2, y + cs / 2 + 1);
      }
    }
  }
}
function QuotientWall() {
  const version = useQuotientUI((s) => s.version);
  const Wl = Q_WALL;
  const [x, z] = Wl.position;
  const y = QT_HALL;
  const sq = useMemo(() => canvas(640, 720, paintSquare), []);
  useEffect(() => {
    if (!sq) return;
    paintSquare(sq.cv.getContext("2d"), sq.cv.width, sq.cv.height);
    sq.tex.needsUpdate = true;
  }, [version, sq]);
  const panelMat = useMemo(() => (sq ? new THREE.MeshStandardMaterial({ map: sq.tex, emissive: new THREE.Color("#ffffff"), emissiveMap: sq.tex, emissiveIntensity: 0.32, roughness: 0.8 }) : null), [sq]);
  const ph = Wl.height - 0.5;
  const pw = ph * (640 / 720);
  return (
    <group position={[x, y, z]} rotation={[0, Wl.rotationY, 0]}>
      <QBox p={[0, 0.1, 0]} s={[Wl.width + 0.8, 0.6, Wl.thick + 0.8]} m="marble" tile={1.2} />
      <QBox p={[0, Wl.height / 2 + 0.3, 0]} s={[Wl.width, Wl.height, Wl.thick]} m="marbleWall" tile={1.5} />
      <QBox p={[0, Wl.height + 0.42, 0]} s={[Wl.width + 0.4, 0.3, Wl.thick + 0.3]} m="gold" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <QCyl p={[s * (Wl.width / 2 + 0.05), Wl.height / 2 + 0.3, Wl.thick / 2 + 0.1]} rt={0.22} rb={0.26} h={Wl.height} m="marblePale" seg={12} />
          <mesh position={[s * (Wl.width / 2 + 0.05), Wl.height + 0.8, Wl.thick / 2 + 0.1]} material={mat("gold")}><sphereGeometry args={[0.26, 14, 10]} /></mesh>
        </group>
      ))}
      {panelMat && (
        <mesh position={[0, 0.3 + Wl.height / 2, Wl.thick / 2 + 0.02]} material={panelMat}>
          <planeGeometry args={[pw, ph]} />
        </mesh>
      )}
    </group>
  );
}

// ---------------------------------------------------------------------------
// The great ÷ door: its two leaves (swing in when the Sanctum opens) + the sockets.
// ---------------------------------------------------------------------------
function SanctumLeaves({ states }) {
  const version = useQuotientUI((s) => s.version);
  const zWall = SANCTUM.doorZ;
  const y0 = DAIS.steps[DAIS.steps.length - 1];
  const open = useMemo(() => sanctumOpenQ({ admin: isAdminMode() }), [version]);
  const leaves = [useRef(), useRef()];
  const ang = useRef(open ? 1 : 0);
  const sealM = useMemo(() => {
    const t = getQtTextures().seal;
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: 0.4, roughness: 0.35, emissive: "#ffcf6a", emissiveMap: t, emissiveIntensity: 0.55 });
  }, []);
  useFrame((_, dt) => {
    const want = open ? 1 : 0;
    ang.current += (want - ang.current) * Math.min(1, dt * 1.2);
    leaves.forEach((r, i) => {
      if (r.current) r.current.rotation.y = (i === 0 ? -1 : 1) * ang.current * 1.45;
    });
  });
  const settings = readSettings();
  const list = STATIONS;
  const sockets = list.map((s, i) => {
    const a = Math.PI * (0.92 - (0.84 * i) / (list.length - 1));
    const st = states[s.key];
    const lit = st && ["gold", "silver", "bronze"].includes(st.gem);
    const col = !isActiveStation(s.key, settings) ? "#2a2018" : lit ? GEM[st.gem] : "#4a3820";
    return { k: s.key, x: Math.cos(a) * 8.3, y: y0 + 6 + Math.sin(a) * 8.3, col, lit };
  });
  return (
    <group>
      {/* Torchlight beyond the door (only seen when it opens). */}
      {[-1, 1].map((k, i) => (
        <group key={k} ref={leaves[i]} position={[-5.15 * k, y0, zWall + 0.25]}>
          <QBox p={[2.55 * k, 5.3, 0]} s={[5.1, 10.6, 0.4]} m="bronze" />
          {[2, 5, 8.6].map((yy) => [-1.6, 0, 1.6].map((xx) => (
            <QCyl key={`${yy}${xx}`} p={[2.55 * k + xx, yy, 0.25]} rt={0.14} h={0.16} m="gold" seg={8} rot={[Math.PI / 2, 0, 0]} />
          )))}
          {/* Half the great ÷ seal on each leaf: the left leaf (k = 1) carries
              the left half, the right leaf the right half. The half is chosen
              with thetaStart (not a mesh rotation) so the seal's picture stays
              upright — CircleGeometry's UVs follow its local axes. */}
          <mesh position={[5.15 * k, 6.2, 0.22]} material={sealM}>
            <circleGeometry args={[3.3, 32, k > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI]} />
          </mesh>
          {/* …and half of its gold rim. */}
          <mesh position={[5.15 * k, 6.2, 0.18]} rotation={[0, 0, k > 0 ? Math.PI / 2 : -Math.PI / 2]} material={mat("gold")}>
            <torusGeometry args={[3.35, 0.2, 8, 24, Math.PI]} />
          </mesh>
        </group>
      ))}
      {sockets.map((s) => (
        <group key={s.k} position={[s.x, s.y, zWall + 1.2]}>
          <QCyl p={[0, 0, -0.1]} rt={0.36} rb={0.36} h={0.2} m="gold" rot={[Math.PI / 2, 0, 0]} />
          <mesh position={[0, 0, 0.06]}>
            <sphereGeometry args={[0.24, 14, 10]} />
            <meshStandardMaterial color={s.col} metalness={0.5} roughness={0.3} emissive={s.lit ? s.col : "#000000"} emissiveIntensity={s.lit ? 0.7 : 0} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// The Sanctum of Trials: columns, an aisle, and the floating golden ÷.
// ---------------------------------------------------------------------------
function FloatingDivide() {
  const g = useRef();
  useFrame((s) => {
    if (!g.current) return;
    const t = s.clock.elapsedTime;
    g.current.rotation.y = t * 0.5;
    g.current.position.y = SANCTUM.floor + 4.6 + Math.sin(t * 1.3) * 0.25;
  });
  const glow = useMemo(() => qtMat("#ffd166", { metal: 0.7, rough: 0.25, emissive: "#ffb000", ei: 0.9 }), []);
  const [x, z] = SANCTUM_OBELISK.p;
  return (
    <group>
      <QCyl p={[x, SANCTUM.floor + 0.5, z]} rt={SANCTUM_OBELISK.r} rb={SANCTUM_OBELISK.r + 0.3} h={1} m="marble" seg={28} />
      <QCyl p={[x, SANCTUM.floor + 1.05, z]} rt={SANCTUM_OBELISK.r - 0.4} rb={SANCTUM_OBELISK.r - 0.3} h={0.1} m="gold" seg={28} />
      <group ref={g} position={[x, SANCTUM.floor + 4.6, z]}>
        <mesh material={glow}><boxGeometry args={[2.6, 0.38, 0.38]} /></mesh>
        <mesh position={[0, 0.85, 0]} material={glow}><sphereGeometry args={[0.36, 18, 12]} /></mesh>
        <mesh position={[0, -0.85, 0]} material={glow}><sphereGeometry args={[0.36, 18, 12]} /></mesh>
      </group>
      <pointLight position={[x, SANCTUM.floor + 5, z]} color="#ffc35a" intensity={14} distance={22} decay={2} />
    </group>
  );
}
function SanctumDressing() {
  const hgt = SANCTUM.ceil - SANCTUM.floor;
  return (
    <group>
      {SANCTUM_PILLARS.map(([x, z, r]) => (
        <group key={`${x}${z}`}>
          <QCyl p={[x, SANCTUM.floor + hgt / 2, z]} rt={r * 0.85} rb={r} h={hgt} m="marblePale" seg={18} />
          <QBox p={[x, SANCTUM.floor + 0.3, z]} s={[r * 2.6, 0.6, r * 2.6]} m="gold" />
          <QBox p={[x, SANCTUM.ceil - 0.5, z]} s={[r * 2.6, 1, r * 2.6]} m="gold" />
        </group>
      ))}
      {/* The aisle carpet from the door to the plinth. */}
      <mesh position={[0, SANCTUM.floor + 0.015, (SANCTUM.z1 + SANCTUM_OBELISK.p[1] + SANCTUM_OBELISK.r) / 2 + 1]} rotation={[-Math.PI / 2, 0, 0]} material={qtMat("#5a2a7a", { rough: 0.95 })}>
        <planeGeometry args={[4, SANCTUM.z1 - SANCTUM_OBELISK.p[1] - SANCTUM_OBELISK.r + 6]} />
      </mesh>
      <FloatingDivide />
    </group>
  );
}

/** A slow golden ring round the Quotient Seal until its lesson is learnt. */
function SealGlow() {
  const version = useQuotientUI((s) => s.version);
  const done = useMemo(() => sealDone(), [version]);
  const ring = useRef();
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd166", transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false }), []);
  useFrame((s) => {
    if (!ring.current) return;
    const t = s.clock.elapsedTime;
    m.opacity = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4));
    const k = 1 + 0.04 * Math.sin(t * 2.4);
    ring.current.scale.set(k, k, 1);
  });
  if (done) return null;
  return (
    <mesh ref={ring} position={[0, QT_HALL + 0.03, 4]} rotation={[-Math.PI / 2, 0, 0]} material={m} renderOrder={2}>
      <ringGeometry args={[9.1, 9.7, 64]} />
    </mesh>
  );
}

export default function QtStations() {
  const states = useStoneStates();
  return (
    <group>
      {Q_STONES.map((s) => <Stone key={s.key} stone={s} state={states[s.key]} />)}
      <QuotientWall />
      <SanctumLeaves states={states} />
      <SanctumDressing />
      <SealGlow />
    </group>
  );
}
