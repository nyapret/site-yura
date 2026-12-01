const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const categories = document.querySelectorAll('.filters button');
for (const button of categories) {
  button.addEventListener('click', () => {
    for (const item of categories) {
      const selected = item === button;
      item.setAttribute('aria-pressed', String(selected));
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    }
  });
}
for (const range of document.querySelectorAll('.compare input')) {
  range.addEventListener('input', () => range.parentElement.style.setProperty('--pos', range.value + '%'));
}

// После подключения Метрики укажите ID счётчика.
const counterId = null;
function reachGoal(name) {
  if (counterId && typeof ym === 'function') ym(counterId, 'reachGoal', name);
}
document.addEventListener('click', event => {
  const channel = event.target.closest('[data-goal]');
  if (channel) reachGoal(channel.dataset.goal);
});
document.getElementById('contact-form').addEventListener('submit', () => reachGoal('form_submit'));

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    const groups = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.matches('article, li')) {
        const group = target.parentElement;
        const index = groups.get(group) || 0;
        target.style.setProperty('--reveal-delay', Math.min(index, 3) * 65 + 'ms');
        groups.set(group, index + 1);
      }
      target.dataset.reveal = 'visible';
    }
  }, { threshold: 0.02, rootMargin: '0px 0px -30px 0px' });

  document.addEventListener('animationend', event => {
    if (event.animationName === 'reveal-in') event.target.removeAttribute('data-reveal');
  });

  for (const target of document.querySelectorAll('[data-reveal]')) {
    target.dataset.reveal = 'pending';
    observer.observe(target);
  }
}

const addressTrigger = document.querySelector('.address-trigger');
const copyStatus = document.getElementById('copy-status');
let copyTimer;
document.getElementById('copy-address').addEventListener('click', async () => {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(addressTrigger.textContent.trim());
    copyStatus.textContent = 'Скопировано';
  } catch {
    copyStatus.textContent = 'Скопируйте вручную: ' + addressTrigger.textContent.trim();
    return;
  }
  copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 1800);
});
document.getElementById('route-options').addEventListener('toggle', () => {
  copyStatus.textContent = '';
});
