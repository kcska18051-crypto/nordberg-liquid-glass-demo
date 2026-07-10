const body = document.body;
const header = document.querySelector('[data-header]');
const menu = document.querySelector('[data-menu]');
const menuOpen = document.querySelector('[data-menu-open]');
const menuClose = document.querySelectorAll('[data-menu-close]');
const menuPanelClose = menu?.querySelector('.mobile-drawer__panel [data-menu-close]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let menuFocusTimer;

function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}

function setMenuOpen(isOpen) {
  if (!menu) return;
  const wasOpen = menu.classList.contains('is-open');
  window.clearTimeout(menuFocusTimer);
  menu.classList.toggle('is-open', isOpen);
  menu.setAttribute('aria-hidden', String(!isOpen));
  menuOpen?.setAttribute('aria-expanded', String(isOpen));
  body.classList.toggle('menu-open', isOpen);
  if (isOpen) menuFocusTimer = window.setTimeout(() => menuPanelClose?.focus(), 200);
  if (!isOpen && wasOpen) menuOpen?.focus();
}

menuOpen?.setAttribute('aria-expanded', 'false');
menuOpen?.addEventListener('click', () => setMenuOpen(true));
menuClose.forEach((button) => button.addEventListener('click', () => setMenuOpen(false)));
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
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
