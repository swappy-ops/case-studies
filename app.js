/* The Archive Library — pick a book, choose how to read it. */
const app = document.getElementById("app");

const CATS = ["Portfolio", "Commerce", "Client & Place", "Research & Systems"];
const CATPALETTE = {
  "Portfolio":        ["#1b1815", "#3e3a45", "#46586b", "#6d3a34", "#a04e24", "#2f2f38"],
  "Commerce":         ["#a04e24", "#6d3a34", "#9a7b3f", "#7a6a53", "#8c4a2f", "#b0653a"],
  "Client & Place":   ["#5b6550", "#2f5d5a", "#46586b", "#7a6a53", "#3e4a3d", "#556b52"],
  "Research & Systems":["#46586b", "#1b1815", "#2f5d5a", "#3e3a45", "#54514f", "#39505e"],
};

const state = {
  view: "library",      // 'library' | 'read'
  bookId: null,
  mode: localStorage.getItem("lib:mode") || "bound",
  page: 0,              // spread index in bound mode
};

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad = n => String(n).padStart(2, "0");
const byId = id => studies.find(s => s.id === id);
const noOf = id => pad(studies.indexOf(byId(id)) + 1);

const words = s =>
  [s.problem, s.thinking, s.should].join(" ").split(/\s+/).length + s.evidence.join(" ").split(/\s+/).length;

function spineSize(s) {
  const ev = s.evidence.length;
  const w = words(s);
  const h = Math.max(168, Math.min(258, 168 + ev * 9 + (s.problem.length / 90)));
  const th = Math.max(34, Math.min(66, 34 + w / 26));
  return { h: Math.round(h), th: Math.round(th) };
}

function spineColor(s) {
  const pal = CATPALETTE[s.cat] || CATPALETTE["Portfolio"];
  const idx = studies.filter(x => x.cat === s.cat).indexOf(s);
  return pal[idx % pal.length];
}

function firstSentence(t) {
  const m = t.match(/^[^.]*\.(?:\s|$)/);
  return m ? m[0] : t.split(/(?<=\.)\s/)[0] || t;
}

const VIDEO_BASE = "https://swappy-ops.github.io/case-studies/";

/* ---------- the archive rail (shared across rooms) ---------- */
const ROOMTAB = [
  { id: "library", label: "The Library",     hash: "#/library" },
  { id: "tales",   label: "Night Tales",     hash: "#/tales" },
  { id: "far",     label: "The Far Room",    hash: "#/far" },
  { id: "desk",    label: "The Data Desk",   hash: "#/desk" },
  { id: "post",    label: "The Post Room",   hash: "#/post" },
  { id: "wiki",    label: "Swappypedia",     hash: "#/wiki" },
];

function topRail(active) {
  return `<div class="top">
    <span class="brand">Swapnil S. Karki <em>/ The Archive</em></span>
    <nav class="roomtabs" aria-label="Archive rooms">
      ${ROOMTAB.map(t => `<a href="${t.hash}" class="${t.id === active ? "on" : ""}" ${t.id === active ? 'aria-current="page"' : ""}>${t.label}</a>`).join("")}
    </nav>
    <span class="count">Archive 2026</span>
  </div>`;
}

let toastTimer = null;
function toast(msg) {
  document.querySelectorAll(".archtoast").forEach(t => t.remove());
  const t = document.createElement("div");
  t.className = "archtoast";
  t.textContent = msg;
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 3400);
}

/* ---------- routes ---------- */
function go(hash) { location.hash = hash; }

function mount(active, html) {
  app.innerHTML = topRail(active) + html;
}

function route() {
  const h = location.hash;
  let m;

  if ((m = h.match(/^#\/read\/([a-z0-9-]+)/i)) && byId(m[1])) {
    state.view = "read"; state.bookId = m[1]; state.page = 0;
    renderReader();
  } else if ((m = h.match(/^#\/tales\/([a-z0-9-]+)/i)) && byId(m[1])) {
    state.view = "tales"; renderOneTale(m[1]);
  } else if (h.startsWith("#/tales")) {
    state.view = "tales"; renderTales();
  } else if ((m = h.match(/^#\/far\/([a-z0-9-]+)/i)) && byId(m[1])) {
    state.view = "far"; renderFarTrip(m[1]);
  } else if (h.startsWith("#/far")) {
    state.view = "far"; renderFar();
  } else if (h.startsWith("#/desk")) {
    state.view = "desk"; renderDesk();
  } else if ((m = h.match(/^#\/post\/([a-z0-9-]+)/i)) && byId(m[1])) {
    state.view = "post"; renderMail(m[1]);
  } else if (h.startsWith("#/post")) {
    state.view = "post"; renderPost();
  } else if ((m = h.match(/^#\/wiki\/([a-z0-9-]+)/i)) && byId(m[1])) {
    state.view = "wiki"; renderArticle(m[1]);
  } else if (h.startsWith("#/wiki")) {
    state.view = "wiki"; renderWikiMain();
  } else {
    state.view = "library"; renderLibrary();
  }
  window.scrollTo(0, 0);
}

/* ============================================================
   LIBRARY — the bookshelf
   ============================================================ */
function renderLibrary() {
  const decisions = studies.reduce((a, s) => a + s.evidence.length, 0);
  const shelves = CATS.map(cat => {
    const books = studies.filter(s => s.cat === cat);
    return { cat, books };
  });

  mount("library", `
  <header class="libhead fadein">
    <div class="kicker">The Archive Library</div>
    <h1>Twenty case studies, bound as books.</h1>
    <p class="lede">Every study sits on its shelf as a volume: the problem it opened with, the
      thinking that shaped it, the <em>commit evidence</em> it left behind, and the verdict on
      what it should become. Pick a book from the shelf — then choose <em>how</em> to read it.</p>
    <div class="lib-meta">
      <span><b>${studies.length}</b> volumes</span>
      <span><b>${CATS.length}</b> shelves</span>
      <span><b>${decisions}</b> recorded decisions</span>
      <span><b>4</b> ways to read</span>
    </div>
    <div class="modeshint">
      <span><b>Bound</b> — page by page</span>
      <span><b>Scroll</b> — straight through</span>
      <span><b>Brief</b> — the skim</span>
      <span><b>Evidence</b> — the commit trail</span>
      <span><button class="linkish" id="librandom" style="all:unset;color:inherit;cursor:pointer;border-bottom:1px solid">let the librarian choose</button></span>
    </div>
  </header>

  <main class="shelves" id="shelves">
    ${shelves.map(({ cat, books }) => `
      <section class="shelfblock">
        <div class="shelfrow" data-cat="${esc(cat)}">
          ${books.map(s => bookSpine(s)).join("")}
          <div class="bookend" aria-hidden="true"></div>
        </div>
        <div class="shelfboard"></div>
        <div class="shelfplate">
          <span class="name">${esc(cat)}</span>
          <span class="rule"></span>
          <span class="n"><b>${pad(books.length)}</b> volumes · shelf ${pad(CATS.indexOf(cat) + 1)}</span>
        </div>
      </section>`).join("")}
  </main>

  <footer class="libfoot">
    <span>The library is built from live builds, real commit history and recorded user flows.</span>
    <span><a href="https://swappy-ops.github.io/case-studies/" target="_blank" rel="noopener">Original archive ↗</a></span>
  </footer>

  <div class="catalog" id="catalog" role="status">
    <span class="tag">Card catalog</span>
    <span class="txt">Run a finger along the spines — pull one out to open it.</span>
  </div>`);

  document.getElementById("librandom").addEventListener("click", () => {
    go("#/read/" + studies[Math.floor(Math.random() * studies.length)].id);
  });

  // hover captions + click to open
  const catalog = document.getElementById("catalog");
  document.getElementById("shelves").addEventListener("mouseover", e => {
    const b = e.target.closest(".book");
    if (!b) return;
    const s = byId(b.dataset.id);
    catalog.querySelector(".txt").textContent =
      `No. ${noOf(s.id)} — ${s.title} · ${s.tagline}`;
  });
  document.getElementById("shelves").addEventListener("mouseleave", resetCatalog);
  document.getElementById("shelves").addEventListener("click", e => {
    const b = e.target.closest(".book");
    if (b) go("#/read/" + b.dataset.id);
  });
}
function resetCatalog() {
  const c = document.querySelector("#catalog .txt");
  if (c) c.textContent = "Run a finger along the spines — pull one out to open it.";
}

function bookSpine(s) {
  const { h, th } = spineSize(s);
  const c = spineColor(s);
  return `<div class="book" data-id="${s.id}" title="${esc(s.title)}" role="button" tabindex="0"
    aria-label="Open ${esc(s.title)}"
    style="height:${h}px;width:${th}px;background:${c}">
    <span class="no">${noOf(s.id)}</span>
    <span class="bt">${esc(s.title)}</span>
    <span class="sk">${th >= 44 ? "S·K \u201826" : "S·K"}</span>
  </div>`;
}

/* ============================================================
   READER — the open book
   ============================================================ */
const CH = [
  { key: "problem", label: "Chapter I", name: "The Problem" },
  { key: "thinking", label: "Chapter II", name: "The Thinking" },
  { key: "evidence", label: "Chapter III", name: "The Evidence" },
  { key: "should", label: "Chapter IV", name: "What It Should Be" },
];

function evList(s, from, to, gi) {
  return `<ul class="ev">${s.evidence.slice(from, to).map((e, i) =>
    `<li><span class="ei">Decision ${pad(from + i + 1)}</span>${esc(e)}</li>`).join("")}</ul>`;
}

function buildPages(s) {
  const pages = [];
  // frontispiece + title page
  pages.push({ k: "Frontispiece", cls: "left front", html: `
    <p class="pg-kicker">Frontispiece</p>
    <div class="orn">·</div>
    <div class="fl">
      Classification <b>${esc(s.cat)} · Shelf ${pad(CATS.indexOf(s.cat) + 1)}</b>
      Volume <b>No. ${noOf(s.id)} of ${studies.length}</b>
      Published <b>${esc(s.year)}</b>
      Presswork <b>${esc(s.stack.join(", "))}</b>
      Recorded decisions <b>${s.evidence.length}</b>
    </div>
    <div class="finis">The Archive Library</div>` });

  pages.push({ k: "Title", cls: "right tp", html: `
    <p class="pg-kicker">Volume ${noOf(s.id)}</p>
    <h1>${esc(s.title)}</h1>
    <p class="tg">“${esc(s.tagline)}”</p>
    <div class="meta">${esc(s.cat)} · ${esc(s.year)}<br><b>${s.stack.join(" · ")}</b></div>
    <div class="finis">Swapnil S. Karki</div>` });

  pages.push({ k: "The Problem", cls: "left", html: `
    <p class="pg-kicker">Chapter I — The Problem</p>
    <p class="lead">${esc(s.problem)}</p>` });

  pages.push({ k: "The Thinking", cls: "right", html: `
    <p class="pg-kicker">Chapter II — The Thinking</p>
    <p class="lead">${esc(s.thinking)}</p>` });

  const per = 5;
  for (let i = 0; i < s.evidence.length; i += per) {
    const gi = Math.floor(i / per);
    const part = s.evidence.length > per ? ` (${["i","ii","iii","iv"][gi] || gi + 1})` : "";
    pages.push({ k: "The Evidence" + part, cls: i % (per * 2) === 0 ? "left" : "right", html: `
      <p class="pg-kicker">Chapter III — The Evidence${part}</p>
      ${evList(s, i, Math.min(i + per, s.evidence.length), gi)}` });
  }

  pages.push({ k: "What It Should Be", cls: "right", html: `
    <p class="pg-kicker">Chapter IV — What It Should Be</p>
    <p class="lead">${esc(s.should)}</p>` });

  pages.push({ k: "Colophon", cls: "right", html: `
    <p class="pg-kicker">Colophon</p>
    <p class="rune">·</p>
    <p>This volume was set from a live build, its real commit history and recorded user flows.
       The reading room keeps four ways in; the book itself keeps one story.</p>
    <div class="links">
      <a href="${esc(s.live)}" target="_blank" rel="noopener">Read the live site ↗</a>
      <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">Repository · swappy-ops/${esc(s.repo)}</a>
      <a href="${VIDEO_BASE}${esc(s.video)}" target="_blank" rel="noopener">Watch the recorded flow ↗</a>
    </div>
    <div class="finis">Finis</div>` });

  return pages;
}

/* side is positional; keep any extra classes (tp, front, ...) */
function normalizeSides(pages) {
  return pages.map((p, i) => {
    const extra = p.cls.split(/\s+/).filter(c => c !== "left" && c !== "right").join(" ");
    return { ...p, cls: `${i % 2 === 0 ? "left" : "right"} ${extra}`.trim() };
  });
}

function renderReader() {
  const s = byId(state.bookId);
  localStorage.setItem("lib:mode", state.mode);
  const pages = normalizeSides(buildPages(s));
  const spreads = Math.ceil(pages.length / 2);
  const sp = Math.min(state.page, spreads - 1);

  const modeBtn = m =>
    `<button data-mode="${m}" class="${state.mode === m ? "on" : ""}">${
      { bound: "Bound", scroll: "Scroll", brief: "Brief", evidence: "Evidence" }[m]}</button>`;

  let stage = "";
  if (state.mode === "bound") {
    const L = pages[sp * 2], R = pages[sp * 2 + 1];
    stage = `
      <div class="spread" id="spread">
        ${L ? `<div class="page ${L.cls} fadein"><div class="pg">${L.html}</div><span class="pgno">${sp * 2 + 1}</span></div>`
            : `<div class="page left blank fadein"><div class="finis">·</div></div>`}
        ${R ? `<div class="page ${R.cls} fadein"><div class="pg">${R.html}</div><span class="pgno">${sp * 2 + 2}</span></div>`
            : `<div class="page right blank fadein"><div class="finis">Finis</div></div>`}
      </div>
      <div class="turner">
        <button id="prev" ${sp === 0 ? "disabled" : ""}>‹ Back</button>
        <span class="ind">Leaf ${sp + 1} of ${spreads}</span>
        <button id="next" ${sp === spreads - 1 ? "disabled" : ""}>Turn ›</button>
      </div>`;
  } else if (state.mode === "scroll") {
    stage = `
      <div class="scrollbook fadein">
        <div class="cvr">
          <p class="pg-kicker">Volume ${noOf(s.id)} · ${esc(s.cat)}</p>
          <h1>${esc(s.title)}</h1>
          <p class="tg">“${esc(s.tagline)}”</p>
        </div>
        ${[CH[0], CH[1]].map(c => `
          <section class="chap">
            <p class="pg-kicker">${c.label} — ${c.name}</p>
            <p class="lead">${esc(s[c.key])}</p>
          </section>`).join("")}
        <section class="chap">
          <p class="pg-kicker">Chapter III — The Evidence · ${s.evidence.length} recorded decisions</p>
          ${evList(s, 0, s.evidence.length, 0)}
        </section>
        ${CH[3] ? `
          <section class="chap">
            <p class="pg-kicker">${CH[3].label} — ${CH[3].name}</p>
            <p class="lead">${esc(s[CH[3].key])}</p>
          </section>` : ""}
        <div class="links">
          <a href="${esc(s.live)}" target="_blank" rel="noopener">Live site ↗</a>
          <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">Repository ↗</a>
          <a href="${VIDEO_BASE}${esc(s.video)}" target="_blank" rel="noopener">Recorded flow ↗</a>
        </div>
      </div>`;
  } else if (state.mode === "brief") {
    stage = `
      <div class="brief fadein">
        <p class="pg-kicker">Reading brief · Volume ${noOf(s.id)}</p>
        <h1>${esc(s.title)}</h1>
        <p class="tg">“${esc(s.tagline)}” — ${esc(s.year)}, ${esc(s.cat)}</p>
        <dl>
          <dt>The problem, in one line</dt><dd>${esc(firstSentence(s.problem))}</dd>
          <dt>The move</dt><dd>${esc(firstSentence(s.thinking))}</dd>
          <dt>The proof</dt><dd>${s.evidence.length} recorded decisions, including: ${esc(s.evidence[0])}.</dd>
          <dt>The verdict</dt><dd class="verdict">${esc(firstSentence(s.should))}</dd>
        </dl>
        <div class="links">
          <a href="#" id="tobound">Read the whole book</a>
          <a href="${esc(s.live)}" target="_blank" rel="noopener">Live site ↗</a>
        </div>
      </div>`;
  } else {
    stage = `
      <div class="evtrail fadein">
        <div class="head">
          <p class="pg-kicker">Evidence trail · Volume ${noOf(s.id)}</p>
          <h1>${esc(s.title)}</h1>
          <p class="tg">“${esc(s.tagline)}”</p>
        </div>
        <ol>${s.evidence.map(e =>
          `<li><p>${esc(e)}</p><span class="when">Commit subject · ${esc(s.repo)}</span></li>`).join("")}</ol>
        <div class="links">
          <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">Repository ↗</a>
          <a href="${esc(s.live)}" target="_blank" rel="noopener">Live site ↗</a>
        </div>
      </div>`;
  }

  mount("library", `
  <div class="rbar">
    <button class="back" id="back">← The Library</button>
    <span class="rtitle">${esc(s.title)} <span style="color:var(--muted);font-weight:500">· No. ${noOf(s.id)}</span></span>
    <div class="modeseg" role="tablist" aria-label="Reading mode">
      ${["bound","scroll","brief","evidence"].map(modeBtn).join("")}
    </div>
    <span class="rstat">${state.mode === "bound" ? `${spreads} leaves` :
      state.mode === "evidence" ? `${s.evidence.length} decisions` :
      state.mode === "brief" ? "1-page skim" : "long read"}</span>
  </div>
  <main class="stage">${stage}</main>`);

  document.getElementById("back").addEventListener("click", () => go("#/library"));
  document.querySelectorAll(".modeseg button").forEach(b =>
    b.addEventListener("click", () => { state.mode = b.dataset.mode; state.page = 0; renderReader(); }));

  if (state.mode === "bound") {
    document.getElementById("prev").addEventListener("click", () => { state.page--; renderReader(); });
    document.getElementById("next").addEventListener("click", () => { state.page++; renderReader(); });
  }
  if (state.mode === "brief") {
    const tb = document.getElementById("tobound");
    if (tb) tb.addEventListener("click", e => { e.preventDefault(); state.mode = "bound"; state.page = 1; renderReader(); });
  }
}

/* keyboard */
document.addEventListener("keydown", e => {
  if (state.view !== "read") return;
  if (e.key === "Escape") go("#/library");
  if (state.mode === "bound") {
    if (e.key === "ArrowRight") state.page++; 
    else if (e.key === "ArrowLeft") state.page--;
    else return;
    const max = Math.ceil(buildPages(byId(state.bookId)).length / 2);
    state.page = Math.max(0, Math.min(state.page, max - 1));
    renderReader();
  }
});

window.addEventListener("hashchange", route);
route();
