import { PROJECTS, FORMATION_MODULE_ORDER } from '/data/projects.js';

const LANGUAGE_ORDER = ['JavaScript', 'TypeScript', 'PHP', 'Java', 'Python', 'Dart', 'HTML/CSS'];
const FRAMEWORK_ORDER = [
  'React',
  'Redux',
  'Next.js',
  'Node.js',
  'Express',
  'Laravel',
  'Spring Boot',
  'Django',
  'Flutter',
  'Vite'
];

const projectById = new Map(PROJECTS.map(project => [project.id, project]));

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function collectOptions(field, preferredOrder) {
  const present = new Set();
  for (const project of PROJECTS) {
    for (const item of project[field] || []) {
      present.add(item);
    }
  }
  return [...present].sort((a, b) => {
    const ia = preferredOrder.indexOf(a);
    const ib = preferredOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, 'fr');
  });
}

// =========================================================================
// CATALOGUE FILTRABLE + PAGINATION (6 cartes par page)
// =========================================================================
const PAGE_SIZE = 6;

const state = {
  language: 'Tous',
  framework: 'Tous',
  page: 1
};

const catalogSection = document.querySelector('#catalogue');
const langContainer = document.querySelector('#filter-languages');
const fwContainer = document.querySelector('#filter-frameworks');
const catalogGrid = document.querySelector('#catalog-grid');
const catalogCount = document.querySelector('#catalog-count');
const filterResetBtn = document.querySelector('#filter-reset');
const catalogEmpty = document.querySelector('#catalog-empty');
const catalogEmptyText = document.querySelector('#catalog-empty-text');
const catalogEmptyResetBtn = document.querySelector('#catalog-empty-reset');
const paginationBar = document.querySelector('#catalog-pagination-bar');
const catalogRange = document.querySelector('#catalog-range');
const paginationNav = document.querySelector('#catalog-pagination');

const languageOptions = ['Tous', ...collectOptions('languages', LANGUAGE_ORDER)];
const frameworkOptions = ['Tous', ...collectOptions('frameworks', FRAMEWORK_ORDER)];

function renderFilterPills(container, options, activeValue, filterKey) {
  if (!container) return;
  container.innerHTML = options
    .map(
      option =>
        `<button type="button" class="filter-pill" data-filter-key="${filterKey}" data-filter-value="${escapeHtml(option)}" aria-pressed="${String(option === activeValue)}">${escapeHtml(option)}</button>`
    )
    .join('');
}

function renderCardVisual(project) {
  if (project.image) {
    return `
      <div class="project-card__media">
        <img
          src="${escapeHtml(project.image)}"
          width="${project.imageWidth || 1200}"
          height="${project.imageHeight || 750}"
          loading="lazy"
          decoding="async"
          alt="${escapeHtml(project.imageAlt || project.title)}"
        >
      </div>`;
  }

  const sheetClass =
    project.previewKind === 'survey'
      ? 'project-card__sheet project-card__sheet--survey'
      : 'project-card__sheet';

  return `
    <div class="${sheetClass}" aria-hidden="true">
      <span class="sheet-eyebrow">${escapeHtml(project.previewEyebrow || `${project.context} · Fiche projet`)}</span>
      <p class="sheet-headline">${escapeHtml(project.previewHeadline || project.subtitle)}</p>
      <div class="sheet-metrics">
        ${(project.previewMetrics || project.tools || [])
          .slice(0, 3)
          .map(metric => `<span>${escapeHtml(metric)}</span>`)
          .join('')}
      </div>
    </div>`;
}

function renderCardActions(project) {
  const buttons = [];
  const links = project.links || {};

  if (links.demo) {
    const label =
      project.accessNote === 'Connexion requise'
        ? `${links.demoLabel || 'Voir la démo'} (connexion requise)`
        : links.demoLabel || 'Voir la démo';
    buttons.push(
      `<a class="btn btn--primary btn--sm" href="${escapeHtml(links.demo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`
    );
  }

  if (links.release) {
    buttons.push(
      `<a class="btn btn--secondary btn--sm" href="${escapeHtml(links.release)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.releaseLabel || 'Télécharger APK')} ↗</a>`
    );
  }

  if (links.source) {
    buttons.push(
      `<a class="btn btn--ghost btn--sm" href="${escapeHtml(links.source)}" target="_blank" rel="noopener noreferrer">Code source ↗</a>`
    );
  }

  buttons.push(
    `<button type="button" class="btn btn--ghost btn--sm" data-open-case="${escapeHtml(project.id)}">Lire l’étude de cas</button>`
  );

  return buttons.join('');
}

function renderCatalogCard(project) {
  const badges = [`<span class="badge badge--context">${escapeHtml(project.context)}</span>`];

  if (project.accessNote) {
    badges.push(`<span class="badge badge--access">${escapeHtml(project.accessNote)}</span>`);
  } else if (!project.links?.demo && !project.links?.release) {
    badges.push(`<span class="badge badge--offline">Non déployé</span>`);
  }

  if (project.architecture) {
    badges.push(`<span class="badge badge--arch">${escapeHtml(project.architecture)}</span>`);
  }

  const tags = [
    ...(project.languages || []).map(lang => `<li class="tag tag--lang">${escapeHtml(lang)}</li>`),
    ...(project.frameworks || []).map(fw => `<li class="tag tag--fw">${escapeHtml(fw)}</li>`),
    ...(project.tools || []).slice(0, 2).map(tool => `<li class="tag">${escapeHtml(tool)}</li>`)
  ];

  return `
    <article class="project-card" data-project-id="${escapeHtml(project.id)}">
      ${renderCardVisual(project)}
      <div class="project-card__body">
        <div class="card-meta-top">${badges.join('')}</div>
        <h4 class="project-card__title">${escapeHtml(project.title)}</h4>
        <p class="project-card__summary">${escapeHtml(project.summary)}</p>
        <p class="project-card__role"><strong>Rôle :</strong> ${escapeHtml(project.role)}</p>
        ${tags.length ? `<ul class="tag-list" aria-label="Technologies">${tags.join('')}</ul>` : ''}
        <div class="project-card__actions">${renderCardActions(project)}</div>
      </div>
    </article>`;
}

function getFilteredProjects() {
  return PROJECTS.filter(project => {
    const matchLang =
      state.language === 'Tous' || (project.languages || []).includes(state.language);
    const matchFw =
      state.framework === 'Tous' || (project.frameworks || []).includes(state.framework);
    return matchLang && matchFw;
  });
}

function renderPagination(total, totalPages, startIdx, endIdx) {
  if (!paginationBar || !catalogRange || !paginationNav) return;

  if (total === 0 || totalPages <= 1) {
    paginationBar.hidden = true;
    catalogRange.textContent = '';
    paginationNav.innerHTML = '';
    return;
  }

  paginationBar.hidden = false;
  catalogRange.textContent = `Projets ${startIdx + 1}–${endIdx} sur ${total}`;

  const controls = [];
  controls.push(
    `<button type="button" class="page-btn page-btn--nav" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''} aria-label="Page précédente">Précédent</button>`
  );

  for (let p = 1; p <= totalPages; p++) {
    controls.push('<span class="page-sep" aria-hidden="true">·</span>');
    const isCurrent = p === state.page;
    controls.push(
      `<button type="button" class="page-btn${isCurrent ? ' is-active' : ''}" data-page="${p}"${isCurrent ? ' aria-current="page"' : ''} aria-label="Page ${p}">${p}</button>`
    );
  }

  controls.push('<span class="page-sep" aria-hidden="true">·</span>');
  controls.push(
    `<button type="button" class="page-btn page-btn--nav" data-page="${state.page + 1}" ${state.page >= totalPages ? 'disabled' : ''} aria-label="Page suivante">Suivant</button>`
  );

  paginationNav.innerHTML = controls.join('');
}

function renderCatalog() {
  renderFilterPills(langContainer, languageOptions, state.language, 'language');
  renderFilterPills(fwContainer, frameworkOptions, state.framework, 'framework');

  const filtered = getFilteredProjects();
  const hasFilter = state.language !== 'Tous' || state.framework !== 'Tous';

  if (filterResetBtn) {
    filterResetBtn.hidden = !hasFilter;
  }

  const activeSummary = [];
  if (state.language !== 'Tous') activeSummary.push(`Langage : ${state.language}`);
  if (state.framework !== 'Tous') activeSummary.push(`Framework : ${state.framework}`);

  const countWord = filtered.length <= 1 ? 'projet' : 'projets';
  if (catalogCount) {
    catalogCount.textContent = hasFilter
      ? `${filtered.length} ${countWord} sur ${PROJECTS.length} · ${activeSummary.join(' + ')}`
      : `${PROJECTS.length} projets documentés (toutes technologies)`;
  }

  if (filtered.length === 0) {
    state.page = 1;
    if (catalogGrid) catalogGrid.innerHTML = '';
    renderPagination(0, 0, 0, 0);
    if (catalogEmpty) catalogEmpty.hidden = false;
    if (catalogEmptyText) {
      catalogEmptyText.textContent = `Aucun projet ne correspond à la combinaison « ${state.language} » et « ${state.framework} ».`;
    }
    return;
  }

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  if (state.page > totalPages) state.page = 1;
  if (state.page < 1) state.page = 1;

  const startIdx = (state.page - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, filtered.length);
  const visibleItems = filtered.slice(startIdx, endIdx);

  if (catalogEmpty) catalogEmpty.hidden = true;
  if (catalogGrid) {
    catalogGrid.innerHTML = visibleItems.map(renderCatalogCard).join('');
  }
  renderPagination(filtered.length, totalPages, startIdx, endIdx);
}

function resetFilters() {
  state.language = 'Tous';
  state.framework = 'Tous';
  state.page = 1;
  renderCatalog();
}

document.querySelector('.filter-panel')?.addEventListener('click', event => {
  const pill = event.target.closest('.filter-pill');
  if (!pill) return;
  const { filterKey, filterValue } = pill.dataset;
  if (filterKey === 'language' || filterKey === 'framework') {
    state[filterKey] = filterValue;
    state.page = 1;
    renderCatalog();
  }
});

paginationNav?.addEventListener('click', event => {
  const btn = event.target.closest('.page-btn[data-page]');
  if (!btn || btn.disabled) return;
  const nextPage = Number(btn.dataset.page);
  const totalPages = Math.ceil(getFilteredProjects().length / PAGE_SIZE);
  if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage > totalPages || nextPage === state.page) return;

  const isKeyboard = event.detail === 0;
  state.page = nextPage;
  renderCatalog();

  catalogSection?.scrollIntoView({
    behavior: reducedMotion.matches || isMotionPaused() ? 'auto' : 'smooth',
    block: 'start'
  });

  if (isKeyboard) {
    paginationNav.querySelector('.page-btn[aria-current="page"]')?.focus({ preventScroll: true });
  }
});

filterResetBtn?.addEventListener('click', resetFilters);
catalogEmptyResetBtn?.addEventListener('click', resetFilters);

// =========================================================================
// REGROUPEMENT « FORMATION » PAR MODULE DOCUMENTÉ
// =========================================================================
function renderFormationSection() {
  const formationGrid = document.querySelector('#formation-grid');
  if (!formationGrid) return;

  const grouped = new Map();
  for (const mod of FORMATION_MODULE_ORDER) {
    grouped.set(mod, []);
  }
  for (const project of PROJECTS) {
    if (!project.formationModule) continue;
    if (!grouped.has(project.formationModule)) {
      grouped.set(project.formationModule, []);
    }
    grouped.get(project.formationModule).push(project);
  }

  const cards = [];
  for (const [moduleName, items] of grouped.entries()) {
    if (items.length === 0) continue;
    const countLabel = items.length === 1 ? '1 projet' : `${items.length} projets`;
    cards.push(`
      <article class="formation-module">
        <div class="formation-module__head">
          <h4>${escapeHtml(moduleName)}</h4>
          <span class="formation-module__count">${countLabel}</span>
        </div>
        <ul class="formation-list">
          ${items
            .map(item => {
              const actions = [];
              if (item.links?.demo) {
                actions.push(
                  `<a class="inline-action" href="${escapeHtml(item.links.demo)}" target="_blank" rel="noopener noreferrer">Voir la démo ↗</a>`
                );
              }
              if (item.links?.source) {
                actions.push(
                  `<a class="inline-action" href="${escapeHtml(item.links.source)}" target="_blank" rel="noopener noreferrer">Code source ↗</a>`
                );
              }
              actions.push(
                `<button type="button" class="inline-action" data-open-case="${escapeHtml(item.id)}">Lire l’étude de cas</button>`
              );

              return `
                <li class="formation-item">
                  <div class="formation-item__top">
                    <strong>${escapeHtml(item.title)}</strong>
                    ${item.architecture ? `<span class="badge badge--arch">${escapeHtml(item.architecture)}</span>` : ''}
                  </div>
                  <p>${escapeHtml(item.summary)}</p>
                  <div class="formation-item__links">${actions.join('')}</div>
                </li>`;
            })
            .join('')}
        </ul>
      </article>`);
  }

  formationGrid.innerHTML = cards.join('');
}

// =========================================================================
// MODALE ÉTUDE DE CAS (source unique)
// =========================================================================
const projectDialog = document.querySelector('#project-dialog');
const dialogBadges = document.querySelector('#project-dialog-badges');
const dialogTitle = document.querySelector('#project-dialog-title');
const dialogSubtitle = document.querySelector('#project-dialog-subtitle');
const dialogVisual = document.querySelector('#project-dialog-visual');
const dialogRole = document.querySelector('#project-dialog-role');
const dialogOverview = document.querySelector('#project-dialog-overview');
const dialogHighlights = document.querySelector('#project-dialog-highlights');
const dialogStack = document.querySelector('#project-dialog-stack');
const dialogActions = document.querySelector('#project-dialog-actions');
let lastFocusEl = null;

function openCaseStudy(projectId) {
  const project = projectById.get(projectId);
  if (!project || !projectDialog) return;

  lastFocusEl = document.activeElement;

  const badges = [`<span class="badge">${escapeHtml(project.context)}</span>`];
  if (project.formationModule) {
    badges.push(`<span class="badge">Module : ${escapeHtml(project.formationModule)}</span>`);
  }
  if (project.accessNote) {
    badges.push(`<span class="badge badge--access">${escapeHtml(project.accessNote)}</span>`);
  }
  if (project.architecture) {
    badges.push(`<span class="badge">${escapeHtml(project.architecture)}</span>`);
  }

  dialogBadges.innerHTML = badges.join('');
  dialogTitle.textContent = project.title;
  dialogSubtitle.textContent = project.subtitle;

  if (project.image) {
    dialogVisual.hidden = false;
    dialogVisual.innerHTML = `<img src="${escapeHtml(project.image)}" width="${project.imageWidth || 1200}" height="${project.imageHeight || 750}" alt="${escapeHtml(project.imageAlt || project.title)}">`;
  } else {
    dialogVisual.hidden = true;
    dialogVisual.innerHTML = '';
  }

  dialogRole.innerHTML = `<strong>Mon rôle :</strong> ${escapeHtml(project.role)}`;
  dialogOverview.textContent = project.caseStudy?.overview || project.summary;
  dialogHighlights.innerHTML = (project.caseStudy?.highlights || [])
    .map(item => `<li>${escapeHtml(item)}</li>`)
    .join('');

  const stackItems = [
    ...(project.languages || []).map(lang => `<span>${escapeHtml(lang)}</span>`),
    ...(project.frameworks || []).map(fw => `<span class="stack-fw">${escapeHtml(fw)}</span>`),
    ...(project.tools || []).map(tool => `<span>${escapeHtml(tool)}</span>`)
  ];
  dialogStack.innerHTML = stackItems.join('');

  const actions = [];
  const links = project.links || {};
  if (links.demo) {
    const label =
      project.accessNote === 'Connexion requise'
        ? `${links.demoLabel || 'Voir la démo'} (connexion requise)`
        : links.demoLabel || 'Voir la démo';
    actions.push(
      `<a class="btn btn--light btn--sm" href="${escapeHtml(links.demo)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`
    );
  }
  if (links.release) {
    actions.push(
      `<a class="btn btn--dark-outline btn--sm" href="${escapeHtml(links.release)}" target="_blank" rel="noopener noreferrer">${escapeHtml(links.releaseLabel || 'APK Android')} ↗</a>`
    );
  }
  if (links.source) {
    actions.push(
      `<a class="btn btn--dark-outline btn--sm" href="${escapeHtml(links.source)}" target="_blank" rel="noopener noreferrer">Code source ↗</a>`
    );
  }
  actions.push(
    `<button type="button" class="btn btn--dark-outline btn--sm" data-close-modal>Fermer</button>`
  );

  dialogActions.innerHTML = actions.join('');
  dialogActions.querySelector('[data-close-modal]')?.addEventListener('click', () => projectDialog.close());

  projectDialog.showModal();
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open-case]');
  if (!trigger) return;
  openCaseStudy(trigger.dataset.openCase);
});

projectDialog?.addEventListener('close', () => {
  if (lastFocusEl instanceof HTMLElement) lastFocusEl.focus();
});

// =========================================================================
// BONUS IMMERSIF AU CLIC UNIQUEMENT
// =========================================================================
const filmDialog = document.querySelector('#film-dialog');
const openFilmBtn = document.querySelector('#open-film');
let lastFilmFocus = null;

openFilmBtn?.addEventListener('click', () => {
  if (!filmDialog) return;
  lastFilmFocus = document.activeElement;
  filmDialog.showModal();
  filmDialog.querySelector('video')?.play().catch(() => {});
});

filmDialog?.addEventListener('close', () => {
  const video = filmDialog.querySelector('video');
  if (video) video.pause();
  if (lastFilmFocus instanceof HTMLElement) lastFilmFocus.focus();
});

document.querySelectorAll('dialog.modal').forEach(dialog => {
  dialog.querySelector('.modal__close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      dialog.close();
    }
  });
});

// =========================================================================
// NAVIGATION, MENU MOBILE & CONTRÔLE DU SIGNAL
// =========================================================================
const header = document.querySelector('#site-header');
function syncHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

const burger = document.querySelector('.burger');
const mobileMenu = document.querySelector('#mobile-menu');
let lastMenuFocus = null;

function setMenuOpen(open) {
  if (!burger || !mobileMenu) return;
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
  if (open) {
    lastMenuFocus = document.activeElement;
    mobileMenu.hidden = false;
    requestAnimationFrame(() => {
      mobileMenu.classList.add('is-open');
      mobileMenu.querySelector('a')?.focus();
    });
  } else {
    mobileMenu.classList.remove('is-open');
    window.setTimeout(() => {
      if (!mobileMenu.classList.contains('is-open')) mobileMenu.hidden = true;
    }, 260);
    if (lastMenuFocus instanceof HTMLElement) lastMenuFocus.focus();
  }
}

burger?.addEventListener('click', () => {
  setMenuOpen(burger.getAttribute('aria-expanded') !== 'true');
});

mobileMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenuOpen(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && burger?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
  }
});

// Suivi actif de la navigation
const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const observedSections = [...document.querySelectorAll('main section[id], #formation')];
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const hash = `#${entry.target.id}`;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === hash));
      }
    },
    { rootMargin: '-32% 0px -56% 0px' }
  );
  observedSections.forEach(section => navObserver.observe(section));
}

// =========================================================================
// ÉCRAN D’INTRO PLEIN ÉCRAN (1×/session, jamais sur #erga ni reduced-motion)
// =========================================================================
const introSplash = document.querySelector('#intro-splash');
const splashSkipBtn = document.querySelector('#splash-skip');

let splashTimer = 0;
let splashExitTimer = 0;
let splashActive = document.documentElement.classList.contains('splash-active');

function markIntroSeen() {
  try {
    sessionStorage.setItem('ys_intro_seen', '1');
  } catch {}
}

function dismissSplash(immediate = false) {
  if (splashTimer) {
    window.clearTimeout(splashTimer);
    splashTimer = 0;
  }
  if (splashExitTimer) {
    window.clearTimeout(splashExitTimer);
    splashExitTimer = 0;
  }

  const wasActive = splashActive;
  splashActive = false;
  markIntroSeen();

  if (immediate || !wasActive) {
    document.documentElement.classList.remove('splash-active', 'splash-exiting');
    if (introSplash) introSplash.hidden = true;
    sigStartTime = performance.now();
    return;
  }

  document.documentElement.classList.add('splash-exiting');
  sigStartTime = performance.now();

  splashExitTimer = window.setTimeout(() => {
    document.documentElement.classList.remove('splash-active', 'splash-exiting');
    if (introSplash) introSplash.hidden = true;
  }, 500);
}

// =========================================================================
// MISE EN SCÈNE ACCUEIL « LE SIGNAL » (inchangée : 3 calques, curseur, scroll)
// =========================================================================
const heroEl = document.querySelector('#hero');
const planeBg = document.querySelector('#hero-plane-bg');
const planeMid = document.querySelector('#hero-plane-mid');
const planeFg = document.querySelector('#hero-plane-fg');
const monogramWrap = document.querySelector('#hero-monogram-wrap');
const heroEditorial = document.querySelector('#hero-editorial');
const heroHud = document.querySelector('#hero-hud');
const skipIntroBtn = document.querySelector('#skip-intro');
const motionToggleBtn = document.querySelector('#motion-toggle');

const desktopPulsePath = document.querySelector('#sig-fiber-pulse');
const desktopPulseHead = document.querySelector('#sig-fiber-head');
const mobilePulsePath = document.querySelector('#sig-mobile-pulse');
const mobilePulseHead = document.querySelector('#sig-mobile-head');

const desktopNodes = [...document.querySelectorAll('[data-node]')];
const mobileNodes = [...document.querySelectorAll('[data-mobile-node]')];
const legendItems = [...document.querySelectorAll('[data-legend]')];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const mobileViewport = window.matchMedia('(max-width: 960px)');
const compactScreen = window.matchMedia('(max-width: 767px)');
const saveData = Boolean(navigator.connection?.saveData);

let userPaused = null;
let rafId = 0;
let introTimer = 0;
let introActive = document.documentElement.classList.contains('intro-active');
let sigStartTime = performance.now();

const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
const scrollState = { target: 0, cur: 0 };

function isMotionPaused() {
  if (reducedMotion.matches) return true;
  if (userPaused !== null) return userPaused;
  return saveData;
}

function canTrackPointer() {
  return !isMotionPaused() && finePointer.matches && !compactScreen.matches;
}

function endIntro() {
  if (introTimer) {
    window.clearTimeout(introTimer);
    introTimer = 0;
  }
  const wasActive = introActive;
  introActive = false;
  document.documentElement.classList.remove('intro-active');
  document.documentElement.classList.add('intro-done');
  if (skipIntroBtn) skipIntroBtn.hidden = true;
  if (wasActive) {
    sigStartTime = performance.now();
  }
}

if (splashActive) {
  if (introSplash) introSplash.hidden = false;
  markIntroSeen();
  // Sortie automatique entre 2 et 3 secondes (2,45 s → fondu 0,5 s)
  splashTimer = window.setTimeout(() => dismissSplash(false), 2450);
} else {
  if (introSplash) introSplash.hidden = true;
}

splashSkipBtn?.addEventListener('click', () => {
  dismissSplash(false);
});

if (introActive) {
  if (skipIntroBtn) skipIntroBtn.hidden = false;
  introTimer = window.setTimeout(endIntro, 1850);
} else {
  endIntro();
}

skipIntroBtn?.addEventListener('click', () => {
  endIntro();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && splashActive) {
    dismissSplash(false);
  } else if (event.key === 'Escape' && introActive) {
    endIntro();
  }
});

// Calcul précis de la position fractionnaire (0..1) de chaque nœud sur sa fibre SVG
function mapNodesToPath(pathEl, nodes) {
  if (!pathEl || typeof pathEl.getTotalLength !== 'function') return { total: 0, stops: [] };
  const total = pathEl.getTotalLength();
  if (!total) return { total: 0, stops: [] };

  const samples = 180;
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const dist = (i / samples) * total;
    const p = pathEl.getPointAtLength(dist);
    pts.push({ t: i / samples, x: p.x, y: p.y });
  }

  const stops = nodes.map(el => {
    const nx = Number(el.dataset.x);
    const ny = Number(el.dataset.y);
    let bestT = 0;
    let bestD = Infinity;
    for (const pt of pts) {
      const dx = pt.x - nx;
      const dy = pt.y - ny;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        bestT = pt.t;
      }
    }
    return {
      key: el.dataset.node || el.dataset.mobileNode,
      el,
      t: bestT
    };
  });

  return { total, stops };
}

let desktopSignalMap = mapNodesToPath(desktopPulsePath, desktopNodes);
let mobileSignalMap = mapNodesToPath(mobilePulsePath, mobileNodes);

function setLitNode(activeKey) {
  for (const el of desktopNodes) {
    el.classList.toggle('is-lit', el.dataset.node === activeKey);
  }
  for (const el of mobileNodes) {
    el.classList.toggle('is-lit', el.dataset.mobileNode === activeKey);
  }
  for (const el of legendItems) {
    el.classList.toggle('is-lit', el.dataset.legend === activeKey);
  }
}

function resetTransforms() {
  for (const el of [planeBg, planeMid, planeFg, monogramWrap, heroEditorial]) {
    if (!el) continue;
    el.style.transform = '';
    el.style.opacity = '';
  }
  if (heroHud) heroHud.style.opacity = '';
  if (desktopPulsePath) desktopPulsePath.style.opacity = '0';
  if (desktopPulseHead) desktopPulseHead.style.opacity = '0';
  if (mobilePulsePath) mobilePulsePath.style.opacity = '0';
  if (mobilePulseHead) mobilePulseHead.style.opacity = '0';
  setLitNode(null);
}

function readScrollProgress() {
  if (!heroEl) return 0;
  const span = Math.max(heroEl.offsetHeight * 0.92, 520);
  return Math.max(0, Math.min(1, window.scrollY / span));
}

function updateSignalFiber(now) {
  const useMobile = mobileViewport.matches;
  const pathEl = useMobile ? mobilePulsePath : desktopPulsePath;
  const headEl = useMobile ? mobilePulseHead : desktopPulseHead;
  const otherPath = useMobile ? desktopPulsePath : mobilePulsePath;
  const otherHead = useMobile ? desktopPulseHead : mobilePulseHead;
  const map = useMobile ? mobileSignalMap : desktopSignalMap;

  if (otherPath) otherPath.style.opacity = '0';
  if (otherHead) otherHead.style.opacity = '0';

  if (!pathEl || !map.total) return;

  // Cycle fluide : 3.2s de traversée + 0.6s de respiration
  const cycleMs = 3800;
  const travelMs = 3200;
  const elapsed = (now - sigStartTime) % cycleMs;

  if (elapsed > travelMs) {
    pathEl.style.opacity = '0';
    if (headEl) headEl.style.opacity = '0';
    setLitNode(null);
    return;
  }

  const rawT = elapsed / travelMs;
  const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
  const beamLen = useMobile ? 54 : 148;
  const headDist = t * (map.total + beamLen);

  // Fades doux aux extrémités du tracé
  const edgeFade = Math.min(1, rawT * 9, (1 - rawT) * 7);
  pathEl.style.opacity = String(edgeFade.toFixed(3));
  pathEl.style.strokeDasharray = `${beamLen} ${map.total + beamLen * 2}`;
  pathEl.style.strokeDashoffset = String((beamLen - headDist).toFixed(2));

  if (headEl) {
    if (headDist <= map.total) {
      const pt = pathEl.getPointAtLength(Math.max(0, headDist));
      headEl.setAttribute('cx', pt.x.toFixed(2));
      headEl.setAttribute('cy', pt.y.toFixed(2));
      headEl.style.opacity = String(edgeFade.toFixed(3));
    } else {
      headEl.style.opacity = '0';
    }
  }

  // Allumage bref et synchronisé de chaque nœud au passage de la tête d’impulsion
  const headFrac = headDist / map.total;
  let litKey = null;
  for (const stop of map.stops) {
    if (Math.abs(headFrac - stop.t) < 0.068) {
      litKey = stop.key;
      break;
    }
  }
  setLitNode(litKey);
}

function tick(now) {
  if (isMotionPaused()) {
    rafId = 0;
    return;
  }

  // Si l’utilisateur commence à scroller pendant l’intro, rendre immédiatement la main
  if (introActive && window.scrollY > 24) {
    endIntro();
  }

  // 1. Inertie douce sur le suivi curseur (uniquement desktop pointeur fin)
  if (canTrackPointer()) {
    pointer.curX += (pointer.targetX - pointer.curX) * 0.072;
    pointer.curY += (pointer.targetY - pointer.curY) * 0.072;
  } else {
    pointer.curX += (0 - pointer.curX) * 0.12;
    pointer.curY += (0 - pointer.curY) * 0.12;
  }

  // 2. Progression continue et réversible du scroll
  scrollState.target = readScrollProgress();
  scrollState.cur += (scrollState.target - scrollState.cur) * 0.2;
  if (Math.abs(scrollState.target - scrollState.cur) < 0.0005) {
    scrollState.cur = scrollState.target;
  }

  const p = scrollState.cur;
  const isMob = compactScreen.matches;
  const scrollScale = isMob ? 0.34 : 1;

  // Amplitudes distinctes par calque : fond faible, médian modéré, premier plan marqué
  const bgX = -pointer.curX * 10;
  const bgY = -pointer.curY * 6 + p * 44 * scrollScale;

  const midX = -pointer.curX * 26;
  const midY = -pointer.curY * 14 - p * 78 * scrollScale;

  const fgX = -pointer.curX * 44;
  const fgY = -pointer.curY * 22 - p * 154 * scrollScale;

  if (planeBg) {
    planeBg.style.transform = `translate3d(${bgX.toFixed(2)}px, ${bgY.toFixed(2)}px, 0)`;
    if (!introActive) planeBg.style.opacity = String(Math.max(0.2, 1 - p * 0.72).toFixed(3));
  }
  if (planeMid) {
    planeMid.style.transform = `translate3d(${midX.toFixed(2)}px, ${midY.toFixed(2)}px, 0)`;
    if (!introActive) planeMid.style.opacity = String(Math.max(0.08, 1 - p * 0.88).toFixed(3));
  }
  if (planeFg) {
    planeFg.style.transform = `translate3d(${fgX.toFixed(2)}px, ${fgY.toFixed(2)}px, 0)`;
    if (!introActive) planeFg.style.opacity = String(Math.max(0, 1 - p * 1.1).toFixed(3));
  }

  // Grand monogramme YS : ne suit PAS le curseur, se réduit légèrement au scroll
  if (monogramWrap) {
    const monoScale = 1 - p * (isMob ? 0.07 : 0.15);
    const monoY = -p * 42 * scrollScale;
    monogramWrap.style.transform = `translate3d(0, ${monoY.toFixed(2)}px, 0) scale(${monoScale.toFixed(4)})`;
    if (!introActive) monogramWrap.style.opacity = String(Math.max(0, 1 - p * 0.92).toFixed(3));
  }

  // Texte & boutons : ne suivent PAS la souris, s’effacent doucement vers la vitrine
  if (heroEditorial) {
    const textY = -p * 24 * scrollScale;
    const textOpacity = Math.max(0, 1 - Math.max(0, p - 0.12) * 1.18);
    heroEditorial.style.transform = `translate3d(0, ${textY.toFixed(2)}px, 0)`;
    if (!introActive) heroEditorial.style.opacity = String(textOpacity.toFixed(3));
  }

  if (heroHud && !introActive) {
    heroHud.style.opacity = String(Math.max(0, 1 - p * 2.1).toFixed(3));
  }

  // 3. Impulsion cyan dans la fibre du décor (quand le hero est encore visible)
  if (!introActive && p < 0.96) {
    updateSignalFiber(now);
  }

  rafId = window.requestAnimationFrame(tick);
}

function startMotionLoop() {
  if (rafId || isMotionPaused()) return;
  sigStartTime = performance.now();
  rafId = window.requestAnimationFrame(tick);
}

function stopMotionLoop() {
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function syncMotionState() {
  const paused = isMotionPaused();
  document.body.classList.toggle('motion-paused', paused);

  if (paused) {
    dismissSplash(true);
    endIntro();
    stopMotionLoop();
    resetTransforms();
  } else {
    scrollState.cur = readScrollProgress();
    scrollState.target = scrollState.cur;
    startMotionLoop();
  }

  if (!motionToggleBtn) return;
  motionToggleBtn.setAttribute('aria-pressed', String(paused));
  if (reducedMotion.matches) {
    motionToggleBtn.textContent = 'Animations en pause (mouvement réduit)';
  } else {
    motionToggleBtn.textContent = paused ? 'Animations en pause' : 'Animations : actives';
  }
}

// Suivi du pointeur (desktop uniquement) et retour doux au repos au départ
window.addEventListener(
  'pointermove',
  event => {
    if (!canTrackPointer()) return;
    if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
  },
  { passive: true }
);

function resetPointerTarget() {
  pointer.targetX = 0;
  pointer.targetY = 0;
}

document.documentElement.addEventListener('pointerleave', resetPointerTarget);
document.documentElement.addEventListener('mouseleave', resetPointerTarget);
window.addEventListener('blur', resetPointerTarget);

window.addEventListener(
  'resize',
  () => {
    desktopSignalMap = mapNodesToPath(desktopPulsePath, desktopNodes);
    mobileSignalMap = mapNodesToPath(mobilePulsePath, mobileNodes);
  },
  { passive: true }
);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopMotionLoop();
  } else if (!isMotionPaused()) {
    startMotionLoop();
  }
});

motionToggleBtn?.addEventListener('click', () => {
  if (reducedMotion.matches) return;
  userPaused = !isMotionPaused();
  syncMotionState();
});

reducedMotion.addEventListener('change', () => {
  userPaused = null;
  syncMotionState();
});

compactScreen.addEventListener('change', () => {
  if (compactScreen.matches) {
    pointer.targetX = 0;
    pointer.targetY = 0;
  }
});

// Vérification non bloquante de la disponibilité du PDF du CV
const heroCvBtn = document.querySelector('#hero-cv');
const profileCvBtn = document.querySelector('#cv-download');
const cvStatus = document.querySelector('#cv-status');
if (location.protocol.startsWith('http') && heroCvBtn) {
  fetch(heroCvBtn.getAttribute('href'), { method: 'HEAD' })
    .then(res => {
      if (!res.ok) {
        heroCvBtn.hidden = true;
        if (profileCvBtn) profileCvBtn.hidden = true;
        if (cvStatus) cvStatus.textContent = 'CV PDF momentanément indisponible.';
      }
    })
    .catch(() => {});
}

// Année courante et initialisation
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

renderCatalog();
renderFormationSection();
syncMotionState();
