/* NIGHT TALES — every case study retold as a neon-lit case file. */
(function () {

const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX"];

const DISTRICT = {
  "Portfolio":         "the maker's quarter, where the neon signs never fully go dark",
  "Commerce":          "the market mile, where every transaction leaves a receipt and a grudge",
  "Client & Place":    "the waterfront, where travellers arrive with problems and leave with keys",
  "Research & Systems":"the towers uptown, where the filing never sleeps and the systems watch themselves",
};
const CALLER = {
  "Portfolio":         "a maker with tired eyes and a working pair of hands",
  "Commerce":          "a merchant who had counted every loss twice",
  "Client & Place":    "a host who knew the house was wrong before the guests did",
  "Research & Systems":"a keeper who trusted the data but not the wiring",
};

const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const pick = (arr, n) => arr[n % arr.length];

function caseParas(s) {
  const n = studies.indexOf(s);
  const dist = DISTRICT[s.cat] || DISTRICT["Portfolio"];
  const caller = CALLER[s.cat] || CALLER["Portfolio"];
  const ev = s.evidence;
  const mid = ev.slice(1, -1);

  const openers = [
    `This city runs on broken things that pretend to work. ${esc(s.title)} was one of them. The sign out front read: ${esc(s.tagline)}. Nobody looked up anymore.`,
    `Down in ${dist}, a job came in that started the way they all start. Somebody had built ${esc(s.title)}, told themselves it held, and let the rain in on the wiring. The street's version of it: ${esc(s.tagline)}.`,
    `${esc(s.title)} kept its office in ${dist}. The marquee advertised one thing: ${esc(s.tagline)}. The books told a different story, and the books were right.`,
  ];

  const marks = [
    `Then ${caller} walked in and sat across the desk without being asked. ${esc(s.problem)} You could tell the kind of quiet that leaves after a place like that stops working. The wrong kind. The kind that costs money.`,
    `${cap(s.problem)} Word of it reached me through ${dist}. ${cap(esc(s.tagline))} was the cover, but covers don't pay the rent, and the cracks were showing by the second week.`,
    `The mark showed up at closing. ${esc(s.problem)} I have heard that story in every district. What made this one different was that ${caller} wanted it fixed, not buried.`,
  ];

  const method = [
    `The way in was never the flashy way. ${esc(s.thinking)} That is the whole trick, and nobody believes me until the lights come back on.`,
    `Here is how the job got pulled off, plain, no hat act. ${esc(s.thinking)} While the rest of the street was arguing about which window to repaint, the work went into the foundation.`,
    `We did it the quiet way. ${esc(s.thinking)} Some cases close because you outspend the problem. This one closed because you outthink it, and then you let the receipts do the talking.`,
  ];

  const deeds = mid.length > 1
    ? `The case file runs ${ev.length} entries deep. Entry one reads: ${esc(ev[0])} The last entry reads: ${esc(ev[ev.length - 1])} Between them, the tape caught ${mid.length} more moves, including ${esc(mid[0])} and ${esc(mid[1])}. The tape does not lie. Commit messages never do, that is the one honest thing in this town.`
    : `The case file runs ${ev.length} entries deep, which is either very few or exactly enough. First line: ${esc(ev[0])} Last line: ${esc(ev[ev.length - 1])} Read them like fingerprints, because that is what they are.`;

  const closers = [
    `Every case leaves a note for whoever takes the next one. This one says: ${esc(s.should)} If you ever find yourself standing at the door of ${esc(s.title)}, tip your hat to the file, and remember: the archive keeps itself, it just bills you for it.`,
    `The moral, since you asked and nobody ever does: ${esc(s.should)} Somebody had to write it down. I did. That is what this office is for.`,
    `So the ${esc(s.title)} case closes the way the good ones do: evidence filed, lights off, verdict on the record. ${esc(s.should)} Next time the rain brings a problem like this one around, the desk will know what to do.`,
  ];

  return [pick(openers, n), pick(marks, n + 1), pick(method, n + 2), deeds, pick(closers, n + 3)];
}

function renderTales() {
  const cards = studies.map((s, i) => `
    <a class="talecard fadein" href="#/tales/${s.id}" style="animation-delay:${Math.min(i * 40, 400)}ms">
      <span class="tale-no">CASE ${ROMAN[i]}</span>
      <span class="tale-name">${esc(s.title)}</span>
      <span class="tale-line">“${esc(s.tagline)}”</span>
      <span class="tale-meta">${esc(s.cat)} · ${s.evidence.length} entries on file · ${Math.max(2, Math.round(words(s) / 200))} min under the neon</span>
    </a>`).join("");

  mount("tales", `
  <main class="talesroom">
    <div class="moonglow" aria-hidden="true"></div>
    <header class="taleshead fadein">
      <p class="tales-kicker">NIGHT TALES · OPEN ALL HOURS</p>
      <h1 class="neon">Twenty cases for the small hours.</h1>
      <p class="tales-lede">Every study in the archive began as somebody walking into a room that
        was quietly falling apart and deciding not to pretend. Here they are filed the way I keep
        them: case number, the mark, the method, and the receipts. Rain included at no extra charge.</p>
      <p class="tales-count">${studies.length} cases · ${studies.reduce((a, s) => a + s.evidence.length, 0)} entries · one detective</p>
    </header>
    <section class="talegrid">${cards}</section>
    <footer class="talesfoot">Case files stay open · retellings permitted, attribution kept ·
      <a href="#/library">back to the lit shelves</a></footer>
  </main>`);
}

function renderOneTale(id) {
  const s = byId(id);
  const i = studies.indexOf(s);
  const paras = caseParas(s);

  mount("tales", `
  <main class="talesroom">
    <div class="moonglow" aria-hidden="true"></div>
    <div class="blindlight" aria-hidden="true"></div>
    <div class="talebar">
      <a href="#/tales">← All cases</a>
      <span>Case ${ROMAN[i]} of twenty · ${esc(s.cat)}</span>
      <a href="#/read/${s.id}">Read it as a book →</a>
    </div>
    <article class="talepage fadein">
      <p class="tales-kicker">CASE FILE NO. ${pad(i + 1)}</p>
      <h1>${esc(s.title)}</h1>
      <p class="tale-line">“${esc(s.tagline)}” · filed under the neon, ${esc(s.year)}</p>
      <div class="tale-body">
        <p class="tale-p drop">${paras[0]}</p>
        ${paras.slice(1).map(p => `<p class="tale-p">${p}</p>`).join("")}
      </div>
      <aside class="ledger">
        <p class="ledger-title">The evidence log · ${s.evidence.length} entries</p>
        <ol>${s.evidence.map((e, n) =>
          `<li><span class="ln">${pad(n + 1)}</span>${esc(e)}</li>`).join("")}</ol>
      </aside>
      <div class="moral">
        <span class="moral-tag">Closing narration</span>
        <p>${esc(firstSentence(s.should))}</p>
      </div>
      <div class="tale-links">
        <a href="#/read/${s.id}">Hear it as a bound book →</a>
        <a href="${esc(s.live)}" target="_blank" rel="noopener">Walk the scene ↗</a>
        <a href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">The real file ↗</a>
      </div>
    </article>
    <footer class="talesfoot">Case files stay open · retellings permitted, attribution kept ·
      <a href="#/library">back to the lit shelves</a></footer>
  </main>`);
}

window.renderTales = renderTales;
window.renderOneTale = renderOneTale;
})();
