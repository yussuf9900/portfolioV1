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

function renderCatalogCard(project, { animate = false, scrollWait = false, index = 0 } = {}) {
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

  const classes = ['project-card'];
  if (animate) classes.push('project-card--enter');
  else if (scrollWait) classes.push('project-card--scroll-wait');
  const enterStyle = animate ? ` style="--enter-i:${index}"` : '';

  return `
    <article class="${classes.join(' ')}"${enterStyle} data-project-id="${escapeHtml(project.id)}">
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

let catalogFirstScrollDone = false;

function renderCatalog({ animateCards = false } = {}) {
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
    scheduleSiteFiberRebuild();
    return;
  }

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  if (state.page > totalPages) state.page = 1;
  if (state.page < 1) state.page = 1;

  const startIdx = (state.page - 1) * PAGE_SIZE;
  const endIdx = Math.min(startIdx + PAGE_SIZE, filtered.length);
  const visibleItems = filtered.slice(startIdx, endIdx);

  if (animateCards) {
    catalogFirstScrollDone = true;
    disconnectCatalogRowObserver();
  }

  const paused = isMotionPaused();
  const shouldAnimate = animateCards && !paused;
  const useScrollWait = !animateCards && !catalogFirstScrollDone && !paused;

  if (catalogEmpty) catalogEmpty.hidden = true;
  if (catalogGrid) {
    catalogGrid.innerHTML = visibleItems
      .map((project, index) => renderCatalogCard(project, { animate: shouldAnimate, scrollWait: useScrollWait, index }))
      .join('');
  }
  renderPagination(filtered.length, totalPages, startIdx, endIdx);
  if (useScrollWait) {
    setupCatalogRowReveal();
  }
  scheduleSiteFiberRebuild();
}

function resetFilters() {
  state.language = 'Tous';
  state.framework = 'Tous';
  state.page = 1;
  renderCatalog({ animateCards: true });
}

document.querySelector('.filter-panel')?.addEventListener('click', event => {
  const pill = event.target.closest('.filter-pill');
  if (!pill) return;
  const { filterKey, filterValue } = pill.dataset;
  if (filterKey === 'language' || filterKey === 'framework') {
    state[filterKey] = filterValue;
    state.page = 1;
    renderCatalog({ animateCards: true });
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
  renderCatalog({ animateCards: true });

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
// ÉCRAN D’INTRO PLEIN ÉCRAN « LE SIGNAL » V2
// (avatar exact + tilt curseur léger + déclencheur « + » / auto 1 s + handoff)
// =========================================================================
const introSplash = document.querySelector('#intro-splash');
const splashSkipBtn = document.querySelector('#splash-skip');
const splashTriggerBtn = document.querySelector('#splash-trigger');
const splashVisual = document.querySelector('#splash-visual');
const splashTilt = document.querySelector('#splash-tilt');
const splashStatus = document.querySelector('#splash-status');
const replayIntroBtn = document.querySelector('#replay-intro');
const heroNameEl = document.querySelector('#hero-name');
const heroCtaProjects = document.querySelector('#hero-cta-projects');
const siteMainEl = document.querySelector('main.site-main');
const siteHeaderEl = document.querySelector('#site-header');
const siteFooterEl = document.querySelector('footer.site-footer');
const skipLinkEl = document.querySelector('.skip-link');

const INTRO_SESSION_KEY = 'ys_intro_v2_seen';
let splashTimers = [];
let splashExitTimer = 0;
let handoffTimers = [];
let splashActive = document.documentElement.classList.contains('splash-active');
let splashRunning = false;

function markIntroSeen() {
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {}
}

function setPageInert(flag) {
  for (const el of [skipLinkEl, siteHeaderEl, siteMainEl, siteFooterEl]) {
    if (el) el.inert = flag;
  }
}

function scheduleSplash(fn, ms) {
  splashTimers.push(window.setTimeout(fn, ms));
}

function clearSplashTimers() {
  for (const id of splashTimers) window.clearTimeout(id);
  splashTimers = [];
  if (splashExitTimer) {
    window.clearTimeout(splashExitTimer);
    splashExitTimer = 0;
  }
}

function clearHandoffTimers() {
  for (const id of handoffTimers) window.clearTimeout(id);
  handoffTimers = [];
  heroEl?.classList.remove('is-handoff');
  heroCtaProjects?.classList.remove('is-signal-lit');
}

function playHeroHandoff() {
  clearHandoffTimers();
  if (!heroEl || isMotionPaused()) return;
  // Relance propre de l’impulsion du décor vers « Voir mes projets »
  void heroEl.offsetWidth;
  heroEl.classList.add('is-handoff');
  handoffTimers.push(
    window.setTimeout(() => {
      heroCtaProjects?.classList.add('is-signal-lit');
    }, 360)
  );
  handoffTimers.push(
    window.setTimeout(() => {
      heroEl.classList.remove('is-handoff');
    }, 920)
  );
  handoffTimers.push(
    window.setTimeout(() => {
      heroCtaProjects?.classList.remove('is-signal-lit');
    }, 1220)
  );
}

function startSplashSignal() {
  if (!splashActive || splashRunning || !introSplash) return;
  clearSplashTimers();
  splashRunning = true;

  if (splashTriggerBtn) {
    const hadFocus = document.activeElement === splashTriggerBtn;
    splashTriggerBtn.setAttribute('aria-disabled', 'true');
    if (hadFocus) splashSkipBtn?.focus({ preventScroll: true });
  }

  introSplash.classList.add('is-running');
  if (splashStatus) splashStatus.textContent = '01 / CODE EN COURS';

  scheduleSplash(() => {
    if (splashStatus) splashStatus.textContent = '02 / SÉCURITÉ VALIDÉE';
  }, 880);

  scheduleSplash(() => {
    if (splashStatus) splashStatus.textContent = '03 / DÉPLOIEMENT ACTIF';
  }, 1340);

  scheduleSplash(() => {
    closeSplash({ immediate: false, withHandoff: true });
  }, 1920);
}

function closeSplash({ immediate = false, withHandoff = false } = {}) {
  clearSplashTimers();
  const wasActive = splashActive;
  splashActive = false;
  splashRunning = false;
  markIntroSeen();
  setPageInert(false);
  document.body.style.overflow = '';
  splashTilt?.style.removeProperty('--rx');
  splashTilt?.style.removeProperty('--ry');

  if (immediate || !wasActive) {
    clearHandoffTimers();
    document.documentElement.classList.remove('splash-active', 'splash-exiting');
    if (introSplash) {
      introSplash.classList.remove('is-running');
      introSplash.hidden = true;
    }
    sigStartTime = performance.now();
    if (wasActive) {
      heroNameEl?.focus({ preventScroll: true });
    }
    return;
  }

  document.documentElement.classList.add('splash-exiting');
  sigStartTime = performance.now();
  heroNameEl?.focus({ preventScroll: true });

  if (withHandoff && !isMotionPaused()) {
    playHeroHandoff();
  }

  splashExitTimer = window.setTimeout(() => {
    document.documentElement.classList.remove('splash-active', 'splash-exiting');
    if (introSplash) {
      introSplash.classList.remove('is-running');
      introSplash.hidden = true;
    }
  }, 430);
}

function openSplash() {
  if (!introSplash || isMotionPaused()) {
    closeSplash({ immediate: true, withHandoff: false });
    return;
  }
  clearSplashTimers();
  clearHandoffTimers();
  splashActive = true;
  splashRunning = false;
  markIntroSeen();
  setPageInert(true);
  document.body.style.overflow = 'hidden';

  document.documentElement.classList.remove('splash-exiting');
  document.documentElement.classList.add('splash-active');
  introSplash.classList.remove('is-running');
  introSplash.hidden = false;

  const subjectEl = introSplash.querySelector('.intro-splash__subject');
  if (subjectEl) {
    subjectEl.style.animation = 'none';
    void subjectEl.offsetWidth;
    subjectEl.style.animation = '';
  }

  splashTilt?.style.removeProperty('--rx');
  splashTilt?.style.removeProperty('--ry');
  splashTriggerBtn?.removeAttribute('aria-disabled');
  if (splashStatus) splashStatus.textContent = 'PRÊT';

  splashSkipBtn?.focus({ preventScroll: true });
  scheduleSplash(startSplashSignal, 1000);
}

// =========================================================================
// MISE EN SCÈNE ACCUEIL « LE SIGNAL » (3 calques, curseur, scroll)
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

if (splashActive && !isMotionPaused()) {
  openSplash();
} else {
  closeSplash({ immediate: true, withHandoff: false });
}

splashSkipBtn?.addEventListener('click', () => {
  closeSplash({ immediate: true, withHandoff: false });
});

splashTriggerBtn?.addEventListener('click', () => {
  startSplashSignal();
});

replayIntroBtn?.addEventListener('click', () => {
  if (isMotionPaused()) return;
  openSplash();
});

introSplash?.addEventListener(
  'pointermove',
  event => {
    if (!splashActive || !splashTilt || !splashVisual) return;
    if (!canTrackPointer() || event.pointerType !== 'mouse') return;
    const rect = splashVisual.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const clamp = v => Math.max(-1, Math.min(1, v));
    const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1);
    const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1);
    splashTilt.style.setProperty('--ry', `${(nx * 6.5).toFixed(2)}deg`);
    splashTilt.style.setProperty('--rx', `${(-ny * 3.8).toFixed(2)}deg`);
  },
  { passive: true }
);

introSplash?.addEventListener('pointerleave', () => {
  splashTilt?.style.removeProperty('--rx');
  splashTilt?.style.removeProperty('--ry');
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
  if (splashActive) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSplash({ immediate: true, withHandoff: false });
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const canFocusTrigger =
        splashTriggerBtn && splashTriggerBtn.getAttribute('aria-disabled') !== 'true';
      if (document.activeElement === splashSkipBtn && canFocusTrigger) {
        splashTriggerBtn.focus();
      } else {
        splashSkipBtn?.focus();
      }
    }
    return;
  }
  if (event.key === 'Escape' && introActive) {
    endIntro();
  }
});

// =========================================================================
// CIRCUIT RAMIFIÉ CONTINU SUR TOUT LE PORTFOLIO (dans les marges, angles 45°)
// Accueil → Projets (vitrine encadrée) → Formation → Profil (2 coins) → Parcours → Contact (convergence)
// =========================================================================
const SVG_NS = 'http://www.w3.org/2000/svg';
const siteFiberRoot = document.querySelector('#site-fiber');
const siteFiberSvg = document.querySelector('#site-fiber-svg');
const contactPrimaryBtn = document.querySelector('#contact-primary-btn');

const FIBER_MILESTONES = [
  { id: 'accueil', selector: '#hero', label: '01 ACCUEIL', side: 'right', dark: false },
  { id: 'projets', selector: '#erga', label: '02 PROJETS', side: 'left', dark: false },
  { id: 'formation', selector: '#formation', label: '03 FORMATION', side: 'right', dark: false },
  { id: 'profil', selector: '#profil', label: '04 PROFIL', side: 'left', dark: false },
  { id: 'parcours', selector: '#parcours', label: '05 PARCOURS', side: 'right', dark: false },
  { id: 'contact', selector: '#contact', label: '06 CONTACT', side: 'left', dark: true }
];

const siteFiber = {
  totalLen: 0,
  startY: 0,
  endY: 0,
  curLen: 0,
  targetLen: 0,
  glowPath: null,
  progressPath: null,
  sparkHaloEl: null,
  sparkEl: null,
  subdotEl: null,
  subdotLen: 0,
  terminalEl: null,
  nodes: [],
  branches: [],
  rowNodes: new Map(),
  secondaryTracks: [],
  activeSecId: null,
  activeSecStart: 0,
  vitrineRange: null,
  rebuildTimer: 0,
  lastWidth: 0,
  lastHeight: 0
};

// =========================================================================
// RÉVÉLATIONS PAR COUCHES ONE-SHOT (Projets, Vitrine par rangée, Catalogue par rangée, Profil, Contact)
// Ne se joue qu’une fois ; jamais masqué sur ancre / reduced-motion / sans JS
// =========================================================================
const SCENE_ELEMENTS = {
  projets: document.querySelector('#erga'),
  profil: document.querySelector('#profil'),
  contact: document.querySelector('#contact')
};
const vitrineCards = [...document.querySelectorAll('#vitrine-list .showcase-card')];
const revealedScenes = new Set();
const revealedVitrineRows = new Set();
const revealedCatalogRows = new Set();
let catalogRowObserver = null;
let catalogRowGroups = [];

function disconnectCatalogRowObserver() {
  if (catalogRowObserver) {
    catalogRowObserver.disconnect();
    catalogRowObserver = null;
  }
  catalogRowGroups = [];
}

function revealVitrineRow(cardEl, { immediate = false } = {}) {
  if (!cardEl) return;
  const id = cardEl.dataset.projectId;
  if (!id || revealedVitrineRows.has(id)) return;
  revealedVitrineRows.add(id);
  if (immediate || isMotionPaused()) {
    cardEl.classList.add('is-row-revealed-instant');
  }
  cardEl.classList.add('is-row-revealed');
  cardEl.dataset.rowRevealed = 'true';
  siteFiber.rowNodes.get(id)?.classList.add('is-lit');
}

function revealCatalogRow(rowIdx, { immediate = false } = {}) {
  const rowCards = catalogRowGroups[rowIdx];
  if (!rowCards || revealedCatalogRows.has(rowIdx)) return;
  revealedCatalogRows.add(rowIdx);
  for (const card of rowCards) {
    if (immediate || isMotionPaused()) {
      card.classList.add('is-cat-revealed-instant');
    }
    card.classList.add('is-cat-revealed');
    card.dataset.catRevealed = 'true';
  }
}

function setupCatalogRowReveal() {
  disconnectCatalogRowObserver();
  revealedCatalogRows.clear();
  if (!catalogGrid || catalogFirstScrollDone || isMotionPaused()) return;

  const cards = [...catalogGrid.querySelectorAll('.project-card--scroll-wait')];
  if (!cards.length) return;

  // Regroupement dynamique par rangée visuelle réelle (3 col desktop, 2 col tablette, 1 col mobile)
  const buckets = [];
  for (const card of cards) {
    const top = Math.round(card.getBoundingClientRect().top);
    let bucket = buckets.find(b => Math.abs(b.top - top) < 28);
    if (!bucket) {
      bucket = { top, cards: [] };
      buckets.push(bucket);
    }
    bucket.cards.push(card);
  }
  buckets.sort((a, b) => a.top - b.top);
  catalogRowGroups = buckets.map(b => b.cards);

  catalogRowGroups.forEach((rowCards, rowIdx) => {
    rowCards.forEach((card, colIdx) => {
      card.style.setProperty('--row-col', String(colIdx));
      card.dataset.catRow = String(rowIdx);
    });
  });

  if ('IntersectionObserver' in window) {
    catalogRowObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const rIdx = Number(entry.target.dataset.catRow);
          if (Number.isFinite(rIdx)) revealCatalogRow(rIdx);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );
    catalogRowGroups.forEach(rowCards => {
      if (rowCards[0]) catalogRowObserver.observe(rowCards[0]);
    });
  }

  checkCatalogRowReveals({ immediate: Boolean(location.hash && location.hash !== '#top') });
}

function checkCatalogRowReveals({ immediate = false } = {}) {
  if (!catalogRowGroups.length) return;
  if (isMotionPaused()) {
    catalogRowGroups.forEach((_, idx) => revealCatalogRow(idx, { immediate: true }));
    return;
  }
  const vh = window.innerHeight || 800;
  catalogRowGroups.forEach((rowCards, rowIdx) => {
    if (revealedCatalogRows.has(rowIdx) || !rowCards[0]) return;
    const rect = rowCards[0].getBoundingClientRect();
    if (rect.top <= vh * 0.9) {
      const passedAbove = rect.bottom < vh * 0.1;
      revealCatalogRow(rowIdx, { immediate: immediate || passedAbove });
    }
  });
}

function checkVitrineRowReveals({ immediate = false } = {}) {
  if (isMotionPaused()) {
    for (const card of vitrineCards) revealVitrineRow(card, { immediate: true });
    return;
  }
  const vh = window.innerHeight || 800;
  for (const card of vitrineCards) {
    const id = card.dataset.projectId;
    if (!id || revealedVitrineRows.has(id)) continue;
    const rect = card.getBoundingClientRect();
    if (rect.top <= vh * 0.78) {
      const passedAbove = rect.bottom < vh * 0.1;
      revealVitrineRow(card, { immediate: immediate || passedAbove });
    }
  }
}

function revealScene(sceneId, { immediate = false } = {}) {
  const el = SCENE_ELEMENTS[sceneId];
  if (!el) return;
  if (revealedScenes.has(sceneId)) return;
  revealedScenes.add(sceneId);
  if (immediate || isMotionPaused()) {
    el.classList.add('is-revealed-instant');
  }
  el.classList.add('is-revealed');
  el.dataset.revealed = 'true';
}

function revealAllScenesImmediate() {
  for (const id of Object.keys(SCENE_ELEMENTS)) {
    revealScene(id, { immediate: true });
  }
  for (const card of vitrineCards) {
    revealVitrineRow(card, { immediate: true });
  }
  catalogRowGroups.forEach((_, idx) => revealCatalogRow(idx, { immediate: true }));
  document.querySelectorAll('.project-card--scroll-wait').forEach(card => {
    card.classList.add('is-cat-revealed-instant', 'is-cat-revealed');
    card.dataset.catRevealed = 'true';
  });
}

function resolveHashScene(hashStr) {
  const h = (hashStr || '').replace(/^#/, '').toLowerCase();
  if (!h) return null;
  if (h === 'erga' || h === 'catalogue' || h === 'formation') return 'projets';
  if (h === 'profil' || h === 'expertises') return 'profil';
  if (h === 'contact') return 'contact';
  return null;
}

function checkSceneReveals({ immediate = false } = {}) {
  if (isMotionPaused()) {
    revealAllScenesImmediate();
    return;
  }

  const hashScene = resolveHashScene(window.location.hash);
  if (hashScene) {
    revealScene(hashScene, { immediate: true });
  }

  const vh = window.innerHeight || 800;
  for (const [id, el] of Object.entries(SCENE_ELEMENTS)) {
    if (!el || revealedScenes.has(id)) continue;
    const rect = el.getBoundingClientRect();
    // Si la section est déjà visible ou dépassée au-dessus du viewport, la révéler
    if (rect.top <= vh * 0.84) {
      const passedAbove = rect.bottom < vh * 0.15;
      revealScene(id, { immediate: immediate || passedAbove });
    }
  }

  checkVitrineRowReveals({ immediate });
  checkCatalogRowReveals({ immediate });
}

if ('IntersectionObserver' in window) {
  const sceneObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.dataset.scene;
        if (id) revealScene(id);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.02 }
  );
  for (const el of Object.values(SCENE_ELEMENTS)) {
    if (el) sceneObserver.observe(el);
  }

  // Observateur indépendant pour chaque rangée de la vitrine (BokkPlay, Factura, e-Sénégal, Leeral)
  const vitrineRowObserver = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        revealVitrineRow(entry.target);
      }
    },
    { rootMargin: '0px 0px -18% 0px', threshold: 0.14 }
  );
  for (const card of vitrineCards) {
    vitrineRowObserver.observe(card);
  }
}

window.addEventListener('hashchange', () => {
  const hashScene = resolveHashScene(window.location.hash);
  if (hashScene) {
    revealScene(hashScene, { immediate: true });
  }
  window.requestAnimationFrame(() => {
    checkVitrineRowReveals({ immediate: true });
    checkCatalogRowReveals({ immediate: true });
    updateSiteFiberScroll(true);
  });
});

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

// Mesure géométrique insensible aux transforms CSS (indispensable avant révélation)
function getLayoutBoxInMain(el) {
  if (!el || !siteMainEl) return null;
  let left = 0;
  let top = 0;
  let node = el;
  while (node && node !== siteMainEl) {
    left += node.offsetLeft || 0;
    top += node.offsetTop || 0;
    node = node.offsetParent;
  }
  if (node !== siteMainEl) {
    const mr = siteMainEl.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    return {
      left: er.left - mr.left,
      top: er.top - mr.top,
      width: er.width,
      height: er.height,
      right: er.right - mr.left,
      bottom: er.bottom - mr.top
    };
  }
  const width = el.offsetWidth;
  const height = el.offsetHeight;
  return { left, top, width, height, right: left + width, bottom: top + height };
}

// Raccordement par chanfreins nets à 45° (style circuit optique)
function appendFiberCrossover(parts, xFrom, xTo, yCross, chamfer = 22) {
  const dir = xTo > xFrom ? 1 : -1;
  const c = Math.min(chamfer, Math.abs(xTo - xFrom) * 0.2);
  parts.push(`L ${xFrom.toFixed(1)} ${(yCross - c).toFixed(1)}`);
  parts.push(`L ${(xFrom + dir * c).toFixed(1)} ${yCross.toFixed(1)}`);
  parts.push(`L ${(xTo - dir * c).toFixed(1)} ${yCross.toFixed(1)}`);
  parts.push(`L ${xTo.toFixed(1)} ${(yCross + c).toFixed(1)}`);
}

function buildSiteFiber() {
  if (!siteFiberRoot || !siteFiberSvg || !siteMainEl) return;

  const mainRect = siteMainEl.getBoundingClientRect();
  const W = Math.round(mainRect.width);
  const H = Math.round(siteMainEl.scrollHeight);
  if (W < 100 || H < 300) return;

  siteFiber.lastWidth = W;
  siteFiber.lastHeight = H;

  const isDesktop = W >= 1024;
  const sampleContainer = document.querySelector('#erga > .container');
  let contentLeft = isDesktop ? 48 : 28;
  let contentRight = W - contentLeft;
  if (sampleContainer) {
    const cRect = sampleContainer.getBoundingClientRect();
    const csC = window.getComputedStyle(sampleContainer);
    const padL = parseFloat(csC.paddingLeft) || 0;
    const padR = parseFloat(csC.paddingRight) || 0;
    contentLeft = Math.max(24, cRect.left - mainRect.left + padL);
    contentRight = Math.min(W - 24, cRect.right - mainRect.left - padR);
  }

  // Marges strictement hors du texte, des cartes et des boutons
  const xL = isDesktop ? Math.max(18, Math.min(contentLeft * 0.42, contentLeft - 28)) : 11;
  const xR = isDesktop ? W - xL : 11;
  const showTags = isDesktop && contentLeft >= 54;

  const measured = [];
  const measuredMap = new Map();
  for (const m of FIBER_MILESTONES) {
    const el = document.querySelector(m.selector);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const cs = window.getComputedStyle(el);
    const padTop = parseFloat(cs.paddingTop) || 0;
    const top = rect.top - mainRect.top;
    const entry = { ...m, el, top, height: rect.height, padTop };
    measured.push(entry);
    measuredMap.set(m.id, entry);
  }
  if (measured.length < 2) return;

  const contactItem = measuredMap.get('contact');
  const contactSplit = contactItem ? Math.max(0.05, Math.min(0.99, contactItem.top / H)) : 0.95;

  // Mesure précise du point de convergence dans Contact (dans l’espace libre sous les boutons)
  const contactActionsEl = document.querySelector('#contact-actions');
  const contactLinksEl = document.querySelector('#contact .contact__links');
  let contactConv = null;
  if (contactItem && contactActionsEl) {
    const actBox = getLayoutBoxInMain(contactActionsEl);
    const linksBox = contactLinksEl ? getLayoutBoxInMain(contactLinksEl) : null;
    const actBottom = actBox.bottom;
    const linksTop = linksBox ? linksBox.top : actBottom + 44;
    const gap = Math.max(28, linksTop - actBottom);
    const yConv = Math.min(H - 36, actBottom + Math.round(gap * 0.43));
    const btnBox = contactPrimaryBtn ? getLayoutBoxInMain(contactPrimaryBtn) : actBox;
    const btnLeft = btnBox.left;
    const xConv = isDesktop ? btnLeft + 24 : Math.min(W - 28, Math.max(36, btnLeft + 18));
    contactConv = { x: xConv, y: yConv };
  }

  const pathParts = [];
  const guideParts = [];
  const nodeSpecs = [];
  const prefixDs = [];
  const crossInfo = new Map();

  let startY = 0;
  const endY = contactConv ? contactConv.y : Math.max(200, H - 38);
  let catalogDot = null;

  if (isDesktop) {
    const heroItem = measured[0];
    startY = Math.max(120, Math.min(heroItem.top + heroItem.height * 0.51, heroItem.top + heroItem.height - 150));
    const guideOffset = 6;

    pathParts.push(`M ${xR.toFixed(1)} ${startY.toFixed(1)}`);
    guideParts.push(`M ${(xR + guideOffset).toFixed(1)} ${startY.toFixed(1)}`);

    let curX = xR;
    let curGuideX = xR + guideOffset;

    measured.forEach((item, idx) => {
      const targetX = item.side === 'left' ? xL : xR;
      const targetGuideX = item.side === 'left' ? Math.max(6, xL - guideOffset) : Math.min(W - 6, xR + guideOffset);

      let nodeY;
      if (idx === 0) {
        nodeY = Math.min(item.top + item.height - 96, startY + 72);
      } else {
        const safeBand = Math.max(48, item.padTop);
        const crossC = Math.min(22, Math.max(14, safeBand * 0.28));
        const yCross = item.top + Math.min(30, safeBand * 0.42);
        const beforeCrossD = pathParts.join(' ');

        if (targetX !== curX) {
          appendFiberCrossover(pathParts, curX, targetX, yCross, crossC);
          appendFiberCrossover(guideParts, curGuideX, targetGuideX, yCross - 5, crossC);
          curX = targetX;
          curGuideX = targetGuideX;
        }
        crossInfo.set(item.id, { yCross, crossC, beforeCrossD, fromSide: item.side === 'left' ? 'right' : 'left' });
        nodeY = Math.max(yCross + crossC + 18, item.top + item.padTop + 34);
      }

      nodeY = Math.min(nodeY, endY - 28);
      pathParts.push(`L ${curX.toFixed(1)} ${nodeY.toFixed(1)}`);
      guideParts.push(`L ${curGuideX.toFixed(1)} ${nodeY.toFixed(1)}`);

      prefixDs.push(pathParts.join(' '));
      nodeSpecs.push({
        id: item.id,
        label: item.label,
        side: item.side,
        dark: item.dark,
        sectionTop: item.top,
        x: curX,
        y: nodeY
      });

      if (item.id === 'projets' && catalogSection) {
        const catTop = catalogSection.getBoundingClientRect().top - mainRect.top;
        const catY = catTop + 30;
        if (catY > nodeY + 80 && catY < endY - 80) {
          pathParts.push(`L ${curX.toFixed(1)} ${catY.toFixed(1)}`);
          guideParts.push(`L ${curGuideX.toFixed(1)} ${catY.toFixed(1)}`);
          catalogDot = { x: curX, y: catY, prefixD: pathParts.join(' ') };
        }
      }
    });

    // Dans Contact : la piste gauche descend puis bifurque à 45° vers le point de convergence sous le bouton
    if (contactConv) {
      const ch = 18;
      pathParts.push(`L ${curX.toFixed(1)} ${(contactConv.y - ch).toFixed(1)}`);
      pathParts.push(`L ${(curX + ch).toFixed(1)} ${contactConv.y.toFixed(1)}`);
      pathParts.push(`L ${contactConv.x.toFixed(1)} ${contactConv.y.toFixed(1)}`);
      guideParts.push(`L ${curGuideX.toFixed(1)} ${(contactConv.y - ch - 4).toFixed(1)}`);
      guideParts.push(`L ${(curGuideX + ch).toFixed(1)} ${(contactConv.y - 4).toFixed(1)}`);
    } else {
      pathParts.push(`L ${curX.toFixed(1)} ${endY.toFixed(1)}`);
      guideParts.push(`L ${curGuideX.toFixed(1)} ${endY.toFixed(1)}`);
    }
  } else {
    // Mobile / tablette : une seule piste latérale dans la marge gauche, finissant près du bouton Contact
    const heroItem = measured[0];
    startY = Math.max(84, heroItem.top + 88);
    pathParts.push(`M ${xL.toFixed(1)} ${startY.toFixed(1)}`);

    measured.forEach((item, idx) => {
      const nodeY =
        idx === 0
          ? Math.max(startY + 34, item.top + Math.min(item.height * 0.42, 220))
          : Math.min(endY - 26, item.top + Math.max(24, item.padTop * 0.55) + 18);
      pathParts.push(`L ${xL.toFixed(1)} ${nodeY.toFixed(1)}`);
      prefixDs.push(pathParts.join(' '));
      nodeSpecs.push({
        id: item.id,
        label: item.label,
        side: 'left',
        dark: item.dark,
        sectionTop: item.top,
        x: xL,
        y: nodeY
      });
    });

    if (contactConv) {
      const ch = 10;
      pathParts.push(`L ${xL.toFixed(1)} ${(contactConv.y - ch).toFixed(1)}`);
      pathParts.push(`L ${(xL + ch).toFixed(1)} ${contactConv.y.toFixed(1)}`);
      pathParts.push(`L ${contactConv.x.toFixed(1)} ${contactConv.y.toFixed(1)}`);
    } else {
      pathParts.push(`L ${xL.toFixed(1)} ${endY.toFixed(1)}`);
    }
  }

  const fullD = pathParts.join(' ');
  const fullGuideD = guideParts.join(' ');

  siteFiberSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  siteFiberSvg.replaceChildren();

  const defs = createSvgEl('defs');
  const splitPct = `${(contactSplit * 100).toFixed(3)}%`;

  const baseGrad = createSvgEl('linearGradient', {
    id: 'sf-base-grad',
    gradientUnits: 'userSpaceOnUse',
    x1: '0',
    y1: '0',
    x2: '0',
    y2: String(H)
  });
  baseGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#16181C', 'stop-opacity': '0.24' }),
    createSvgEl('stop', { offset: splitPct, 'stop-color': '#16181C', 'stop-opacity': '0.24' }),
    createSvgEl('stop', { offset: splitPct, 'stop-color': '#F3F1EA', 'stop-opacity': '0.28' }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#F3F1EA', 'stop-opacity': '0.28' })
  );

  const guideGrad = createSvgEl('linearGradient', {
    id: 'sf-guide-grad',
    gradientUnits: 'userSpaceOnUse',
    x1: '0',
    y1: '0',
    x2: '0',
    y2: String(H)
  });
  guideGrad.append(
    createSvgEl('stop', { offset: '0%', 'stop-color': '#16181C', 'stop-opacity': '0.11' }),
    createSvgEl('stop', { offset: splitPct, 'stop-color': '#16181C', 'stop-opacity': '0.11' }),
    createSvgEl('stop', { offset: splitPct, 'stop-color': '#F3F1EA', 'stop-opacity': '0.14' }),
    createSvgEl('stop', { offset: '100%', 'stop-color': '#F3F1EA', 'stop-opacity': '0.14' })
  );

  defs.append(baseGrad, guideGrad);
  siteFiberSvg.append(defs);

  // Calques ordonnés : guide & bases dérivations → pistes secondaires vitrine → base principale → glows → traits cyan → nœuds → spark
  const branchBaseLayer = createSvgEl('g', { class: 'sf-branches-base' });
  const secBaseLayer = createSvgEl('g', { class: 'sf-secondary-base' });
  const branchGlowLayer = createSvgEl('g', { class: 'sf-branches-glow' });
  const secGlowLayer = createSvgEl('g', { class: 'sf-secondary-glow' });
  const branchLitLayer = createSvgEl('g', { class: 'sf-branches-lit' });
  const secPulseLayer = createSvgEl('g', { class: 'sf-secondary-pulse' });
  const branchPadsLayer = createSvgEl('g', { class: 'sf-branches-pads' });

  siteFiberSvg.append(branchBaseLayer, secBaseLayer);
  if (isDesktop && fullGuideD) {
    siteFiberSvg.append(createSvgEl('path', { class: 'site-fiber__guide', d: fullGuideD }));
  }
  siteFiberSvg.append(createSvgEl('path', { class: 'site-fiber__base', d: fullD }));
  siteFiberSvg.append(branchGlowLayer, secGlowLayer);

  const glowPath = isDesktop
    ? createSvgEl('path', { class: 'site-fiber__glow', id: 'site-fiber-glow', d: fullD })
    : null;
  if (glowPath) siteFiberSvg.append(glowPath);

  siteFiberSvg.append(branchLitLayer, secPulseLayer);

  const progressPath = createSvgEl('path', {
    class: 'site-fiber__progress',
    id: 'site-fiber-progress',
    d: fullD
  });
  siteFiberSvg.append(progressPath);

  // Mesure exacte des longueurs curvilignes par préfixe SVG
  const measurer = createSvgEl('path', { fill: 'none', stroke: 'none' });
  siteFiberSvg.append(measurer);

  const totalLen = progressPath.getTotalLength();
  const builtNodes = [];
  const nodeById = new Map();

  let subdotEl = null;
  let subdotLen = 0;
  if (catalogDot) {
    measurer.setAttribute('d', catalogDot.prefixD);
    subdotLen = measurer.getTotalLength();
    subdotEl = createSvgEl('circle', {
      class: 'site-fiber__subdot',
      cx: catalogDot.x.toFixed(1),
      cy: catalogDot.y.toFixed(1),
      r: '3.2'
    });
    siteFiberSvg.append(subdotEl);
  }

  nodeSpecs.forEach((spec, idx) => {
    measurer.setAttribute('d', prefixDs[idx]);
    const arcLen = measurer.getTotalLength();

    const g = createSvgEl('g', {
      class: `site-fiber__node${spec.dark ? ' site-fiber__node--dark' : ''}`,
      'data-fiber-node': spec.id,
      transform: `translate(${spec.x.toFixed(1)} ${spec.y.toFixed(1)})`
    });

    const haloR = isDesktop ? 12 : 8.5;
    const ringR = isDesktop ? 6 : 4.4;
    const coreR = isDesktop ? 2.5 : 1.9;

    g.append(
      createSvgEl('circle', { class: 'sf-halo', r: String(haloR) }),
      createSvgEl('circle', { class: 'sf-ring', r: String(ringR) }),
      createSvgEl('circle', { class: 'sf-core', r: String(coreR) })
    );

    if (showTags) {
      const tagOffset = spec.side === 'left' ? -13 : 13;
      const rot = spec.side === 'left' ? -90 : 90;
      const tag = createSvgEl('text', {
        class: 'sf-tag',
        transform: `translate(${tagOffset} 16) rotate(${rot})`,
        'text-anchor': spec.side === 'left' ? 'end' : 'start'
      });
      tag.textContent = spec.label;
      g.append(tag);
    }

    const built = { ...spec, arcLen, el: g };
    builtNodes.push(built);
    nodeById.set(spec.id, built);
  });

  // =========================================================================
  // CONSTRUCTION DES DÉRIVATIONS RAMIFIÉES À 45° (Projets, Formation, Profil, Parcours, Contact)
  // =========================================================================
  const builtBranches = [];
  const builtSecondary = [];
  const builtRowNodes = new Map();
  let vitrineRange = null;

  function registerSecondaryTrack({ id, projectId, behindCapture = '', anchorY, d, pads = [] }) {
    if (!d) return;
    secBaseLayer.append(
      createSvgEl('path', {
        class: 'sf-sec__base',
        'data-sec-base': id,
        d
      })
    );
    const sGlow = isDesktop
      ? createSvgEl('path', { class: 'sf-sec__glow', d })
      : null;
    if (sGlow) secGlowLayer.append(sGlow);

    const sPulse = createSvgEl('path', {
      class: 'sf-sec__pulse',
      'data-sec-id': id,
      'data-sec-project': projectId || '',
      'data-behind-capture': behindCapture,
      'data-active': 'false',
      d
    });
    secPulseLayer.append(sPulse);

    const len = sPulse.getTotalLength();
    if (!len) return;

    const headEl = createSvgEl('circle', {
      class: 'sf-sec__head',
      r: isDesktop ? '3.3' : '2.4',
      cx: '0',
      cy: '0'
    });
    secPulseLayer.append(headEl);

    const padEls = pads.map(p => {
      const circle = createSvgEl('circle', {
        class: 'sf-pad',
        'data-sec-pad': id,
        cx: p.x.toFixed(1),
        cy: p.y.toFixed(1),
        r: String(p.r || (isDesktop ? 3.3 : 2.3))
      });
      branchPadsLayer.append(circle);
      return { el: circle, at: p.at ?? 0.5 };
    });

    builtSecondary.push({
      id,
      projectId,
      behindCapture,
      anchorY,
      len,
      glowEl: sGlow,
      pulseEl: sPulse,
      headEl,
      pads: padEls
    });
  }

  function registerVitrineRowNode(projectId, x, y) {
    const g = createSvgEl('g', {
      class: `sf-row-node${revealedVitrineRows.has(projectId) ? ' is-lit' : ''}`,
      'data-vitrine-node': projectId,
      transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`
    });
    g.append(
      createSvgEl('circle', { class: 'sf-row-node__halo', r: isDesktop ? '10' : '7' }),
      createSvgEl('circle', { class: 'sf-row-node__ring', r: isDesktop ? '5' : '3.6' }),
      createSvgEl('circle', { class: 'sf-row-node__core', r: isDesktop ? '2.1' : '1.6' })
    );
    branchPadsLayer.append(g);
    builtRowNodes.set(projectId, g);
  }

  function registerBranch({ id, sectionId, d, triggerLen, spanLen, dark = false, pads = [] }) {
    if (!d) return;
    branchBaseLayer.append(
      createSvgEl('path', {
        class: `sf-branch__base${dark ? ' sf-branch__base--dark' : ''}`,
        d
      })
    );

    const bGlow = isDesktop
      ? createSvgEl('path', { class: 'sf-branch__glow', d })
      : null;
    if (bGlow) branchGlowLayer.append(bGlow);

    const bLit = createSvgEl('path', {
      class: 'sf-branch__lit',
      'data-branch-id': id,
      'data-branch-section': sectionId,
      d
    });
    branchLitLayer.append(bLit);

    const len = bLit.getTotalLength();
    if (!len) return;

    const padEls = pads.map(p => {
      const circle = createSvgEl('circle', {
        class: `sf-pad${dark ? ' sf-pad--dark' : ''}`,
        cx: p.x.toFixed(1),
        cy: p.y.toFixed(1),
        r: String(p.r || (isDesktop ? 3.5 : 2.5))
      });
      branchPadsLayer.append(circle);
      return { el: circle, at: p.at ?? 0.95 };
    });

    builtBranches.push({
      id,
      sectionId,
      len,
      triggerLen: Math.max(0, triggerLen),
      spanLen: Math.max(120, spanLen),
      glowEl: bGlow,
      litEl: bLit,
      pads: padEls
    });
  }

  const projetsNode = nodeById.get('projets');
  const formationNode = nodeById.get('formation');
  const profilNode = nodeById.get('profil');
  const parcoursNode = nodeById.get('parcours');
  const contactNode = nodeById.get('contact');

  if (isDesktop) {
    // --- 1. PROJETS : la fibre se divise en deux pistes à 45° qui encadrent la vitrine ---
    const vitrineEl = document.querySelector('#vitrine-list');
    const worksHeadEl = document.querySelector('#erga .section-head');
    if (projetsNode && vitrineEl && worksHeadEl) {
      const headBox = getLayoutBoxInMain(worksHeadEl);
      const vitBox = getLayoutBoxInMain(vitrineEl);
      const headBottom = headBox.bottom;
      const vitTop = vitBox.top;
      const vitBottom = vitBox.bottom;
      const gap = Math.max(36, vitTop - headBottom);
      const yBridge = headBottom + Math.round(gap * 0.44);
      const ch = Math.min(16, Math.max(10, Math.floor((vitTop - yBridge - 6) * 0.72)));
      const ySplit = yBridge + ch;

      // Piste gauche parallèle (marge extérieure gauche de la vitrine)
      const leftOutX = Math.max(8, xL - 10);
      const vitMidY1 = vitTop + (vitBottom - vitTop) * 0.24;
      const vitMidY2 = vitTop + (vitBottom - vitTop) * 0.72;
      const leftBranchD = [
        `M ${xL.toFixed(1)} ${ySplit.toFixed(1)}`,
        `L ${leftOutX.toFixed(1)} ${(ySplit + 10).toFixed(1)}`,
        `L ${leftOutX.toFixed(1)} ${(vitBottom - 16).toFixed(1)}`,
        `L ${xL.toFixed(1)} ${(vitBottom - 6).toFixed(1)}`
      ].join(' ');
      registerBranch({
        id: 'projets-vitrine-left',
        sectionId: 'projets',
        d: leftBranchD,
        triggerLen: projetsNode.arcLen - 20,
        spanLen: Math.max(420, (vitBottom - vitTop) * 0.62),
        pads: [
          { x: leftOutX, y: vitMidY1, at: 0.28 },
          { x: leftOutX, y: vitMidY2, at: 0.76 },
          { x: xL, y: vitBottom - 6, at: 0.98 }
        ]
      });

      // Piste droite (traverse l’espace libre au-dessus de la vitrine à 45° puis encadre toute la droite)
      const rightBranchD = [
        `M ${xL.toFixed(1)} ${ySplit.toFixed(1)}`,
        `L ${(xL + ch).toFixed(1)} ${yBridge.toFixed(1)}`,
        `L ${(xR - ch).toFixed(1)} ${yBridge.toFixed(1)}`,
        `L ${xR.toFixed(1)} ${ySplit.toFixed(1)}`,
        `L ${xR.toFixed(1)} ${(vitBottom + 10).toFixed(1)}`,
        `L ${(xR - 18).toFixed(1)} ${(vitBottom + 28).toFixed(1)}`
      ].join(' ');
      registerBranch({
        id: 'projets-vitrine-right',
        sectionId: 'projets',
        d: rightBranchD,
        triggerLen: projetsNode.arcLen - 10,
        spanLen: Math.max(560, (vitBottom - vitTop) * 0.72),
        pads: [
          { x: xR, y: ySplit, at: 0.36 },
          { x: xR, y: vitMidY1, at: 0.56 },
          { x: xR, y: vitMidY2, at: 0.84 },
          { x: xR - 18, y: vitBottom + 28, at: 0.98 }
        ]
      });

      // --- 1B. PISTES SECONDAIRES DE LA VITRINE (5 trajets variés, 3 derrière les captures, 1 impulsion active) ---
      vitrineRange = { top: vitTop, bottom: vitBottom };
      const cardBoxes = vitrineCards.map(card => {
        const mediaEl = card.querySelector('.showcase-card__media');
        const bodyEl = card.querySelector('.showcase-card__body');
        return {
          id: card.dataset.projectId,
          reverse: card.classList.contains('showcase-card--reverse'),
          card: getLayoutBoxInMain(card),
          media: getLayoutBoxInMain(mediaEl),
          body: getLayoutBoxInMain(bodyEl)
        };
      });

      // Nœud raccordé en marge côté capture pour chaque rangée de la vitrine
      for (const cb of cardBoxes) {
        if (!cb.media) continue;
        const nx = cb.reverse ? xR : xL;
        const ny = cb.media.top + Math.min(44, cb.media.height * 0.16);
        registerVitrineRowNode(cb.id, nx, ny);
      }

      const b0 = cardBoxes[0]; // BokkPlay (capture gauche)
      const b1 = cardBoxes[1]; // Factura (capture droite)
      const b2 = cardBoxes[2]; // e-Sénégal (capture gauche)
      const b3 = cardBoxes[3]; // Leeral (capture droite)

      // Piste secondaire 1 : passe derrière le bas de la capture BokkPlay (gauche → droite) puis couloir 0→1
      if (b0?.media && b0?.body && b1?.card) {
        const yPass = b0.media.bottom - Math.round(b0.media.height * 0.17);
        const gapX = b0.media.right + Math.round((b0.body.left - b0.media.right) * 0.44);
        const yCorr = b0.card.bottom + Math.round((b1.card.top - b0.card.bottom) * 0.44);
        const d1 = [
          `M ${xL.toFixed(1)} ${(yPass - 14).toFixed(1)}`,
          `L ${(xL + 14).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${(gapX - 10).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yPass + 10).toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yCorr - 14).toFixed(1)}`,
          `L ${(gapX + 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${(xR - 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${xR.toFixed(1)} ${(yCorr + 14).toFixed(1)}`
        ].join(' ');
        registerSecondaryTrack({
          id: 'vit-sec-bokkplay',
          projectId: 'bokkplay',
          behindCapture: 'bokkplay',
          anchorY: b0.media.top + b0.media.height * 0.52,
          d: d1,
          pads: [
            { x: xL + 14, y: yPass, at: 0.06 },
            { x: gapX, y: yPass + 18, at: 0.52 },
            { x: xR - 14, y: yCorr, at: 0.94 }
          ]
        });

        // Piste secondaire 2 : dérivation inter-rangée variée sous BokkPlay (dans le padding bas libre)
        const yUnder = Math.max(b0.media.bottom, b0.body.bottom) + 26;
        const yStep = yUnder + 14;
        const xBreak = b0.media.left + Math.round(b0.media.width * 0.48);
        const xEnd = b0.media.right - 22;
        if (yStep < b0.card.bottom - 10 && xEnd > xBreak + 28) {
          const d2 = [
            `M ${xL.toFixed(1)} ${(yUnder - 12).toFixed(1)}`,
            `L ${(xL + 12).toFixed(1)} ${yUnder.toFixed(1)}`,
            `L ${xBreak.toFixed(1)} ${yUnder.toFixed(1)}`,
            `L ${(xBreak + 14).toFixed(1)} ${yStep.toFixed(1)}`,
            `L ${xEnd.toFixed(1)} ${yStep.toFixed(1)}`
          ].join(' ');
          registerSecondaryTrack({
            id: 'vit-sec-corridor-01',
            projectId: 'bokkplay',
            anchorY: yUnder,
            d: d2,
            pads: [
              { x: xBreak, y: yUnder, at: 0.56 },
              { x: xEnd, y: yStep, at: 0.96 }
            ]
          });
        }
      }

      // Piste secondaire 3 : passe derrière le bas de la capture Factura (droite → gauche) puis couloir 1→2
      if (b1?.media && b1?.body && b2?.card) {
        const yPass = b1.media.bottom - Math.round(b1.media.height * 0.19);
        const gapX = b1.body.right + Math.round((b1.media.left - b1.body.right) * 0.56);
        const yCorr = b1.card.bottom + Math.round((b2.card.top - b1.card.bottom) * 0.44);
        const d3 = [
          `M ${xR.toFixed(1)} ${(yPass - 14).toFixed(1)}`,
          `L ${(xR - 14).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${(gapX + 10).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yPass + 10).toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yCorr - 14).toFixed(1)}`,
          `L ${(gapX - 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${(xL + 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${xL.toFixed(1)} ${(yCorr + 14).toFixed(1)}`
        ].join(' ');
        registerSecondaryTrack({
          id: 'vit-sec-factura',
          projectId: 'factura',
          behindCapture: 'factura',
          anchorY: b1.media.top + b1.media.height * 0.52,
          d: d3,
          pads: [
            { x: xR - 14, y: yPass, at: 0.06 },
            { x: gapX, y: yPass + 18, at: 0.52 },
            { x: xL + 14, y: yCorr, at: 0.94 }
          ]
        });
      }

      // Piste secondaire 4 : passe derrière le bas de la capture e-Sénégal (gauche → droite) puis couloir 2→3
      if (b2?.media && b2?.body && b3?.card) {
        const yPass = b2.media.bottom - Math.round(b2.media.height * 0.15);
        const gapX = b2.media.right + Math.round((b2.body.left - b2.media.right) * 0.44);
        const yCorr = b2.card.bottom + Math.round((b3.card.top - b2.card.bottom) * 0.48);
        const d4 = [
          `M ${xL.toFixed(1)} ${(yPass - 14).toFixed(1)}`,
          `L ${(xL + 14).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${(gapX - 10).toFixed(1)} ${yPass.toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yPass + 10).toFixed(1)}`,
          `L ${gapX.toFixed(1)} ${(yCorr - 14).toFixed(1)}`,
          `L ${(gapX + 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${(xR - 14).toFixed(1)} ${yCorr.toFixed(1)}`,
          `L ${xR.toFixed(1)} ${(yCorr + 14).toFixed(1)}`
        ].join(' ');
        registerSecondaryTrack({
          id: 'vit-sec-esenegal',
          projectId: 'e-senegal',
          behindCapture: 'e-senegal',
          anchorY: b2.media.top + b2.media.height * 0.52,
          d: d4,
          pads: [
            { x: xL + 14, y: yPass, at: 0.06 },
            { x: gapX, y: yPass + 18, at: 0.52 },
            { x: xR - 14, y: yCorr, at: 0.94 }
          ]
        });
      }

      // Piste secondaire 5 : raccordement bas de vitrine sous Leeral (droite → gauche, au-dessus du catalogue)
      if (b3?.media && b3?.body) {
        const yClose = Math.max(b3.media.bottom, b3.body.bottom) + 34;
        const catTopLim = catalogSection ? getLayoutBoxInMain(catalogSection).top - 12 : yClose + 20;
        const yLine = Math.min(yClose, catTopLim);
        const d5 = [
          `M ${xR.toFixed(1)} ${(yLine - 16).toFixed(1)}`,
          `L ${(xR - 16).toFixed(1)} ${yLine.toFixed(1)}`,
          `L ${(xL + 16).toFixed(1)} ${yLine.toFixed(1)}`,
          `L ${xL.toFixed(1)} ${(yLine + 16).toFixed(1)}`
        ].join(' ');
        registerSecondaryTrack({
          id: 'vit-sec-leeral-close',
          projectId: 'leeral',
          anchorY: b3.media.top + b3.media.height * 0.62,
          d: d5,
          pads: [
            { x: xR - 16, y: yLine, at: 0.08 },
            { x: (xL + xR) * 0.5, y: yLine, at: 0.5 },
            { x: xL + 16, y: yLine, at: 0.92 }
          ]
        });
      }
    }

    // --- 2. FORMATION : dérivation PCB discrète à 45° dans la marge droite ---
    const formItem = measuredMap.get('formation');
    if (formationNode && formItem) {
      const fOutX = Math.min(W - 8, xR + 10);
      const fStartY = formationNode.y + 42;
      const fEndY = Math.min(formItem.top + formItem.height - 28, fStartY + 260);
      if (fEndY > fStartY + 50) {
        const formD = [
          `M ${xR.toFixed(1)} ${fStartY.toFixed(1)}`,
          `L ${fOutX.toFixed(1)} ${(fStartY + 10).toFixed(1)}`,
          `L ${fOutX.toFixed(1)} ${(fEndY - 10).toFixed(1)}`,
          `L ${xR.toFixed(1)} ${fEndY.toFixed(1)}`
        ].join(' ');
        registerBranch({
          id: 'formation-spur',
          sectionId: 'formation',
          d: formD,
          triggerLen: formationNode.arcLen,
          spanLen: 340,
          pads: [
            { x: fOutX, y: (fStartY + fEndY) * 0.5, at: 0.52 },
            { x: xR, y: fEndY, at: 0.98 }
          ]
        });
      }
    }

    // --- 3. PROFIL : une branche dessine deux coins à 45° autour du portrait ---
    const figEl = document.querySelector('#profile-figure');
    const profContentEl = document.querySelector('#profil .profile__content');
    const profCross = crossInfo.get('profil');
    if (profilNode && figEl && profCross) {
      const figBox = getLayoutBoxInMain(figEl);
      const contBox = profContentEl ? getLayoutBoxInMain(profContentEl) : null;
      const figLeft = figBox.left;
      const figRight = figBox.right;
      const figTop = figBox.top;
      const figBottom = figBox.bottom;

      const colGap = contBox ? figLeft - contBox.right : 48;
      const padL = Math.min(18, Math.max(11, colGap * 0.34));
      const padR = Math.min(18, Math.max(11, W - figRight - 14));
      const pL = figLeft - padL;
      const pR = Math.min(W - 14, figRight + padR);
      const pT = Math.max(profCross.yCross + 26, figTop - 16);
      const pB = figBottom + 16;
      const ch = 16;

      // Coin 1 (haut-gauche du portrait) alimenté depuis le rail supérieur vide de Profil
      const feedTopX = pL + 84;
      const dropY = Math.max(profCross.yCross + 14, pT - 14);
      const corner1D = [
        `M ${(feedTopX + 14).toFixed(1)} ${profCross.yCross.toFixed(1)}`,
        `L ${feedTopX.toFixed(1)} ${(profCross.yCross + 14).toFixed(1)}`,
        `L ${feedTopX.toFixed(1)} ${dropY.toFixed(1)}`,
        `L ${(feedTopX - 14).toFixed(1)} ${pT.toFixed(1)}`,
        `L ${(pL + ch).toFixed(1)} ${pT.toFixed(1)}`,
        `L ${pL.toFixed(1)} ${(pT + ch).toFixed(1)}`,
        `L ${pL.toFixed(1)} ${(pT + 96).toFixed(1)}`
      ].join(' ');

      registerBranch({
        id: 'profil-portrait-corner-tl',
        sectionId: 'profil',
        d: corner1D,
        triggerLen: profilNode.arcLen - 340,
        spanLen: 460,
        pads: [
          { x: pL + ch, y: pT, at: 0.64 },
          { x: pL, y: pT + 96, at: 0.98 }
        ]
      });

      // Coin 2 (bas-droite du portrait) alimenté depuis le rail supérieur vide dans la marge droite
      const corner2D = [
        `M ${(pR - 16).toFixed(1)} ${profCross.yCross.toFixed(1)}`,
        `L ${pR.toFixed(1)} ${(profCross.yCross + 16).toFixed(1)}`,
        `L ${pR.toFixed(1)} ${(pB - ch).toFixed(1)}`,
        `L ${(pR - ch).toFixed(1)} ${pB.toFixed(1)}`,
        `L ${(pR - 104).toFixed(1)} ${pB.toFixed(1)}`
      ].join(' ');

      registerBranch({
        id: 'profil-portrait-corner-br',
        sectionId: 'profil',
        d: corner2D,
        triggerLen: profilNode.arcLen - 420,
        spanLen: 580,
        pads: [
          { x: pR, y: pT + 22, at: 0.24 },
          { x: pR - ch, y: pB, at: 0.86 },
          { x: pR - 104, y: pB, at: 0.98 }
        ]
      });
    }

    // --- 4. PARCOURS : dérivation PCB à 45° dans la marge droite ---
    const parcItem = measuredMap.get('parcours');
    if (parcoursNode && parcItem) {
      const pOutX = Math.min(W - 8, xR + 10);
      const pStartY = parcoursNode.y + 46;
      const pEndY = Math.min(parcItem.top + parcItem.height - 48, pStartY + 340);
      if (pEndY > pStartY + 60) {
        const parcD = [
          `M ${xR.toFixed(1)} ${pStartY.toFixed(1)}`,
          `L ${pOutX.toFixed(1)} ${(pStartY + 10).toFixed(1)}`,
          `L ${pOutX.toFixed(1)} ${(pEndY - 10).toFixed(1)}`,
          `L ${xR.toFixed(1)} ${pEndY.toFixed(1)}`
        ].join(' ');
        registerBranch({
          id: 'parcours-spur',
          sectionId: 'parcours',
          d: parcD,
          triggerLen: parcoursNode.arcLen,
          spanLen: 380,
          pads: [
            { x: pOutX, y: (pStartY + pEndY) * 0.5, at: 0.52 },
            { x: xR, y: pEndY, at: 0.98 }
          ]
        });
      }
    }

    // --- 5. CONTACT : la piste droite rejoint la piste gauche près du bouton de contact ---
    const contCross = crossInfo.get('contact');
    if (contactNode && contCross && contactConv) {
      measurer.setAttribute('d', contCross.beforeCrossD);
      const contEntryLen = measurer.getTotalLength();
      const ch = 18;
      const rightConvergeD = [
        `M ${xR.toFixed(1)} ${(contCross.yCross - contCross.crossC).toFixed(1)}`,
        `L ${xR.toFixed(1)} ${(contactConv.y - ch).toFixed(1)}`,
        `L ${(xR - ch).toFixed(1)} ${contactConv.y.toFixed(1)}`,
        `L ${contactConv.x.toFixed(1)} ${contactConv.y.toFixed(1)}`
      ].join(' ');
      registerBranch({
        id: 'contact-converge-right',
        sectionId: 'contact',
        d: rightConvergeD,
        triggerLen: contEntryLen,
        spanLen: Math.max(320, totalLen - contEntryLen),
        dark: true,
        pads: [
          { x: xR, y: contactNode.y, at: 0.34 },
          { x: xR - ch, y: contactConv.y, at: 0.62 }
        ]
      });
    }
  } else {
    // --- MOBILE (< 1024px) : piste latérale unique + courtes dérivations à 45° dans la marge gauche ---
    const vitrineEl = document.querySelector('#vitrine-list');
    if (vitrineEl) {
      const vitBox = getLayoutBoxInMain(vitrineEl);
      vitrineRange = { top: vitBox.top, bottom: vitBox.bottom };
      vitrineCards.forEach(card => {
        const box = getLayoutBoxInMain(card);
        if (!box) return;
        const pid = card.dataset.projectId;
        const ny = box.top + 22;
        registerVitrineRowNode(pid, xL, ny);
        const spurX = 20;
        const spurD = [
          `M ${xL.toFixed(1)} ${(ny + 8).toFixed(1)}`,
          `L ${spurX.toFixed(1)} ${(ny + 17).toFixed(1)}`,
          `L ${spurX.toFixed(1)} ${(ny + 42).toFixed(1)}`
        ].join(' ');
        registerSecondaryTrack({
          id: `m-vit-${pid}`,
          projectId: pid,
          anchorY: box.top + box.height * 0.35,
          d: spurD,
          pads: [{ x: spurX, y: ny + 42, r: 2.2, at: 0.9 }]
        });
      });
    }

    const mobileSpurTargets = [
      { node: projetsNode, id: 'm-projets-spur', drop: 44, dark: false },
      { node: formationNode, id: 'm-formation-spur', drop: 36, dark: false },
      { node: profilNode, id: 'm-profil-spur', drop: 42, dark: false },
      { node: parcoursNode, id: 'm-parcours-spur', drop: 38, dark: false }
    ];
    for (const spur of mobileSpurTargets) {
      if (!spur.node) continue;
      const sy = spur.node.y + 12;
      const spurX = 20; // strictement < 28px (début du contenu)
      const spurD = [
        `M ${xL.toFixed(1)} ${sy.toFixed(1)}`,
        `L ${spurX.toFixed(1)} ${(sy + 9).toFixed(1)}`,
        `L ${spurX.toFixed(1)} ${(sy + spur.drop).toFixed(1)}`
      ].join(' ');
      registerBranch({
        id: spur.id,
        sectionId: spur.node.id,
        d: spurD,
        triggerLen: spur.node.arcLen - 20,
        spanLen: 190,
        dark: spur.dark,
        pads: [{ x: spurX, y: sy + spur.drop, r: 2.3, at: 0.94 }]
      });
    }
  }

  measurer.remove();

  // Ajout des nœuds principaux et des pads de dérivation au-dessus des tracés
  siteFiberSvg.append(branchPadsLayer);
  for (const node of builtNodes) {
    siteFiberSvg.append(node.el);
  }

  // Balise terminale de convergence près du bouton de contact
  let terminalEl = null;
  if (contactConv) {
    const tg = createSvgEl('g', {
      class: 'sf-terminal',
      id: 'site-fiber-terminal',
      transform: `translate(${contactConv.x.toFixed(1)} ${contactConv.y.toFixed(1)})`
    });
    tg.append(
      createSvgEl('circle', { class: 'sf-terminal__halo', r: isDesktop ? '13' : '9.5' }),
      createSvgEl('circle', { class: 'sf-terminal__ring', r: isDesktop ? '6' : '4.5' }),
      createSvgEl('circle', { class: 'sf-terminal__core', r: isDesktop ? '2.6' : '2' }),
      createSvgEl('path', {
        d: 'M 0 -6 L 0 -13',
        stroke: '#00C4E8',
        'stroke-width': '1.6',
        'stroke-linecap': 'round',
        opacity: '0.8'
      })
    );
    siteFiberSvg.append(tg);
    terminalEl = tg;
  }

  const sparkHaloEl = isDesktop
    ? createSvgEl('circle', {
        class: 'site-fiber__spark-halo',
        id: 'site-fiber-spark-halo',
        cx: xR.toFixed(1),
        cy: startY.toFixed(1),
        r: '10'
      })
    : null;
  if (sparkHaloEl) siteFiberSvg.append(sparkHaloEl);

  const sparkEl = createSvgEl('circle', {
    class: 'site-fiber__spark',
    id: 'site-fiber-spark',
    cx: (isDesktop ? xR : xL).toFixed(1),
    cy: startY.toFixed(1),
    r: isDesktop ? '4.2' : '3.2'
  });
  siteFiberSvg.append(sparkEl);

  siteFiber.totalLen = totalLen;
  siteFiber.startY = startY;
  siteFiber.endY = endY;
  siteFiber.glowPath = glowPath;
  siteFiber.progressPath = progressPath;
  siteFiber.sparkHaloEl = sparkHaloEl;
  siteFiber.sparkEl = sparkEl;
  siteFiber.subdotEl = subdotEl;
  siteFiber.subdotLen = subdotLen;
  siteFiber.terminalEl = terminalEl;
  siteFiber.nodes = builtNodes;
  siteFiber.branches = builtBranches;
  siteFiber.rowNodes = builtRowNodes;
  siteFiber.secondaryTracks = builtSecondary;
  siteFiber.vitrineRange = vitrineRange;

  siteFiberRoot.dataset.mode = isDesktop ? 'desktop' : 'mobile';
  siteFiberRoot.dataset.branchCount = String(builtBranches.length);
  siteFiberRoot.dataset.secondaryCount = String(builtSecondary.length);
  updateSiteFiberScroll(true);
}

// Impulsion unique à la fois sur les pistes secondaires de la vitrine
function updateVitrineSecondaryPulse(now) {
  const tracks = siteFiber.secondaryTracks;
  if (!tracks.length || !siteMainEl) return;

  const paused = isMotionPaused();
  if (paused || !siteFiber.vitrineRange) {
    for (const tr of tracks) {
      tr.pulseEl.style.opacity = '0';
      tr.pulseEl.dataset.active = 'false';
      if (tr.glowEl) tr.glowEl.style.opacity = '0';
      if (tr.headEl) tr.headEl.style.opacity = '0';
      for (const pad of tr.pads) pad.el.classList.remove('is-lit');
    }
    siteFiber.activeSecId = null;
    if (siteFiberRoot) siteFiberRoot.dataset.activeSecondary = '';
    return;
  }

  const mainTopInDoc = siteMainEl.getBoundingClientRect().top + window.scrollY;
  const focusY = window.scrollY - mainTopInDoc + window.innerHeight * 0.48;
  const inVitrine =
    focusY >= siteFiber.vitrineRange.top - 140 && focusY <= siteFiber.vitrineRange.bottom + 180;

  let chosen = null;
  if (inVitrine) {
    let bestDist = Infinity;
    for (const tr of tracks) {
      const dist = Math.abs(focusY - tr.anchorY);
      if (dist < bestDist) {
        bestDist = dist;
        chosen = tr;
      }
    }
  }

  if (chosen && chosen.id !== siteFiber.activeSecId) {
    siteFiber.activeSecId = chosen.id;
    siteFiber.activeSecStart = now;
  } else if (!chosen) {
    siteFiber.activeSecId = null;
  }

  const isDesktop = siteFiberRoot?.dataset.mode === 'desktop';
  const cycleMs = isDesktop ? 2700 : 2100;
  const travelMs = isDesktop ? 2150 : 1600;

  for (const tr of tracks) {
    const isChosen = Boolean(chosen && tr.id === chosen.id);
    if (!isChosen) {
      tr.pulseEl.style.opacity = '0';
      tr.pulseEl.dataset.active = 'false';
      if (tr.glowEl) tr.glowEl.style.opacity = '0';
      if (tr.headEl) tr.headEl.style.opacity = '0';
      for (const pad of tr.pads) pad.el.classList.remove('is-lit');
      continue;
    }

    const elapsed = (now - siteFiber.activeSecStart) % cycleMs;
    if (elapsed > travelMs) {
      tr.pulseEl.style.opacity = '0';
      tr.pulseEl.dataset.active = 'true';
      if (tr.glowEl) tr.glowEl.style.opacity = '0';
      if (tr.headEl) tr.headEl.style.opacity = '0';
      for (const pad of tr.pads) pad.el.classList.remove('is-lit');
      continue;
    }

    const rawT = elapsed / travelMs;
    const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
    const beamLen = isDesktop ? Math.min(180, tr.len * 0.24) : Math.min(26, tr.len * 0.6);
    const headDist = t * (tr.len + beamLen);
    const edgeFade = Math.min(1, rawT * 8, (1 - rawT) * 7);
    const dashArray = `${beamLen.toFixed(1)} ${(tr.len + beamLen * 2).toFixed(1)}`;
    const dashOffset = `${(beamLen - headDist).toFixed(1)}`;

    tr.pulseEl.style.opacity = edgeFade.toFixed(3);
    tr.pulseEl.style.strokeDasharray = dashArray;
    tr.pulseEl.style.strokeDashoffset = dashOffset;
    tr.pulseEl.dataset.active = 'true';

    if (tr.glowEl) {
      tr.glowEl.style.opacity = (edgeFade * 0.9).toFixed(3);
      tr.glowEl.style.strokeDasharray = dashArray;
      tr.glowEl.style.strokeDashoffset = dashOffset;
    }

    if (tr.headEl) {
      if (headDist >= 0 && headDist <= tr.len) {
        const pt = tr.pulseEl.getPointAtLength(headDist);
        tr.headEl.setAttribute('cx', pt.x.toFixed(1));
        tr.headEl.setAttribute('cy', pt.y.toFixed(1));
        tr.headEl.style.opacity = edgeFade.toFixed(3);
      } else {
        tr.headEl.style.opacity = '0';
      }
    }

    const headFrac = headDist / tr.len;
    for (const pad of tr.pads) {
      pad.el.classList.toggle('is-lit', Math.abs(headFrac - pad.at) < 0.14);
    }
  }

  if (siteFiberRoot) {
    siteFiberRoot.dataset.activeSecondary = chosen ? chosen.id : '';
  }
}

function updateSiteFiberScroll(snap = false) {
  if (!siteFiber.progressPath || !siteFiber.totalLen || !siteFiber.nodes.length || !siteMainEl) return;

  const mainTopInDoc = siteMainEl.getBoundingClientRect().top + window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const scrollFrac = Math.max(0, Math.min(1, window.scrollY / maxScroll));

  // Position focale dans <main> : suit la lecture de haut en bas (réversible à la remontée)
  const viewportFocusOffset = window.innerHeight * (0.28 + 0.44 * scrollFrac);
  const focusY =
    window.scrollY <= 2
      ? siteFiber.nodes[0].y
      : scrollFrac >= 0.992
        ? siteFiber.endY
        : window.scrollY - mainTopInDoc + viewportFocusOffset;

  const anchors = [
    { y: siteFiber.startY, len: 0 },
    ...siteFiber.nodes.map(n => ({ y: n.y, len: n.arcLen })),
    { y: siteFiber.endY, len: siteFiber.totalLen }
  ];

  let targetLen = 0;
  if (focusY <= anchors[0].y) {
    targetLen = anchors[0].len;
  } else if (focusY >= anchors[anchors.length - 1].y) {
    targetLen = anchors[anchors.length - 1].len;
  } else {
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (focusY >= a.y && focusY <= b.y) {
        const span = Math.max(1, b.y - a.y);
        const ratio = (focusY - a.y) / span;
        targetLen = a.len + ratio * (b.len - a.len);
        break;
      }
    }
  }

  siteFiber.targetLen = Math.max(0, Math.min(siteFiber.totalLen, targetLen));

  const paused = isMotionPaused();
  const delta = siteFiber.targetLen - siteFiber.curLen;
  if (snap || paused || Math.abs(delta) > window.innerHeight * 2.5) {
    siteFiber.curLen = siteFiber.targetLen;
  } else {
    siteFiber.curLen += delta * 0.34;
    if (Math.abs(siteFiber.targetLen - siteFiber.curLen) < 0.4) {
      siteFiber.curLen = siteFiber.targetLen;
    }
  }

  if (!paused) {
    const dashLen = `${siteFiber.totalLen.toFixed(1)}`;
    const dashOffset = `${Math.max(0, siteFiber.totalLen - siteFiber.curLen).toFixed(1)}`;
    siteFiber.progressPath.style.strokeDasharray = dashLen;
    siteFiber.progressPath.style.strokeDashoffset = dashOffset;
    if (siteFiber.glowPath) {
      siteFiber.glowPath.style.strokeDasharray = dashLen;
      siteFiber.glowPath.style.strokeDashoffset = dashOffset;
    }

    if (siteFiber.sparkEl) {
      const pt = siteFiber.progressPath.getPointAtLength(
        Math.max(0, Math.min(siteFiber.totalLen, siteFiber.curLen))
      );
      const sx = pt.x.toFixed(1);
      const sy = pt.y.toFixed(1);
      siteFiber.sparkEl.setAttribute('cx', sx);
      siteFiber.sparkEl.setAttribute('cy', sy);
      if (siteFiber.sparkHaloEl) {
        siteFiber.sparkHaloEl.setAttribute('cx', sx);
        siteFiber.sparkHaloEl.setAttribute('cy', sy);
      }
    }

    // Propagation progressive et réversible dans les dérivations à 45°
    for (const br of siteFiber.branches) {
      const raw = (siteFiber.curLen - br.triggerLen) / br.spanLen;
      const frac = Math.max(0, Math.min(1, raw));
      const bDash = br.len.toFixed(1);
      const bOffset = (br.len * (1 - frac)).toFixed(1);
      br.litEl.style.strokeDasharray = bDash;
      br.litEl.style.strokeDashoffset = bOffset;
      br.litEl.dataset.progress = frac.toFixed(3);
      if (br.glowEl) {
        br.glowEl.style.strokeDasharray = bDash;
        br.glowEl.style.strokeDashoffset = bOffset;
      }
      for (const pad of br.pads) {
        pad.el.classList.toggle('is-lit', frac >= pad.at);
      }
    }
  }

  if (siteFiber.subdotEl) {
    siteFiber.subdotEl.classList.toggle('is-passed', paused || siteFiber.curLen >= siteFiber.subdotLen - 8);
  }

  // Éclaire le nœud de la section visible
  const refY = window.scrollY - mainTopInDoc + window.innerHeight * 0.36;
  let activeIdx = 0;
  if (scrollFrac >= 0.95) {
    activeIdx = siteFiber.nodes.length - 1;
  } else {
    for (let i = 0; i < siteFiber.nodes.length; i++) {
      if (refY >= siteFiber.nodes[i].sectionTop - 24) {
        activeIdx = i;
      }
    }
  }

  siteFiber.nodes.forEach((node, idx) => {
    const isActive = idx === activeIdx;
    const isPassed = idx < activeIdx;
    node.el.classList.toggle('is-active', isActive);
    node.el.classList.toggle('is-passed', isPassed);

    // Déclenche la révélation one-shot quand l’impulsion atteint la section
    if ((isActive || isPassed || siteFiber.curLen >= node.arcLen - 50) && SCENE_ELEMENTS[node.id]) {
      revealScene(node.id);
    }
  });

  // Balise terminale près du bouton de contact
  const contactReached = paused || scrollFrac >= 0.94 || siteFiber.curLen >= siteFiber.totalLen - 16;
  siteFiber.terminalEl?.classList.toggle('is-lit', contactReached);
  contactPrimaryBtn?.classList.toggle('is-circuit-charged', !paused && contactReached);

  if (siteFiberRoot) {
    siteFiberRoot.dataset.activeSection = siteFiber.nodes[activeIdx]?.id || 'accueil';
    siteFiberRoot.dataset.progress = (siteFiber.curLen / siteFiber.totalLen).toFixed(4);
  }
}

function scheduleSiteFiberRebuild() {
  if (siteFiber.rebuildTimer) window.clearTimeout(siteFiber.rebuildTimer);
  siteFiber.rebuildTimer = window.setTimeout(() => {
    siteFiber.rebuildTimer = 0;
    buildSiteFiber();
  }, 60);
}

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

  // 4. Fil conducteur continu sur tout le portfolio (avance / recule au défilement)
  updateSiteFiberScroll(false);

  // 5. Impulsion unique à la fois sur les pistes secondaires de la vitrine
  updateVitrineSecondaryPulse(now);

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
    closeSplash({ immediate: true, withHandoff: false });
    endIntro();
    stopMotionLoop();
    resetTransforms();
    revealAllScenesImmediate();
    updateSiteFiberScroll(true);
    updateVitrineSecondaryPulse(performance.now());
  } else {
    scrollState.cur = readScrollProgress();
    scrollState.target = scrollState.cur;
    updateSiteFiberScroll(true);
    checkSceneReveals({ immediate: Boolean(location.hash && location.hash !== '#top') });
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
    scheduleSiteFiberRebuild();
  },
  { passive: true }
);

window.addEventListener(
  'scroll',
  () => {
    checkSceneReveals();
    if (isMotionPaused()) {
      updateSiteFiberScroll(true);
    }
  },
  { passive: true }
);

if ('ResizeObserver' in window && siteMainEl) {
  const fiberResizeObserver = new ResizeObserver(entries => {
    const curW = Math.round(siteMainEl.getBoundingClientRect().width);
    const curH = Math.round(siteMainEl.scrollHeight);
    const figChanged = entries.some(e => e.target?.id === 'profile-figure');
    if (figChanged || Math.abs(curW - siteFiber.lastWidth) > 2 || Math.abs(curH - siteFiber.lastHeight) > 8) {
      scheduleSiteFiberRebuild();
    }
  });
  fiberResizeObserver.observe(siteMainEl);
  const figToObserve = document.querySelector('#profile-figure');
  if (figToObserve) fiberResizeObserver.observe(figToObserve);
}

window.addEventListener('load', () => {
  buildSiteFiber();
  checkSceneReveals({ immediate: Boolean(location.hash && location.hash !== '#top') });
});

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

renderCatalog({ animateCards: false });
renderFormationSection();
buildSiteFiber();
checkSceneReveals({ immediate: Boolean(location.hash && location.hash !== '#top') });
syncMotionState();
