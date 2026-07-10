const body = document.body;
const header = document.querySelector('[data-header]');
const menu = document.querySelector('[data-menu]');
const menuOpen = document.querySelector('[data-menu-open]');
const menuClose = document.querySelectorAll('[data-menu-close]');
const menuPanelClose = menu?.querySelector('.mobile-drawer__panel [data-menu-close]');
const pageContent = [...document.querySelectorAll('[data-page-content]')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let menuFocusTimer;
let previouslyFocusedElement = null;
const pageContentState = new Map();

function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}

function getFocusableMenuItems() {
  if (!menu) return [];
  return [...menu.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => !element.hasAttribute('hidden'));
}

function setPageContentInert(isOpen) {
  pageContent.forEach((element) => {
    if (isOpen) {
      pageContentState.set(element, {
        inert: element.inert,
        ariaHidden: element.getAttribute('aria-hidden')
      });
      element.inert = isOpen;
      element.setAttribute('aria-hidden', 'true');
      return;
    }

    const previousState = pageContentState.get(element);
    element.inert = previousState?.inert ?? false;
    if (previousState?.ariaHidden === null || previousState?.ariaHidden === undefined) {
      element.removeAttribute('aria-hidden');
    } else {
      element.setAttribute('aria-hidden', previousState.ariaHidden);
    }
  });

  if (!isOpen) pageContentState.clear();
}

function setMenuOpen(isOpen) {
  if (!menu) return;
  const wasOpen = menu.classList.contains('is-open');
  if (isOpen === wasOpen) return;
  window.clearTimeout(menuFocusTimer);
  if (isOpen) previouslyFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  menu.classList.toggle('is-open', isOpen);
  menu.setAttribute('aria-hidden', String(!isOpen));
  menuOpen?.setAttribute('aria-expanded', String(isOpen));
  body.classList.toggle('menu-open', isOpen);
  setPageContentInert(isOpen);
  if (isOpen) menuFocusTimer = window.setTimeout(() => menuPanelClose?.focus(), 200);
  if (!isOpen && wasOpen) {
    const focusTarget = previouslyFocusedElement?.isConnected ? previouslyFocusedElement : menuOpen;
    focusTarget?.focus();
    previouslyFocusedElement = null;
  }
}

menuOpen?.setAttribute('aria-expanded', 'false');
menuOpen?.addEventListener('click', () => setMenuOpen(true));
menuClose.forEach((button) => button.addEventListener('click', () => setMenuOpen(false)));
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
  if (!menu?.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    setMenuOpen(false);
    return;
  }
  if (event.key === 'Tab') {
    const focusableItems = getFocusableMenuItems();
    const firstItem = focusableItems[0];
    const lastItem = focusableItems.at(-1);
    if (!firstItem || !lastItem) {
      event.preventDefault();
      return;
    }
    const focusIsInsideMenu = menu.contains(document.activeElement);
    if (event.shiftKey && (!focusIsInsideMenu || document.activeElement === firstItem)) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && (!focusIsInsideMenu || document.activeElement === lastItem)) {
      event.preventDefault();
      firstItem.focus();
    }
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900 && menu?.classList.contains('is-open')) setMenuOpen(false);
});

function setupReveals() {
  const sections = document.querySelectorAll('.section-reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  sections.forEach((section) => observer.observe(section));
}

const estimateMessages = {
  launch: 'Для открытия СТО инженер учтёт планировку, специализацию, количество постов и стартовый бюджет.',
  expand: 'Для расширения инженер проверит свободные зоны, текущую нагрузку и совместимость нового оборудования.',
  replace: 'Для обновления инженер сопоставит характеристики старых и новых моделей и очерёдность замены.'
};

document.querySelectorAll('[data-estimate-choice]').forEach((button) => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-estimate-choice]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
    button.setAttribute('aria-pressed', 'true');
    const result = document.querySelector('[data-estimate-result]');
    if (result) result.textContent = estimateMessages[button.dataset.estimateChoice] ?? '';
  });
});

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
setupReveals();
