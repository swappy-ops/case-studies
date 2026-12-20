/* Case study data. Problem / Thinking / Evidence / What it should be.
   Evidence lines are real commit subjects from each repository's history. */
const studies = [
{
  id:"portfolio-helpdesk", title:"Portfolio Help Desk", cat:"Portfolio", year:"2026",
  repo:"portfolio-helpdesk", live:"https://swappy-ops.github.io/portfolio-helpdesk/",
  video:"videos/01-portfolio-helpdesk.mp4",
  tagline:"An orientation page for a portfolio that refuses to be one thing",
  stack:["Static HTML","CSS","Archive Language"],
  problem:"A five-perspective portfolio is hard to enter. Visitors land on one view and assume it is the whole site. The work needed a front door that explains the perspectives without turning into a manual.",
  thinking:"Treat orientation as a designed surface, not a README. Build a small design system first, then let the help desk be its first implementation: numbered sections, one idea per screen, typography doing the hierarchy work.",
  evidence:["Add standalone portfolio help desk page","Establish Archive Language design system","Use Garamond and Helvetica, drop external fonts","Keep header on one line at mobile widths","Add Terminal access layer and ambient village atmosphere","Swap signal colour to FinalPortfolio ember orange","Inhabit the world: regions, behaviour scheduling, a denser city"],
  should:"Keep it as the canonical entry. Add a four-line summary of each perspective above the links so a visitor can choose before they click, and sync the numbering whenever a new mode lands in the main portfolio."
},
{
  id:"gaming-portfolio", title:"Gaming Portfolio", cat:"Portfolio", year:"2026",
  repo:"GamingPortfolio", live:"https://swappy-ops.github.io/GamingPortfolio/",
  video:"videos/02-gaming-portfolio.mp4",
  tagline:"Eleven interfaces, one archive, no portfolio template",
  stack:["React","TypeScript","Vite","Framer Motion"],
  problem:"A designer with systems, product and sound work cannot fit into a three-card grid. The standard portfolio flattens range. This one needed the medium to demonstrate the person.",
  thinking:"Make each interface diegetic. Instead of a page about a game console, build a console. Every selector has its own input model and motion language, but all eleven read from one shared archive so the content stays consistent.",
  evidence:["Gaming portfolio: initial deploy","Rebuild all eleven interfaces as diegetic game screens with full motion design","Six selector consoles plus sound, parallax and interaction audit fixes"],
  should:"The shell is done. The unfinished part is depth: each console still points to summaries. Wire a real case page behind every game screen so choosing an artefact leads somewhere, and add keyboard navigation so the interfaces are not mouse-only."
},
{
  id:"final-portfolio", title:"Final Portfolio", cat:"Portfolio", year:"2026",
  repo:"FinalPortfolio", live:"https://swappy-ops.github.io/FinalPortfolio/",
  video:"videos/03-final-portfolio.mp4",
  tagline:"One archive, five ways into it",
  stack:["React","TypeScript","Vite","Playwright","Node"],
  problem:"Five portfolio directions had grown into five disconnected sites. The same work was being retold four times, with different names and different counts. That is a maintenance problem disguised as a design problem.",
  thinking:"Separate the archive from its presentations. One dataset of pieces, one narrative system, then five views that zoom out from a personal universe. Case pages use a fixed shape: one-sentence problem, process arc, live demo in the first fold.",
  evidence:["Add Universe as default entry point with case-study exits","Case pages: one-sentence problem statements, process arc, live demo first fold","Capture 34 flow screens of the running builds into public/shots","Daybook: drop the three Maut ka Mela pieces, every count now derives from the archive","Narrative System artefact rebuilt with the current titled-piece dataset","Rename Biodata mode to Work: pill label, /work route, front page at /portfolio","Add Niharika review checklist with decisions and open asks","fix(fonts): point board.css at src/fonts so Vite bundles the serif faces"],
  should:"This is the closest project to finished. What remains is a content pipeline: add a piece once in the archive and have all five views update. Move the review checklist into that pipeline as a publish gate."
},
{
  id:"space-portfolio", title:"Space Portfolio", cat:"Portfolio", year:"2026",
  repo:"SpacePortfolio", live:"https://swappy-ops.github.io/SpacePortfolio/",
  video:"videos/04-space-portfolio.mp4",
  tagline:"The archive drawn as a sky",
  stack:["React","TypeScript","Vite"],
  problem:"A list of projects cannot show relative scale. Some work was a two-day sketch, some was a year-long system, and the page treated them identically.",
  thinking:"Use space as the organising metaphor. Place work as stars at different distances; solve the hard part, which is label collision and edge overflow, with measured layout rather than hand tuning.",
  evidence:["THE UNIVERSE: one portfolio, four perspectives","Name as the centre, uniform work tiles, one brief CTA","Universe: collision-aware label placement","Universe: overflow-measured label flip","Universe: flip labels near right edge, fit headroom"],
  should:"The placement logic is solid but the dataset is small. Finish it by letting distance encode real duration and team size, and give each star a predictable route so a link can be shared."
},
{
  id:"rpg-portfolio", title:"RPG Portfolio", cat:"Portfolio", year:"2026",
  repo:"RPGPortfolio", live:"https://swappy-ops.github.io/RPGPortfolio/",
  video:"videos/05-rpg-portfolio.mp4",
  tagline:"A character sheet as a professional identity",
  stack:["React","TypeScript","Vite"],
  problem:"Skills pages are claims without evidence. A visitor reads 'systems thinking' and has to take it on faith.",
  thinking:"Turn each capability into an inventory item with a level and a description. The character screen is playful on the surface but the structure underneath is a competency map, and the explorable board gives the work somewhere to live.",
  evidence:["RPG-style portfolio: character screen, editorial site, explorable board"],
  should:"Decorative levels read as arbitrary. Tie each level to a count of shipped artefacts or years of practice, and link equipment entries to the actual case studies so play leads to proof."
},
{
  id:"studio-portfolio", title:"Studio Portfolio", cat:"Portfolio", year:"2026",
  repo:"StudioPortfolio", live:"https://swappy-ops.github.io/StudioPortfolio/",
  video:"videos/06-studio-portfolio.mp4",
  tagline:"An independent practice, stated plainly",
  stack:["React","TypeScript","Vite"],
  problem:"A generalist practice spanning design, systems, sound and words looks unfocused when presented as a single discipline. The site had to hold four practices without apology.",
  thinking:"Use an editorial structure. Separate Work, About, Timeline, Writing and Contact, and let the writing carry the connections that a grid of projects cannot. Ship the deploy mechanics first so the URL is stable.",
  evidence:["Initial portfolio: Vite + React site with GitHub Pages deploy","Fix routing for GitHub Pages project subpath: base-aware router + 404.html SPA fallback","Document repo-name/base coupling in README"],
  should:"The navigation and routing are sound. The work pages are the gap: each one needs a short problem, the decision made, and the outcome, using the same shape as the Final Portfolio case pages."
},
{
  id:"apon", title:"Apon", cat:"Commerce", year:"2026",
  repo:"apon", live:"https://swappy-ops.github.io/apon/",
  video:"videos/07-apon-storefront.mp4",
  tagline:"A considered edit of sarees, with a real order desk behind it",
  stack:["React","Vite","Express","SQLite","Cashfree","better-sqlite3"],
  problem:"A single seller with a small catalogue cannot run a marketplace. Orders arrive as scattered messages, colourways go untracked, and payment confirmation is manual. The storefront and the order record were the same problem.",
  thinking:"Build one storefront served by one Express API over one SQLite file. Catalogue generation is scripted so product pages stay in sync, checkout is hosted by Cashfree to avoid handling card data, and WhatsApp is the handoff when a customer wants to talk.",
  evidence:["Initial import: WhatsApp-first saree pilot","Add colourway catalogue generation for HTML and CSV","Build order record, buyer tracking and delivery dispute desk","Add Cashfree hosted checkout with sandbox default","fix(deploy): build Pages bundle with /apon/ base instead of /aponfinal/","Anchored Lissajous particle field, harmonic medallion, proximity threads","Handle 405 from static hosts in order fallback"],
  should:"The code is complete but only the storefront is public. Finish it by hosting the API with a persistent disk, moving Cashfree to live keys, and publishing the buyer tracking route. Until then the site is a catalogue, not a shop."
},
{
  id:"aponfinal", title:"Apon Final", cat:"Commerce", year:"2026",
  repo:"aponfinal", live:"https://swappy-ops.github.io/aponfinal/",
  video:"videos/08-aponfinal-storefront.mp4",
  tagline:"The shipped cut of the storefront",
  stack:["React","Vite","Express","SQLite","Cashfree"],
  problem:"The pilot had to become a release candidate without breaking the catalogue or the work-in-progress developer flow.",
  thinking:"Freeze the visual system, harden the static-host fallbacks, and compress the header behaviour on collection pages. Repeated hero-particle commits show the team iterating on atmosphere until it settled.",
  evidence:["Recolour Benki par and add static WhatsApp order fallback","Handle 405 from static hosts in order fallback","Collapse the colour filter behind a compact header on collection pages","Align the view-all link to the header baseline and keep the card footer from shrinking","Three-layer snow-globe hero particles; slower breathing mandala","Anchored Lissajous particle field, harmonic medallion, proximity threads"],
  should:"This is the better of the two Apon builds and should be the public face. Retire apon or make it an explicit archive, so search results and case-study links stop pointing at two versions of one store."
},
{
  id:"cott", title:"Cott", cat:"Commerce", year:"2026",
  repo:"cott", live:"https://swappy-ops.github.io/cott/",
  video:"videos/09-cott-storefront.mp4",
  tagline:"A design tribute to Shantipur weaving, reduced to the essentials",
  stack:["React","Vite","TypeScript"],
  problem:"The full Apon stack was more than a prototype needed. A design study could prove the storefront idea without a database, accounts or payment collection.",
  thinking:"Strip the system down. Keep the catalogue, the bag and a WhatsApp handoff; drop everything that requires a server. The build guard on the seller number is deliberate, it refuses to ship a storefront with a fake contact.",
  evidence:["Prepare Cott for cloud deployment","Replace catalogue artwork with sourced saree photos","fix: rebase router and public assets for the /cott/ project path"],
  should:"Now finished as a static piece. The honest limit is that it is a tribute, not a shop: values are illustrative and no payment is taken. Label that in the first fold so it reads as a design study rather than a broken checkout."
},
{
  id:"shantipur", title:"Shantipur", cat:"Commerce", year:"2026",
  repo:"Shantipur", live:"https://shantipur.onrender.com/",
  video:"videos/21-shantipur-storefront.mp4",
  tagline:"The operational pilot behind the storefronts",
  stack:["Express","SQLite","Cashfree","WhatsApp"],
  problem:"A picture-first storefront is easy. Recording an order, handling a webhook, surviving a duplicate callback and letting the seller update status are the parts that actually break a small business.",
  thinking:"Treat the order record as the centre and everything else as an edge. Sandbox-first payment configuration, idempotency keys, signed admin access, and a documented set of blockers instead of pretending the pilot is production.",
  evidence:["Initial import: saree store pilot","Option 3: PC hosting script, checkout and tracking hardening, tests","Live pilot verification: seller config, security hardening, sandbox E2E checks"],
  should:"Real orders need three things the repo cannot supply: a durable host with a disk, live Cashfree credentials and genuine product photography. The pilot is functionally complete; it is infrastructure and content that are unfinished."
},
{
  id:"digidhaara", title:"DigiDhaara", cat:"Client & Place", year:"2026",
  repo:"digidhaara", live:"https://swappy-ops.github.io/digidhaara/",
  video:"videos/10-digidhaara.mp4",
  tagline:"Two domains, six static prototypes, one foundation",
  stack:["Static HTML","Prototyping"],
  problem:"A foundation needed to show what a community cloud and a marketplace could feel like before either existed. A written proposal would not settle the argument.",
  thinking:"Prototype the shape, not the system. Separate the community cloud from the storefront, then make each idea its own standalone page so stakeholders can compare them side by side.",
  evidence:["Initial proposal and concept prototypes for DigiDhaara Foundation"],
  should:"Finished as a set of documents. To turn it into a product, pick one prototype as the base, define the content model, and put real community data behind it. Until then it is a conversation piece, and that is fine."
},
{
  id:"stone-age-huts", title:"Stone Age Huts", cat:"Client & Place", year:"2026",
  repo:"StoneAgeHuts", live:"https://swappy-ops.github.io/StoneAgeHuts/",
  video:"videos/11-stone-age-huts.mp4",
  tagline:"A growth proposal and a quotation, published rather than emailed",
  stack:["Static HTML","Documents"],
  problem:"A client in Pangot needed a decision document they could revisit, forward and quote from. A PDF attachment would go stale the moment a number changed.",
  thinking:"Publish the proposal as a page. Proposal and quotation stay separate so one can be shared without the other, and both live at a stable URL.",
  evidence:["Initial proposal and quotation for Stone Age Huts","Clean up junk files, add .gitignore"],
  should:"The content is dated and the validity window ended in July 2026. A finished version would mark the document as historical, or refresh the figures and reissue it. Keeping a stale quote live is worse than archiving it."
},
{
  id:"stars-pines-site", title:"Stars & Pines", cat:"Client & Place", year:"2026",
  repo:"stars-pines", live:"https://swappy-ops.github.io/stars-pines/",
  video:"videos/14-stars-pines-site.mp4",
  tagline:"A mountain home that sells curiosity before amenities",
  stack:["Static HTML","Firebase","PWA"],
  problem:"A guesthouse site had one job: make someone want to stay. Most hospitality sites lead with room specs and lose the reason people came to the ridge in the first place.",
  thinking:"Reframe the narrative around curiosity rather than explanation. Stories from the Ridge and the Property Journey carry the visitor, then the portal links do the practical work.",
  evidence:["feat: add Stories from the Ridge + Property Journey sections","refactor: reframe website narrative — curiosity over explanation","Stars & Pines V2 — complete hospitality system","fix(pages): link Guest Portal to guest-portal.html so it resolves on the project site"],
  should:"The marketing layer works. The guest portal needs a real Firebase project; the shipped site uses placeholder configuration, so the portal entry cannot complete. Finish by wiring production Firebase and replacing the external stock image that fails to load."
},
{
  id:"semantic-cognition-archive", title:"Semantic Observatory", cat:"Research & Systems", year:"2026",
  repo:"semantic-cognition-archive", live:"https://swappy-ops.github.io/semantic-cognition-archive/",
  video:"videos/12-semantic-archive.mp4",
  tagline:"A poetic archive that refuses the search box",
  stack:["Next.js","Framer Motion","Tailwind"],
  problem:"Associative thought does not move in a straight line. A conventional archive with filters and a search field destroys the very quality the research was studying.",
  thinking:"Build a space where traversal is semantic and atmospheric. The README's emotional foreword became the interaction spec: weight, pause and recurrence over speed and precision.",
  evidence:["feat: add standalone html demo version","feat: align fast-demo.html with philosophical interaction and cognitive load","feat: align interaction architecture with emotional foreword philosophy","fix: improve accessibility and traversal responsiveness","chore: add empty directory structure for research data"],
  should:"Only the standalone demo is deployed. The Next.js application and the research data directory are unfinished. Finish by publishing the real build and filling the research folder, otherwise the claim outruns the evidence."
},
{
  id:"portfolio-observatory", title:"Portfolio Observatory", cat:"Research & Systems", year:"2026",
  repo:"portfolio_obervatory", live:"https://swappy-ops.github.io/portfolio_obervatory/",
  video:"videos/13-portfolio-observatory.mp4",
  tagline:"Eight NID portfolios, captured and compared",
  stack:["Playwright","Python","React","D3","Node"],
  problem:"Design education is full of opinions about what a good portfolio looks like, with no shared evidence. Comparing eight sites by hand is slow and subjective.",
  thinking:"Capture first, analyse second. A Playwright pipeline freezes the sites, extracts colours and metadata into a dataset, and a React visualisation layer makes the comparison inspectable.",
  evidence:["Add portfolio capture pipeline and comparative analysis","Docs: expand root README and add Amity WorkGraph next-phase plan","Docs: remove WorkGraph planning folder (separate project)"],
  should:"The static report is live but the visualisation app is not, and the screenshot set is deliberately partial. Finish by deploying the React app against the full dataset and crediting the eight source portfolios explicitly."
},
{
  id:"projskep", title:"ProjSkep", cat:"Research & Systems", year:"2026",
  repo:"ProjSkep", live:"https://swappy-ops.github.io/ProjSkep/",
  video:"videos/17-projskep.mp4",
  tagline:"Semantic retrieval for a hundred thousand audio assets",
  stack:["C++","HNSW","Web UI"],
  problem:"A creative library of 100k+ sounds cannot be searched by filename. The gap between intent ('warm rain, distant traffic') and the file is the actual problem.",
  thinking:"Turn audio into a topology. FFT analysis produces vectors, an HNSW index makes them traversable, and the SYGIL interface shows the neighbourhood rather than a result list.",
  evidence:["feat: add high-fidelity master showcase demo","feat(phase3): production implementation blueprints and runtime substrate","Stabilize Phase 1.6: fix build errors, enable HNSW backend","Deploy Live UI Demo: synchronize SYGIL topology interface to GitHub Pages","Finalize Phase 1.6 Documentation and codebase stabilization"],
  should:"The docs site and the C++ core exist, but they do not meet. Finish by shipping a small indexed demo dataset with the web UI so a visitor can actually query the topology. Right now the interface is a rendering of a claim."
},
{
  id:"lifeos-webui", title:"LifeOS WebUI", cat:"Research & Systems", year:"2026",
  repo:"lifeos_webui", live:"https://swappy-ops.github.io/lifeos_webui/",
  video:"videos/16-lifeos-webui.mp4",
  tagline:"A daily intelligence layer over personal telemetry",
  stack:["Static HTML","FastAPI","Ollama"],
  problem:"Sleep, movement, spending, study and journaling live in five apps. None of them tells you what the last seven days actually meant.",
  thinking:"Keep everything local. The UI is a thin reflection surface over a FastAPI layer and a local model, so the data never leaves the machine.",
  evidence:["lifeos webui","Added README documentation","Update README.md"],
  should:"The deployed page is the outer shell: every figure comes from a localhost API that is not public. This is correct for a private telemetry tool. To make it a case study, ship a seeded demo dataset so the reflection view can be seen without the local stack."
},
{
  id:"campaign-control", title:"Campaign Control Desk", cat:"Research & Systems", year:"2026",
  repo:"Campaign-Control", live:"https://swappy-ops.github.io/Campaign-Control/",
  video:"videos/15-campaign-control.mp4",
  tagline:"A reusable runtime wearing a real-estate skin",
  stack:["Python","SQLite","FastAPI","HTML"],
  problem:"Campaign operations need retries, leases and an audit log. Those mechanics are generic, but they were about to be written inside one real-estate app.",
  thinking:"Separate the Core runtime from the campaign application. The first consumer proves the runtime works, and the standalone HTML desk is the visible face of it.",
  evidence:["Add reusable Core runtime and campaign workflows","fix(pages): load app.js relatively so the project site works under /Campaign-Control/"],
  should:"The public page only shows the sign-in shell. Finish by deploying the Python runtime behind it, or by publishing a read-only demo workspace. Without one of those, the case study has no observable behaviour."
},
{
  id:"s-p", title:"Stars & Pines V2", cat:"Research & Systems", year:"2026",
  repo:"s-p", live:"https://stars-and-pines.onrender.com/",
  video:"videos/stars-and-pines-5-apps.mp4",
  tagline:"One backend, one SQLite file, five apps, no cloud between check-in and bill",
  stack:["FastAPI","SQLite","Single-file HTML"],
  problem:"A small guesthouse cannot run five SaaS subscriptions. Staff need one system that works on a cheap LAN box and keeps operating when the internet drops.",
  thinking:"Local-first architecture: raw SQL, no ORM, single-file apps with no build step, and one shared API client. Staff routes use bearer tokens, guest routes use a token from a QR code.",
  evidence:["Stars & Pines V2 — complete hospitality system","Rewrite README to match current architecture and apps"],
  should:"The system now runs publicly on Render, but free-tier storage is ephemeral so guest records reset on restart. A paid instance with a persistent disk is the single change that turns this from a demo into a usable operations system."
},
{
  id:"amity-workgraph", title:"Amity WorkGraph", cat:"Research & Systems", year:"2026",
  repo:"amity-workgraph", live:"https://amity-workgraph.onrender.com/",
  video:"videos/22-amity-workgraph.mp4",
  tagline:"A closed-campus opportunity market, not another job board",
  stack:["React","Vite","Express","SQLite"],
  problem:"Open marketplaces are wrong for a campus. Students and faculty need a closed network where identity is known, opportunities are local, and trust is assumed rather than verified.",
  thinking:"Domain-first naming and a talent graph roadmap. The deployment history shows the real friction was not the product but the workspace layout: Vercel config, project root, then a Render backend with a rewrite for the frontend.",
  evidence:["Rename Nexus to Amity WorkGraph and update README","Expand README with detailed project information","Docs: fix broken markdown and add talent-graph roadmap","Make deployment Vercel-ready with cloud setup wizard","Fix Vercel deploy: services config + workspace root, correct project root dir"],
  should:"The full app is live now. What is missing is the graph the roadmap promised: matching students to opportunities through skills and past work rather than a keyword feed. That is the differentiator, and it is still a plan."
}
];
