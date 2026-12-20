/* THE FAR ROOM — the same twenty studies, refracted. */
(function () {

function hueSeed(id) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

const BASEHUE = {
  "Portfolio": 285,
  "Commerce": 32,
  "Client & Place": 168,
  "Research & Systems": 212,
};

function portalVars(s) {
  const h1 = ((BASEHUE[s.cat] || 285) + hueSeed(s.id)) % 360;
  const h2 = (h1 + 97) % 360;
  const h3 = (h1 + 214) % 360;
  return `--h1:${h1};--h2:${h2};--h3:${h3};--dur:${9 + (hueSeed(s.id) % 9)}s`;
}

function renderFar() {
  if (tripAbort) { tripAbort.abort(); tripAbort = null; }
  const tiles = studies.map((s, i) => `
    <a class="portal fadein" href="#/far/${s.id}" style="animation-delay:${Math.min(i * 60, 700)}ms;${portalVars(s)}">
      <span class="iris" aria-hidden="true"></span>
      <span class="pname">${esc(s.title)}</span>
      <span class="ptag">“${esc(s.tagline)}”</span>
    </a>`).join("");

  mount("far", `
  <main class="farroom">
    <div class="bloom b1" aria-hidden="true"></div>
    <div class="bloom b2" aria-hidden="true"></div>
    <div class="bloom b3" aria-hidden="true"></div>
    <header class="farhead fadein">
      <p class="far-kicker">THE FAR ROOM · DO NOT READ WITH YOUR EYES ONLY</p>
      <h1 class="warp">The archive, refracted.</h1>
      <p class="far-lede">Twenty case studies, one prism. Every fact stays exactly where the ledger
        put it. Only the light moves. Each portal is tuned to its case: the hue is drawn from the
        study's own name, the rhythm from its evidence. Step through one and the same report
        retells itself as color and pulse.</p>
      <p class="far-count">${studies.length} portals · ${studies.reduce((a, s) => a + s.evidence.length, 0)} frequencies · ${CATS.length} color families</p>
    </header>
    <section class="griddrift">${tiles}</section>
    <footer class="farfoot">Nothing here is new information. Everything here is new light.
      · <a href="#/library">back to the solid world</a></footer>
  </main>`);
}

let tripAbort = null;

function renderFarTrip(id) {
  const s = byId(id);
  const vars = portalVars(s);

  if (tripAbort) tripAbort.abort();
  tripAbort = new AbortController();

  mount("far", `
  <main class="farroom triproom" style="${vars}">
    <div class="tripfield" aria-hidden="true"></div>
    <div class="blindlight2" aria-hidden="true"></div>
    <div class="talebar">
      <a href="#/far">← All portals</a>
      <span>Portal ${pad(studies.indexOf(s) + 1)} · ${esc(s.cat)}</span>
      <a href="#/read/${s.id}">The sober version →</a>
    </div>
    <article class="trip">
      <section class="beat hero">
        <p class="far-kicker">THE VISION</p>
        <h1 class="gradient-word">${esc(s.title)}</h1>
        <p class="vision-line">“${esc(s.tagline)}”</p>
      </section>
      <section class="beat">
        <p class="far-kicker">THE SIGNAL</p>
        <p class="beat-body">${esc(s.problem)}</p>
      </section>
      <section class="beat">
        <p class="far-kicker">THE LOG · ${s.evidence.length} FREQUENCIES</p>
        <ol class="blog">${s.evidence.map(e =>
          `<li><span class="bdot" aria-hidden="true"></span>${esc(e)}</li>`).join("")}</ol>
      </section>
      <section class="beat">
        <p class="far-kicker">THE TURN</p>
        <p class="beat-body">${esc(s.thinking)}</p>
      </section>
      <section class="beat">
        <p class="far-kicker">THE RETURN</p>
        <p class="beat-body final">${esc(s.should)}</p>
      </section>
      <div class="triplinks">
        <a href="#/far">another portal</a>
        <a href="#/read/${s.id}">read the book</a>
        <a href="${esc(s.live)}" target="_blank" rel="noopener">the solid site ↗</a>
        <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">the repo ↗</a>
      </div>
    </article>
    <footer class="farfoot">The facts were filed elsewhere. This room is where they glow.
      · <a href="#/library">back to the solid world</a></footer>
  </main>`);

  const room = document.querySelector(".triproom");
  const field = document.querySelector(".tripfield");
  const onScroll = () => {
    if (!room) return;
    const p = Math.min(360, (window.scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) * 360);
    field.style.setProperty("--shift", p.toFixed(1) + "deg");
  };
  window.addEventListener("scroll", onScroll, { passive: true, signal: tripAbort.signal });
  onScroll();
}

window.renderFar = renderFar;
window.renderFarTrip = renderFarTrip;
})();
