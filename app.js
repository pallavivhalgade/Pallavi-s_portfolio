const $ = (selector) => document.querySelector(selector);
const themeButton = $('#theme');
function updateThemeLabel() { const dark = document.documentElement.dataset.theme === 'dark'; themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`); themeButton.textContent = dark ? '☀' : '☾'; themeButton.title = themeButton.getAttribute('aria-label'); document.querySelector('meta[name="theme-color"]').content = dark ? '#221f1a' : '#f6f2e9'; }
updateThemeLabel();
themeButton.addEventListener('click', () => { const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = theme; try { localStorage.setItem('pv-beige-theme', theme); } catch {} document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#221f1a' : '#f6f2e9'; themeButton.textContent = theme === 'dark' ? '☾' : '☀'; updateThemeLabel(); });
const menu = $('#menu'), navigation = $('#navigation');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation'); navigation.classList.remove('open'); }
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); navigation.classList.toggle('open', open); });
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
document.addEventListener('click', e => { if (!e.target.closest('.header')) closeMenu(); });
const wideScreen = matchMedia('(min-width: 1101px)'); wideScreen.addEventListener('change', closeMenu);
const navLinks = [...navigation.querySelectorAll('a')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
let scrollQueued = false;
function updateNavigation() { let active; for (const section of sections) { if (section.getBoundingClientRect().top < 180) active = section.id; } navLinks.forEach(a => { const selected = a.hash === `#${active}`; a.classList.toggle('active', selected); if (selected) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); scrollQueued = false; }
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateNavigation); } }, { passive: true }); updateNavigation();
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { const filter = button.dataset.filter; let count = 0; document.querySelectorAll('[data-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); }); document.querySelectorAll('.project-card').forEach(card => { card.hidden = filter !== 'all' && !card.dataset.category.split(' ').includes(filter); if (!card.hidden) count++; }); $('.project-count').textContent = `${count} ${count === 1 ? 'project' : 'projects'}`; }));
const projects = {
  "smartcache": {
    "title": "SmartCache AI",
    "label": "01 / LLM INFRASTRUCTURE · OBSERVABILITY",
    "description": "A cloud-hosted, multi-tenant LLM caching and observability platform that reduces redundant generation requests while demonstrating safe reuse and tenant isolation.",
    "features": [
      "FastAPI routes stable policies directly, checks exact cache and equivalent support intentions in PostgreSQL, and uses Groq to plan validated facts on eligible misses. Reviewed MiniLM questions also use pgvector.",
      "Northstar uses a 30-day policy and Harbor a 14-day policy. PostgreSQL Row-Level Security, separate restricted logins, cache compatibility and expiry keep their records separate. Public commerce requests use bounded, credential-specific warm connection pools.",
      "Request playground, session analytics and request logs show measured latency and reported provider tokens separately from estimated savings.",
      "340 offline checks (170 distinct questions across two tenants) passed after fixes, with zero observed false semantic hits in those development sets. A separate 120-request warm-cache burst at concurrency 10 passed using an in-memory adapter with zero real provider calls."
    ],
    "note": "Fictional retail policies, constrained Groq response planning, conservative intent matching and reviewed embeddings. The 30 December maintenance rerun reproduced the 300 primary checks, 40 follow-up checks and 120-request in-memory workload. These use stubbed provider/persistence boundaries and are not an independent estimate of production accuracy or hosting capacity; isolated PostgreSQL tests were not rerun in that maintenance session. No real customer onboarding or arbitrary semantic retrieval.",
    "links": [
      [
        "Open live demo",
        "https://smartcache-ai.vercel.app/"
      ],
      [
        "Explore source",
        "https://github.com/pallavivhalgade/smartcache-ai"
      ],
      [
        "Read current architecture and verification",
        "https://github.com/pallavivhalgade/smartcache-ai/blob/main/evaluation/MAINTENANCE_2026-12-30.md"
      ],
      [
        "API reference",
        "https://smartcache-ai.vercel.app/docs"
      ]
    ]
  },
  "career": {
    "title": "CareerPilot AI 2.0",
    "label": "02 / GENERATIVE AI · CAREER INTELLIGENCE",
    "description": "A GenAI career assistant that combines ATS-style résumé matching, skill-gap analysis, seven-day study plans, personalized interview evaluation and context-aware coaching.",
    "features": [
      "The full local FastAPI/Python workflow uses LangChain and LangGraph, ChromaDB semantic embeddings, BM25 keyword retrieval, reciprocal rank fusion and cross-encoder reranking, with per-user retrieval isolation.",
      "Local document intelligence uses Tesseract OCR for scanned PDFs and images. Digital documents use embedded text, and OCR results can be reviewed before analysis.",
      "The hosted Vercel path uses Groq model inference, Neon PostgreSQL-backed accounts and histories, and browser OCR with PDF.js/Tesseract.js. Hosted retrieval uses lexical BM25 and TF-IDF cosine rank fusion, not the full local neural retrieval stack.",
      "Numbered evidence excerpts ground coaching responses; validated study-plan schemas and deterministic fallbacks help handle model failures. Regression checks cover retrieval, isolation, OCR and schema handling."
    ],
    "note": "Local and hosted pipelines differ. Sign-in and configured server-side Groq credentials are required for hosted AI. Grounding scores are heuristic, and offline tests do not guarantee factual accuracy or live model quality. The screenshot is a sample-data preview.",
    "links": [
      [
        "Open live demo",
        "https://careerpilot-ai-three-virid.vercel.app"
      ],
      [
        "Explore source",
        "https://github.com/pallavivhalgade/CareerPilotAI"
      ],
      [
        "Read architecture and evaluation",
        "https://github.com/pallavivhalgade/CareerPilotAI#careerpilot-ai-20-upgrade"
      ]
    ]
  },
  "driver": {
    "title": "DriverGuard AI",
    "label": "03 / COMPUTER VISION · ANDROID",
    "description": "A college-project prototype combining on-device computer vision with driver fatigue and distraction signals.",
    "features": [
      "Google ML Kit face analysis and TensorFlow Lite yawn inference feed a timing and threshold policy.",
      "Voice warnings support English, Hindi and Marathi, subject to installed Android voices.",
      "Configurable emergency contacts and GPS-linked messaging support escalation, with an SMS-composer fallback."
    ],
    "note": "Source and release information are public. Emergency messaging depends on Android permissions, device support and GPS. The project is a prototype, not a certified driver-safety system. Dashboard previews use test data.",
    "links": [
      [
        "Explore source",
        "https://github.com/pallavivhalgade/AI-Based-Driver-Fatigue-and-Distraction-Detection"
      ],
      [
        "Download Android APK v1.3.0",
        "https://github.com/pallavivhalgade/AI-Based-Driver-Fatigue-and-Distraction-Detection/releases/download/v1.3.0/DriverGuard-AI-v1.3.0.apk"
      ],
      [
        "View Android releases",
        "https://github.com/pallavivhalgade/AI-Based-Driver-Fatigue-and-Distraction-Detection/releases"
      ]
    ]
  },
  "interview": {
    "title": "Interview Prep Agent",
    "label": "04 / LLM + NLP · INTERVIEW PREPARATION",
    "description": "A Python application that uses a resume and target job description to make interview preparation more focused.",
    "features": [
      "Resume–job semantic matching with Sentence Transformers and cosine similarity.",
      "Groq LLM integration for requirements, interview questions, skill gaps and preparation plans.",
      "A Streamlit interface with PDF/DOCX parsing and downloadable preparation reports."
    ],
    "note": "Generated guidance should be checked against the candidate’s actual experience and target role.",
    "links": [
      [
        "Open application",
        "https://interview-prep-agent-94gjmmzu9q3w9gp4by8uan.streamlit.app/"
      ],
      [
        "Explore source",
        "https://github.com/pallavivhalgade/interview-prep-agent"
      ]
    ]
  },
  "health": {
    "title": "Smart Health Appointment",
    "label": "05 / DJANGO · INTERNSHIP PROJECT",
    "description": "A healthcare appointment-booking application developed during my Python and Django internship at Manasvi Tech Solutions.",
    "features": [
      "Patient and doctor dashboards support appointment booking and management.",
      "Role-based access separates patient and doctor functionality.",
      "Booking validation and Django backend integration connect the application’s web pages."
    ],
    "note": "The artwork is an illustrative model of the scheduling experience. The repository contains setup and implementation details.",
    "links": [
      [
        "Explore source",
        "https://github.com/pallavivhalgade/smart-health-appointment"
      ],
      [
        "Open application",
        "https://smart-health-appointment-1.onrender.com"
      ]
    ]
  },
  "learnmate": {
    "title": "LearnMate",
    "label": "06 / IBM CLOUD · LEARNING PATHWAYS",
    "description": "An AI learning-path advisor developed during the Edunet Foundation AI & Cloud internship, leveraging IBM SkillsBuild and IBM Cloud.",
    "features": [
      "IBM watsonx and Granite foundation models support personalized course recommendations.",
      "Conversational prompts capture students’ interests, learning goals and current skill levels.",
      "A course-document vector index provides learning context for roadmap recommendations."
    ],
    "note": "The cloud workflow requires an appropriate IBM Cloud configuration. The artwork illustrates the workflow; it is not an application screenshot.",
    "links": [
      [
        "Explore source",
        "https://github.com/pallavivhalgade/learnmate-watsonx"
      ]
    ]
  }
};
const dialog = $('#project-dialog'); let previousFocus;
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => { const project = projects[button.dataset.project]; previousFocus = button; $('#dialog-title').textContent = project.title; $('#dialog-label').textContent = project.label; $('#dialog-description').textContent = project.description; $('#dialog-features').replaceChildren(...project.features.map(feature => { const p = document.createElement('p'); p.textContent = feature; return p; })); $('#dialog-note').textContent = project.note; $('#dialog-note').hidden = !project.note; $('#dialog-links').replaceChildren(...project.links.map(([label, href]) => { const a = document.createElement('a'); a.textContent = `${label} ↗`; a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; })); dialog.showModal(); document.body.style.overflow = 'hidden'; }));
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { const r = dialog.getBoundingClientRect(); if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close(); });
dialog.addEventListener('close', () => { document.body.style.overflow = ''; previousFocus?.focus({ preventScroll: true }); });
let toastTimeout;
function toast(message) { clearTimeout(toastTimeout); $('#toast').textContent = message; $('#toast').classList.add('visible'); toastTimeout = setTimeout(() => $('#toast').classList.remove('visible'), 3500); }
$('#copy-email').addEventListener('click', async () => { try { await navigator.clipboard.writeText('vhalgadepallavi45@gmail.com'); toast('Email address copied. Let’s connect!'); } catch { toast('Email: vhalgadepallavi45@gmail.com'); } });
$('#year').textContent = new Date().getFullYear();
