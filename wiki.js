/* SWAPPYPEDIA — The Fine-Press Edition.
   The free case-study encyclopedia, set like a fine press ran it.
   Contract with app.js: defines renderWikiMain() and renderArticle(id),
   uses mount/toast/go/esc/pad/byId/noOf/firstSentence/VIDEO_BASE/studies/CATS. */
(function () {

/* ---------- shared fragments ---------- */

function sealSVG(size = 44) {
  return `<svg class="wp-seal" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true">
    <circle cx="22" cy="22" r="20" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="22" cy="22" r="16.5" fill="none" stroke="currentColor" stroke-width=".7"/>
    <ellipse cx="22" cy="22" rx="7" ry="16.5" fill="none" stroke="currentColor" stroke-width=".7"/>
    <path d="M5.5 22h33 M8 14h28 M8 30h28" stroke="currentColor" stroke-width=".7" fill="none"/>
    <path d="M22 8l1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2-3.1-2.9 4.2-.5z" fill="currentColor" opacity=".85"/>
  </svg>`;
}

/* engraved plates, one per shelf */
const PLATES = {
  "Portfolio": `<svg class="wp-plate" viewBox="0 0 120 96" aria-hidden="true">
    <rect x="8" y="8" width="104" height="80" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <rect x="12" y="12" width="96" height="72" fill="none" stroke="currentColor" stroke-width=".5"/>
    <path d="M34 72V30l10-6v48z M50 72V24l10 6v42z M66 72V30l10-6v48z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M34 40h16 M50 46h16 M34 52h16 M50 58h16" stroke="currentColor" stroke-width=".6"/>
    <path d="M44 78c4 3 8 3 12 0" fill="none" stroke="currentColor" stroke-width=".7"/>
  </svg>`,
  "Commerce": `<svg class="wp-plate" viewBox="0 0 120 96" aria-hidden="true">
    <rect x="8" y="8" width="104" height="80" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <rect x="12" y="12" width="96" height="72" fill="none" stroke="currentColor" stroke-width=".5"/>
    <path d="M22 24l20 24-20 24 M98 24L78 48l20 24 M42 48h36 M22 24l56 24-56 24 M98 24L42 48l56 24"
      fill="none" stroke="currentColor" stroke-width=".8"/>
    <circle cx="60" cy="48" r="3.4" fill="none" stroke="currentColor" stroke-width="1.1"/>
    <path d="M28 20h64" stroke="currentColor" stroke-width=".5" stroke-dasharray="2 3"/>
  </svg>`,
  "Client & Place": `<svg class="wp-plate" viewBox="0 0 120 96" aria-hidden="true">
    <rect x="8" y="8" width="104" height="80" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <rect x="12" y="12" width="96" height="72" fill="none" stroke="currentColor" stroke-width=".5"/>
    <path d="M18 74L44 34l14 22 12-16 32 34z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M44 34l6 9-6 3 5 8" fill="none" stroke="currentColor" stroke-width=".6"/>
    <path d="M62 48v26 M62 54l-6-6 M62 58l6-6" stroke="currentColor" stroke-width=".8" fill="none"/>
    <path d="M86 22l1.6 3.6 3.9.5-2.9 2.7.8 3.9-3.4-2-3.4 2 .8-3.9-2.9-2.7 3.9-.5z" fill="currentColor"/>
  </svg>`,
  "Research & Systems": `<svg class="wp-plate" viewBox="0 0 120 96" aria-hidden="true">
    <rect x="8" y="8" width="104" height="80" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <rect x="12" y="12" width="96" height="72" fill="none" stroke="currentColor" stroke-width=".5"/>
    <path d="M28 30l24 10 30-14 M52 40l-8 26 40 8 M74 26l-30 40 M44 66l38-8" fill="none" stroke="currentColor" stroke-width=".6"/>
    <circle cx="28" cy="30" r="3" fill="currentColor"/><circle cx="52" cy="40" r="3.6" fill="none" stroke="currentColor" stroke-width="1.1"/>
    <circle cx="82" cy="26" r="2.6" fill="currentColor"/><circle cx="44" cy="66" r="2.6" fill="currentColor"/>
    <circle cx="82" cy="58" r="3.4" fill="none" stroke="currentColor" stroke-width="1.1"/>
  </svg>`
};

function wikiBar() {
  return `
  <div class="wikibar">
    <a class="wikiword" href="#/wiki">${sealSVG(42)}<span class="ww"><b>Swappypedia</b><i>The Free Case-Study Encyclopedia</i></span></a>
    <div class="wp-searchwrap">
      <form class="wikisearch" id="wikisearch" role="search" autocomplete="off">
        <input type="search" id="wpq" placeholder="Search the encyclopedia…" aria-label="Search Swappypedia" spellcheck="false">
        <kbd title="Press / to search">/</kbd>
        <button type="submit">Search</button>
        <div class="wp-sugg" id="wpsugg" hidden></div>
      </form>
    </div>
    <div class="wp-tools">
      <button class="wptool" id="wprand" type="button" title="Open a volume at random">Random&nbsp;volume</button>
      <button class="wptool" id="wpnight" type="button" title="Toggle night reading" aria-pressed="false"><span class="wp-lamp"></span>Night&nbsp;reading</button>
    </div>
  </div>`;
}

function catChip(cat) {
  const i = ["Portfolio", "Commerce", "Client & Place", "Research & Systems"].indexOf(cat) % 4;
  return `<span class="wp-chip wp-chip-${i}">${esc(cat)}</span>`;
}

const SEC = [
  ["problem",  "I",   "Problem"],
  ["thinking", "II",  "Thinking"],
  ["evidence", "III", "Evidence"],
  ["should",   "IV",  "What it should be"],
  ["seealso",  "V",   "See also"],
  ["refs",     "VI",  "References"]
];

/* ---------- main page ---------- */

function featuredIndex() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((now - start) / 864e5);
  return doy % studies.length;
}

function heroStats() {
  const deeds = studies.reduce((n, s) => n + s.evidence.length, 0);
  const world = window.WorldEngine ? WorldEngine.population() : null;
  return [
    [studies.length, "articles of record"],
    [deeds, "cited decisions"],
    [CATS.length, "shelves"],
    [world != null ? world : 26, "inhabitants, awake"]
  ];
}

function renderWikiMain() {
  const f = studies[featuredIndex()];
  const lead = firstSentence(f.problem);
  const day = Math.floor(Date.now() / 864e5);
  const stats = heroStats();

  const dyk = [];
  for (let i = 0; i < 5; i++) {
    const s = studies[(day * 7 + i * 3 + 1) % studies.length];
    dyk.push(`<li><b>… that</b> the <a href="#/wiki/${s.id}">${esc(s.title)}</a> ledger records
      <span class="wp-dyk-ev">“${esc(s.evidence[s.evidence.length - 1])}”</span>${catChip(s.cat)}</li>`);
  }

  const portals = CATS.map((cat, ci) => {
    const list = studies.filter(s => s.cat === cat);
    return `
    <section class="wp-portal">
      <header class="wp-portal-head">${PLATES[cat]}
        <div><h3>${esc(cat)}</h3><span class="wp-portal-n">${list.length} articles · shelf ${["I", "II", "III", "IV"][ci]}</span></div>
      </header>
      <ul>${list.map(s => `
        <li><a href="#/wiki/${s.id}">${esc(s.title)}</a><i> — ${esc(s.tagline)}</i></li>`).join("")}</ul>
    </section>`;
  }).join("");

  const html = `
  <div class="wikiroom wp-main${document.documentElement.classList.contains("wp-night") ? " wp-night" : ""}">
    ${wikiBar()}
    <section class="wp-banner">
      <div class="wp-banner-seal">${sealSVG(340)}</div>
      <p class="wp-kicker">The Free Case-Study Encyclopedia · Est. Archive 2026</p>
      <h1>Welcome to <em>Swappypedia,</em></h1>
      <p class="wp-banner-sub">the encyclopedia of the archive that anyone who has shipped a build can edit.
      Every article is drawn from a real repository, a real quotation desk and real commit history —
      and the world outside this page keeps its own hours.</p>
      <dl class="wp-stats">${stats.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join("")}</dl>
    </section>

    <div class="wp-grid">
      <section class="wp-feature" aria-label="Today's featured volume">
        <div class="wp-feature-rail">${PLATES[f.cat]}
          <p class="wp-kicker">Today’s featured volume</p>
          <p class="wp-vol">Volume No. ${noOf(f.id)}<span>${esc(f.cat)} · ${esc(f.year)}</span></p>
        </div>
        <div class="wp-feature-body">
          <h2><a href="#/wiki/${f.id}">${esc(f.title)}</a></h2>
          <p class="wp-feature-tag">“${esc(f.tagline)}.”</p>
          <p class="wp-feature-lead"><span class="wp-dropcap">${esc(lead[0])}</span>${esc(lead.slice(1))}</p>
          <p class="wp-feature-meta">${f.stack.map(x => `<span>${esc(x)}</span>`).join("")}</p>
          <a class="wp-more" href="#/wiki/${f.id}">Read the full article <span aria-hidden="true">⟶</span></a>
        </div>
      </section>

      <section class="wp-dyk" aria-label="Did you know">
        <h3 class="wp-kicker">Did you know&nbsp;…</h3>
        <ul>${dyk.join("")}</ul>
        <p class="wp-dyk-note">Hooks are drawn from the archive’s commit ledger; the ledger does not flatter.</p>
      </section>

      ${portals}

      <section class="wp-worldnote" aria-label="A note from the world">
        <p class="wp-kicker">From the world, meanwhile</p>
        <p>The encyclopedia is only the reading room. Outside it the settlement keeps its own weather,
        its own lamplighter, its own visiting hours — much of it happens whether or not anyone is
        looking. Watch the gutters, the skyline, and the occasional visitor who does not use the door.</p>
        <p class="wp-worldnote-fine">The <button class="wplink" type="button" data-openchronicle>chronicle</button> records what the world has been doing.</p>
      </section>
    </div>

    <footer class="wp-colophon">
      <p>Swappypedia is a reading room of <a href="#/library">the Archive Library</a>, powered by real commit history.</p>
      <p>Text available under the Open Archive License. Twenty volumes, kept current. The books are this way.</p>
    </footer>
  </div>`;

  mount("wiki", html);
  bindWikiBar();
  bindMainBits();
  if (window.WorldEngine) WorldEngine.wikiVisible(true);
}

function bindMainBits() {
  const r = document.getElementById("wprand");
  if (r) r.addEventListener("click", () => go("#/wiki/" + studies[Math.floor(Math.random() * studies.length)].id));
  document.querySelectorAll("[data-openchronicle]").forEach(el =>
    el.addEventListener("click", () => { if (window.WorldEngine) WorldEngine.openChronicle(); }));
}

/* ---------- article page ---------- */

function articleTabs(s) {
  let watched = false;
  try { watched = JSON.parse(localStorage.getItem("wiki:watch") || "[]").includes(s.id); } catch (e) {}
  return `
  <div class="wikitabs">
    <span class="wt on">Article</span>
    <span class="wt" data-toast="The talk page is quiet tonight. The archivist answers letters at the Post Room.">Talk</span>
    <span class="wt" data-toast="The bound edition of this volume lives in the Library. Use the shelf, not the screen.">Read</span>
    <span class="wt" data-toast="Swappypedia only documents what shipped. To edit, open a terminal and commit.">Edit</span>
    <span class="wt" data-toast="View history: the real history is the repository's commit ledger, faithfully transcribed below.">View history</span>
    <button class="wp-watch${watched ? " on" : ""}" id="wpwatch" type="button" data-id="${s.id}">
      <span class="wp-watchstar" aria-hidden="true">★</span>${watched ? "Watched" : "Watch"}
    </button>
  </div>`;
}

function infobox(s) {
  const rows = [
    ["Volume", "No. " + noOf(s.id)],
    ["Shelf", s.cat],
    ["Year", s.year],
    ["Stack", s.stack.join(" · ")],
    ["Decisions", s.evidence.length + " recorded"],
    ["Repository", `<a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">${esc(s.repo)} ↗</a>`],
    ["Live site", `<a href="${esc(s.live)}" target="_blank" rel="noopener">Visit ↗</a>`],
    ["Recorded flow", `<a href="${VIDEO_BASE}${esc(s.video)}" target="_blank" rel="noopener">Watch ↗</a>`]
  ];
  return `
  <aside class="wp-infobox" aria-label="Archive card">
    <div class="wp-infobox-plate">${PLATES[s.cat]}</div>
    <p class="wp-infobox-name">${esc(s.title)}</p>
    <dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <p class="wp-infobox-fine">Archive card, set from the repository ledger.</p>
  </aside>`;
}

function renderArticle(id) {
  const s = byId(id);
  const n = studies.indexOf(s);
  const prev = studies[(n - 1 + studies.length) % studies.length];
  const next = studies[(n + 1) % studies.length];
  const also = studies.filter(x => x.cat === s.cat && x.id !== s.id).slice(0, 4);
  const ev = s.evidence;

  const html = `
  <div class="wikiroom wp-article${document.documentElement.classList.contains("wp-night") ? " wp-night" : ""}">
    ${wikiBar()}
    ${articleTabs(s)}
    <div class="wp-progress" aria-hidden="true"><i id="wpbar"></i></div>

    <header class="wp-titleblock">
      <p class="wp-kicker">Swappypedia · Volume No. ${noOf(s.id)} · ${esc(s.cat)}</p>
      <h1>${esc(s.title)}</h1>
      <p class="wp-from">From Swappypedia, the free case-study encyclopedia</p>
    </header>

    <div class="wp-layout">
      <main class="wp-body">
        <p class="wp-lead"><span class="wp-dropcap">${esc(s.title[0])}</span><b>${esc(s.title.slice(1))}</b>
        is a ${esc(s.year)} case study in the ${esc(s.cat)} shelf of the Archive Library by Swapnil S. Karki.
        The archive describes it as <i>“${esc(s.tagline)}.”</i> ${esc(firstSentence(s.problem))}</p>

        <section id="wp-sec-problem">
          <h2><span class="wp-num">I</span>Problem</h2>
          <p>${esc(s.problem)}</p>
        </section>

        <section id="wp-sec-thinking">
          <h2><span class="wp-num">II</span>Thinking</h2>
          <p>${esc(s.thinking)}<sup class="wp-ref" id="wpref-t1"><a href="#wpfn-1">[1]</a></sup></p>
        </section>

        <section id="wp-sec-evidence">
          <h2><span class="wp-num">III</span>Evidence</h2>
          <p>The repository’s ledger records ${ev.length} decisions, transcribed in the order committed:<sup class="wp-ref"><a href="#wpfn-2">[2]</a></sup></p>
          <ol class="wp-ledger">${ev.map((e, i) => `
            <li><span class="wp-deed">${pad(i + 1)}</span><p>${esc(e)}<sup class="wp-ref"><a href="#wpfn-${i + 3}">[${i + 3}]</a></sup></p></li>`).join("")}</ol>
        </section>

        <section id="wp-sec-should">
          <h2><span class="wp-num">IV</span>What it should be</h2>
          <p class="wp-verdict">${esc(s.should)}</p>
        </section>

        <section id="wp-sec-seealso">
          <h2><span class="wp-num">V</span>See also</h2>
          <ul class="wp-also">${also.map(x => `
            <li><a href="#/wiki/${x.id}">${esc(x.title)}</a><i> — ${esc(x.tagline)}</i></li>`).join("")}</ul>
          <p class="wp-rooms">This study is also filed elsewhere in the archive:
            <a href="#/library">Bookshelf</a> · <a href="#/tales">Night Tales</a> ·
            <a href="#/far">Far Room</a> · <a href="#/desk">Data Desk</a> · <a href="#/post">Post Room</a></p>
        </section>

        <section id="wp-sec-refs">
          <h2><span class="wp-num">VI</span>References</h2>
          <ol class="wp-refs">
            <li id="wpfn-1">Karki, S. S. “${esc(s.title)}: thinking notes.” The Archive Library, ${esc(s.year)}.</li>
            <li id="wpfn-2">“Commit ledger, repository <span class="wp-mono">${esc(s.repo)}</span>.” Swappypedia transcription, ${esc(s.year)}. <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">source ↗</a></li>
            ${ev.map((e, i) => `
            <li id="wpfn-${i + 3}"><span class="wp-mono">${esc(s.repo)}</span> commit: “${esc(e)}.” Cited from the ledger, ${esc(s.year)}.
              <button class="wp-backref" data-goto="wpref-t1" aria-label="Back to text">↩</button></li>`).join("")}
          </ol>
        </section>

        <nav class="wp-pager" aria-label="Volume navigation">
          <a href="#/wiki/${prev.id}"><span>← Previous volume</span><b>No. ${noOf(prev.id)} · ${esc(prev.title)}</b></a>
          <a href="#/wiki/${next.id}"><span>Next volume →</span><b>No. ${noOf(next.id)} · ${esc(next.title)}</b></a>
        </nav>
      </main>

      <div class="wp-rail">
        <nav class="wp-toc" id="wptoc" aria-label="Contents">
          <p class="wp-kicker">Contents</p>
          <ol>${SEC.map(([key, num, label]) => `
            <li><a href="#wp-sec-${key}" data-sec="${key}"><span>${num}</span>${label}</a></li>`).join("")}</ol>
        </nav>
        ${infobox(s)}
      </div>
    </div>

    <footer class="wp-colophon">
      <p class="wp-cats">Shelves: ${CATS.map(c => `<a href="#/wiki">${esc(c)}</a>`).join(" · ")}</p>
      <p>Swappypedia is a reading room of the Archive Library, powered by real commit history. Text available under the Open Archive License.</p>
    </footer>
  </div>`;

  mount("wiki", html);
  bindWikiBar();
  bindArticleBits(s);
  if (window.WorldEngine) WorldEngine.wikiVisible(true);
}

/* ---------- bindings ---------- */

function bindWikiBar() {
  const room = document.querySelector(".wikiroom");
  const lamp = document.getElementById("wpnight");
  if (room && lamp) {
    const apply = () => {
      const on = document.documentElement.classList.contains("wp-night");
      lamp.setAttribute("aria-pressed", on ? "true" : "false");
      lamp.classList.toggle("on", on);
    };
    apply();
    lamp.addEventListener("click", () => {
      const on = document.documentElement.classList.toggle("wp-night");
      room.classList.add("wp-night");
      if (!on) room.classList.remove("wp-night");
      try { localStorage.setItem("wiki:night", on ? "1" : ""); } catch (e) {}
      apply();
      toast(on ? "Night reading: the lamp is lit. The world outside carries on by its own clock."
               : "Day reading: the lamp is out. Paper, ink and daylight restored.");
    });
  }

  const form = document.getElementById("wikisearch");
  const input = document.getElementById("wpq");
  const box = document.getElementById("wpsugg");
  if (!form || !input || !box) return;

  let hits = [], cur = -1;

  const close = () => { box.hidden = true; box.innerHTML = ""; cur = -1; };
  const open = () => {
    box.hidden = false;
    box.innerHTML = hits.length ? hits.map((s, i) => `
      <button type="button" class="wp-sugg-it${i === cur ? " on" : ""}" data-id="${s.id}">
        <span class="wp-sugg-no">No. ${noOf(s.id)}</span>
        <span class="wp-sugg-t">${esc(s.title)}</span>
        <span class="wp-sugg-g">${esc(s.tagline)}</span>
        <span class="wp-sugg-c">${esc(s.cat)}</span>
      </button>`).join("")
      : `<p class="wp-sugg-none">No article matches “${esc(input.value.trim())}” — yet. The archive only documents what shipped.</p>`;
  };

  const search = () => {
    const v = input.value.trim().toLowerCase();
    cur = -1;
    if (!v) { close(); return; }
    hits = studies.filter(s =>
      s.title.toLowerCase().includes(v) || s.tagline.toLowerCase().includes(v) ||
      s.cat.toLowerCase().includes(v) || s.stack.join(" ").toLowerCase().includes(v));
    open();
  };

  input.addEventListener("input", search);
  input.addEventListener("focus", search);
  input.addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); cur = Math.min(cur + 1, hits.length - 1); open(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); cur = Math.max(cur - 1, 0); open(); }
    else if (e.key === "Enter" && cur >= 0) { e.preventDefault(); go("#/wiki/" + hits[cur].id); close(); }
    else if (e.key === "Escape") { close(); input.blur(); }
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-id]");
    if (b) { go("#/wiki/" + b.dataset.id); close(); }
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (cur >= 0 && hits[cur]) { go("#/wiki/" + hits[cur].id); close(); return; }
    const v = input.value.trim().toLowerCase();
    if (!v) return;
    const hit = studies.find(s => s.title.toLowerCase() === v) ||
      studies.find(s => s.title.toLowerCase().includes(v) || s.tagline.toLowerCase().includes(v));
    if (hit) go("#/wiki/" + hit.id);
    else toast(`No Swappypedia article matches “${v}” — yet. The archive only documents what shipped.`);
    close();
  });
  document.addEventListener("keydown", function slash(e) {
    if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && input.isConnected) {
      e.preventDefault(); input.focus(); input.select();
    }
  });
}

function bindArticleBits(s) {
  document.querySelectorAll("[data-toast]").forEach(el =>
    el.addEventListener("click", e => { e.preventDefault(); toast(el.dataset.toast); }));

  const w = document.getElementById("wpwatch");
  if (w) w.addEventListener("click", () => {
    let list = [];
    try { list = JSON.parse(localStorage.getItem("wiki:watch") || "[]"); } catch (e) {}
    const i = list.indexOf(s.id);
    if (i >= 0) { list.splice(i, 1); toast(`Removed “${s.title}” from your watchlist.`); }
    else { list.push(s.id); toast(`“${s.title}” is now watched. The archivist keeps an eye on the ledger.`); }
    try { localStorage.setItem("wiki:watch", JSON.stringify(list)); } catch (e) {}
    const on = list.includes(s.id);
    w.classList.toggle("on", on);
    w.innerHTML = `<span class="wp-watchstar" aria-hidden="true">★</span>${on ? "Watched" : "Watch"}`;
  });

  document.querySelectorAll(".wp-backref").forEach(b => b.addEventListener("click", () => {
    const t = document.getElementById(b.dataset.goto);
    if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
  }));

  /* scroll-spy contents + reading progress */
  const bar = document.getElementById("wpbar");
  const links = [...document.querySelectorAll("#wptoc a[data-sec]")];
  let ticking = false;
  const update = () => {
    ticking = false;
    const room = document.querySelector(".wikiroom");
    if (room && bar) {
      const total = room.scrollHeight - innerHeight;
      bar.style.width = (total > 0 ? Math.min(100, scrollY / total * 100) : 0) + "%";
    }
    let active = null;
    for (const [key] of SEC) {
      const el = document.getElementById("wp-sec-" + key);
      if (el && el.getBoundingClientRect().top < innerHeight * 0.4) active = key;
    }
    links.forEach(a => a.classList.toggle("on", a.dataset.sec === active));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  document.querySelectorAll("#wptoc a[data-sec]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const el = document.getElementById("wp-sec-" + a.dataset.sec);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

window.renderWikiMain = renderWikiMain;
window.renderArticle = renderArticle;

})();
