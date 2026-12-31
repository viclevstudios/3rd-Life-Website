'use strict';

// Lucide glyphs, see assets/lucide-LICENSE.txt
const icons = {
  "left": "<path d=\"m15 18-6-6 6-6\"/>",
  "right": "<path d=\"m9 18 6-6-6-6\"/>",
  "arrow": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>",
  "down": '<path d="m6 9 6 6 6-6"/>',
  "list": '<path d="M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"/>',
  "check": '<path d="M20 6 9 17l-5-5"/>',
  "heart": '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',
  "wildcard": '<g transform="rotate(15 12 12)"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="m12 8 3 4-3 4-3-4z"/></g>',
  "plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>",
  "minus": "<path d=\"M5 12h14\"/>",
  "download": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>",
  "monitor": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>",
  "pad": "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z\"/>"
};
document.querySelectorAll('[data-icon]').forEach(icon => {
  const name = icon.dataset.icon;
  icon.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
});

function setupGuide() {
  // Without JavaScript the links jump to the two visible guides.
  const chooser = document.querySelector('.editions');
  const links = [...chooser.querySelectorAll('a')];
  chooser.setAttribute('role', 'tablist');
  function selectEdition(hash) {
    for (const link of links) {
      const current = link.hash === hash;
      document.querySelector(link.hash).hidden = !current;
      link.setAttribute('aria-selected', String(current));
      link.tabIndex = current ? 0 : -1;
    }
  }
  function activate(link) {
    history.replaceState(null, '', link.hash);
    selectEdition(link.hash);
  }
  function followHash() {
    if (location.hash === '#sprachchat') {
      document.querySelector('#sprachchat').scrollIntoView();
    } else {
      selectEdition(location.hash === '#bedrock' ? '#bedrock' : '#java');
    }
  }
  for (const [index, link] of links.entries()) {
    const panel = document.querySelector(link.hash);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', link.id);
    panel.tabIndex = 0;
    link.setAttribute('role', 'tab');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      activate(link);
    });
    link.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      let next;
      switch (event.key) {
        case 'ArrowRight': next = links[(index + 1) % links.length]; break;
        case 'ArrowLeft': next = links.at(index - 1); break;
        case 'Home': next = links[0]; break;
        case 'End': next = links.at(-1); break;
        case ' ': next = link; break;
        default: return;
      }
      event.preventDefault();
      activate(next);
      next.focus();
    });
  }
  selectEdition('#java');
  followHash();
  window.addEventListener('hashchange', followHash);
}

function setupGallery() {
  const gallery = document.querySelector('.gallery');
  let scene = document.querySelector('.scene');
  const scenes = ['spawn', 'abend', 'wald', 'grenze', 'dorf', 'flug'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let pending;

  async function changeScene(step) {
    current = (current + step + scenes.length) % scenes.length;
    const next = scene.cloneNode(false);
    next.src = 'assets/' + scenes[current] + '.webp';
    pending = next;
    // Keep the current panorama visible until the most recent request is ready.
    try {
      await next.decode();
    } catch {
      return;
    }
    if (pending !== next) return;
    const previous = scene;
    previous.after(next);
    scene = next;
    if (!reducedMotion.matches) {
      await next.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 320, easing: 'ease-out'
      }).finished;
    }
    previous.remove();
  }

  gallery.hidden = false;
  for (const button of gallery.querySelectorAll('button')) {
    button.addEventListener('click', () => changeScene(Number(button.dataset.step)));
  }
}

function setupMedia() {
  const video = document.querySelector('video');
  const map = document.querySelector('#map');
  const viewport = map.querySelector('.viewport');
  const picture = viewport.querySelector('img');
  const controls = map.querySelectorAll('[data-zoom]');
  map.querySelector('.zoom').hidden = false;
  let zoom = 1;

  function setZoom(direction) {
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / picture.clientWidth;
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / picture.clientHeight;
    zoom = direction ? Math.max(1, Math.min(4, zoom + direction * .5)) : 1;
    viewport.classList.toggle('zoomed', zoom > 1);
    picture.style.width = zoom * 100 + '%';
    viewport.scrollLeft = centerX * picture.clientWidth - viewport.clientWidth / 2;
    viewport.scrollTop = centerY * picture.clientHeight - viewport.clientHeight / 2;
    controls[0].disabled = zoom === 1;
    controls[1].textContent = zoom * 100 + ' %';
    controls[2].disabled = zoom === 4;
  }
  controls.forEach(button => button.addEventListener('click', () => setZoom(Number(button.dataset.zoom))));

  // Touch devices use native scrolling. Add click-and-drag panning for mice.
  let drag;
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target !== picture) return;
    viewport.setPointerCapture(event.pointerId);
    drag = { x: event.clientX + viewport.scrollLeft, y: event.clientY + viewport.scrollTop };
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || !viewport.hasPointerCapture(event.pointerId)) return;
    viewport.scrollLeft = drag.x - event.clientX;
    viewport.scrollTop = drag.y - event.clientY;
  });
  viewport.addEventListener('lostpointercapture', () => { drag = null; });

  function showFallback() {
    document.querySelector('#trailer p').hidden = false;
  }
  video.addEventListener('error', showFallback);
  if (video.error) showFallback();
}

if (document.querySelector('.gallery')) setupGallery();
if (document.querySelector('#map')) setupMedia();
if (document.querySelector('.editions')) setupGuide();

// Keep anchor targets clear of the navigation, including when text wraps.
const mainNav = document.querySelector('.main-nav');
const rootStyle = document.documentElement.style;
new ResizeObserver(() => {
  rootStyle.setProperty('--nav-height', mainNav.offsetHeight + 'px');
}).observe(mainNav);

function setupTopics(nav) {
  const button = nav.querySelector('button');
  const list = nav.querySelector('#topic-list');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let current = -1;
  button.hidden = false;

  function close() {
    button.setAttribute('aria-expanded', 'false');
  }
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    if (!open && getComputedStyle(list).position === 'absolute') {
      // On short screens, bring the last topic into view without moving the trigger offscreen.
      const overflow = list.getBoundingClientRect().bottom + 8 - innerHeight;
      if (overflow > 0) window.scrollBy(0, overflow);
    }
  });
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) close();
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) close();
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      close();
      button.focus();
    }
  });

  function trackTopic() {
    const top = mainNav.offsetHeight + (button.offsetHeight ? nav.offsetHeight : 0);
    const edge = top + 60;
    let index = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= edge) index = i;
    }
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      // Short chapters near the end can share the same final scroll position.
      const target = links.findIndex(link => link.hash === location.hash);
      index = target >= index ? target : sections.length - 1;
    }
    if (current === index) return;
    links[current]?.removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    current = index;
  }
  new ResizeObserver(() => {
    rootStyle.setProperty('--topics-height', (button.offsetHeight ? nav.offsetHeight : 0) + 'px');
    trackTopic();
  }).observe(nav);
  window.addEventListener('scroll', trackTopic, {passive: true});
  window.addEventListener('hashchange', trackTopic);
  trackTopic();
}

const topics = document.querySelector('.topics');
if (topics) setupTopics(topics);
