const detailHeader = document.querySelector('.detail-header');
let previousScroll = 0;
window.addEventListener('scroll', () => {
  const current = window.scrollY;
  detailHeader.classList.toggle('is-hidden', current > 80 && current > previousScroll);
  previousScroll = current;
}, { passive:true });

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const detailSections = document.querySelectorAll('main > section:not(.detail-hero)');
const detailRevealPriority = (element) => {
  if (element.matches('h2')) return 0;
  if (element.matches('h3')) return 1;
  if (element.matches('.detail-kicker, .detail-index')) return 2;
  if (element.matches('p, figcaption, .video-label')) return 3;
  return 4;
};

if (reduceMotion.matches) {
  document.querySelectorAll('.detail-hero h1').forEach((element) => element.style.animation = 'none');
}

detailSections.forEach((section) => {
  const textElements = [...section.querySelectorAll('h2, h3, .detail-kicker, p, figcaption, .video-label, .back-to-projects')]
    .sort((a, b) => detailRevealPriority(a) - detailRevealPriority(b));

  textElements.forEach((element, index) => {
    element.classList.add('detail-reveal');
    element.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 80}ms`);
    element.dataset.scrollFactor = `${Math.max(0.35, 1 - detailRevealPriority(element) * 0.1)}`;
  });
});

if (!reduceMotion.matches && 'IntersectionObserver' in window) {
  const detailRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold:0.14, rootMargin:'0px 0px -8% 0px' });

  document.querySelectorAll('.detail-reveal').forEach((element) => detailRevealObserver.observe(element));
} else {
  document.querySelectorAll('.detail-reveal').forEach((element) => element.classList.add('is-visible'));
}

if (!reduceMotion.matches) {
  const movingText = [...document.querySelectorAll('.detail-reveal')];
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
  const requestTextParallax = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateTextParallax); };
  window.addEventListener('scroll', requestTextParallax, { passive:true });
  window.addEventListener('resize', requestTextParallax);
  requestTextParallax();
}
