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
const roles = ['Data Centre Operations', 'IT Infrastructure & Support', 'Cloud & DevOps', 'AI & Automation'];
let roleIndex = 0;
const roleText = document.getElementById('roleText');
if (roleText) setInterval(() => {
  roleIndex = (roleIndex + 1) % roles.length;
  roleText.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:350});
  roleText.textContent = roles[roleIndex];
}, 3000);
