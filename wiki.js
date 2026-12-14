// Sidebar: highlight the section currently in view, and smooth-scroll on click.
// The active section is the last one whose top has reached the "reading line" just
// below the sticky header. Picking by scroll position (instead of the largest
// visible area) keeps short sections from handing the highlight to a neighbour.
const navLinks = [...document.querySelectorAll('nav a')];
const sections = [...document.querySelectorAll('main section[id]')];

function setActive(id) {
  navLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    link.classList.toggle('is-active', Boolean(id) && href === `#${id}`);
  });
}

function readingLine() {
  const first = sections[0];
  const margin = first ? parseFloat(getComputedStyle(first).scrollMarginTop) || 0 : 0;
  return margin + 8;
}

function currentSectionId() {
  if (!sections.length) return null;
  const doc = document.documentElement;
  // At the very bottom of the page, the last section is the one being read.
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) return sections[sections.length - 1].id;
  const line = readingLine();
  let current = sections[0].id;
  for (const s of sections) {
    if (s.getBoundingClientRect().top <= line) current = s.id;
    else break;
  }
  return current;
}

let ticking = false;
function updateActive() {
  ticking = false;
  setActive(currentSectionId());
}
function scheduleUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateActive);
}

navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const href = link.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    history.replaceState(null, '', href);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActive(href.slice(1));
  });
});

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);

const initial = location.hash.replace(/^#/, '');
if (initial && document.getElementById(initial)) {
  document.getElementById(initial).scrollIntoView({ block: 'start' });
}
updateActive();
