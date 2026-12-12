document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile navigation
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '✕' : '☰';
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (menuButton) menuButton.textContent = '☰';
}));
document.getElementById('year').textContent = new Date().getFullYear();

// Typed role line
const roles = ['Full Stack Developer', 'Frontend Developer', 'Data Centre Technician'];
const roleText = document.getElementById('roleText');
if (roleText && !reduceMotion) {
  let i = 0, ch = roles[0].length, deleting = true;
  const tick = () => {
    const word = roles[i];
    ch += deleting ? -1 : 1;
    roleText.textContent = word.slice(0, ch);
    let delay = deleting ? 40 : 75;
    if (deleting && ch === 0) { deleting = false; i = (i + 1) % roles.length; delay = 300; }
    else if (!deleting && ch === roles[i].length) { deleting = true; delay = 2200; }
    if (!deleting && ch === 0) roleText.textContent = '';
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2200);
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal, .timeline-item');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el, n) => { el.style.transitionDelay = `${(n % 4) * 70}ms`; io.observe(el); });
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

// Scroll progress bar
const bar = document.querySelector('.scroll-progress');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar?.style.setProperty('--progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Cursor glow on skill cards (pointer devices only)
if (matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.skill-card').forEach(card => card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}
