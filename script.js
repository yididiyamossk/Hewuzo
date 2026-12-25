document.addEventListener('DOMContentLoaded', () => {
    // Mobile nav toggle
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('nav');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('is-open');
        });
    }

    // Scroll reveal
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // Home page: search box sends the query to the books page
    const homeSearchForm = document.getElementById('home-search-form');
    if (homeSearchForm) {
        homeSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const value = document.getElementById('home-search-input').value.trim();
            const url = value ? `books.html?q=${encodeURIComponent(value)}` : 'books.html';
            window.location.href = url;
        });
    }

    // Books page: live filter
    const bookInput = document.getElementById('book-search-input');
    const bookCards = document.querySelectorAll('.book-card');
    const bookCount = document.getElementById('book-count');
    const noResults = document.getElementById('no-results');

    function filterBooks(term) {
        const q = term.trim().toLowerCase();
        let visible = 0;
        bookCards.forEach((card) => {
            const haystack = card.dataset.search || '';
            const match = haystack.includes(q);
            card.classList.toggle('is-hidden', !match);
            if (match) visible += 1;
        });
        if (bookCount) bookCount.textContent = visible;
        if (noResults) noResults.classList.toggle('is-visible', visible === 0);
    }

    if (bookInput) {
        filterBooks(bookInput.value || '');
        bookInput.addEventListener('input', () => filterBooks(bookInput.value));

        const params = new URLSearchParams(window.location.search);
        const q = params.get('q');
        if (q) {
            bookInput.value = q;
            filterBooks(q);
        }
    }

    // ===== Lucky draw (እድለኛ ምረጥልኝ) =====
    const pool = Array.from(bookCards).map((card) => ({
        card,
        title: card.querySelector('h3')?.textContent.trim() || '',
        author: card.querySelector('.byline')?.textContent.trim() || '',
        cover: card.querySelector('.book-cover img')?.getAttribute('src') || '',
    }));

    const backdrop = document.getElementById('lucky-backdrop');
    const luckyCoverWrap = document.getElementById('lucky-cover-wrap');
    const luckyCoverImg = document.getElementById('lucky-cover-img');
    const luckyTitle = document.getElementById('lucky-title');
    const luckyAuthor = document.getElementById('lucky-author');
    const luckyGoBtn = document.getElementById('lucky-go');
    const luckyAgainBtn = document.getElementById('lucky-again');
    const luckyCloseBtn = document.getElementById('lucky-close');
    const surpriseButtons = document.querySelectorAll('[data-lucky-trigger]');

    let currentPick = null;

    function runLuckyDraw() {
        if (!pool.length || !backdrop) return;

        backdrop.classList.add('is-open');
        luckyCoverWrap.classList.add('is-spinning');
        luckyTitle.textContent = 'እየመረጠ ነው...';
        luckyAuthor.textContent = '';
        if (luckyGoBtn) luckyGoBtn.classList.add('is-hidden-btn');

        let ticks = 0;
        const maxTicks = 16 + Math.floor(Math.random() * 6);

        const interval = setInterval(() => {
            const random = pool[Math.floor(Math.random() * pool.length)];
            luckyCoverImg.src = random.cover;
            ticks += 1;

            if (ticks >= maxTicks) {
                clearInterval(interval);
                currentPick = pool[Math.floor(Math.random() * pool.length)];
                luckyCoverImg.src = currentPick.cover;
                luckyCoverWrap.classList.remove('is-spinning');
                luckyTitle.textContent = currentPick.title;
                luckyAuthor.textContent = currentPick.author;
                if (luckyGoBtn) luckyGoBtn.classList.remove('is-hidden-btn');

                bookCards.forEach((c) => c.classList.remove('is-picked'));
            }
        }, 90);
    }

    function closeLucky() {
        if (backdrop) backdrop.classList.remove('is-open');
    }

    surpriseButtons.forEach((btn) => btn.addEventListener('click', runLuckyDraw));

    if (luckyAgainBtn) luckyAgainBtn.addEventListener('click', runLuckyDraw);
    if (luckyCloseBtn) luckyCloseBtn.addEventListener('click', closeLucky);
    if (backdrop) {
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeLucky();
        });
    }
    if (luckyGoBtn) {
        luckyGoBtn.addEventListener('click', () => {
            if (!currentPick) return;
            closeLucky();
            if (bookInput) {
                bookInput.value = '';
                filterBooks('');
            }
            currentPick.card.classList.add('is-picked');
            currentPick.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const details = currentPick.card.querySelector('details');
            if (details) details.open = true;
        });
    }

    // Auto-run the lucky draw if arriving from the homepage's lucky button
    const params = new URLSearchParams(window.location.search);
    if (params.get('lucky') === '1' && backdrop) {
        runLuckyDraw();
    }
});
