/* THE WORLD ENGINE — a persistent environmental simulation under the archive.
   Not looping wallpaper: entities carry schedules, behaviours, habitats and
   rarity; weather and light run on their own clock; events are scheduled,
   logged, and mostly missed by anyone reading. The visitor witnesses a
   fraction of it. Cultural fauna are original silhouettes, allusive on purpose. */
(function () {

if (window.WorldEngine) return;

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.body;
const EPOCH = Date.UTC(2026, 0, 1);            // settlement founding, real ms
const SCALE = 60;                              // 1 real second = 1 world minute
const DAY = 1440;                              // world minutes

/* ---------- seeded rng ---------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- state ---------- */
const W = {
  vw: innerWidth, vh: innerHeight,
  entities: [], props: [], raf: null, lastT: 0,
  visible: false, built: false,
  chronicle: [], lastVisit: null,
  active: {}, weather: { cur: "clear", until: 0 },
  wind: 0.35, aurora: false
};

function worldNow() { return (Date.now() - EPOCH) / 1000 * SCALE; }          // world minutes since founding
function dayNo() { return Math.floor(worldNow() / DAY) % 360 + 1; }  // settlement year, cyclically kept
function dayMin() { return worldNow() % DAY; }
function clockStr() {
  const m = Math.floor(dayMin());
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
function phase() {
  const h = dayMin() / 60;
  if (h < 5) return "night";
  if (h < 7.5) return "dawn";
  if (h < 17.5) return "day";
  if (h < 20) return "dusk";
  return "night";
}
function isNightish() { const p = phase(); return p === "night" || p === "dusk"; }

/* ---------- chronicle ---------- */
function log(text, opts = {}) {
  const e = { t: clockStr(), d: dayNo(), text, away: !!opts.away };
  W.chronicle.unshift(e);
  if (W.chronicle.length > 40) W.chronicle.pop();
  try { localStorage.setItem("world:chronicle", JSON.stringify(W.chronicle.slice(0, 40))); } catch (err) {}
  renderChronicle();
}

/* ---------- DOM ---------- */
function el(cls, html) {
  const d = document.createElement("div");
  d.className = cls;
  if (html != null) d.innerHTML = html;
  return d;
}

function build() {
  if (W.built) return;
  W.built = true;

  const r = el("world-root w-" + phase() + " w-weather-" + W.weather.cur);
  r.id = "world-root";
  r.innerHTML = `
    <div class="w-sky">
      <div class="w-stars" aria-hidden="true"></div>
      <svg class="w-constellations" aria-hidden="true"></svg>
      <div class="w-aurora" aria-hidden="true"></div>
    </div>
    <div class="w-layer w-celestial">
      <div class="w-sun" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="currentColor"/><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg></div>
      <div class="w-moon" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M26 6a15 15 0 1 0 8 21A16 16 0 0 1 26 6z" fill="currentColor"/><circle cx="14" cy="16" r="2.4" fill="var(--w-sky-b)" opacity=".35"/><circle cx="17" cy="24" r="1.6" fill="var(--w-sky-b)" opacity=".35"/></svg></div>
    </div>
    <div class="w-layer w-far"></div>
    <div class="w-layer w-mid"></div>
    <div class="w-layer w-near"></div>
    <div class="w-layer w-weatherlayer" aria-hidden="true"></div>`;
  root.appendChild(r);

  /* foreground overlay: a separate fixed root ABOVE the interface, so the
     world can cross into the reading room (fixed elements make stacking
     contexts; one root alone would trap the fg layer under #app) */
  const fr = el("world-front w-" + phase() + " w-weather-" + W.weather.cur);
  fr.id = "world-front";
  fr.innerHTML = `
    <div class="w-layer w-fg" aria-hidden="true"></div>
    <div class="w-status" role="button" tabindex="0" aria-label="Open the world chronicle">
      <span class="w-status-glyph"><svg viewBox="0 0 20 20" width="14" height="14"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10" cy="10" r="3" fill="currentColor"/></svg></span>
      <span class="w-status-time"></span>
      <span class="w-status-weather"></span>
    </div>
    <div class="w-chronicle" hidden>
      <header><span class="w-ch-title">The Settlement Chronicle</span>
        <button class="w-ch-close" aria-label="Close">✕</button></header>
      <p class="w-ch-away"></p>
      <ul></ul>
      <p class="w-ch-fine">The world keeps these records whether or not anyone reads them.</p>
    </div>`;
  root.appendChild(fr);

  W.rootEl = r;
  W.frontEl = fr;
  W.sky = r.querySelector(".w-sky");
  W.lay = {
    celestial: r.querySelector(".w-celestial"),
    far: r.querySelector(".w-far"),
    mid: r.querySelector(".w-mid"),
    near: r.querySelector(".w-near"),
    weather: r.querySelector(".w-weatherlayer"),
    fg: fr.querySelector(".w-fg")
  };
  W.statusEl = fr.querySelector(".w-status");
  W.chronEl = fr.querySelector(".w-chronicle");

  buildStars();
  buildConstellations();
  buildFar();
  buildMid();
  buildClouds();
  bindStatus();
  awayReport();

  addEventListener("resize", () => { W.vw = innerWidth; W.vh = innerHeight; });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(W.raf); W.raf = null; }
    else if (W.visible && !REDUCED) { W.lastT = performance.now(); W.raf = requestAnimationFrame(tick); }
  });
}

/* ---------- sky ---------- */
function buildStars() {
  const rng = mulberry32(Math.floor(Date.now() / 864e5)); // same sky each real day
  const box = W.sky.querySelector(".w-stars");
  let html = "";
  for (let i = 0; i < 90; i++) {
    html += `<i style="left:${(rng() * 100).toFixed(1)}%;top:${(rng() * 62).toFixed(1)}%;
      width:${(1 + rng() * 1.8).toFixed(1)}px;height:${(1 + rng() * 1.8).toFixed(1)}px;
      animation-delay:${(rng() * 4).toFixed(1)}s;animation-duration:${(2.5 + rng() * 3).toFixed(1)}s"></i>`;
  }
  box.innerHTML = html;
}

function buildConstellations() {
  const rng = mulberry32(dayNo() * 97);
  const svg = W.sky.querySelector(".w-constellations");
  let paths = "";
  for (let c = 0; c < 2; c++) {
    const bx = 8 + rng() * 70, by = 8 + rng() * 40;
    const pts = [];
    const n = 4 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) pts.push([bx + rng() * 16, by + rng() * 14]);
    paths += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none"/>
      ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.3"/>`).join("")}`;
  }
  svg.setAttribute("viewBox", "0 0 100 62");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML = paths;
}

/* ---------- far layer: ridge, city, ruins, isles, landmarks ---------- */
function buildFar() {
  const rng = mulberry32(dayNo() * 131);
  const w = 1440;
  let ridge = "0,120 ";
  for (let x = 0; x <= w; x += 60) ridge += `${x},${88 - rng() * 34} `;
  let city = "";
  for (let i = 0; i < 14; i++) {
    const bw = 26 + rng() * 44, bh = 26 + rng() * 66, bx = 160 + rng() * 1080, by = 120 - bh;
    let wins = "";
    const cols = Math.floor(bw / 12), rows = Math.floor(bh / 14);
    for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++)
      if (rng() < .55) wins += `<rect x="${bx + 5 + cx * 12}" y="${by + 5 + cy * 14}" width="4" height="6" class="w-win"/>`;
    city += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" class="w-block"/>${wins}`;
  }
  W.lay.far.innerHTML = `
  <svg class="w-far-svg" viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true">
    <g class="w-ruins">
      <path d="M60 120V64h8v56 M76 120V58h8v62 M92 120V66h8v54" stroke-width="5" stroke="currentColor" fill="none"/>
      <path d="M52 60h56" stroke-width="4" stroke="currentColor"/>
      <path d="M120 120V72 M136 120V64 M120 70h22" stroke-width="3.5" stroke="currentColor" fill="none" opacity=".7"/>
    </g>
    <g class="w-city">${city}</g>
    <g class="w-clocktower">
      <rect x="1180" y="42" width="26" height="78" stroke="currentColor" fill="none" stroke-width="2.5"/>
      <path d="M1180 42l13-12 13 12" fill="none" stroke="currentColor" stroke-width="2.5"/>
      <circle cx="1193" cy="66" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <path class="w-chand" d="M1193 66v-6" stroke="currentColor" stroke-width="1.4"/>
      <path d="M1193 66l4 3" stroke="currentColor" stroke-width="1.4"/>
    </g>
    <g class="w-lighthouse">
      <path d="M1330 120l6-46h12l6 46z" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <rect x="1338" y="64" width="12" height="8" fill="none" stroke="currentColor" stroke-width="1.8"/>
      <g class="w-beam"><path d="M1344 68L1290 44v18z" fill="currentColor" opacity=".5"/><path d="M1344 68l54-24v18z" fill="currentColor" opacity=".5"/></g>
    </g>
    <polygon class="w-ridge" points="${ridge}1440,120 1440,130 0,130"/>
  </svg>
  <div class="w-isles" aria-hidden="true">
    <svg class="w-isle w-isle-a" viewBox="0 0 120 70"><path d="M10 30h100l-16 26H26z" fill="currentColor"/><path d="M30 30V16 M30 16c-6-2-8-8-4-12 5 4 10 2 12 8 2-6 8-8 12-6-2 6-8 10-14 10" fill="none" stroke="currentColor" stroke-width="2.4"/><path class="w-fall" d="M84 34v26" stroke-width="2.5"/><circle cx="84" cy="62" r="3" fill="currentColor" opacity=".5"/></svg>
    <svg class="w-isle w-isle-b" viewBox="0 0 100 56"><path d="M8 26h84l-12 22H20z" fill="currentColor"/><path d="M50 26v-12l6 8-6 3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>
  </div>`;
}

/* ---------- mid layer: the village ---------- */
function buildMid() {
  const rng = mulberry32(dayNo() * 197);
  const w = 1440, ground = 130;
  let smoke = "";
  const houses = [];
  for (let i = 0; i < 6; i++) {
    const hx = 60 + i * 230 + rng() * 60, hw = 70 + rng() * 46, hh = 34 + rng() * 22;
    const hy = ground - hh;
    houses.push(`<g class="w-house"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <path d="M${hx - 6} ${hy}L${hx + hw / 2} ${hy - 26 - rng() * 10}L${hx + hw + 6} ${hy}" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <rect x="${hx + 8}" y="${hy + 12}" width="10" height="12" class="w-win"/>
      <rect x="${hx + hw - 20}" y="${hy + 12}" width="10" height="12" class="w-win"/>
      <rect x="${hx + hw / 2 - 7}" y="${ground - 20}" width="14" height="20" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <rect class="w-chim" x="${hx + hw - 16}" y="${hy - 30}" width="9" height="16" fill="currentColor"/></g>`);
    smoke += `<div class="w-smoke" style="left:${(hx + hw - 14) / w * 100}%;bottom:${((ground - hy + 26) / 260 * 100).toFixed(1)}%"><i></i><i></i><i></i></div>`;
  }
  W.lay.mid.innerHTML = `
  <div class="w-ground" aria-hidden="true">
    <svg class="w-ground-svg" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMax slice">
      <rect class="w-field" x="0" y="${ground}" width="1440" height="${260 - ground}"/>
      <path class="w-path" d="M0 ${ground + 26}C300 ${ground + 14} 700 ${ground + 34} 1440 ${ground + 22}" fill="none" stroke-width="7"/>
      ${houses.join("")}
      <g class="windmill" transform="translate(1050,0)">
        <path d="M36 ${ground}l6-64h10l6 64z" fill="none" stroke="currentColor" stroke-width="2.4"/>
        <g class="w-sails"><path d="M49 34l0-26 M49 34l22 13 M49 34l-22 13 M49 34l0 26" stroke="currentColor" stroke-width="3" fill="none"/></g>
        <circle cx="49" cy="34" r="3" fill="currentColor"/>
      </g>
      <g class="w-well" transform="translate(300,0)">
        <rect x="8" y="${ground - 18}" width="26" height="18" fill="none" stroke="currentColor" stroke-width="2"/>
        <path d="M8 ${ground - 18}L21 ${ground - 34}L34 ${ground - 18} M21 ${ground - 34}v-6" fill="none" stroke="currentColor" stroke-width="1.8"/>
      </g>
      <g class="w-tree" transform="translate(180,0)"><path d="M14 ${ground}v-24" stroke="currentColor" stroke-width="3"/><circle class="w-bough" cx="14" cy="${ground - 34}" r="16"/></g>
      <g class="w-tree" transform="translate(880,0)"><path d="M14 ${ground}v-22" stroke="currentColor" stroke-width="3"/><circle class="w-bough" cx="14" cy="${ground - 32}" r="13"/></g>
      <g class="w-tree" transform="translate(1350,0)"><path d="M14 ${ground}v-26" stroke="currentColor" stroke-width="3"/><circle class="w-bough" cx="14" cy="${ground - 38}" r="17"/></g>
    </svg>
    ${[200, 620, 1180].map(x => `<div class="w-lamp" style="left:${x / 1440 * 100}%"><svg viewBox="0 0 20 90" width="20" height="90"><path d="M10 90V16" stroke="currentColor" stroke-width="3"/><path d="M10 16l-6 0 6-8 6 8z" fill="currentColor"/><rect class="w-lampglass" x="6" y="18" width="8" height="10" rx="3"/></svg><i class="w-glow"></i></div>`).join("")}
    ${smoke}
  </div>`;
  W.groundEl = W.lay.mid.querySelector(".w-ground");
}

/* ---------- clouds ---------- */
function buildClouds() {
  for (let i = 0; i < 4; i++) spawn(DEFS.cloud, {
    layer: "sky", x: Math.random() * W.vw, y: 30 + Math.random() * 160, s: .7 + Math.random() * .9
  });
}

/* ---------- entity definitions ----------
   grammar: walker | flier | drifter | blinker | mechanic | celestial
   hours: [from,to) in world hours; rarity: chance per spawn roll; cool: real seconds */
const DEFS = {
  cloud: { svg: `<svg viewBox="0 0 90 34" width="90"><path d="M12 26a10 10 0 0 1 4-19 13 13 0 0 1 24-4 11 11 0 0 1 20 3 9 9 0 0 1 16 6 8 8 0 0 1-4 14z" fill="currentColor"/></svg>`, grammar: "drifter", windk: 6, dur: [3600, 5400] },

  finches: { name: "a loose congress of grass finches", layer: "near", hours: [6, 18], rarity: .16, cool: 240, dur: [50, 110],
    svg: `<svg viewBox="0 0 46 20" width="46"><g class="w-flap-a"><path d="M8 14c4-6 10-6 12 0 3-4 7-4 8 2l-6 2z" fill="currentColor"/></g><g class="w-flap-b"><path d="M30 8c3-5 8-5 9 0 2-3 6-2 6 2l-5 2z" fill="currentColor" opacity=".8"/></g></svg>`, grammar: "flier" },

  fox: { name: "the fox who owes the village nothing", layer: "near", hours: [18, 24], rarity: .1, cool: 900, dur: [40, 80],
    svg: `<svg viewBox="0 0 40 20" width="40"><path d="M4 18l3-8 7-3 8 1 5-6 2 7 6 3-2 6z" fill="currentColor"/><circle cx="29" cy="6" r="1.2" fill="var(--w-ground)"/></svg>`, grammar: "walker", speed: 26 },

  hedgehog: { name: "the hedgehog, on official business", layer: "near", hours: [21, 5], rarity: .14, cool: 700, dur: [40, 90],
    svg: `<svg viewBox="0 0 36 18" width="36"><path d="M6 16l6-9 14-1 6 5 2 5z" fill="currentColor"/><path d="M10 8l3 4 M15 6l3 5 M20 6l3 5 M25 7l3 4" stroke="var(--w-ground)" stroke-width="1.2"/></svg>`, grammar: "walker", speed: 12 },

  lightningMouse: { name: "a small bright rodent with a lightning tail — no one could catch it", layer: "near", hours: [17, 20], rarity: .07, cool: 1600, dur: [14, 22],
    svg: `<svg viewBox="0 0 34 20" width="34"><circle cx="13" cy="11" r="7" fill="currentColor"/><circle cx="10" cy="9" r="1.3" fill="var(--w-ground)"/><path d="M20 12l6-3-3 5 8-2-9 6z" fill="currentColor"/><path d="M25 8l3-6" stroke="currentColor" stroke-width="1.6" class="w-spark"/></svg>`, grammar: "walker", speed: 90 },

  clockworkSurveyor: { name: "the clockwork surveyor, walking the fence with a small flag", layer: "near", hours: [9, 16], rarity: .1, cool: 1100, dur: [60, 120],
    svg: `<svg viewBox="0 0 30 30" width="30"><circle cx="12" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 5v5l4 2" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 17v6 M12 19l-5 4 M12 19l5 4" stroke="currentColor" stroke-width="2"/><path d="M20 4v10" stroke="currentColor" stroke-width="1.6"/><path d="M20 4h6l-2 3 2 3h-6z" fill="currentColor"/></svg>`, grammar: "mechanic", speed: 14 },

  lamplighter: { name: "the lamplighter began her rounds", layer: "near", hours: [17.4, 19.4], rarity: .9, cool: 400, dur: [70, 110],
    svg: `<svg viewBox="0 0 30 42" width="30"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M12 12v18 M12 30l-6 10 M12 30l6 10" stroke="currentColor" stroke-width="2.4"/><path d="M20 8v10" stroke="currentColor" stroke-width="2"/><path class="w-handlamp" d="M20 18l4 6 4-6z" fill="currentColor"/></svg>`, grammar: "walker", speed: 18, event: true },

  wanderer: { name: "a cloaked stranger walked the lane, paused at the well, and moved on", layer: "near", hours: [0, 24], rarity: .04, cool: 3000, dur: [90, 140],
    svg: `<svg viewBox="0 0 30 40" width="30"><path d="M15 4c5 0 8 4 8 9 0 6 3 10 3 20l-22 0c0-10 3-14 3-20 0-5 3-9 8-9z" fill="currentColor"/><circle cx="15" cy="9" r="3" fill="var(--w-ground)"/></svg>`, grammar: "walker", speed: 10, event: true },

  pigeons: { name: "the rooftop pigeons took to the air at once", layer: "sky", hours: [7, 18], rarity: .12, cool: 300, dur: [20, 40],
    svg: `<svg viewBox="0 0 60 20" width="60"><g class="w-flap-a"><path d="M6 14c5-8 12-7 13 0 4-5 9-3 9 3l-8 3z" fill="currentColor"/></g><g class="w-flap-b"><path d="M34 9c4-6 9-5 10 0 2-3 5-2 5 2l-6 2z" fill="currentColor" opacity=".85"/></g></svg>`, grammar: "flier" },

  mailOwl: { name: "a mail owl crossed the rooftops with the evening letters", layer: "sky", hours: [17, 23], rarity: .5, cool: 500, dur: [30, 50],
    svg: `<svg viewBox="0 0 44 26" width="44"><g class="w-owl"><ellipse cx="20" cy="14" rx="9" ry="7" fill="currentColor"/><circle cx="16" cy="11" r="1.4" fill="var(--w-sky-b)"/><circle cx="23" cy="11" r="1.4" fill="var(--w-sky-b)"/><path class="w-flap-a" d="M12 12C4 8 2 12 4 16c4-1 6-2 8-4z" fill="currentColor"/></g><rect x="30" y="10" width="9" height="7" fill="none" stroke="currentColor" stroke-width="1.4" class="w-letter"/><path d="M30 10l4.5 4 4.5-4" fill="none" stroke="currentColor" stroke-width="1"/></svg>`, grammar: "flier", event: true },

  bats: { name: "bats stitched quick seams across the dusk", layer: "sky", hours: [19, 24], rarity: .18, cool: 260, dur: [24, 40],
    svg: `<svg viewBox="0 0 36 14" width="36"><path class="w-flap-a" d="M4 10C10 2 14 6 18 8 22 6 26 2 32 10c-4 2-5 1-7 0-2 2-4 3-7 0-2 2-5 3-7 0z" fill="currentColor"/></svg>`, grammar: "flier" },

  wingedHorse: { name: "a winged horse crossed the moon — the far ridge held its breath", layer: "sky", hours: [20, 4], rarity: .06, cool: 4200, dur: [60, 90],
    svg: `<svg viewBox="0 0 70 34" width="70"><path d="M14 26l4-9 10-4 12 2 8-2 4 6-3 7 3 6h-4l-3-5-16 1-3 4h-4l1-6z" fill="currentColor"/><g class="w-flap-a"><path d="M34 12c6-9 16-10 22-4-4 0-6 2-7 5-6-3-11-3-15-1z" fill="currentColor"/></g><path d="M12 24l-6-2" stroke="currentColor" stroke-width="2"/></svg>`, grammar: "flier", slow: true, event: true },

  capedGlider: { name: "something caped went over the city faster than the wind should allow", layer: "sky", hours: [21, 3], rarity: .07, cool: 3600, dur: [12, 16],
    svg: `<svg viewBox="0 0 44 20" width="44"><path class="w-flap-a" d="M4 14C12 4 30 2 40 8c-6 1-8 4-9 8-8-2-19-2-27-2z" fill="currentColor"/><path d="M30 4l4-4" stroke="currentColor" stroke-width="1.6"/></svg>`, grammar: "flier", event: true },

  balloon: { name: "a balloon drifted over with the day's errands", layer: "sky", hours: [8, 17], rarity: .09, cool: 900, dur: [110, 180],
    svg: `<svg viewBox="0 0 40 52" width="40"><ellipse cx="20" cy="16" rx="14" ry="16" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10 26l4 12h12l4-12 M14 38v6h12v-6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 0v4 M12 2l2 3 M28 2l-2 3" stroke="currentColor" stroke-width="1.4"/></svg>`, grammar: "drifter", windk: 2 },

  jet: { name: "a jet drew one long line over the ridge and was gone", layer: "sky", hours: [6, 22], rarity: .08, cool: 700, dur: [7, 9],
    svg: `<svg viewBox="0 0 70 10" width="70"><path d="M2 6h56l8-3-6 5 2 3-14-1z" fill="currentColor"/><path d="M2 6c14-2 30-3 44-3" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`, grammar: "flier", slow: false },

  dragonfly: { name: "a dragonfly inspected the lampposts and filed no report", layer: "fg", hours: [10, 17], rarity: .12, cool: 300, dur: [30, 60],
    svg: `<svg viewBox="0 0 44 16" width="44"><path d="M6 12l32-2" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="12" r="3" fill="currentColor"/><g class="w-flap-a"><path d="M22 10l10-8 M26 10l12-4" stroke="currentColor" stroke-width="1.2" opacity=".8"/></g></svg>`, grammar: "flier", fg: true },

  butterfly: { name: "a butterfly landed on the reading room and left before it was thanked", layer: "fg", hours: [8, 17], rarity: .14, cool: 240, dur: [36, 70],
    svg: `<svg viewBox="0 0 30 24" width="30"><g class="w-flap-a"><path d="M15 12C8 2 0 4 2 12c1 6 8 6 13 2z" fill="currentColor" opacity=".9"/><path d="M15 12C22 2 30 4 28 12c-1 6-8 6-13 2z" fill="currentColor" opacity=".7"/></g><path d="M15 6v14" stroke="currentColor" stroke-width="1.6"/></svg>`, grammar: "flier", fg: true },

  fallingLeaf: { name: "the wind took a few leaves off the bough", layer: "fg", hours: [0, 24], rarity: .2, cool: 120, dur: [14, 24],
    svg: `<svg viewBox="0 0 18 14" width="18"><path d="M3 10C6 2 14 0 16 4c-2 6-8 10-13 6z" fill="currentColor"/><path d="M5 8C9 6 12 4 15 4" stroke="var(--w-ground)" stroke-width=".8" fill="none"/></svg>`, grammar: "drifter", windk: 22, fg: true },

  paperPlane: { name: "a paper airplane crossed the reading room, unread", layer: "fg", hours: [0, 24], rarity: .05, cool: 1500, dur: [10, 14],
    svg: `<svg viewBox="0 0 44 16" width="44"><path d="M2 10L42 2 26 14l-6-5z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M20 9L42 2" stroke="currentColor" stroke-width="1"/></svg>`, grammar: "flier", fg: true },

  willOWisp: { name: "a will-o'-wisp burned politely over the field, then thought better of it", layer: "near", hours: [22, 4], rarity: .08, cool: 2000, dur: [40, 70],
    svg: `<svg viewBox="0 0 24 24" width="24"><circle class="w-wisp" cx="12" cy="12" r="5" fill="currentColor"/><circle class="w-wisp2" cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1"/></svg>`, grammar: "blinker", event: true },

  wandSparks: { name: "green sparks went up from behind the cottages; someone is practising", layer: "fg", hours: [20, 24], rarity: .06, cool: 1800, dur: [16, 26],
    svg: `<svg viewBox="0 0 30 30" width="30"><path d="M15 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor"/><path class="w-spark" d="M24 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" opacity=".8"/></svg>`, grammar: "blinker", fg: true },

  fireflies: { name: "the field lit its usual handful of lamps that nobody installed", layer: "near", hours: [20, 5], rarity: .5, cool: 300, dur: [90, 160],
    svg: `<svg viewBox="0 0 10 10" width="10"><circle class="w-wisp" cx="5" cy="5" r="2" fill="currentColor"/></svg>`, grammar: "blinker" },

  lantern: { name: "a paper lantern rose from the village and did not come back down", layer: "sky", hours: [18, 22], rarity: .07, cool: 2400, dur: [70, 100],
    svg: `<svg viewBox="0 0 20 30" width="20"><path d="M10 0v4 M4 10c0-4 12-4 12 0v8c0 4-12 4-12 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="10" cy="14" rx="6" ry="6" fill="currentColor" opacity=".35"/><path d="M6 26h8" stroke="currentColor" stroke-width="1.4"/></svg>`, grammar: "drifter", windk: 3, rise: true, event: true },

  cat: { name: "the archive cat walked the top of the world and approved of nothing", layer: "fg", hours: [0, 24], rarity: .1, cool: 800, dur: [60, 100],
    svg: `<svg viewBox="0 0 46 20" width="46"><path d="M6 18l1-8 5-4h12l6-4 2 5c6 1 8 5 8 9l-2 2z" fill="currentColor"/><path d="M24 2l2-2 1 3 M28 3l3-2 0 3" stroke="currentColor" stroke-width="1.4"/><circle cx="33" cy="7" r="1.2" fill="var(--w-ground)"/><path d="M40 12c3 0 4 2 3 4" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`, grammar: "walker", speed: 22, fg: true, event: true },

  zeppelin: { name: "the survey zeppelin passed, fin number half legible", layer: "far", hours: [9, 16], rarity: .05, cool: 3000, dur: [140, 200],
    svg: `<svg viewBox="0 0 110 40" width="110"><ellipse cx="50" cy="16" rx="42" ry="13" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 3v26 M30 6c-8 6-8 14 0 20 M70 6c8 6 8 14 0 20" fill="none" stroke="currentColor" stroke-width="1"/><rect x="40" y="30" width="20" height="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M92 10l14-4-6 10 4 8-14-6z" fill="currentColor"/></svg>`, grammar: "drifter", windk: 2, event: true },

  scarletTrain: { name: "the scarlet train went along the ridge without stopping", layer: "far", hours: [16.5, 19], rarity: .3, cool: 2000, dur: [16, 20],
    svg: `<svg viewBox="0 0 90 22" width="90"><rect x="4" y="6" width="30" height="10" fill="currentColor"/><path d="M4 6c8-4 22-4 30 0" fill="none" stroke="currentColor" stroke-width="2"/><rect x="38" y="8" width="22" height="8" fill="currentColor" opacity=".8"/><rect x="62" y="8" width="20" height="8" fill="currentColor" opacity=".65"/><circle cx="12" cy="18" r="3" fill="currentColor"/><circle cx="26" cy="18" r="3" fill="currentColor"/><circle cx="46" cy="18" r="3" fill="currentColor"/><circle cx="72" cy="18" r="3" fill="currentColor"/><path class="w-puff" d="M8 4c-2-3 2-4 0-6" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>`, grammar: "walker", speed: 220, event: true },

  greenFlare: { name: "a green flare rose over the city. nobody in the village mentioned it.", layer: "sky", hours: [0, 24], rarity: .015, cool: 9000, dur: [8, 10],
    svg: `<svg viewBox="0 0 16 60" width="16"><path d="M8 0c3 10 3 20 0 30s-3 20 0 30" stroke="currentColor" stroke-width="3" fill="none" opacity=".9"/><circle class="w-wisp" cx="8" cy="6" r="5" fill="currentColor"/></svg>`, grammar: "blinker", event: true },

  shootingStar: { name: null, layer: "sky", hours: [20, 5], rarity: .2, cool: 220, dur: [2, 3], silent: true,
    svg: `<svg viewBox="0 0 80 16" width="80"><path d="M2 12L70 4" stroke="currentColor" stroke-width="1.4" opacity=".7"/><path d="M62 4l10-2-7 6z" fill="currentColor"/></svg>`, grammar: "flier" }
};

/* rare chronicle-only occurrences — environmental storytelling without pixels */
const WHISPERS = [
  "the well rippled with no wind over it",
  "every lamp on the lane flickered once, in order",
  "the far tower's light blinked twice. it never does that",
  "the windmill turned backward for exactly one minute",
  "someone left bread on the fence; by noon it was gone",
  "the fox and the lamplighter crossed paths and neither looked at the other",
  "the clock tower counted an hour that the clocks did not agree with",
  "a letter with no address sat in the post box until the owl took it",
  "the floating isle drifted a hand-span lower than usual",
  "footprints by the well went in one direction only"
];

/* ---------- spawning & behaviour ---------- */
function spawn(def, opts = {}) {
  if (!W.built) return null;
  if (Object.keys(W.active).length > 30) return null;
  const layerName = opts.layer || def.layer || "sky";
  const layerEl = layerName === "sky" ? W.lay.celestial : W.lay[layerName] || W.lay.near;
  const d = el("w-entity w-g-" + def.grammar + (def.fg ? " w-isfg" : ""), def.svg);
  const id = "e" + Math.random().toString(36).slice(2, 8);
  d.dataset.id = id;

  const e = {
    id, def, el: d, layer: layerName,
    born: performance.now(),
    dur: (opts.dur || rand(def.dur || [40, 80])) * 1000,
    dir: opts.dir || (Math.random() < .5 ? 1 : -1),
    speed: (opts.speed || def.speed || 30) * (.8 + Math.random() * .4),
    x: opts.x != null ? opts.x : (def.grammar === "walker" ? (Math.random() < .5 ? -80 : W.vw + 80) : Math.random() * W.vw),
    y: opts.y != null ? opts.y : 0,
    s: opts.s || 1, phase: Math.random() * Math.PI * 2
  };

  if (def.grammar === "flier" || def.grammar === "drifter") {
    if (opts.y == null) {
      if (layerName === "sky") e.y = 24 + Math.random() * (W.vh * .42);
      else if (layerName === "fg") e.y = W.vh * .12 + Math.random() * W.vh * .5;
      else e.y = W.vh - 150 - Math.random() * 90;
    }
    if (def.rise) e.y = W.vh - 120;
  } else if (def.grammar === "walker") {
    e.y = layerName === "far" ? W.vh - 150 : W.vh - 40 - Math.random() * 26;
  } else if (def.grammar === "blinker") {
    e.y = layerName === "sky" ? W.vh * .18 + Math.random() * W.vh * .4 : W.vh - 90 - Math.random() * 80;
  }
  if (def.grammar === "walker" && def === DEFS.scarletTrain) e.y = W.vh - 165;

  layerEl.appendChild(d);
  W.active[id] = e;
  place(e);
  if (def.event && def.name) log(def.name);
  else if (def.name && Math.random() < .3) log(def.name);
  return e;
}

function place(e) {
  const flip = e.def.grammar === "walker" || e.def.grammar === "flier";
  e.el.style.transform =
    `translate3d(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px,0) scaleX(${flip && e.dir < 0 ? -e.s : e.s}) scaleY(${e.s})`;
}

function despawn(id) {
  const e = W.active[id];
  if (!e) return;
  e.el.classList.add("w-out");
  setTimeout(() => e.el.remove(), 1200);
  delete W.active[id];
}

function rand([a, b]) { return a + Math.random() * (b - a); }

function step(e, dt, t) {
  const d = e.def;
  const g = d.grammar;
  if (t - e.born > e.dur) { despawn(e.id); return; }

  if (g === "walker") {
    e.x += e.speed * e.dir * dt;
    if (e.x > W.vw + 90 || e.x < -90) { despawn(e.id); return; }
    e.y += Math.sin(t / 180 + e.phase) * (d === DEFS.scarletTrain ? 0 : .4);
    place(e);
  } else if (g === "flier") {
    const sp = e.speed * (d.slow ? .35 : 1);
    e.x += sp * e.dir * dt;
    e.y += Math.sin(t / 420 + e.phase) * .8 + (d === DEFS.bats ? Math.sin(t / 90) * 1.6 : 0);
    if (e.x > W.vw + 100 || e.x < -100) { despawn(e.id); return; }
    place(e);
  } else if (g === "drifter") {
    e.x += (W.wind * (d.windk || 4) + 3) * dt;
    if (d.rise) e.y -= 6 * dt;
    e.y += Math.sin(t / 900 + e.phase) * .3;
    if (e.x > W.vw + 120) { despawn(e.id); return; }
    place(e);
  } else if (g === "blinker") {
    e.x += Math.sin(t / 1400 + e.phase) * 4 * dt;
    place(e);
  }
}

/* ---------- weather ---------- */
const WEATHERS = [
  { key: "clear", w: .5, wind: .3, particles: 0 },
  { key: "breezy", w: .2, wind: .8, particles: 0 },
  { key: "overcast", w: .14, wind: .45, particles: 0 },
  { key: "rain", w: .1, wind: .6, particles: 46, kind: "rain" },
  { key: "snow", w: .04, wind: .25, particles: 30, kind: "snow" },
  { key: "embers", w: .02, wind: .5, particles: 14, kind: "embers" }
];

function pickWeather() {
  let r = Math.random();
  for (const w of WEATHERS) { if (r < w.w) return w; r -= w.w; }
  return WEATHERS[0];
}

function setWeather(w, minutes) {
  W.weather = { cur: w.key, until: worldNow() + minutes };
  W.wind = w.wind;
  WEATHERS.forEach(x => W.rootEl.classList.remove("w-weather-" + x.key));
  W.rootEl.classList.add("w-weather-" + w.key);
  buildParticles(w);
  if (w.key !== "clear") log(`the weather turned ${w.key === "embers" ? "to golden leaf-fall" : w.key}.`);
}

function buildParticles(w) {
  const layer = W.lay.weather;
  layer.innerHTML = "";
  if (!w.particles || REDUCED) return;
  let html = "";
  for (let i = 0; i < w.particles; i++) {
    html += `<i class="w-${w.kind}" style="left:${(Math.random() * 100).toFixed(1)}%;
      animation-delay:${(-Math.random() * 8).toFixed(1)}s;
      animation-duration:${(w.kind === "rain" ? .8 + Math.random() * .6 : 5 + Math.random() * 6).toFixed(1)}s"></i>`;
  }
  layer.innerHTML = html;
}

/* ---------- spawn scheduler ---------- */
let lastRoll = 0, lastWhisper = 0;

function scheduler(t) {
  const h = dayMin() / 60;

  /* weather machine */
  if (worldNow() > W.weather.until) {
    const w = pickWeather();
    setWeather(w, rand([90, 320]));
  }

  /* entity rolls, throttled to every 2 real seconds */
  if (t - lastRoll < 2000) return;
  lastRoll = t;
  for (const key of Object.keys(DEFS)) {
    const d = DEFS[key];
    if (key === "cloud" || !d.hours) continue;
    if (W.d[key] && t < W.d[key]) continue;
    const inHours = d.hours[0] < d.hours[1] ? (h >= d.hours[0] && h < d.hours[1])
      : (h >= d.hours[0] || h < d.hours[1]);
    if (!inHours) continue;
    W.d[key] = t + d.cool;
    if (Math.random() < d.rarity) spawn(d);
  }

  /* whispers: chronicle-only oddities */
  if (t - lastWhisper > 420 && Math.random() < .16) {
    lastWhisper = t;
    log(WHISPERS[Math.floor(Math.random() * WHISPERS.length)]);
  }

  /* rare night event: the aurora opens its green curtains */
  if (!W.aurora && isNightish() && Math.random() < .0035) {
    W.aurora = true;
    W.sky.classList.add("w-aurora-on");
    log("the sky opened its green curtains for a while.");
    setTimeout(() => { W.aurora = false; W.sky.classList.remove("w-aurora-on"); }, 45000);
  }
}

/* ---------- sky update ---------- */
function updateSky() {
  const p = phase();
  if (W.phase !== p) {
    [W.rootEl, W.frontEl].forEach(x => {
      if (W.phase) x.classList.remove("w-" + W.phase);
      x.classList.add("w-" + p);
    });
    W.phase = p;
  }
  const m = dayMin();
  const prog = (m - 360) / (1050 - 360);           // sun: 6:00 → 17:30
  const moonProg = ((m + 720) % DAY - 300) / (1050 - 300); // moon: night arc
  const arc = (f) => {
    if (f < 0 || f > 1) return null;
    return [W.vw * f, W.vh * .68 - Math.sin(f * Math.PI) * W.vh * .52];
  };
  const s = arc(prog), mo = arc(moonProg);
  const sun = W.lay.celestial.querySelector(".w-sun");
  const moon = W.lay.celestial.querySelector(".w-moon");
  if (s) { sun.style.display = ""; sun.style.transform = `translate3d(${s[0]}px,${s[1]}px,0)`; }
  else sun.style.display = "none";
  if (mo) { moon.style.display = ""; moon.style.transform = `translate3d(${mo[0]}px,${mo[1]}px,0)`; }
  else moon.style.display = "none";

  const mm = Math.floor(m);
  const chand = W.rootEl.querySelector(".w-chand");
  if (chand) chand.setAttribute("transform", `rotate(${mm / 60 * 360} 1193 66)`);

  const st = W.statusEl;
  if (st) {
    st.querySelector(".w-status-time").textContent = `Day ${dayNo()} · ${clockStr()}`;
    st.querySelector(".w-status-weather").textContent =
      { clear: "clear skies", breezy: "a lively breeze", overcast: "low cloud", rain: "rain on the lane", snow: "rare snow", embers: "golden leaf-fall" }[W.weather.cur] + (W.aurora ? " · aurora" : "");
  }
}

/* ---------- main loop ---------- */
function tick(t) {
  const dt = Math.min(.05, (t - W.lastT) / 1000);
  W.lastT = t;
  for (const id of Object.keys(W.active)) {
    const e = W.active[id];
    if (e) step(e, dt, t);
  }
  updateSky();
  scheduler(t);
  W.raf = requestAnimationFrame(tick);
}

/* ---------- route & lifecycle ---------- */
function checkRoute() {
  /* the living world shows in Swappypedia's reading room, behind The Far Room's
     prism, and during the opening sequence (html.intro-world); the Library and
     the other rooms are solid interiors */
  const h = location.hash;
  const isWiki = h.startsWith("#/wiki");
  const isFar = h.startsWith("#/far");
  const on = isWiki || isFar || document.documentElement.classList.contains("intro-world");
  document.documentElement.classList.toggle("far-world", isFar);
  W.visible = on;
  if (!W.built) { if (on) build(); else return; }
  [W.rootEl, W.frontEl].forEach(x => x.classList.toggle("w-hidden", !on));
  if (on && !W.raf && !document.hidden && !REDUCED) { W.lastT = performance.now(); W.raf = requestAnimationFrame(tick); }
  if (!on && W.raf) { cancelAnimationFrame(W.raf); W.raf = null; }
}

/* ---------- away report ---------- */
function awayReport() {
  try {
    W.lastVisit = Number(localStorage.getItem("world:lastVisit") || 0);
    const saved = JSON.parse(localStorage.getItem("world:chronicle") || "[]");
    if (Array.isArray(saved) && saved.length && !W.chronicle.length) W.chronicle = saved;
    localStorage.setItem("world:lastVisit", String(Date.now()));
  } catch (e) {}

  if (!W.lastVisit) { log("the settlement was founded; the ledgers begin here."); return; }
  const awayMin = (Date.now() - W.lastVisit) / 1000 * SCALE;
  if (awayMin < 240) return;
  const rng = mulberry32(Math.floor(W.lastVisit / 864e5));
  const n = Math.min(5, Math.max(2, Math.floor(awayMin / 600)));
  const picks = [];
  for (let i = 0; i < n; i++) {
    const defs = Object.values(DEFS).filter(d => d.name && d.event);
    const d = defs[Math.floor(rng() * defs.length)];
    const hh = Math.floor(rng() * 24);
    picks.push(`at ${String(hh).padStart(2, "0")}:${String(Math.floor(rng() * 60)).padStart(2, "0")} — ${d.name}`);
  }
  W.awayLines = [`while you were away (${Math.round(awayMin / 60)} h of world time):`, ...picks];
  W.chronicle.unshift({ away: true, text: W.awayLines.join(" ") });
}

/* ---------- chronicle UI ---------- */
function renderChronicle() {
  if (!W.built) return;
  const ul = W.chronEl.querySelector("ul");
  ul.innerHTML = W.chronicle.slice(0, 14).map(e => `
    <li class="${e.away ? "w-away" : ""}"><span>${e.away ? "—" : "Day " + e.d + ", " + e.t}</span>${esc(e.text)}</li>`).join("");
}

function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function bindStatus() {
  W.statusEl.addEventListener("click", openChronicle);
  W.statusEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openChronicle(); } });
  W.chronEl.querySelector(".w-ch-close").addEventListener("click", () => { W.chronEl.hidden = true; });
}

function openChronicle() {
  W.chronEl.hidden = !W.chronEl.hidden;
  renderChronicle();
  const away = W.chronEl.querySelector(".w-ch-away");
  away.textContent = W.awayLines ? W.awayLines[0] : "you did not leave long enough for the world to miss you.";
}

/* ---------- gust: the world touches the interface ---------- */
function gustLoop() {
  if (!REDUCED && Math.random() < .012) {
    document.documentElement.classList.add("w-gust");
    setTimeout(() => document.documentElement.classList.remove("w-gust"), 900);
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) spawn(DEFS.fallingLeaf, { layer: "fg" });
    if (Math.random() < .3) log("a gust ran down the lane and rattled the reading room.");
  }
  setTimeout(gustLoop, 9000);
}

/* ---------- public api ---------- */
W.wikiVisible = () => checkRoute();
W.openChronicle = openChronicle;
W.population = () => Object.keys(W.active).length + 22;
W.d = {};

addEventListener("hashchange", checkRoute);
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { checkRoute(); gustLoop(); slowLoop(); });
else { checkRoute(); gustLoop(); slowLoop(); }

/* low-frequency heartbeat: weather, schedules and expiry even without rAF
   (covers reduced-motion sessions and hidden tabs) */
function slowLoop() {
  setInterval(() => {
    if (!W.visible || !W.built) return;
    const t = performance.now();
    for (const id of Object.keys(W.active)) {
      const e = W.active[id];
      if (e && t - e.born > e.dur) despawn(id);
    }
    scheduler(t);
    updateSky();
  }, 2000);
}

window.WorldEngine = W;

})();
