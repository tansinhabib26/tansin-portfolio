// UI behaviour that works with or without the 3D scene.
document.documentElement.classList.add('js');
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

document.getElementById('year').textContent = new Date().getFullYear();

// HUD: Helsinki clock, scroll %, active face
const clock = document.getElementById('hudClock');
const date = document.getElementById('hudDate');
const fmtTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Helsinki', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const fmtDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Helsinki' });
function tickClock() {
  const now = new Date();
  clock.textContent = `HEL ${fmtTime.format(now)}`;
  date.textContent = fmtDate.format(now).replaceAll('-', '.');
}
tickClock(); setInterval(tickClock, 1000);

const hudScroll = document.getElementById('hudScroll');
const hudFace = document.getElementById('hudFace');
const faceSections = [...document.querySelectorAll('[data-face]')].slice(0, 4);
const dockItems = [...document.querySelectorAll('.dock-item')];
const dockTargets = dockItems.map((a) => document.getElementById(a.dataset.target));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.round((scrollY / max) * 100) : 0;
  hudScroll.textContent = `SCROLL ${String(p).padStart(3, '0')}%`;
  const mid = scrollY + innerHeight * 0.45;
  let face = 0;
  faceSections.forEach((s, i) => { if (s.offsetTop <= mid) face = i; });
  hudFace.textContent = `FACE ${String(face).padStart(2, '0')}/03`;
  let active = 0;
  dockTargets.forEach((s, i) => { if (s && s.offsetTop <= mid) active = i; });
  dockItems.forEach((a, i) => a.classList.toggle('active', i === active));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Reveal panels as they enter
const glass = document.querySelectorAll('.glass');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  glass.forEach((g) => io.observe(g));
} else glass.forEach((g) => g.classList.add('in'));

// Magnetic buttons and dock (mouse only)
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach((el) => {
    const strength = el.classList.contains('dock-item') ? 0.35 : 0.2;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)${el.classList.contains('dock-item') ? ' scale(1.12)' : ''}`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

// 3D avatar badge: tilt toward the pointer, or with the phone's motion
const avatar = document.getElementById('avatar3d');
if (avatar && !reduceMotion) {
  const tilt = (x, y) => { avatar.style.setProperty('--ry', `${x * 28}deg`); avatar.style.setProperty('--rx', `${-y * 22}deg`); };
  if (finePointer) addEventListener('pointermove', (e) => tilt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return;
    tilt(Math.max(-1, Math.min(1, e.gamma / 45)) * 0.5, Math.max(-1, Math.min(1, (e.beta - 45) / 45)) * 0.5);
  }, { passive: true });
}

// Recruiter quick view: plain, fast, every detail, no 3D
const quick = document.getElementById('quickToggle');
quick.setAttribute('aria-pressed', String(root.classList.contains('quick')));
quick.addEventListener('click', () => {
  const on = !root.classList.contains('quick');
  try { localStorage.setItem('th-quick', on ? '1' : '0'); } catch (e) {}
  const url = new URL(location.href);
  url.searchParams.delete('quick'); url.searchParams.delete('3d');
  if (on) url.searchParams.set('quick', '');
  location.href = url.toString().replace('quick=', 'quick');
});

// Hide the header while scrolling down, show it when scrolling up or near the top
const topbar = document.querySelector('.topbar');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY, down = y > lastY + 4, up = y < lastY - 4;
  if (y < 80 || up) topbar.classList.remove('hide');
  else if (down && !reduceMotion) topbar.classList.add('hide');
  if (down || up) lastY = y;
}, { passive: true });
