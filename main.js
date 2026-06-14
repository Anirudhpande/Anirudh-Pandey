/* ================================================================
   main.js — Anirudh Pandey Portfolio
   Vanilla JS — No dependencies, no frameworks, total control
================================================================ */

'use strict';

// ── Utilities ────────────────────────────────────────────────────

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

// ── Loader ───────────────────────────────────────────────────────

(function initLoader() {
  const loader = $('#loader');
  if (!loader) return;

  // Hide loader after fonts + small delay
  const hide = () => {
    loader.classList.add('is-hidden');
    document.body.style.overflow = '';
    initRevealObserver();
    initSkillBars();
    initDescriptorCycle();
  };

  document.body.style.overflow = 'hidden';

  if (document.readyState === 'complete') {
    setTimeout(hide, 1400);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 1400));
  }
})();

// ── Custom Cursor ────────────────────────────────────────────────

(function initCursor() {
  const cursor   = $('#cursor');
  const follower = $('#cursorFollower');
  if (!cursor || !follower) return;

  // Check touch device
  if (window.matchMedia('(hover: none)').matches) return;

  let mx = 0, my = 0;
  let fx = 0, fy = 0;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function followCursor() {
    fx += (mx - fx) * 0.1;
    fy += (my - fy) * 0.1;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    rafId = requestAnimationFrame(followCursor);
  }
  rafId = requestAnimationFrame(followCursor);

  // Hover effects
  const hoverEls = $$('a, button, .project-screen, .contact-social, .pillar');

  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('is-hovering');
      follower.classList.add('is-hovering');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-hovering');
      follower.classList.remove('is-hovering');
    });
  });
})();

// ── Navigation ───────────────────────────────────────────────────

(function initNav() {
  const nav     = $('#nav');
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  const mobileLinks = $$('.mobile-link');

  if (!nav) return;

  // Scroll state
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scroll = window.scrollY;

    if (scroll > 60) {
      nav.classList.add('is-scrolled');
    } else {
      nav.classList.remove('is-scrolled');
    }

    lastScroll = scroll;
  }, { passive: true });

  // Mobile menu
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuBtn.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  // Active link on scroll
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('is-active',
            link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));
})();

// ── Hero Canvas — Organic Network ────────────────────────────────

(function initHeroCanvas() {
  const canvas = $('#heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, nodes, raf;
  const COUNT = 60;
  const MAX_DIST = 160;
  const ACCENT = [212, 255, 0];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createNodes() {
    nodes = Array.from({ length: COUNT }, () => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r:  Math.random() * 1.5 + 0.5,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Update & bounce
    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    // Draw connections
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.25;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},0.5)`;
      ctx.fill();
    });

    raf = requestAnimationFrame(draw);
  }

  // Mouse repulsion
  let mouseX = -9999, mouseY = -9999;
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

    nodes.forEach(n => {
      const dx = n.x - mouseX;
      const dy = n.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        const force = (100 - dist) / 100;
        n.vx += (dx / dist) * force * 0.3;
        n.vy += (dy / dist) * force * 0.3;
        // Speed limit
        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
        if (speed > 2) { n.vx = (n.vx / speed) * 2; n.vy = (n.vy / speed) * 2; }
      }
    });
  });

  const ro = new ResizeObserver(() => {
    resize();
    createNodes();
  });
  ro.observe(canvas);

  resize();
  createNodes();
  draw();
})();

// ── Hero Descriptor Cycle ────────────────────────────────────────

function initDescriptorCycle() {
  const items = $$('.descriptor-item');
  if (!items.length) return;

  let current = 0;

  setInterval(() => {
    items[current].classList.add('is-leaving');
    items[current].classList.remove('active');

    setTimeout(() => {
      items[current].classList.remove('is-leaving');
      current = (current + 1) % items.length;
      items[current].classList.add('active');
    }, 500);
  }, 2800);
}

// ── Scroll Reveal ────────────────────────────────────────────────

function initRevealObserver() {
  const revealEls = $$('.reveal, .reveal-tag');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings in the same parent
        const siblings = $$('.reveal, .reveal-tag', entry.target.parentElement);
        const idx = siblings.indexOf(entry.target);
        const delay = idx * 80;

        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, delay);

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px',
  });

  revealEls.forEach(el => observer.observe(el));
}

// ── Skill Bars ───────────────────────────────────────────────────

function initSkillBars() {
  const skillItems = $$('.skill-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const level = entry.target.dataset.level || 0;
        const fill = entry.target.querySelector('.skill-fill');
        if (fill) {
          requestAnimationFrame(() => {
            fill.style.width = level + '%';
          });
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  skillItems.forEach(item => observer.observe(item));
}

// ── Portrait Floating Particles ──────────────────────────────────

(function initPortraitParticles() {
  const container = $('#portraitParticles');
  if (!container) return;

  const count = 12;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    const angle = (i / count) * Math.PI * 2;
    const radius = 40 + Math.random() * 60;
    const size = Math.random() * 3 + 1;
    const delay = Math.random() * 3;
    const duration = 3 + Math.random() * 2;

    dot.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(212,255,0,${0.3 + Math.random() * 0.4});
      left: calc(50% + ${Math.cos(angle) * radius}px);
      top: calc(50% + ${Math.sin(angle) * radius}px);
      transform: translate(-50%, -50%);
      animation: orbitFloat ${duration}s ease-in-out infinite ${delay}s;
    `;
    container.appendChild(dot);
  }

  if (!document.querySelector('#orbitStyle')) {
    const style = document.createElement('style');
    style.id = 'orbitStyle';
    style.textContent = `
      @keyframes orbitFloat {
        0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
        50% { transform: translate(-50%, -50%) scale(1.4); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
  }
})();

// ── Project Block Hover Tilt ─────────────────────────────────────

(function initProjectTilt() {
  const screens = $$('.project-screen');

  screens.forEach(screen => {
    screen.addEventListener('mousemove', (e) => {
      const rect = screen.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      screen.style.transform = `
        perspective(800px)
        rotateY(${x * 8}deg)
        rotateX(${-y * 5}deg)
        translateY(-6px)
      `;
    });

    screen.addEventListener('mouseleave', () => {
      screen.style.transform = '';
    });
  });
})();

// ── Smooth Scroll for Anchor Links ───────────────────────────────

(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = $(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navH = $('#nav')?.offsetHeight || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

// ── Parallax on hero elements ────────────────────────────────────

(function initParallax() {
  const heroContent = $('.hero-content');
  if (!heroContent) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const sy = window.scrollY;
        const maxScroll = window.innerHeight;
        if (sy < maxScroll) {
          const t = sy / maxScroll;
          heroContent.style.transform = `translateY(${t * 60}px)`;
          heroContent.style.opacity   = 1 - t * 1.2;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

// ── Project Number Parallax ───────────────────────────────────────

(function initProjectNumberParallax() {
  const numbers = $$('.project-number');

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        numbers.forEach(num => {
          const block = num.parentElement;
          const rect  = block.getBoundingClientRect();
          const center = rect.top + rect.height / 2 - window.innerHeight / 2;
          const t = clamp(center / (window.innerHeight * 0.8), -1, 1);
          num.style.transform = `translateY(${t * 40}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

// ── Section Count-Up (Side Stats) ────────────────────────────────

(function initCountUp() {
  const stats = $$('.side-num');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.textContent);
        if (isNaN(target)) return;

        let count = 0;
        const step = target / 30;
        const interval = setInterval(() => {
          count = Math.min(count + step, target);
          el.textContent = Math.floor(count).toString().padStart(2, '0');
          if (count >= target) {
            clearInterval(interval);
            el.textContent = target.toString().padStart(2, '0');
          }
        }, 40);

        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(s => observer.observe(s));
})();

// ── Terminal Animation ────────────────────────────────────────────

(function initTerminalAnimation() {
  const terminal = $('.mock-terminal:not(.mock-terminal--code)');
  if (!terminal) return;

  const lines = $$('.terminal-line', terminal);

  // Initially hide all lines
  lines.forEach(l => { l.style.opacity = '0'; });

  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;

    lines.forEach((line, i) => {
      setTimeout(() => {
        line.style.opacity = '1';
        line.style.transition = 'opacity 0.3s';
      }, i * 350);
    });

    observer.disconnect();
  }, { threshold: 0.3 });

  observer.observe(terminal);
})();

// ── Code Block Highlight Animation ──────────────────────────────

(function initCodeAnimation() {
  const codeBlock = $('.mock-terminal--code');
  if (!codeBlock) return;

  const lines = $$('.code-line', codeBlock);
  lines.forEach(l => { l.style.opacity = '0'; l.style.transform = 'translateX(-8px)'; });

  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;

    lines.forEach((line, i) => {
      setTimeout(() => {
        line.style.transition = 'opacity 0.3s, transform 0.3s';
        line.style.opacity = '1';
        line.style.transform = 'translateX(0)';
      }, i * 80);
    });

    observer.disconnect();
  }, { threshold: 0.3 });

  observer.observe(codeBlock);
})();

// ── Keyboard Navigation ───────────────────────────────────────────

(function initKeyboardNav() {
  document.addEventListener('keydown', (e) => {
    // Press '/' to jump to contact
    if (e.key === '/' && !e.ctrlKey && !e.metaKey) {
      const target = document.activeElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      e.preventDefault();
      $('#contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
})();

// ── Page Visibility Performance ──────────────────────────────────

document.addEventListener('visibilitychange', () => {
  // Canvas animation is already running via rAF inside the IIFE
  // This just serves as a hook if needed later
});

// ── CGPA Animated Count-Up ───────────────────────────────────────

(function initCGPA() {
  const scoreEl = $('#cgpaScore');
  if (!scoreEl) return;

  const target = 9.68; // avg(9.455, 9.81, 9.85, 9.6)
  let started = false;

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      let current = 0;
      const duration = 1600;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        current = ease * target;
        scoreEl.textContent = current.toFixed(2);
        if (progress < 1) requestAnimationFrame(update);
        else scoreEl.textContent = target.toFixed(2);
      }

      requestAnimationFrame(update);
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  const bar = $('#cgpaBar');
  if (bar) observer.observe(bar);
})();

// ── Interactive Terminal ─────────────────────────────────────────

(function initTerminal() {
  const input    = $('#termInput');
  const output   = $('#termOutput');
  const termBody = $('#termBody');
  const status   = $('#termStatus');
  if (!input || !output) return;

  // Click anywhere on terminal → focus input
  $('#termBody')?.addEventListener('click', () => input.focus());

  // History
  const history = [];
  let historyIdx = -1;

  // ── Command Definitions ──────────────────────────────────────

  const COMMANDS = {
    help: {
      desc: 'List all commands',
      run: () => ({
        type: 'table',
        rows: [
          ['about',    'Who is Anirudh?'],
          ['skills',   'Technical stack & proficiencies'],
          ['projects', 'Highlight reel of projects'],
          ['cgpa',     'Academic performance breakdown'],
          ['contact',  'How to reach me'],
          ['joke',     'Okay, you asked for it'],
          ['sudo',     'Nice try'],
          ['exit',     'Close the terminal (just kidding)'],
          ['clear',    'Clear terminal output'],
          ['matrix',   '…'],
          ['hire',     'The most important command'],
        ],
      }),
    },

    about: {
      desc: 'Who is Anirudh?',
      run: () => ({
        type: 'rows',
        data: [
          { key: 'name',     val: 'Anirudh Pandey',               cls: '' },
          { key: 'role',     val: 'Full Stack Developer',          cls: 'tr-val--blue' },
          { key: 'degree',   val: 'B.Tech CSE',                   cls: '' },
          { key: 'cgpa',     val: '9.68 / 10 ★',                  cls: 'tr-val--accent' },
          { key: 'focus',    val: 'AI, Automation, Startups',      cls: 'tr-val--purple' },
          { key: 'status',   val: 'Open to opportunities',        cls: 'tr-val--green' },
          { key: 'motto',    val: 'Build fast. Think clearly. Ship.',  cls: '' },
        ],
      }),
    },

    skills: {
      desc: 'Technical proficiencies',
      run: () => ({
        type: 'rows',
        data: [
          { key: 'languages',   val: 'JS · Python · Java · TypeScript · C/C++', cls: '' },
          { key: 'frontend',    val: 'React · Next.js · HTML/CSS · Three.js',   cls: 'tr-val--blue' },
          { key: 'backend',     val: 'Node.js · Express · REST APIs',           cls: '' },
          { key: 'databases',   val: 'MongoDB · PostgreSQL',                    cls: '' },
          { key: 'ai/ml',       val: 'LangChain · OpenAI · Gemini APIs',        cls: 'tr-val--purple' },
          { key: 'devops',      val: 'Git · Docker · Linux',                    cls: '' },
        ],
      }),
    },

    projects: {
      desc: 'Project highlights',
      run: () => ({
        type: 'rows',
        data: [
          { key: '01', val: 'SkillNest          — Hyperlocal service marketplace',    cls: 'tr-val--accent' },
          { key: '02', val: 'BizGrowth          — B2B CRM & analytics platform',      cls: 'tr-val--accent' },
          { key: '03', val: 'JARVIS             — Personal AI assistant (Python)',     cls: 'tr-val--accent' },
          { key: '04', val: 'UNO Engine         — Multiplayer terminal game (Java)',   cls: 'tr-val--accent' },
          { key: '05', val: 'Hybrid Word Engine — Trie + LLM autocomplete (IEEE)',    cls: 'tr-val--blue' },
          { key: '06', val: 'SilentRisk         — Health risk analytics backend',     cls: 'tr-val--blue' },
          { key: '07', val: 'StreamOS           — Real-time video engine (C++)',      cls: 'tr-val--blue' },
          { key: '08', val: 'Smart Folder Mgr   — File automation scripts (Python)',  cls: 'tr-val--blue' },
          { key: '09', val: 'Realtime Chat      — Multi-user chat (Java + Firebase)', cls: 'tr-val--blue' },
        ],
      }),
    },

    cgpa: {
      desc: 'Semester CGPA breakdown',
      run: () => ({
        type: 'rows',
        data: [
          { key: 'Sem I',    val: '9.455',          cls: 'tr-val--green' },
          { key: 'Sem II',   val: '9.810',          cls: 'tr-val--green' },
          { key: 'Sem III',  val: '9.61',           cls: 'tr-val--green' },
          { key: 'Sem IV',   val: '9.850  ← peak',  cls: 'tr-val--accent' },
          { key: 'Average',  val: '9.68 / 10',      cls: 'tr-val--accent' },
          { key: 'rank',     val: 'Top Performer ✓', cls: 'tr-val--green' },
        ],
      }),
    },

    contact: {
      desc: 'How to reach Anirudh',
      run: () => ({
        type: 'rows',
        data: [
          { key: 'email',    val: 'annirudhpande@gmail.com',                         cls: 'tr-val--blue' },
          { key: 'linkedin', val: 'linkedin.com/in/anirudh-pandey-634227329',         cls: 'tr-val--blue' },
          { key: 'github',   val: 'github.com/Anirudhpande',                          cls: 'tr-val--blue' },
        ],
      }),
    },

    hire: {
      desc: 'The big one',
      run: () => ({
        type: 'raw',
        html: `<div style="color:#4ade80">
  <div>╔══════════════════════════════════════╗</div>
  <div>║     YES. Hire me. Here's why:       ║</div>
  <div>╠══════════════════════════════════════╣</div>
  <div>║  ✓ 9.68 CGPA                         ║</div>
  <div>║  ✓ Ships real products               ║</div>
  <div>║  ✓ Full stack, AI & automation       ║</div>
  <div>║  ✓ Thinks like a founder             ║</div>
  <div>║  ✓ Wrote a terminal in his portfolio ║</div>
  <div>╚══════════════════════════════════════╝</div>
  <div style="margin-top:6px;color:#d4ff00">→ annirudhpande@gmail.com</div>
</div>`,
      }),
    },

    joke: {
      desc: 'Don\'t.',
      run: () => {
        const jokes = [
          "Why do programmers prefer dark mode? Because light attracts bugs.",
          "A SQL query walks into a bar, approaches two tables and asks... 'Can I JOIN you?'",
          "My code never has bugs. It just develops unexpected features.",
          "Why did the developer go broke? Because he used up all his cache.",
          "How many programmers does it take to change a light bulb? None — it's a hardware problem.",
        ];
        return {
          type: 'raw',
          html: `<div style="color:#c084fc;font-style:italic">${jokes[Math.floor(Math.random() * jokes.length)]}</div>`,
        };
      },
    },

    sudo: {
      desc: 'sudo',
      run: () => ({
        type: 'raw',
        html: `<div style="color:#f87171">Permission denied. Nice try though.</div>`,
      }),
    },

    exit: {
      desc: 'exit',
      run: () => ({
        type: 'raw',
        html: `<div style="color:#fbbf24">This terminal has no exit. <span style="color:#d4ff00">You belong here now.</span></div>`,
      }),
    },

    matrix: {
      desc: 'matrix',
      run: () => {
        triggerMatrix();
        return {
          type: 'raw',
          html: `<div style="color:#4ade80">Initiating... watch the background.</div>`,
        };
      },
    },

    clear: {
      desc: 'Clear output',
      run: () => {
        output.innerHTML = '';
        return null; // no output
      },
    },
  };

  // ── Matrix Easter Egg ─────────────────────────────────────────

  function triggerMatrix() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:9999;background:#000;
      font-family:monospace;font-size:14px;color:#0f0;
      overflow:hidden;pointer-events:none;
      display:grid;grid-template-columns:repeat(auto-fill,18px);
      align-items:start;padding:0;
    `;
    document.body.appendChild(overlay);

    const cols = Math.floor(window.innerWidth / 18);
    const drops = Array(cols).fill(0).map(() => Math.random() * -40);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ';

    const colEls = Array.from({ length: cols }, () => {
      const div = document.createElement('div');
      div.style.cssText = 'writing-mode:vertical-rl;text-orientation:mixed;overflow:hidden;height:100vh;';
      overlay.appendChild(div);
      return div;
    });

    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      colEls.forEach((col, i) => {
        if (Math.random() > 0.8) {
          col.textContent += chars[Math.floor(Math.random() * chars.length)];
          if (col.textContent.length > 40) col.textContent = col.textContent.slice(-30);
        }
      });
      if (frame > 120) {
        clearInterval(interval);
        overlay.style.transition = 'opacity 1s';
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 1000);
      }
    }, 60);
  }

  // ── Render Helpers ──────────────────────────────────────────────

  function renderResult(result) {
    if (!result) return '';

    if (result.type === 'raw') {
      return `<div class="term-result">${result.html}</div>`;
    }

    if (result.type === 'rows') {
      const rows = result.data.map(({ key, val, cls }) =>
        `<div class="term-result-line">
           <span class="tr-key">${key}</span>
           <span class="tr-val ${cls || ''}">${val}</span>
         </div>`
      ).join('');
      return `<div class="term-result">${rows}</div>`;
    }

    if (result.type === 'table') {
      const rows = result.rows.map(([cmd, desc]) =>
        `<div class="term-result-line">
           <span class="tr-key" style="color:var(--accent);min-width:90px">${cmd}</span>
           <span class="tr-val" style="color:var(--fg-3)">${desc}</span>
         </div>`
      ).join('');
      return `<div class="term-result">${rows}</div>`;
    }

    return '';
  }

  function appendEntry(cmd, result) {
    const entry = document.createElement('div');
    entry.className = 'term-entry';
    entry.innerHTML = `
      <div class="term-cmd-line">
        <span class="term-cmd-prompt">❯</span>
        <span class="term-cmd-text">${cmd}</span>
      </div>
      ${renderResult(result)}
    `;
    output.appendChild(entry);
    termBody.scrollTop = termBody.scrollHeight;
  }

  // ── Process Command ─────────────────────────────────────────────

  function processCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    history.unshift(cmd);
    historyIdx = -1;

    const statusEl = status;
    statusEl.textContent = 'processing';
    statusEl.classList.add('is-processing');

    setTimeout(() => {
      statusEl.classList.remove('is-processing');
      statusEl.textContent = 'ready';

      if (COMMANDS[cmd]) {
        const result = COMMANDS[cmd].run();
        appendEntry(raw.trim(), result);
      } else {
        // Fuzzy: did you mean?
        const known = Object.keys(COMMANDS);
        const similar = known.find(k => k.startsWith(cmd[0]) && Math.abs(k.length - cmd.length) < 3);
        const msg = similar
          ? `<div style="color:#f87171">command not found: <strong>${raw.trim()}</strong></div>
             <div style="color:#fbbf24;margin-top:4px">Did you mean <span style="color:#d4ff00">${similar}</span>? Try <span style="color:#d4ff00">help</span> for all commands.</div>`
          : `<div style="color:#f87171">command not found: <strong>${raw.trim()}</strong></div>
             <div style="color:#5a5a56;margin-top:4px">Try <span style="color:#d4ff00">help</span></div>`;

        appendEntry(raw.trim(), { type: 'raw', html: msg });
      }
    }, 200 + Math.random() * 180);
  }

  // ── Event Listeners ─────────────────────────────────────────────

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value;
      input.value = '';
      processCommand(val);
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIdx < history.length - 1) {
        historyIdx++;
        input.value = history[historyIdx];
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx--;
        input.value = history[historyIdx];
      } else {
        historyIdx = -1;
        input.value = '';
      }
    }

    // Tab autocomplete
    if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.value.toLowerCase();
      if (!partial) return;
      const match = Object.keys(COMMANDS).find(k => k.startsWith(partial));
      if (match) input.value = match;
    }
  });

  // Focus terminal input when section is scrolled into view
  const termSection = $('#terminal');
  if (termSection) {
    const focusObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        // Don't auto-focus (disruptive), just ready it
      }
    }, { threshold: 0.6 });
    focusObs.observe(termSection);
  }
})();

// ── Done ─────────────────────────────────────────────────────────

console.log('%c Anirudh Pandey — Portfolio ', 'background:#d4ff00;color:#000;font-weight:bold;font-size:14px;padding:4px 8px;border-radius:2px;');
console.log('%c Built with craft. No frameworks. No shortcuts.', 'color:#a0a09a;font-size:12px;');

