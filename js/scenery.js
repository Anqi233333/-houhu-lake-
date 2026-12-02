(() => {
    const cards = [...document.querySelectorAll('.overlap-img')];
    let order = [...cards];
    let movingUntil = 0;
    const render = () => order.forEach((card, rank) => {
        card.dataset.depth = String(rank);
        card.style.zIndex = String(rank + 1);
    });
    const bringForward = (card) => {
        if (order[2] === card || performance.now() < movingUntil) return;
        order = order.filter(item => item !== card).concat(card);
        movingUntil = performance.now() + 650;
        render();
    };
    cards.forEach((card, index) => {
        card.tabIndex = 0;
        card.setAttribute('aria-label', `查看风景图片 ${index + 1}`);
        card.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') bringForward(card);
        });
        card.addEventListener('focus', () => bringForward(card));
        card.addEventListener('click', () => bringForward(card));
    });
    render();
})();
