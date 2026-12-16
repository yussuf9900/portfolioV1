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
// CATALOGUE FILTRABLE (Langage + Framework / bibliothèque combinés)
// =========================================================================
const state = {
  language: 'Tous',
  framework: 'Tous'
};

const langContainer = document.querySelector('#filter-languages');
const fwContainer = document.querySelector('#filter-frameworks');
const catalogGrid = document.querySelector('#catalog-grid');
const catalogCount = document.querySelector('#catalog-count');
const filterResetBtn = document.querySelector('#filter-reset');
const catalogEmpty = document.querySelector('#catalog-empty');
const catalogEmptyText = document.querySelector('#catalog-empty-text');
const catalogEmptyResetBtn = document.querySelector('#catalog-empty-reset');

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
    if (catalogGrid) catalogGrid.innerHTML = '';
    if (catalogEmpty) catalogEmpty.hidden = false;
    if (catalogEmptyText) {
      catalogEmptyText.textContent = `Aucun projet ne correspond à la combinaison « ${state.language} » et « ${state.framework} ».`;
    }
    return;
  }

  if (catalogEmpty) catalogEmpty.hidden = true;
  if (catalogGrid) {
    catalogGrid.innerHTML = filtered.map(renderCatalogCard).join('');
  }
}

function resetFilters() {
  state.language = 'Tous';
  state.framework = 'Tous';
  renderCatalog();
}

document.querySelector('.filter-panel')?.addEventListener('click', event => {
  const pill = event.target.closest('.filter-pill');
  if (!pill) return;
  const { filterKey, filterValue } = pill.dataset;
  if (filterKey === 'language' || filterKey === 'framework') {
    state[filterKey] = filterValue;
    renderCatalog();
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

// Contrôle « Le Signal » (fixe par défaut sur mobile peu puissant, saveData, reduced-motion)
const signalToggle = document.querySelector('#signal-motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const compactScreen = window.matchMedia('(max-width: 767px)');
const saveData = Boolean(navigator.connection?.saveData);
const lowPowerDevice =
  (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) ||
  (compactScreen.matches && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4) ||
  (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2);

let userStaticPreference = null;

function isAutoStatic() {
  return reducedMotion.matches || compactScreen.matches || saveData || lowPowerDevice;
}

function syncSignalState() {
  const staticMode = userStaticPreference !== null ? userStaticPreference : isAutoStatic();
  document.body.classList.toggle('signal-static', staticMode);
  if (!signalToggle) return;
  signalToggle.setAttribute('aria-pressed', String(staticMode));
  if (reducedMotion.matches) {
    signalToggle.textContent = 'Signal : fixe (mouvement réduit)';
  } else if (compactScreen.matches || saveData || lowPowerDevice) {
    signalToggle.textContent = staticMode ? 'Signal : fixe (éco)' : 'Signal : animé';
  } else {
    signalToggle.textContent = staticMode ? 'Signal : fixe' : 'Signal : animé';
  }
}

signalToggle?.addEventListener('click', () => {
  const current = document.body.classList.contains('signal-static');
  userStaticPreference = !current;
  syncSignalState();
});

reducedMotion.addEventListener('change', () => {
  userStaticPreference = null;
  syncSignalState();
});

compactScreen.addEventListener('change', () => {
  userStaticPreference = null;
  syncSignalState();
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
syncSignalState();
