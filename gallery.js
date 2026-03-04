(() => {
    'use strict';

    const gallery = document.getElementById('gallery');
    const allItems = Array.from(document.querySelectorAll('.gallery-item'));
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('emptyState');

    const lightbox = document.getElementById('lightbox');
    const lbImage = document.getElementById('lbImage');
    const lbTitle = document.getElementById('lbTitle');
    const lbDesc = document.getElementById('lbDesc');
    const lbCounter = document.getElementById('lbCounter');
    const lbClose = document.getElementById('lbClose');
    const lbPrev = document.getElementById('lbPrev');
    const lbNext = document.getElementById('lbNext');
    const lbBackdrop = document.getElementById('lbBackdrop');
    const lbFilterBtns = document.querySelectorAll('.lb-filter-btn');

    let activeFilter = 'all';
    let visibleItems = [...allItems];
    let currentIndex = 0;
    let activeImgFilter = 'none';
    let isAnimating = false;

    function applyFilter(filter) {
        activeFilter = filter;

        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        let delay = 0;
        allItems.forEach(item => {
            const match = filter === 'all' || item.dataset.category === filter;
            if (match) {
                item.classList.remove('hidden');
                item.style.animationDelay = `${delay}s`;
                item.style.animation = 'none';
                void item.offsetHeight;
                item.style.animation = '';
                delay += 0.04;
            } else {
                item.classList.add('hidden');
            }
        });

        visibleItems = allItems.filter(item => !item.classList.contains('hidden'));

        emptyState.classList.toggle('visible', visibleItems.length === 0);
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    function openLightbox(clickedItem) {
        currentIndex = visibleItems.indexOf(clickedItem);
        if (currentIndex === -1) return;

        loadImage(currentIndex, null);
        lightbox.removeAttribute('hidden');
        lightbox.classList.add('lb-open');
        document.body.style.overflow = 'hidden';

        setImageFilter('none');
    }

    function loadImage(index, direction) {
        const item = visibleItems[index];
        const src = item.dataset.src;
        const title = item.dataset.title;
        const desc = item.dataset.desc;

        if (direction !== null) {
            lbImage.classList.remove('slide-in-right', 'slide-in-left');
            void lbImage.offsetHeight; 
            lbImage.classList.add(direction === 1 ? 'slide-in-right' : 'slide-in-left');
        }

        lbImage.src = src;
        lbImage.alt = title;
        lbTitle.textContent = title;
        lbDesc.textContent = desc;
        lbCounter.textContent = `${index + 1} / ${visibleItems.length}`;

        lbImage.setAttribute('data-filter', activeImgFilter);
    }

    function navigate(direction) {
        if (isAnimating) return;
        isAnimating = true;

        currentIndex = (currentIndex + direction + visibleItems.length) % visibleItems.length;
        loadImage(currentIndex, direction);

        setTimeout(() => { isAnimating = false; }, 350);
    }

    lbPrev.addEventListener('click', () => navigate(-1));
    lbNext.addEventListener('click', () => navigate(1));

    function closeLightbox() {
        lightbox.setAttribute('hidden', '');
        lightbox.classList.remove('lb-open');
        document.body.style.overflow = '';
        lbImage.src = ''; // free memory
    }

    lbClose.addEventListener('click', closeLightbox);
    lbBackdrop.addEventListener('click', closeLightbox);

    function setImageFilter(filterVal) {
        activeImgFilter = filterVal;
        lbImage.setAttribute('data-filter', filterVal);

        lbFilterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lbfilter === filterVal);
        });
    }

    lbFilterBtns.forEach(btn => {
        btn.addEventListener('click', () => setImageFilter(btn.dataset.lbfilter));
    });

    allItems.forEach(item => {
        item.addEventListener('click', () => openLightbox(item));

        const zoomBtn = item.querySelector('.zoom-btn');
        if (zoomBtn) {
            zoomBtn.addEventListener('click', e => {
                e.stopPropagation(); 
            });
        }
    });

    document.addEventListener('keydown', e => {
        if (lightbox.hasAttribute('hidden')) return;

        switch (e.key) {
            case 'ArrowRight': navigate(1); break;
            case 'ArrowLeft': navigate(-1); break;
            case 'Escape': closeLightbox(); break;
        }
    });

    let touchStartX = 0;
    let touchStartY = 0;

    lightbox.addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    lightbox.addEventListener('touchend', e => {
        if (lightbox.hasAttribute('hidden')) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
            navigate(dx < 0 ? 1 : -1);
        }
    }, { passive: true });

    applyFilter('all');

})();
