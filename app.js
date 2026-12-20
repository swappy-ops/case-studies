const root = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cats = ['All', ...new Set(studies.map(s => s.cat))];
let filter = 'All';

function landing() {
  const list = studies.filter(s => filter === 'All' || s.cat === filter);
  root.innerHTML = `
  <div class="wrap">
    <section class="hero">
      <div class="kicker">Case Studies <span class="sep">/</span> 2026</div>
      <h1>Twenty projects, and the problems they answer.</h1>
      <p class="lede">Each study opens with a recording of the live build, then sets out the problem it was made for, the thinking behind it, the commit history that shows what was actually tried, and what it would still take to finish.</p>
      <dl class="hero-meta">
        <div><dt>Studies</dt><dd>${studies.length}</dd></div>
        <div><dt>Recorded decisions</dt><dd>${studies.reduce((n,s)=>n+s.evidence.length,0)}</dd></div>
        <div><dt>Flow recordings</dt><dd>25</dd></div>
        <div><dt>Live builds</dt><dd>22</dd></div>
      </dl>
    </section>

    <div class="switchbar">
      <div class="switch" role="tablist" aria-label="Filter studies by category">
        ${cats.map(c => {
          const n = c === 'All' ? studies.length : studies.filter(s => s.cat === c).length;
          return `<button class="seg ${c===filter?'on':''}" role="tab" aria-selected="${c===filter}" data-c="${esc(c)}">${esc(c)}<span class="cnt">${n}</span></button>`;
        }).join('')}
      </div>
      <div class="showing" aria-live="polite">${list.length} of ${studies.length}</div>
    </div>

    <div class="index" role="list">
      ${list.map((s,i) => `
      <a class="row" role="listitem" href="#/${s.id}">
        <span class="num">${String(studies.indexOf(s)+1).padStart(2,'0')}</span>
        <span class="main">
          <span class="title">${esc(s.title)}</span>
          <span class="tagline">${esc(s.tagline)}</span>
        </span>
        <span class="cat">${esc(s.cat)}</span>
        <span class="year">${esc(s.year)}</span>
        <span class="go">Watch flow <span aria-hidden="true">&rarr;</span></span>
      </a>`).join('')}
    </div>
  </div>`;

  const segs = [...root.querySelectorAll('.seg')];
  segs.forEach((b, idx) => {
    b.onclick = () => { filter = b.dataset.c; landing(); };
    b.onkeydown = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = segs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + segs.length) % segs.length];
      filter = next.dataset.c;
      landing();
      root.querySelector('.seg.on')?.focus();
    };
  });
}

function detail(s) {
  const i = studies.indexOf(s);
  const prev = studies[(i - 1 + studies.length) % studies.length];
  const next = studies[(i + 1) % studies.length];
  root.innerHTML = `
  <div class="wrap detail">
    <a class="back" href="#">&larr; All studies</a>

    <figure class="player">
      <video src="${esc(s.video)}" controls autoplay muted playsinline preload="auto" aria-label="Flow recording of ${esc(s.title)}"></video>
      <figcaption>Flow recording <span class="dot">&middot;</span> ${esc(s.title)} <span class="dot">&middot;</span> live build</figcaption>
    </figure>

    <header class="dhead">
      <div class="kicker">${String(i+1).padStart(2,'0')} <span class="sep">/</span> ${esc(s.cat)} <span class="sep">/</span> ${esc(s.year)}</div>
      <h1>${esc(s.title)}</h1>
      <p class="sub">${esc(s.tagline)}</p>
      <div class="dmeta">${s.stack.map((t,j)=>`<span class="tag ${j===0?'a':''}">${esc(t)}</span>`).join('')}</div>
      <div class="plinks">
        <a class="btn" href="${esc(s.live)}" target="_blank" rel="noopener">Open live site <span aria-hidden="true">&nearr;</span></a>
        <a class="btn ghost" href="https://github.com/swappy-ops/${esc(s.repo)}" target="_blank" rel="noopener">Read the repository <span aria-hidden="true">&nearr;</span></a>
        <a class="btn ghost" href="${esc(s.video)}" download>Download recording</a>
      </div>
    </header>

    <section class="sec">
      <div class="lab"><span class="n">01</span> The problem</div>
      <div class="body"><p>${esc(s.problem)}</p></div>
    </section>

    <section class="sec">
      <div class="lab"><span class="n">02</span> The thinking</div>
      <div class="body"><p>${esc(s.thinking)}</p></div>
    </section>

    <section class="sec">
      <div class="lab"><span class="n">03</span> What the commits show</div>
      <div class="body">
        <p class="note">The commit history, in order. What was tried, not what was claimed afterwards.</p>
        <ol class="timeline">${s.evidence.map(m=>`<li>${esc(m)}</li>`).join('')}</ol>
      </div>
    </section>

    <section class="sec">
      <div class="lab"><span class="n">04</span> What it should be</div>
      <div class="body"><p class="closing">${esc(s.should)}</p></div>
    </section>

    <nav class="pager" aria-label="More studies">
      <a href="#/${prev.id}"><span class="l">&larr; Previous study</span><span class="t">${esc(prev.title)}</span></a>
      <a href="#/${next.id}" class="next"><span class="l">Next study &rarr;</span><span class="t">${esc(next.title)}</span></a>
    </nav>
  </div>`;
  window.scrollTo(0,0);
}

function route() {
  const id = location.hash.replace(/^#\/?/, '');
  const s = studies.find(x => x.id === id);
  s ? detail(s) : landing();
}
window.addEventListener('hashchange', route);
route();
