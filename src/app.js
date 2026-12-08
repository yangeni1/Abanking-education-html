const LOAD_STEP = 3;

const toolsList = document.querySelector('#tools-list');
const toolCards = toolsList ? Array.from(toolsList.querySelectorAll('.tools__item')) : [];
const lazyCards = toolCards.filter((item) => item.hasAttribute('data-lazy'));
const searchForm = document.querySelector('#tool-search-form');
const searchInput = document.querySelector('#tool-search');
const loadMoreButton = document.querySelector('#load-more');
const emptyMessage = document.querySelector('#tools-empty');
const categoriesButton = document.querySelector('.nav__categories-button');
const categoryMenu = document.querySelector('#category-menu');
const burgerButton = document.querySelector('.header__burger');
const headerMenu = document.querySelector('#header-menu');

let currentCategory = 'all';
let searchQuery = '';
let visibleLazyCount = 0;

function bindToggleButtons(selector, activeClass) {
    document.querySelectorAll(selector).forEach((button) => {
        button.addEventListener('click', () => {
            button.classList.toggle(activeClass);
        });
    });
}

function matchesFilters(item) {
    const category = item.dataset.category || '';
    const name = (item.querySelector('.card__title')?.textContent || '').toLowerCase();
    const matchesCategory = currentCategory === 'all' || category === currentCategory;

    return matchesCategory && name.includes(searchQuery);
}

function updateCards() {
    let found = 0;

    toolCards.forEach((item) => {
        const isLazy = item.hasAttribute('data-lazy');
        const matches = matchesFilters(item);

        if (matches) found += 1;

        if (!matches) {
            item.hidden = true;
            return;
        }

        if (isLazy && searchQuery === '' && currentCategory === 'all') {
            const lazyIndex = lazyCards.indexOf(item);
            item.hidden = lazyIndex >= visibleLazyCount;
        } else {
            item.hidden = false;
        }
    });

    if (emptyMessage) emptyMessage.hidden = found > 0;

    if (loadMoreButton) {
        const hasHiddenLazy = lazyCards.some((item) => !item.hidden);
        loadMoreButton.hidden = searchQuery !== '' || currentCategory !== 'all' || !hasHiddenLazy;
    }
}

function closeCategories() {
    if (!categoryMenu || !categoriesButton) return;
    categoryMenu.hidden = true;
    categoriesButton.setAttribute('aria-expanded', 'false');
}

bindToggleButtons('.card__action_like', 'card__action_active');
bindToggleButtons('.card__action_save', 'card__action_saved');

if (categoriesButton && categoryMenu) {
    categoriesButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const willOpen = categoryMenu.hidden;
        categoryMenu.hidden = !willOpen;
        categoriesButton.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (event) => {
        if (!categoryMenu.contains(event.target)) closeCategories();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeCategories();
    });

    categoryMenu.querySelectorAll('[data-category]').forEach((link) => {
        link.addEventListener('click', () => {
            currentCategory = link.dataset.category;
            searchQuery = '';
            if (searchInput) searchInput.value = '';
            updateCards();
            closeCategories();
        });
    });
}

if (searchForm) {
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        searchQuery = (searchInput?.value || '').trim().toLowerCase();
        updateCards();
        document.querySelector('#tools')?.scrollIntoView({ behavior: 'smooth' });
    });
}

if (searchInput) {
    searchInput.addEventListener('input', () => {
        if (searchInput.value.trim() === '' && searchQuery !== '') {
            searchQuery = '';
            updateCards();
        }
    });
}

if (loadMoreButton) {
    loadMoreButton.addEventListener('click', () => {
        visibleLazyCount = Math.min(visibleLazyCount + LOAD_STEP, lazyCards.length);
        updateCards();
    });
}

if (burgerButton && headerMenu) {
    burgerButton.addEventListener('click', () => {
        const willOpen = !headerMenu.classList.contains('header__nav_open');
        headerMenu.classList.toggle('header__nav_open', willOpen);
        burgerButton.setAttribute('aria-expanded', String(willOpen));
    });
}

updateCards();
