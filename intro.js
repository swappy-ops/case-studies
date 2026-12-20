/* THE ARCHIVE — opening sequence.
   Only on a fresh landing: outside world alone → inside room looking out → camera shifts to the bookshelf. */
(function () {
  const html = document.documentElement;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const h = location.hash;
  const landing = h === "" || h === "#" || h === "#/" || h === "#/library";
  if (!landing || REDUCED) return;

  /* set before world.js's DOMContentLoaded checkRoute runs, so the world builds for the intro */
  html.classList.add("intro-world");

  const T_OUTSIDE = 3800;   // outside view only
  const T_ROOM = 2800;      // inside the room, looking out the window
  const T_SHIFT = 1500;     // pan to the bookshelf

  let stage = 0, done = false, timers = [];

  function build() {
    const el = document.createElement("div");
    el.id = "intro";
    el.className = "intro phase-outside";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `
      <div class="intro-room">
        <div class="intro-wall intro-wall-top"></div>
        <div class="intro-wall intro-wall-bottom"></div>
        <div class="intro-wall intro-wall-left"></div>
        <div class="intro-wall intro-wall-right"></div>
        <div class="intro-window">
          <div class="intro-mullion-v"></div>
          <div class="intro-mullion-h"></div>
          <div class="intro-curtain intro-curtain-l"></div>
          <div class="intro-curtain intro-curtain-r"></div>
          <div class="intro-sill"></div>
        </div>
        <div class="intro-lamp"><i></i></div>
      </div>
      <div class="intro-hint">click or tap to enter</div>`;
    document.body.appendChild(el);
    el.addEventListener("click", skip);
    return el;
  }

  function setStage(n) {
    stage = n;
    const el = document.getElementById("intro");
    if (!el) return;
    el.classList.remove("phase-outside", "phase-room", "phase-shift");
    el.classList.add(["phase-outside", "phase-room", "phase-shift"][n]);
    if (n === 2) html.classList.add("intro-shift");
  }

  function finish() {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    timers = [];
    const el = document.getElementById("intro");
    if (el) {
      el.classList.add("phase-done");
      setTimeout(() => el.remove(), 900);
    }
    html.classList.remove("intro-world", "intro-shift");
    if (window.WorldEngine) window.WorldEngine.wikiVisible();
    document.removeEventListener("keydown", onKey);
  }

  function skip() {
    if (done) return;
    if (stage < 2) {
      timers.forEach(clearTimeout);
      timers = [];
      setStage(2);
      timers.push(setTimeout(finish, 950));
    } else {
      finish();
    }
  }

  function onKey(e) {
    if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); skip(); }
  }

  function start() {
    build();
    document.addEventListener("keydown", onKey);
    timers.push(setTimeout(() => setStage(1), T_OUTSIDE));
    timers.push(setTimeout(() => setStage(2), T_OUTSIDE + T_ROOM));
    timers.push(setTimeout(finish, T_OUTSIDE + T_ROOM + T_SHIFT));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
