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
    scheduleSiteFiberRebuild();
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
  scheduleSiteFiberRebuild();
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
// FIL CONDUCTEUR CONTINU SUR TOUT LE PORTFOLIO (dans les marges)
// Accueil → Projets et catalogue → Formation → Profil → Parcours → Contact
// =========================================================================
const SVG_NS = 'http://www.w3.org/2000/svg';
const siteFiberRoot = document.querySelector('#site-fiber');
const siteFiberSvg = document.querySelector('#site-fiber-svg');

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
  nodes: [],
  rebuildTimer: 0,
  lastWidth: 0,
  lastHeight: 0
};

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function appendFiberCrossover(parts, xFrom, xTo, yCross, radius = 24) {
  const dir = xTo > xFrom ? 1 : -1;
  const r = Math.min(radius, Math.abs(xTo - xFrom) * 0.25);
  const lead = r * 1.45;
  parts.push(`L ${xFrom.toFixed(1)} ${(yCross - r).toFixed(1)}`);
  parts.push(
    `C ${xFrom.toFixed(1)} ${(yCross - r * 0.24).toFixed(1)}, ${(xFrom + dir * r * 0.24).toFixed(1)} ${yCross.toFixed(1)}, ${(xFrom + dir * lead).toFixed(1)} ${yCross.toFixed(1)}`
  );
  parts.push(`L ${(xTo - dir * lead).toFixed(1)} ${yCross.toFixed(1)}`);
  parts.push(
    `C ${(xTo - dir * r * 0.24).toFixed(1)} ${yCross.toFixed(1)}, ${xTo.toFixed(1)} ${(yCross + r * 0.24).toFixed(1)}, ${xTo.toFixed(1)} ${(yCross + r).toFixed(1)}`
  );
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
  if (sampleContainer) {
    const cRect = sampleContainer.getBoundingClientRect();
    const padL = parseFloat(window.getComputedStyle(sampleContainer).paddingLeft) || 0;
    contentLeft = Math.max(24, cRect.left - mainRect.left + padL);
  }

  // Marges strictement hors du texte, des cartes et des boutons
  const xL = isDesktop ? Math.max(16, Math.min(contentLeft * 0.4, contentLeft - 28)) : 11;
  const xR = isDesktop ? W - xL : 11;
  const showTags = isDesktop && contentLeft >= 54;

  const measured = [];
  for (const m of FIBER_MILESTONES) {
    const el = document.querySelector(m.selector);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const cs = window.getComputedStyle(el);
    const padTop = parseFloat(cs.paddingTop) || 0;
    const top = rect.top - mainRect.top;
    measured.push({
      ...m,
      el,
      top,
      height: rect.height,
      padTop
    });
  }
  if (measured.length < 2) return;

  const contactItem = measured.find(m => m.id === 'contact');
  const contactSplit = contactItem ? Math.max(0.05, Math.min(0.99, contactItem.top / H)) : 0.95;

  const pathParts = [];
  const guideParts = [];
  const nodeSpecs = [];
  const prefixDs = [];

  let startY = 0;
  const endY = Math.max(200, H - 38);
  let catalogDot = null;

  if (isDesktop) {
    const heroItem = measured[0];
    // Démarre dans la marge droite du hero en prolongement de la fibre Déploiement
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
        // Courbe de raccordement strictement dans le padding vide en tête de section
        const safeBand = Math.max(48, item.padTop);
        const crossR = Math.min(24, Math.max(14, safeBand * 0.28));
        const yCross = item.top + Math.min(30, safeBand * 0.42);

        if (targetX !== curX) {
          appendFiberCrossover(pathParts, curX, targetX, yCross, crossR);
          appendFiberCrossover(guideParts, curGuideX, targetGuideX, yCross - 5, crossR);
          curX = targetX;
          curGuideX = targetGuideX;
        }
        nodeY = Math.max(yCross + crossR + 18, item.top + item.padTop + 34);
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

      // Repère discret au niveau du catalogue (dans la longue section Projets)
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

    pathParts.push(`L ${curX.toFixed(1)} ${endY.toFixed(1)}`);
    guideParts.push(`L ${curGuideX.toFixed(1)} ${endY.toFixed(1)}`);
  } else {
    // Mobile / tablette : une seule piste latérale sobre et légère dans la marge gauche
    const heroItem = measured[0];
    startY = Math.max(84, heroItem.top + 88);
    pathParts.push(`M ${xL.toFixed(1)} ${startY.toFixed(1)}`);

    measured.forEach((item, idx) => {
      const nodeY =
        idx === 0
          ? Math.max(startY + 34, item.top + Math.min(item.height * 0.42, 220))
          : Math.min(endY - 24, item.top + Math.max(24, item.padTop * 0.55) + 18);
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

    pathParts.push(`L ${xL.toFixed(1)} ${endY.toFixed(1)}`);
  }

  const fullD = pathParts.join(' ');
  const fullGuideD = guideParts.join(' ');

  siteFiberSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  siteFiberSvg.replaceChildren();

  // Dégradés verticaux pour adapter le rail de base entre sections ivoire et section Contact sombre
  const defs = createSvgEl('defs');

  const baseGrad = createSvgEl('linearGradient', {
    id: 'sf-base-grad',
    gradientUnits: 'userSpaceOnUse',
    x1: '0',
    y1: '0',
    x2: '0',
    y2: String(H)
  });
  const splitPct = `${(contactSplit * 100).toFixed(3)}%`;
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

  if (isDesktop && fullGuideD) {
    siteFiberSvg.append(createSvgEl('path', { class: 'site-fiber__guide', d: fullGuideD }));
  }

  siteFiberSvg.append(createSvgEl('path', { class: 'site-fiber__base', d: fullD }));

  const glowPath = isDesktop
    ? createSvgEl('path', {
        class: 'site-fiber__glow',
        id: 'site-fiber-glow',
        d: fullD
      })
    : null;
  if (glowPath) siteFiberSvg.append(glowPath);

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
      // Étiquette verticale dans la marge extérieure (jamais côté contenu)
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

    siteFiberSvg.append(g);
    builtNodes.push({
      ...spec,
      arcLen,
      el: g
    });
  });

  measurer.remove();

  // Terminal discret en bas de Contact
  const lastX = nodeSpecs[nodeSpecs.length - 1]?.x ?? xL;
  siteFiberSvg.append(
    createSvgEl('circle', {
      cx: lastX.toFixed(1),
      cy: endY.toFixed(1),
      r: '2.6',
      fill: '#00C4E8',
      opacity: '0.55'
    })
  );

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
  siteFiber.nodes = builtNodes;

  siteFiberRoot.dataset.mode = isDesktop ? 'desktop' : 'mobile';
  updateSiteFiberScroll(true);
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
      : scrollFrac >= 0.995
        ? siteFiber.endY
        : window.scrollY - mainTopInDoc + viewportFocusOffset;

  // Interpolation linéaire par morceaux entre repères de sections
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
  }

  if (siteFiber.subdotEl) {
    siteFiber.subdotEl.classList.toggle('is-passed', paused || siteFiber.curLen >= siteFiber.subdotLen - 8);
  }

  // Éclaire le nœud de la section visible
  const refY = window.scrollY - mainTopInDoc + window.innerHeight * 0.36;
  let activeIdx = 0;
  if (scrollFrac >= 0.96) {
    activeIdx = siteFiber.nodes.length - 1;
  } else {
    for (let i = 0; i < siteFiber.nodes.length; i++) {
      if (refY >= siteFiber.nodes[i].sectionTop - 24) {
        activeIdx = i;
      }
    }
  }

  siteFiber.nodes.forEach((node, idx) => {
    node.el.classList.toggle('is-active', idx === activeIdx);
    node.el.classList.toggle('is-passed', idx < activeIdx);
  });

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
    updateSiteFiberScroll(true);
  } else {
    scrollState.cur = readScrollProgress();
    scrollState.target = scrollState.cur;
    updateSiteFiberScroll(true);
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
    if (isMotionPaused()) {
      updateSiteFiberScroll(true);
    }
  },
  { passive: true }
);

if ('ResizeObserver' in window && siteMainEl) {
  const fiberResizeObserver = new ResizeObserver(() => {
    const curW = Math.round(siteMainEl.getBoundingClientRect().width);
    const curH = Math.round(siteMainEl.scrollHeight);
    if (Math.abs(curW - siteFiber.lastWidth) > 2 || Math.abs(curH - siteFiber.lastHeight) > 8) {
      scheduleSiteFiberRebuild();
    }
  });
  fiberResizeObserver.observe(siteMainEl);
}

window.addEventListener('load', () => {
  buildSiteFiber();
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

renderCatalog();
renderFormationSection();
buildSiteFiber();
syncMotionState();
