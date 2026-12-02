const header = document.querySelector('[data-header]');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const current = window.scrollY;
  if (current > 80 && current > lastScroll) header.classList.add('is-hidden');
  else header.classList.remove('is-hidden');
  lastScroll = current;
}, { passive: true });

document.querySelectorAll('.language-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.language-button').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
  });
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealSections = document.querySelectorAll('main > section:not(.hero)');
const revealPriority = (element) => {
  if (element.matches('h2')) return 0;
  if (element.matches('h3')) return 1;
  if (element.matches('.section-kicker')) return 2;
  if (element.matches('.section-marker, .section-count')) return 3;
  if (element.matches('p, .project-info')) return 4;
  return 5;
};

if (reduceMotion.matches) {
  document.querySelectorAll('.hero h1').forEach((element) => element.style.animation = 'none');
}

revealSections.forEach((section) => {
  const textElements = [...section.querySelectorAll('h2, h3, .section-kicker, .section-marker, .section-count, p, .project-info, .project-action, .email-link, .cv-button')]
    .filter((element) => !element.closest('.about-images'))
    .sort((a, b) => revealPriority(a) - revealPriority(b));

  textElements.forEach((element, index) => {
    element.classList.add('reveal-text');
    element.style.setProperty('--reveal-delay', `${Math.min(index, 7) * 90}ms`);
    element.dataset.scrollFactor = `${Math.max(0.35, 1 - revealPriority(element) * 0.1)}`;
  });
});

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal-text').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal-text').forEach((element) => element.classList.add('is-visible'));
}

if (!reduceMotion.matches) {
  const movingText = [...document.querySelectorAll('.reveal-text')];
  let scrollFrame;

  const updateTextParallax = () => {
    const viewportCenter = window.innerHeight * 0.52;
    movingText.forEach((element) => {
      if (!element.classList.contains('is-visible')) return;
      const bounds = element.getBoundingClientRect();
      const distanceFromCenter = bounds.top + bounds.height * 0.5 - viewportCenter;
      const factor = Number(element.dataset.scrollFactor || 0.5);
      const shift = Math.max(-4, Math.min(4, distanceFromCenter * factor * -0.007));
      element.style.setProperty('--scroll-shift', `${shift.toFixed(2)}px`);
      element.style.setProperty('--scroll-blur', `${Math.min(0.7, Math.abs(shift) * 0.12).toFixed(2)}px`);
    });
    scrollFrame = null;
  };

  const requestTextParallax = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateTextParallax);
  };

  window.addEventListener('scroll', requestTextParallax, { passive: true });
  window.addEventListener('resize', requestTextParallax);
  requestTextParallax();
}
