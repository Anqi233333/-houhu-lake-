(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && 'IntersectionObserver' in window) {
        const targets = document.querySelectorAll('.about-text, .about-image, .events-left, .events-grid, .large-image-section, .gallery-item, .bottom-text-left, .bottom-text-right, .review-card');
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });
        targets.forEach((element, index) => {
            element.setAttribute('data-home-reveal', '');
            element.style.setProperty('--reveal-delay', `${index % 2 * 60}ms`);
            observer.observe(element);
        });
        document.documentElement.classList.add('home-motion-enabled');
        // Focused links or controls must never remain hidden before scrolling.
        document.addEventListener('focusin', event => {
            const element = event.target.closest('[data-home-reveal]');
            if (element) { element.classList.add('is-revealed'); observer.unobserve(element); }
        });
    }
    const header = document.querySelector('body > header');
    if (!header) return;
    let pending = false;
    let previous;
    const update = () => {
        const scrolled = window.scrollY > 12;
        if (scrolled !== previous) header.classList.toggle('is-scrolled', scrolled);
        previous = scrolled;
        pending = false;
    };
    update();
    window.addEventListener('scroll', () => {
        if (!pending) { pending = true; requestAnimationFrame(update); }
    }, { passive: true });
})();
