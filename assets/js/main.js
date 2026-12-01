const progressBar = document.querySelector('.reading-progress');
function updateReadingProgress() {
  const page = document.documentElement;
  const distance = page.scrollHeight - page.clientHeight;
  const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
  progressBar.style.transform = `scaleX(${progress})`;
}
window.addEventListener('scroll', updateReadingProgress, { passive: true });
window.addEventListener('resize', updateReadingProgress);
new ResizeObserver(updateReadingProgress).observe(document.body);
updateReadingProgress();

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

{
  const processSection = document.getElementById('how');
  const stage = processSection.querySelector('.wrap');
  const chapters = [...stage.querySelectorAll('article')];
  const controls = stage.querySelector('.step-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const count = controls.querySelector('.step-count');
  const frames = stage.querySelectorAll('.step-frame img');
  const markers = chapters.map(chapter => chapter.querySelector('.step-no'));
  controls.hidden = false;
  processSection.classList.add('is-interactive');
  let activeStep;

  function showStep(index) {
    if (index === activeStep) return;
    activeStep = index;
    chapters.forEach((chapter, i) => {
      chapter.hidden = i !== index;
      frames[i].classList.toggle('is-active', i === index);
    });
    count.textContent = markers[index].textContent.trim() + ' / ' + String(chapters.length).padStart(2, '0');
    previous.disabled = index === 0;
    next.disabled = index === chapters.length - 1;
  }

  function stageOffset() {
    return parseFloat(getComputedStyle(stage).top) - processSection.getBoundingClientRect().top;
  }

  function syncStep() {
    const distance = processSection.offsetHeight - stage.offsetHeight;
    if (distance > 0) {
      const index = Math.floor(stageOffset() / distance * chapters.length);
      showStep(Math.max(0, Math.min(chapters.length - 1, index)));
    }
  }

  function goToStep(index) {
    const distance = processSection.offsetHeight - stage.offsetHeight;
    if (distance <= 0) return showStep(index);
    window.scrollTo({
      top: window.scrollY - stageOffset() + distance * (index + .15) / chapters.length,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  previous.addEventListener('click', () => goToStep(activeStep - 1));
  next.addEventListener('click', () => goToStep(activeStep + 1));
  let scrollFrame;
  function scheduleScroll() {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(syncStep);
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll);
  const scrollObserver = new ResizeObserver(scheduleScroll);
  scrollObserver.observe(stage);
  scrollObserver.observe(processSection);
  scrollObserver.observe(document.body);
  showStep(0);
  syncStep();
}
