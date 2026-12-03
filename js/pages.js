(() => {
'use strict';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
const markers = [...document.querySelectorAll('.map-marker')];
const filters = [...document.querySelectorAll('.legend-filter')];
const descriptions = {
    garden: ['Garden', 'Find a quieter green corner to enjoy the park.'],
    restaurant: ['Restaurant', 'Explore places to eat around the park. Check opening times with the venue.'],
    greenspace: ['Greenspace', 'An open green area for a relaxed lakeside break.'],
    pond: ['Pond', 'Enjoy the view and stay on the designated paths beside the water.'],
    playground: ['Playground', 'A place for play. Children should be accompanied by an adult.'],
    statue: ['Sculpture', 'Discover art and sculptural details along your walk.'],
    toilet: ['Toilet', 'A facilities marker on this illustrated park guide.'],
    access: ['Access', 'A suggested entry point on this schematic guide.'],
    bench: ['Bench', 'Take a seat and enjoy a slower moment at Houhu.'],
    sports: ['Sports', 'Explore the park’s outdoor recreation spaces.']
};
const detail = document.querySelector('#map-detail');
function setDetail(kind) {
    if (!detail) return;
    detail.querySelector('h2').textContent = descriptions[kind][0];
    detail.querySelector('p').textContent = descriptions[kind][1];
}
function filterMap(kind) {
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === kind)));
    markers.forEach(m => {
        m.classList.toggle('is-dim', !!kind && m.dataset.kind !== kind);
        m.classList.remove('is-selected');
    });
    if (kind) setDetail(kind);
    else if (detail) {
        detail.querySelector('h2').textContent = 'Click an icon to explore';
        detail.querySelector('p').textContent = 'Select a map icon or a category on the right.';
    }
}
filters.forEach(b => b.addEventListener('click', () => filterMap(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.filter)));
markers.forEach(marker => {
    const select = () => { filterMap(marker.dataset.kind); marker.classList.add('is-selected'); };
    marker.addEventListener('click', select);
    marker.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); }
    });
});
document.querySelector('#show-all')?.addEventListener('click', () => filterMap(null));
let zoom = 1;
document.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    zoom = b.dataset.zoom === '0' ? 1 : Math.max(1, Math.min(2, zoom + Number(b.dataset.zoom) * 0.25));
    const map = document.querySelector('.map-viewport > svg');
    if (map) map.style.width = (zoom * 100) + '%';
}));
const names = ["Autumn on the lawn","Parklife · Chill Out","Spring in your pocket","Growing together","Lakeside creative market","Open M Art Fair","NICEPARK art market","Nature & Spirit","Recycled craft","A good day outside","Flowers arrive early","Resea · Art exhibition","Forest, breeze and water","In the storm","City of Gastronomy"];
const files = ["13af22fe2b23b569a9b36ff65fd881ca 1.webp","f6eda638749c81731e3440fab09287d6 1.webp","9dd00f86e8e678f038992abfcc8c9b47 1.webp","54711ba09a53b1b2ee7235ca01c5c19d 1.webp","9c1ede89ba7853df9ca86e9d5b097a20 1.webp","8eea778062f74641e5d20d1ac39cd357 1.webp","733f333d1803f14840bae91e3802032c 1.webp","8880a482a463d579b60e34f4ea5fbe26 1.webp","40542782432d805a850e777f6a1c6cc9 1.webp","987c51ddd04a68b39f449f332dcfe26f 2.webp","781132d02066f5db6e10a21cb3879523 1.webp","45f8aed688ae82c57734d4c338792341 1.webp","91bfd573f5952080f7f5223b8c9ddfd9 1.webp","b33f2ee1ba7b044068fab37aff1c9485 1.webp","65aa12ce5b68a9a865b3f1e9937bafea 1.webp"];
const heroCards = [...document.querySelectorAll('.hero-card')];
let active = 4, hoverLockUntil = 0;
const title = document.querySelector('#featured-title');
function selectPoster(index) {
    if (!heroCards.length) return;
    active = (index + heroCards.length) % heroCards.length;
    heroCards.forEach((card, i) => {
        let offset = i - active;
        if (offset > 4) offset -= heroCards.length;
        if (offset < -4) offset += heroCards.length;
        card.style.setProperty('--offset', offset);
        card.classList.toggle('is-active', i === active);
        card.setAttribute('aria-pressed', String(i === active));
    });
    document.querySelector('#poster-count').textContent = (active + 1) + ' / ' + heroCards.length;
    if (title) title.textContent = active === 4 ? 'Visiting the exhibition at Houhu' : names[Number(heroCards[active].dataset.poster)];
}
selectPoster(active);
heroCards.forEach((card, i) => {
    card.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || performance.now() < hoverLockUntil || i === active) return;
        hoverLockUntil = performance.now() + 700;
        selectPoster(i);
    });
    card.addEventListener('focus', () => selectPoster(i));
});
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    hoverLockUntil = performance.now() + 700;
    selectPoster(active + Number(b.dataset.step));
}));
const stage = document.querySelector('.poster-stage');
stage?.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault(); selectPoster(active + (e.key === 'ArrowRight' ? 1 : -1));
    }
});
let swipeX = null;
stage?.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') swipeX = e.clientX; });
stage?.addEventListener('pointerup', e => {
    if (swipeX !== null && Math.abs(e.clientX - swipeX) > 40) selectPoster(active + (e.clientX < swipeX ? 1 : -1));
    swipeX = null;
});
stage?.addEventListener('pointercancel', () => { swipeX = null; });
const posterDialog = document.querySelector('#poster-dialog');
document.querySelectorAll('[data-poster]').forEach(card => card.addEventListener('click', () => {
    const index = Number(card.dataset.poster);
    if (card.classList.contains('hero-card') && !card.classList.contains('is-active')) {
        selectPoster(heroCards.indexOf(card)); return;
    }
    if (!posterDialog) return;
    const image = document.querySelector('#dialog-poster');
    image.src = 'images/' + files[index]; image.alt = names[index];
    document.querySelector('#dialog-title').textContent = names[index];
    if (!posterDialog.open) posterDialog.showModal();
}));
document.querySelector('#application-open')?.addEventListener('click', () => document.querySelector('#application-dialog').showModal());
document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }});
});
})();
