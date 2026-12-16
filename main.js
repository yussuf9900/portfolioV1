const skills = [
  ['⚙', 'DevSecOps & CI/CD', 'Git · GitHub · GitLab · Azure DevOps<br>Automatisation · Pipelines · Qualité'],
  ['◇', 'Cybersécurité & Forensique', 'Analyse de vulnérabilités · Sécurité réseau<br>FTK Imager · Volatility · Autopsy'],
  ['⌘', 'Réseaux & Systèmes', 'CCNA · Administration réseau<br>Network Defense · Endpoint Security'],
  ['&lt;/&gt;', 'Frontend & Interfaces', 'HTML · CSS · JavaScript<br>React · Angular'],
  ['{ }', 'Backend & API', 'Node.js · Express · Laravel · Django<br>API REST / GraphQL · Authentification'],
  ['▯', 'Mobile & Bases de données', 'Flutter · React Native · App Inventor<br>MySQL · PostgreSQL · MongoDB']
];

document.querySelector('#skills-grid').innerHTML = skills
  .map(
    ([icon, title, description], i) => `
    <article class="skill">
      <div class="skill-top"><span class="skill-icon" aria-hidden="true">${icon}</span><span>0${i + 1}</span></div>
      <h3>${title}</h3>
      <p>${description}</p>
    </article>`
  )
  .join('');

const projects = [
  {
    url: 'https://football-simulation.vercel.app/',
    name: 'Clash of Titans',
    category: 'Simulation interactive · Web',
    tags: 'VANILLA JS / CANVAS',
    highlights: ['Canvas 2D', 'Physique temps réel', 'Météo & difficulté dynamiques'],
    style: 'game',
    detail:
      'Une simulation web Sénégal–France réalisée en JavaScript Canvas. L’interface animée permet de faire varier la difficulté, la météo, la durée et la vitesse pour explorer différentes conditions de jeu.',
    screen: `<div class="game-screen"><small>THE ULTIMATE MATCH</small><b>CLASH OF TITANS</b><div class="versus"><span><i class="flag"></i>SÉNÉGAL</span><em>VS</em><span><i class="flag fr"></i>FRANCE</span></div><div class="pitch"></div><div class="mock-caption">DIFFICULTÉ · MÉTÉO · VITESSE</div></div>`
  },
  {
    url: '#',
    name: 'Clients × Prestataires',
    category: 'Plateforme de mise en relation',
    tags: 'PHP / MYSQL / WEBSOCKET',
    highlights: ['Authentification', 'Messagerie WebSocket', 'Recherche & notation'],
    style: 'services',
    detail:
      'Une plateforme de mise en relation entre clients et prestataires, avec authentification, recherche, messagerie et notation. Une interface responsive en PHP, MySQL et JavaScript, avec WebSocket pour la communication.',
    screen:
      '<strong>● CONNEXION</strong><h4>Le bon talent.<br>Au bon endroit.</h4><div class="mini-search">Quel service recherchez-vous ? &nbsp; ↗</div><div class="mini-tiles"><i>⌘</i><i>✳</i><i>↗</i></div>'
  },
  {
    url: '#',
    name: 'EcoShop',
    category: 'Application e-commerce',
    tags: 'REACT.JS / JSON',
    highlights: ['React useContext', 'Catalogue dynamique', 'Panier & checkout simulé'],
    style: 'shop',
    detail:
      'Une application web de vente de produits écologiques avec recherche, panier, gestion d’état via useContext, paiement simulé et catalogue JSON dynamique.',
    screen:
      '<strong>ecoshop®</strong><h4>Moins, mais mieux.</h4><div class="mini-search">Une autre façon de consommer. &nbsp; ↗</div><div class="mini-tiles"><i>♧</i><i>◒</i><i>♧</i></div>'
  },
  {
    url: '#',
    name: 'Ciné-Critique',
    category: 'Cinéma & communauté',
    tags: 'PLATEFORME WEB',
    highlights: ['Découverte de films', 'Avis & notes', 'Expérience éditoriale'],
    style: 'cinema',
    detail:
      'Une plateforme autour du cinéma et des avis, pensée pour réunir découverte de films et regards des spectateurs.',
    screen: '<strong>CINÉ / CRITIQUE</strong><h4>Le cinéma se partage.</h4><div class="mini-tiles"><i>◐</i><i>✦</i><i>◑</i></div>'
  },
  {
    url: '#',
    name: 'Sondages · Volkeno',
    category: 'Application de gestion',
    tags: 'EXPÉRIENCE VOLKENO',
    highlights: ['Full Stack', 'Collecte & analyse', 'Stage en entreprise'],
    style: 'survey',
    detail:
      'Une application de gestion de sondages réalisée chez Volkeno. Un projet inscrit dans une expérience professionnelle de développement.',
    screen:
      '<strong>volkeno / insights</strong><h4>Chaque réponse compte.</h4><div class="mini-search">Vue d’ensemble des sondages</div><div class="mini-tiles"><i>▂▄▆</i><i>◔</i><i>▆▃▅</i></div>'
  }
];

document.querySelector('#project-grid').innerHTML = projects
  .map(
    (p, i) => `
    <article class="work-row">
      <div class="work-visual ${p.style}" role="button" tabindex="0" data-project-index="${i}" aria-label="Ouvrir l’étude de cas : ${p.name}">
        <div class="mockup" aria-hidden="true">
          <div class="mock-bar"><i></i><i></i><i></i><span>${p.name.toLowerCase()}</span></div>
          ${i === 0 ? p.screen : `<div class="mini-screen">${p.screen}</div>`}
        </div>
      </div>
      <div class="work-info">
        <span class="work-info__index">0${i + 1} / ${i === 0 ? 'FEATURED WORK' : 'SELECTED WORK'}</span>
        <h3 class="work-info__title">${p.name}</h3>
        <p class="work-info__cat">${p.category}</p>
        <p class="work-info__desc">${p.detail}</p>
        <span class="work-info__tags">${p.tags}</span>
        <button type="button" class="ink-btn ink-btn--sm" data-project-index="${i}">
          <span>${p.url !== '#' ? 'Voir le projet & étude de cas ↗' : 'Étude de cas ↗'}</span>
        </button>
      </div>
    </article>`
  )
  .join('');

// Project Case Study Dialog
const projectDialog = document.querySelector('#project-dialog');
const projectTitle = document.querySelector('#project-dialog-title');
const projectTags = document.querySelector('#project-dialog-tags');
const projectCategory = document.querySelector('#project-dialog-category');
const projectDetail = document.querySelector('#project-dialog-detail');
const projectMeta = document.querySelector('#project-dialog-meta');
const projectActions = document.querySelector('#project-dialog-actions');
let lastFocusedElement = null;

function openProjectDialog(index) {
  const project = projects[index];
  if (!project || !projectDialog) return;
  lastFocusedElement = document.activeElement;
  projectTags.textContent = project.tags;
  projectTitle.textContent = project.name;
  projectCategory.textContent = project.category;
  projectDetail.textContent = project.detail;
  projectMeta.innerHTML = project.highlights.map(item => `<span>${item}</span>`).join('');
  projectActions.innerHTML =
    project.url !== '#'
      ? `<a class="ink-btn ink-btn--light" href="${project.url}" target="_blank" rel="noopener noreferrer"><span>Visiter le site live ↗</span></a>
         <button type="button" class="pill-control" id="project-dialog-close-btn">Fermer</button>`
      : `<button type="button" class="ink-btn ink-btn--light" id="project-dialog-close-btn"><span>Fermer l’aperçu</span></button>`;
  projectActions.querySelector('#project-dialog-close-btn')?.addEventListener('click', () => projectDialog.close());
  projectDialog.showModal();
}

const projectGrid = document.querySelector('#project-grid');
projectGrid.addEventListener('click', event => {
  const trigger = event.target.closest('[data-project-index]');
  if (!trigger) return;
  openProjectDialog(Number(trigger.dataset.projectIndex));
});
projectGrid.addEventListener('keydown', event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const trigger = event.target.closest('.work-visual[data-project-index]');
  if (!trigger) return;
  event.preventDefault();
  openProjectDialog(Number(trigger.dataset.projectIndex));
});

projectDialog?.addEventListener('close', () => {
  if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
});

// CV link
const cvUrl = '/documents/CV-Youssou-Sall.pdf';
const cvLink = document.querySelector('#cv-download');
if (cvUrl) {
  cvLink.href = cvUrl;
  cvLink.download = 'CV-Youssou-Sall.pdf';
  cvLink.removeAttribute('aria-disabled');
  document.querySelector('#cv-status').textContent = 'Format PDF';
}

// Film dialog
const film = document.querySelector('#film-dialog');
document.querySelector('#open-film').addEventListener('click', () => {
  film.showModal();
  film.querySelector('video').play().catch(() => {});
});
film.addEventListener('close', () => film.querySelector('video').pause());

// Web Audio API Soundscape
const soundButton = document.querySelector('#sound');
let audioContext,
  ambientGain,
  ambientFilter,
  soundEnabled = true;
let lastNavigationSound = 0;

function renderSoundState() {
  const playing = soundEnabled && audioContext?.state === 'running' && !document.hidden;
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  soundButton.innerHTML = !soundEnabled
    ? 'Son : désactivé <span aria-hidden="true">◯</span>'
    : playing
      ? 'Son : activé <span aria-hidden="true">◉</span>'
      : 'Son : prêt au clic <span aria-hidden="true">◉</span>';
  document.body.classList.toggle('sound-on', playing);
}

function createSoundscape() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;
  if (audioContext) return true;
  audioContext = new AudioContext();
  ambientGain = audioContext.createGain();
  ambientGain.gain.value = 0;
  ambientGain.connect(audioContext.destination);
  ambientFilter = audioContext.createBiquadFilter();
  ambientFilter.type = 'lowpass';
  ambientFilter.frequency.value = 1800;
  ambientFilter.Q.value = 0.7;
  ambientFilter.connect(ambientGain);
  const length = audioContext.sampleRate * 8;
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  const notes = [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66];
  for (let i = 0; i < length; i++) {
    const t = i / audioContext.sampleRate;
    const beat = t % 1;
    const frequency = notes[Math.floor(t)];
    const envelope = Math.min(1, beat / 0.035) * Math.exp(-beat * 3.8) * Math.min(1, (1 - beat) / 0.06);
    const fade = Math.min(1, t / 0.08, (8 - t) / 0.08);
    const pad = 0.045 * (Math.sin(2 * Math.PI * 196 * t) + Math.sin(2 * Math.PI * 261.625 * t) + Math.sin(2 * Math.PI * 329.625 * t));
    samples[i] = fade * (pad + 0.17 * envelope * (Math.sin(2 * Math.PI * frequency * t) + 0.25 * Math.sin(4 * Math.PI * frequency * t)));
  }
  const loop = audioContext.createBufferSource();
  loop.buffer = buffer;
  loop.loop = true;
  loop.connect(ambientFilter);
  loop.start();
  audioContext.addEventListener('statechange', () => {
    setAmbientLevel(soundEnabled && !document.hidden ? 0.65 : 0);
    renderSoundState();
  });
  return true;
}

function setAmbientLevel(level) {
  if (!ambientGain || !audioContext) return;
  const now = audioContext.currentTime;
  ambientGain.gain.cancelScheduledValues(now);
  ambientGain.gain.setValueAtTime(ambientGain.gain.value, now);
  ambientGain.gain.linearRampToValueAtTime(level, now + 0.35);
}

function playTone(frequency = 520, duration = 0.08, volume = 0.055) {
  if (!soundEnabled || document.hidden || !audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.18, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

function startSound() {
  if (!soundEnabled || document.hidden) return;
  try {
    if (!createSoundscape()) {
      soundButton.textContent = 'Son : indisponible';
      soundButton.disabled = true;
      return;
    }
    setAmbientLevel(0.65);
    if (audioContext.state !== 'running') audioContext.resume().then(renderSoundState).catch(renderSoundState);
    renderSoundState();
  } catch {
    soundButton.textContent = 'Son : réessayer';
  }
}

soundButton.addEventListener('click', () => {
  if (soundEnabled && audioContext?.state !== 'running') {
    startSound();
    return;
  }
  soundEnabled = !soundEnabled;
  if (soundEnabled) startSound();
  else setAmbientLevel(0);
  renderSoundState();
});

document.addEventListener('pointerdown', event => { if (!event.target.closest('#sound')) startSound(); }, { passive: true });
document.addEventListener('keydown', event => {
  if (!event.target.closest('#sound')) startSound();
  if (event.key === 'Tab') playTone(660, 0.09, 0.05);
});
document.addEventListener('click', event => {
  if (event.target.closest('#sound')) return;
  startSound();
  if (audioContext?.state === 'running') playTone(event.target.closest('.work-row') ? 440 : 660, 0.14, 0.08);
  else if (soundEnabled && audioContext) audioContext.resume().then(() => playTone(660, 0.14, 0.08)).catch(() => {});
});
document.addEventListener('pointerover', event => {
  const link = event.target.closest('a,button');
  if (link && !link.contains(event.relatedTarget) && performance.now() - lastNavigationSound > 180) {
    lastNavigationSound = performance.now();
    playTone(880, 0.06, 0.03);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setAmbientLevel(0);
  else startSound();
  renderSoundState();
});
startSound();

// Dialog backdrop & close buttons
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });
});

// Fullscreen Sumi-Ink Overlay Menu (D.A.D. Burger)
const burger = document.querySelector('.burger');
const menu = document.querySelector('#menu');
function setMenuOpen(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
  } else {
    menu.classList.remove('is-open');
    setTimeout(() => {
      if (!menu.classList.contains('is-open')) menu.hidden = true;
    }, 350);
  }
}
burger.addEventListener('click', () => setMenuOpen(burger.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenuOpen(false);
});

document.querySelector('#year').textContent = new Date().getFullYear();

// Scroll reveal & Active nav tracking
const observer = new IntersectionObserver(
  entries =>
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    }),
  { threshold: 0.08 }
);

document
  .querySelectorAll('.skill,.work-row,.profile__grid,.timeline article,.credential-card,.cv-panel,.immersion')
  .forEach(el => {
    el.classList.add('reveal');
    if (el.matches('.skill,.credential-card')) {
      el.style.transitionDelay = `${([...el.parentElement.children].indexOf(el) % 3) * 85}ms`;
    }
    observer.observe(el);
  });

setTimeout(() => document.querySelectorAll('.reveal:not(.visible)').forEach(el => el.classList.add('visible')), 900);

const navLinks = [...document.querySelectorAll('.site-header__nav a[href^="#"]')];
const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === id));
    });
  },
  { rootMargin: '-35% 0px -50% 0px' }
);
document.querySelectorAll('main section[id]').forEach(sec => sectionObserver.observe(sec));

// Scroll-driven canvas sequence, hero parallax & progress bar
const canvas = document.querySelector('#sequence');
const ctx = canvas.getContext('2d', { alpha: false });
const mobile = matchMedia('(max-width:650px)').matches || navigator.connection?.saveData;
const total = mobile ? 60 : 120;
const folder = mobile ? 'sequence-mobile' : 'sequence';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches,
  target = 0,
  drawn = -1,
  scheduled = false,
  active = 0,
  queue = [],
  lastImage = null;
const cache = new Map();
const pending = new Set();
const track = document.querySelector('.hero-track');
const portraitStage = document.querySelector('.hero__stage');

function draw(img) {
  const w = canvas.width;
  const h = canvas.height;
  const s = Math.max(w / img.width, h / img.height);
  ctx.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
  lastImage = img;
}

function pump() {
  while (active < 3 && queue.length) {
    const n = queue.shift();
    if (cache.has(n) || pending.has(n)) continue;
    pending.add(n);
    active++;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      cache.set(n, img);
      pending.delete(n);
      active--;
      if (n === target || drawn < 0) {
        draw(img);
        drawn = n;
      }
      if (cache.size > 18) {
        const farthest = [...cache.keys()].sort((a, b) => Math.abs(b - target) - Math.abs(a - target))[0];
        cache.delete(farthest);
      }
      pump();
    };
    img.onerror = () => {
      pending.delete(n);
      active--;
      pump();
    };
    img.src = `/${folder}/frame_${String(n + 1).padStart(4, '0')}.webp`;
  }
}

function requestFrame(n) {
  target = n;
  if (cache.has(n)) {
    draw(cache.get(n));
    drawn = n;
  } else if (cache.size) {
    const near = [...cache.keys()].sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0];
    draw(cache.get(near));
    drawn = near;
  }
  queue = [n];
  if (!paused) {
    for (let i = 1; i <= 6; i++) {
      if (n + i < total) queue.push(n + i);
      if (n - i >= 0) queue.push(n - i);
    }
  }
  pump();
}

function update() {
  scheduled = false;
  const rect = track.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, -rect.top / (track.offsetHeight - innerHeight)));
  document.querySelector('#progress').style.width = `${p * 100}%`;
  document.querySelector('#percent').textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';
  document.querySelector('#chapter').textContent =
    p < 0.24 ? '01 / LE CODE' : p < 0.47 ? '02 / LA SÉCURITÉ' : p < 0.7 ? '03 / L’AUTOMATISATION' : '04 / LA RÉSILIENCE';

  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  const pageProgress = maxScroll > 0 ? Math.max(0, Math.min(1, scrollY / maxScroll)) : 0;
  document.documentElement.style.setProperty('--scroll-progress', pageProgress.toFixed(4));

  if (!paused && portraitStage) {
    const heroShift = Math.min(1, scrollY / 900);
    portraitStage.style.setProperty('--portrait-y', `${(heroShift * -24).toFixed(1)}px`);
    portraitStage.style.setProperty('--blob-y', `${(heroShift * 38).toFixed(1)}px`);
  }

  if (ambientFilter && audioContext) ambientFilter.frequency.setTargetAtTime(1400 + p * 1000, audioContext.currentTime, 0.12);
  if (!paused) requestFrame(Math.round(p * (total - 1)));
}

function onScroll() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(update);
  }
}

function resize() {
  const r = canvas.getBoundingClientRect();
  const d = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.round(r.width * d);
  canvas.height = Math.round(r.height * d);
  if (lastImage) draw(lastImage);
  onScroll();
}

function setMotion() {
  document.body.classList.toggle('motion-off', paused);
  const b = document.querySelector('#motion');
  b.setAttribute('aria-pressed', String(paused));
  b.innerHTML = paused ? 'Animations : en pause <span>▷</span>' : 'Animations : actives <span>Ⅱ</span>';
  if (paused) queue = [];
  else onScroll();
}

document.querySelector('#motion').addEventListener('click', () => {
  paused = !paused;
  setMotion();
});
reduced.addEventListener('change', e => {
  paused = e.matches;
  setMotion();
});
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', resize, { passive: true });
resize();
requestFrame(0);
setMotion();

// 3D Tilt + Magnetic CTAs (fine pointer only)
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.work-visual').forEach(card => {
  let frame;
  card.addEventListener('pointermove', event => {
    if (paused || !finePointer.matches) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (paused) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  });
});

document.querySelectorAll('.ink-btn').forEach(el => {
  el.addEventListener('pointermove', event => {
    if (paused || !finePointer.matches) return;
    const rect = el.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
    el.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
    el.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  });
});
