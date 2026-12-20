/* THE POST ROOM — the case studies arrive as correspondence; pick a reply. */
(function () {

const post = {
  query: "",
  filter: "inbox",          // inbox | starred | replied
  label: null,              // category filter
  open: null,               // study id when reading a message
  stars: JSON.parse(localStorage.getItem("lib:stars") || "{}"),
  read:  JSON.parse(localStorage.getItem("lib:read")  || "{}"),
  replies: JSON.parse(localStorage.getItem("lib:replies") || "{}"),
};
const savePost = () => {
  localStorage.setItem("lib:stars", JSON.stringify(post.stars));
  localStorage.setItem("lib:read", JSON.stringify(post.read));
  localStorage.setItem("lib:replies", JSON.stringify(post.replies));
};

const DESK = {
  "Portfolio":          { name: "The Portfolio Desk",  email: "desk.portfolio@archive.studio" },
  "Commerce":           { name: "The Commerce Desk",   email: "desk.commerce@archive.studio" },
  "Client & Place":     { name: "The Places Desk",     email: "desk.places@archive.studio" },
  "Research & Systems": { name: "The Systems Desk",    email: "desk.systems@archive.studio" },
};
const LABELC = { "Portfolio": "#a04e24", "Commerce": "#9a7b3f", "Client & Place": "#5b6550", "Research & Systems": "#46586b" };

const TIME = i => {
  const h24 = 8 + (i * 3) % 9;
  const h = (h24 + 11) % 12 + 1;
  return `${h}:${pad((i * 17) % 60)} ${h24 < 12 ? "AM" : "PM"}`;
};
const DAY = i => ["Mon", "Tue", "Wed", "Thu", "Fri"][i % 5];

function replyChips(s) {
  return {
    "Portfolio":          ["Approve — keep as the canonical entry", "Add the four-line summaries", "Sync numbering with the portfolio", "Feature it this week"],
    "Commerce":           ["Open the order desk for review", "Approve the storefront cut", "Send the weaving notes", "Schedule the pilot review"],
    "Client & Place":     ["Schedule a site visit", "Share the proposal with the client", "Approve the quotation", "Publish the growth proposal"],
    "Research & Systems": ["Extend the index to the next hundred", "Approve the retrieval pipeline", "Compare with the earlier capture", "Fund the next phase"],
  }[s.cat] || ["Approve", "Follow up next week", "Archive for reference", "Request the recordings"];
}

/* ---------- inline SVG icons (material-ish, no emoji) ---------- */
const IC = {
  star: f => `<svg width="16" height="16" viewBox="0 0 24 24" fill="${f ? "#f4b400" : "none"}"
    stroke="${f ? "#f4b400" : "#9aa0a6"}" stroke-width="2"><path d="M12 17.27 6.18 21l1.64-7.03L2 9.24l7.19-.61L12 2l2.81 6.63 7.19.61-5.82 4.73L17.82 21z"/></svg>`,
  inbox: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`,
  pencil: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
};

function visibleStudies() {
  let r = studies;
  if (post.label) r = r.filter(s => s.cat === post.label);
  if (post.filter === "starred") r = r.filter(s => post.stars[s.id]);
  if (post.filter === "replied") r = r.filter(s => post.replies[s.id]);
  if (post.query) {
    const q = post.query.toLowerCase();
    r = r.filter(s => [s.title, s.tagline, s.problem, s.should].join(" ").toLowerCase().includes(q));
  }
  return r;
}

function unreadCount() { return studies.filter(s => !post.read[s.id]).length; }

function postHeader() {
  return `
  <div class="posthead">
    <span class="postlogo">Post</span>
    <div class="postsearch">${IC.search}<input id="post-q" type="search" placeholder="Search correspondence" value="${esc(post.query)}"></div>
    <span class="postava" title="You">SK</span>
  </div>`;
}

function railNav() {
  return `
  <aside class="postrail">
    <button class="composebtn" id="compose">${IC.pencil} Compose</button>
    <nav>
      ${[["inbox", "Inbox", studies.length, IC.inbox],
        ["starred", "Starred", studies.filter(s => post.stars[s.id]).length, IC.star(false)],
        ["replied", "Replied", studies.filter(s => post.replies[s.id]).length, IC.pencil]]
        .map(([id, label, n, icon]) => `
        <button class="railitem ${post.filter === id && !post.label ? "on" : ""}" data-filter="${id}">
          ${icon}<span>${label}</span>${id === "inbox" && unreadCount() ? `<b class="pill">${unreadCount()}</b>` : n ? `<b>${n}</b>` : ""}
        </button>`).join("")}
    </nav>
    <p class="raillabel">Labels</p>
    ${CATS.map(c => `
      <button class="railitem ${post.label === c ? "on" : ""}" data-label="${esc(c)}">
        <span class="dot" style="background:${LABELC[c]}"></span><span>${esc(c)}</span>
        <b>${studies.filter(s => s.cat === c).length}</b>
      </button>`).join("")}
    <button class="railitem clearfilter ${post.label || post.filter !== "inbox" ? "" : "hide"}" id="clearfilters">Show everything</button>
  </aside>`;
}

function mailRow(s) {
  const i = studies.indexOf(s);
  const desk = DESK[s.cat];
  const unread = !post.read[s.id];
  return `
  <div class="mailrow ${unread ? "unread" : ""}" data-id="${s.id}" role="button" tabindex="0">
    <button class="mstar" data-star="${s.id}" aria-label="Star">${IC.star(!!post.stars[s.id])}</button>
    <span class="mfrom">${esc(desk.name)}</span>
    <span class="msubj"><b>${esc(s.tagline)}</b> <span class="msnip">— ${esc(firstSentence(s.problem))}</span></span>
    <span class="mtags"><span class="dot" style="background:${LABELC[s.cat]}" title="${esc(s.cat)}"></span></span>
    <span class="mreplied">${post.replies[s.id] ? "Replied" : ""}</span>
    <span class="mtime">${DAY(i)} ${TIME(i)}</span>
  </div>`;
}

function renderPost() {
  const rows = visibleStudies();
  mount("post", `
  <main class="postroom">
    ${postHeader()}
    <div class="postgrid">
      ${railNav()}
      <section class="maillist">
        <div class="mailhead">
          <h2>${post.label ? esc(post.label) : { inbox: "Inbox", starred: "Starred", replied: "Replied" }[post.filter]}</h2>
          <span>${rows.length} correspondence${rows.length === 1 ? "" : "s"} from the archive desks</span>
        </div>
        ${rows.length ? rows.map(mailRow).join("") : `<div class="mailempty">Nothing here. The desks write when there is something shipped.</div>`}
      </section>
      <section class="mailpane" id="mailpane">
        <div class="mailhint">
          <h3>The Post Room</h3>
          <p>Twenty studies, delivered as correspondence from the archive desks.
          Open a message, read what was built and why, then select a response —
          the desk files it and the thread remembers.</p>
        </div>
      </section>
    </div>
  </main>`);

  bindList();
  const q = document.getElementById("post-q");
  q.addEventListener("input", () => { post.query = q.value; refreshList(); });
  const comp = document.getElementById("compose");
  comp.addEventListener("click", composeModal);
  const clear = document.getElementById("clearfilters");
  if (clear) clear.addEventListener("click", () => { post.filter = "inbox"; post.label = null; renderPost(); });
}

function refreshList() {
  const list = document.querySelector(".maillist");
  if (!list) return;
  list.innerHTML = `
    <div class="mailhead">
      <h2>${post.label ? esc(post.label) : { inbox: "Inbox", starred: "Starred", replied: "Replied" }[post.filter]}</h2>
      <span>${visibleStudies().length} correspondence${visibleStudies().length === 1 ? "" : "s"} from the archive desks</span>
    </div>
    ${visibleStudies().length ? visibleStudies().map(mailRow).join("") : `<div class="mailempty">Nothing here. The desks write when there is something shipped.</div>`}`;
  bindList();
}

function bindList() {
  document.querySelectorAll(".mailrow").forEach(r => {
    r.addEventListener("click", e => {
      if (e.target.closest(".mstar")) return;
      go("#/post/" + r.dataset.id);
    });
    r.addEventListener("keydown", e => { if (e.key === "Enter") go("#/post/" + r.dataset.id); });
  });
  document.querySelectorAll(".mstar").forEach(b =>
    b.addEventListener("click", e => {
      e.stopPropagation();
      const id = b.dataset.star;
      post.stars[id] = !post.stars[id];
      savePost();
      b.innerHTML = IC.star(!!post.stars[id]);
      const rail = document.querySelector('.railitem[data-filter="starred"] b');
      if (rail) rail.textContent = Object.values(post.stars).filter(Boolean).length || "";
    }));
  document.querySelectorAll(".railitem[data-filter]").forEach(b =>
    b.addEventListener("click", () => { post.filter = b.dataset.filter; post.label = null; renderPost(); }));
  document.querySelectorAll(".railitem[data-label]").forEach(b =>
    b.addEventListener("click", () => { post.label = b.dataset.label; renderPost(); }));
}

/* ---------- reading a message ---------- */
function renderMail(id) {
  const s = byId(id);
  post.read[id] = true; savePost();
  const desk = DESK[s.cat];
  const i = studies.indexOf(s);
  const replies = post.replies[id] || [];

  mount("post", `
  <main class="postroom">
    ${postHeader()}
    <div class="postgrid reading">
      ${railNav()}
      <section class="maillist narrow">
        <div class="mailhead"><h2>${esc(post.label || "Inbox")}</h2><button class="linkback" id="backlist">← Back</button></div>
        ${studies.filter(x => !post.label || x.cat === post.label).map(mailRow).join("")}
      </section>
      <section class="mailpane">
        <article class="msgcard fadein">
          <header class="msghead">
            <div>
              <p class="msgfrom"><b>${esc(desk.name)}</b> &lt;${esc(desk.email)}&gt;</p>
              <p class="msgto">to me · Volume ${noOf(s.id)} · ${esc(s.cat)}</p>
            </div>
            <span class="msgtime">${DAY(i)} ${TIME(i)} · ${esc(s.year)}</span>
          </header>
          <h1 class="msgsubj">${esc(s.tagline)}</h1>
          <div class="msgbody">
            <p>Dear reader at the archive desk,</p>
            <p>${esc(s.problem)}</p>
            <p>Here is the thinking we settled on: ${esc(s.thinking)}</p>
            <p>The record shows <b>${s.evidence.length} decisions</b>, committed as follows:</p>
            <ul class="msgev">${s.evidence.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
            <p>And where this should go next: ${esc(s.should)}</p>
            <p>Yours from the shipped build,<br><b>— ${esc(desk.name)}</b></p>
          </div>
          <div class="msglinks">
            <a href="${esc(s.live)}" target="_blank" rel="noopener">Live site ↗</a>
            <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">Repository ↗</a>
            <a href="${VIDEO_BASE}${esc(s.video)}" target="_blank" rel="noopener">Recorded flow ↗</a>
          </div>
        </article>
        <div class="replybox">
          <p class="replylabel">Select a response to send</p>
          <div class="chips">${replyChips(s).map(c =>
            `<button class="chip" data-reply="${esc(c)}">${esc(c)}</button>`).join("")}</div>
          <div class="customrow">
            <input id="customreply" type="text" placeholder="Or write your own reply…">
            <button class="send" id="sendcustom">Send</button>
          </div>
        </div>
        ${replies.length ? `
        <div class="sentcard fadein">
          <p class="msgfrom"><b>You</b> &lt;you@archive.studio&gt; <span class="mreplied">· replied</span></p>
          ${replies.map(r => `<p class="sentline">“${esc(r)}” — filed to the ${esc(s.cat)} desk.</p>`).join("")}
        </div>` : ""}
      </section>
    </div>
  </main>`);

  bindList();
  const q = document.getElementById("post-q");
  q.addEventListener("input", () => { post.query = q.value; go("#/post"); });
  const comp = document.getElementById("compose");
  comp.addEventListener("click", composeModal);
  document.getElementById("backlist").addEventListener("click", () => go("#/post"));
  document.querySelectorAll(".chip").forEach(c =>
    c.addEventListener("click", () => sendReply(s, c.dataset.reply)));
  const send = document.getElementById("sendcustom");
  send.addEventListener("click", () => {
    const inp = document.getElementById("customreply");
    if (inp.value.trim()) sendReply(s, inp.value.trim());
  });
  document.getElementById("customreply").addEventListener("keydown", e => {
    if (e.key === "Enter") send.click();
  });
}

function sendReply(s, text) {
  (post.replies[s.id] = post.replies[s.id] || []).push(text);
  savePost();
  toast(`Response sent to the ${s.cat} desk: “${text}”`);
  renderMail(s.id);
}

function composeModal() {
  const ov = document.createElement("div");
  ov.className = "composeov";
  ov.innerHTML = `
    <div class="composecard" role="dialog" aria-label="New correspondence">
      <header><b>New correspondence</b><button class="cx" aria-label="Close">✕</button></header>
      <input type="text" placeholder="To" value="any desk at the archive">
      <input type="text" placeholder="Subject" value="A question about one of the twenty">
      <textarea placeholder="Write to the archive…"></textarea>
      <div class="composerow"><button class="send">Send</button></div>
    </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener("click", e => { if (e.target === ov || e.target.classList.contains("cx")) close(); });
  ov.querySelector(".send").addEventListener("click", () => {
    close();
    toast("Filed. The desks reply when the build ships.");
  });
}

window.renderPost = renderPost;
window.renderMail = renderMail;
})();
