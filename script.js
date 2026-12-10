const menuToggle = document.querySelector('#menuToggle');
const navigation = document.querySelector('#headerNav');
const mobileLayout = matchMedia('(max-width: 768px)');
const about = document.querySelector('#learnMore');
const catalog = document.querySelector('#container-product');
const catalogLayout = document.querySelector('.catalog-layout');
const catalogLayoutButtons = catalogLayout.querySelectorAll('button');
const singleColumnViewport = matchMedia('(max-width: 600px)');

function updateCatalogLayout() {
    const columns = catalog.dataset.columns ?? (singleColumnViewport.matches ? '1' : '2');
    catalogLayoutButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.columns === columns));
    });
}

catalogLayoutButtons.forEach((button) => {
    button.addEventListener('click', () => {
        catalog.dataset.columns = button.dataset.columns;
        updateCatalogLayout();
    });
});
singleColumnViewport.addEventListener('change', updateCatalogLayout);
updateCatalogLayout();
catalogLayout.hidden = false;

function setMenu(open, returnFocus = false) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    if (returnFocus) menuToggle.focus();
}

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});
mobileLayout.addEventListener('change', () => setMenu(false));

navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobileLayout.matches) return;

    setMenu(false);
    document.querySelector(link.hash)?.focus({ preventScroll: true });
});

document.addEventListener('click', (event) => {
    if (!menuToggle.contains(event.target) && !navigation.contains(event.target)) {
        setMenu(false);
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
    }
});

document.querySelectorAll('[data-open-about]').forEach((button) => {
    button.addEventListener('click', () => {
        setMenu(false, mobileLayout.matches && navigation.contains(button));
        about.showModal();
    });
});

about.addEventListener('click', (event) => {
    if (event.target === about) about.close();
});

const slider = document.querySelector('#sliderViewport');
const slides = Array.from(document.querySelector('#sliderTrack').children);
const previous = document.querySelector('#sliderPrev');
const next = document.querySelector('#sliderNext');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const edgeTolerance = 2;

function updateSliderControls() {
    const maxScroll = slider.scrollWidth - slider.clientWidth;
    previous.setAttribute('aria-disabled', String(slider.scrollLeft <= edgeTolerance));
    next.setAttribute('aria-disabled', String(slider.scrollLeft >= maxScroll - edgeTolerance));
}

function moveSlide(direction, button) {
    if (button.getAttribute('aria-disabled') === 'true') return;

    const maxScroll = slider.scrollWidth - slider.clientWidth;
    const firstLeft = slides[0].getBoundingClientRect().left;
    const stops = slides.map((slide) => Math.min(maxScroll, slide.getBoundingClientRect().left - firstLeft));
    const position = slider.scrollLeft;

    const destination = direction > 0
        ? stops.find((stop) => stop > position + edgeTolerance)
        : stops.findLast((stop) => stop < position - edgeTolerance);

    slider.scrollTo({
        left: destination ?? (direction > 0 ? maxScroll : 0),
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
}

previous.addEventListener('click', () => moveSlide(-1, previous));
next.addEventListener('click', () => moveSlide(1, next));
slider.addEventListener('scroll', updateSliderControls, { passive: true });
new ResizeObserver(updateSliderControls).observe(slider);
updateSliderControls();
previous.parentElement.hidden = false;

const header = document.querySelector('.header');
function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 50);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
