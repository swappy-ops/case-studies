/* THE DATA DESK — the case studies exposed as a Kaggle-style dataset. */
(function () {

const deskState = { tab: "data", q: "", cat: "All", sort: { k: "no", dir: 1 } };

const COLS = [
  { k: "no",       label: "№",        type: "int",   desc: "Volume number in the archive library, 01–20" },
  { k: "title",    label: "title",    type: "string",desc: "Case study name, as bound in the library" },
  { k: "cat",      label: "category", type: "string",desc: "One of Portfolio, Commerce, Client & Place, Research & Systems" },
  { k: "year",     label: "year",     type: "int",   desc: "Year of the recorded build (all 2026)" },
  { k: "stack",    label: "stack",    type: "string",desc: "Semicolon-separated list of technologies used" },
  { k: "tagline",  label: "tagline",  type: "string",desc: "The one-sentence description the study ships with" },
  { k: "evidence", label: "decisions",type: "int",   desc: "Count of recorded commit decisions behind the study" },
  { k: "words",    label: "words",    type: "int",   desc: "Approximate length of the problem/thinking/verdict/evidence text" },
  { k: "live",     label: "live_url", type: "string",desc: "Public deployed build of the study" },
];

function deskRows() {
  return studies.map(s => ({
    no: parseInt(noOf(s.id), 10),
    id: s.id,
    title: s.title,
    cat: s.cat,
    year: parseInt(s.year, 10),
    stack: s.stack.join("; "),
    tagline: s.tagline,
    evidence: s.evidence.length,
    words: words(s),
    live: s.live,
  }));
}

function filteredRows() {
  let r = deskRows();
  if (deskState.cat !== "All") r = r.filter(x => x.cat === deskState.cat);
  if (deskState.q) {
    const q = deskState.q.toLowerCase();
    r = r.filter(x => COLS.some(c => String(x[c.k]).toLowerCase().includes(q)));
  }
  const { k, dir } = deskState.sort;
  r.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * dir);
  return r;
}

function toCSV(rows) {
  const head = COLS.map(c => c.label).join(",");
  const body = rows.map(x => COLS.map(c => {
    const v = String(x[c.k]);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(",")).join("\n");
  return head + "\n" + body + "\n";
}

function downloadCSV() {
  const blob = new Blob([toCSV(filteredRows())], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "case-studies-archive-2026.csv";
  document.body.appendChild(a); a.click(); a.remove();
  toast(`Downloaded ${filteredRows().length} rows as CSV.`);
}

function sortArrow(k) {
  if (deskState.sort.k !== k) return "";
  return deskState.sort.dir === 1 ? " ▲" : " ▼";
}

function deskToolbar() {
  return `
  <div class="desktoolbar">
    <input id="desk-q" type="search" placeholder="Search the dataset…" value="${esc(deskState.q)}" aria-label="Search dataset">
    <select id="desk-cat" aria-label="Filter by category">
      ${["All", ...CATS].map(c => `<option ${c === deskState.cat ? "selected" : ""}>${esc(c)}</option>`).join("")}
    </select>
    <span class="desk-count">${filteredRows().length} of ${studies.length} rows</span>
    <button id="desk-csv" class="desk-btn">Download CSV</button>
  </div>`;
}

function deskTableEl() {
  const rows = filteredRows();
  return `
    <table class="desktable">
      <thead><tr>
        ${COLS.map(c => `<th data-k="${c.k}" class="${c.type === "int" ? "num" : ""}">${esc(c.label)}${sortArrow(c.k)}</th>`).join("")}
      </tr></thead>
      <tbody>
        ${rows.map(x => `
        <tr>
          <td class="num">${pad(x.no)}</td>
          <td class="desk-title"><a href="#/read/${esc(x.id)}">${esc(x.title)}</a></td>
          <td><span class="desk-cat ${esc(x.cat).replace(/[^a-z]/gi, "").toLowerCase()}">${esc(x.cat)}</span></td>
          <td class="num">${x.year}</td>
          <td class="dim">${esc(x.stack)}</td>
          <td class="dim tl" title="${esc(x.tagline)}">${esc(x.tagline)}</td>
          <td class="num">${x.evidence}</td>
          <td class="num">${x.words}</td>
          <td><a class="ext" href="${esc(x.live)}" target="_blank" rel="noopener">open ↗</a></td>
        </tr>`).join("")}
      </tbody>
    </table>`;
}

function deskTable() {
  return deskToolbar() + `<div class="desktablewrap">${deskTableEl()}</div>`;
}

function deskAbout() {
  return `
  <div class="deskabout">
    <section>
      <h3>Dataset description</h3>
      <p>This dataset is the tabular exposure of <b>The Archive Library</b>: twenty case studies
      recorded across the 2026 archive, each row a shipped project with its problem, its thinking,
      its commit evidence and its verdict. The same rows appear as books, tales, letters and
      encyclopedia articles in the other rooms of the archive.</p>
      <p>Every row is grounded in real, deployed builds. The <b>decisions</b> column counts commit
      subjects from each project's repository history; nothing in this table is synthetic.</p>
      <h3>Intended uses</h3>
      <ul>
        <li>Studying how a design practice is structured into categories and shelves</li>
        <li>Sorting, filtering and citing individual studies by volume number</li>
        <li>Comparing recorded decision counts against project scope</li>
      </ul>
      <h3>Citation</h3>
      <pre>Karki, S. S. (2026). Case Studies Archive, 20 volumes [Data set].
The Archive. https://swappy-ops.github.io/case-studies/</pre>
      <h3>License</h3>
      <p>Open Archive License — read freely, cite the deeds.</p>
    </section>
    <aside>
      <h3>Column metadata</h3>
      <table class="deskmeta">
        ${COLS.map(c => `<tr><th>${esc(c.label)}</th><td><span class="coltype">${c.type}</span>${esc(c.desc)}</td></tr>`).join("")}
      </table>
    </aside>
  </div>`;
}

function renderDesk() {
  const total = deskRows().reduce((a, x) => a + x.evidence, 0);
  mount("desk", `
  <main class="deskroom">
    <div class="deskphead fadein">
      <div class="deskphead-main">
        <h1>case-studies-archive-2026</h1>
        <p class="deskby">Swapnil S. Karki · The Archive · updated 2026 · <a href="#/library">the library edition</a></p>
        <div class="deskstats">
          <span><b>${studies.length}</b> rows</span>
          <span><b>${COLS.length}</b> columns</span>
          <span><b>${total}</b> recorded decisions</span>
          <span><b>${CATS.length}</b> categories</span>
          <span><b>7</b> deployment targets</span>
        </div>
      </div>
      <button id="desk-csv-top" class="desk-btn big">Download CSV</button>
    </div>
    <nav class="desktabs">
      <button data-tab="data" class="${deskState.tab === "data" ? "on" : ""}">Data</button>
      <button data-tab="about" class="${deskState.tab === "about" ? "on" : ""}">About</button>
    </nav>
    <div class="deskbody">${deskState.tab === "data" ? deskTable() : deskAbout()}</div>
  </main>`);

  document.querySelectorAll(".desktabs button").forEach(b =>
    b.addEventListener("click", () => { deskState.tab = b.dataset.tab; renderDesk(); }));
  bindTable(true);
  ["desk-csv-top"].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.addEventListener("click", downloadCSV);
  });
}

function refreshTable() {
  const wrap = document.querySelector(".desktablewrap");
  if (wrap && deskState.tab === "data") wrap.innerHTML = deskTableEl();
  const cnt = document.querySelector(".desk-count");
  if (cnt) cnt.textContent = `${filteredRows().length} of ${studies.length} rows`;
  bindTable(false);
}

function bindTable(all) {
  if (all) {
    const q = document.getElementById("desk-q");
    if (q) q.addEventListener("input", () => { deskState.q = q.value; refreshTable(); });
    const cat = document.getElementById("desk-cat");
    if (cat) cat.addEventListener("change", () => { deskState.cat = cat.value; refreshTable(); });
    const csv = document.getElementById("desk-csv");
    if (csv) csv.addEventListener("click", downloadCSV);
  }
  document.querySelectorAll(".desktable th").forEach(th =>
    th.addEventListener("click", () => {
      const k = th.dataset.k;
      deskState.sort = deskState.sort.k === k ? { k, dir: -deskState.sort.dir } : { k, dir: 1 };
      refreshTable();
    }));
}

window.renderDesk = renderDesk;
})();
