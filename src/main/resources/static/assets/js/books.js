(async () => {

    const grid = document.querySelector('#book-grid');
    const homeGrid = document.querySelector('#home-book-grid');
    const fresh = document.querySelector('#home-fresh-listings');

    if (!grid && !homeGrid) return;

    const search = document.querySelector('[data-book-search]');
    const category = document.querySelector('[data-category-filter]');
    const condition = document.querySelector('[data-condition-filter]');
    const count = document.querySelector('[data-results-count]');
    const empty = document.querySelector('[data-empty-state]');

    const params = new URLSearchParams(location.search);

    const normalize = v =>
        String(v ?? '').trim().toLowerCase();

    const slug = v =>
        normalize(v).replace(/\s+/g, '-');

    const books = [];

    function element(tag, cls, value) {

        const node = document.createElement(tag);

        if (cls) node.className = cls;

        if (value !== undefined) {
            node.textContent = value;
        }

        return node;
    }

    // Default book image

    const placeholder = 'data:image/svg+xml,' +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">' +
            '<rect width="300" height="400" fill="#e8eef7"/>' +
            '<rect x="75" y="90" width="150" height="190" rx="8" fill="#2563eb"/>' +
            '<path d="M100 125h100M100 150h100" stroke="white" stroke-width="5"/>' +
            '<text x="150" y="325" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#334155">No book photo</text>' +
            '</svg>'
        );

    // Display actual uploaded image

    function bookImage(book) {

        const img = element('img');

        const url = String(book.imageUrl || '');

        const valid =
            /^\/uploads\/books\/[a-f0-9-]{36}\.(jpg|png)$/i.test(url);

        img.alt = valid
            ? 'Cover of ' + book.title
            : 'No book photo';

        img.loading = 'lazy';

        img.addEventListener('error', () => {

            img.src = placeholder;
            img.alt = 'No book photo';

        }, { once: true });

        img.src = valid ? url : placeholder;

        return img;
    }

    // Create book card

    function card(book) {

        const article = element('article', 'book-card');

        article.dataset.bookCard = '';

        const cover = element('div', 'book-cover');

        cover.append(bookImage(book));

        const body = element('div', 'book-body');

        const meta = element('div', 'book-meta');

        meta.append(

            element('span', 'pill', book.category),

            element(
                'span',
                'pill ' +
                (['good', 'like-new'].includes(
                    slug(book.bookCondition)
                ) ? 'pill-green' : 'pill-yellow'),

                book.bookCondition
            )
        );

        const button = element(
            'button',
            'btn btn-primary',
            'Contact Seller'
        );

        button.type = 'button';

        button.addEventListener('click', () => {

            alert('Seller contact is not connected yet.');

        });

        body.append(

            element('h3', '', book.title),

            meta,

            element(
                'p',
                'price',
                'Rs. ' + Number(book.price).toFixed(2)
            ),

            element(
                'p',
                'muted',
                'Author: ' + (book.author || 'Not specified')
            ),

            element(
                'p',
                'muted',
                book.description || ''
            ),

            element(
                'p',
                'muted',
                'Seller: ' + (book.sellerName || 'Not specified')
            ),

            element(
                'p',
                'muted',
                'Pickup: ' + (book.location || 'Not specified')
            ),

            button
        );

        article.append(cover, body);

        return article;
    }

    // Load latest books on homepage

    async function loadHome() {

        try {

            const response = await fetch(
                '/api/books?page=0&size=3',
                {
                    cache: 'no-store',
                    credentials: 'same-origin'
                }
            );

            if (!response.ok || response.redirected) {

                throw new Error('HTTP ' + response.status);
            }

            const data = await response.json();

            if (!Array.isArray(data.content)) {

                throw new Error('Unexpected API response');
            }

            const latest = data.content.slice(0, 3);

            homeGrid.replaceChildren(
                ...latest.map(card)
            );

            // Fresh listings section

            if (fresh) {

                fresh.replaceChildren(

                    ...latest.map(book => {

                        const item = element(
                            'div',
                            'mini-listing'
                        );

                        const details = element('div');

                        details.append(

                            element('strong', '', book.title),

                            element('span', '', book.category)
                        );

                        item.append(

                            bookImage(book),

                            details,

                            element(
                                'span',
                                'price',
                                'Rs. ' +
                                Number(book.price).toFixed(2)
                            )
                        );

                        return item;
                    })
                );
            }

            if (!latest.length) {

                homeGrid.append(
                    element('p', 'muted', 'No books listed yet.')
                );

                if (fresh) {

                    fresh.append(
                        element('p', 'muted', 'No books listed yet.')
                    );
                }
            }

        } catch (error) {

            console.error('BookSwap homepage:', error);

            homeGrid.replaceChildren(

                element(
                    'p',
                    'muted',
                    'Unable to load listings. Please refresh.'
                )
            );

            if (fresh) {

                fresh.replaceChildren(

                    element(
                        'p',
                        'muted',
                        'Unable to load listings.'
                    )
                );
            }
        }
    }

    // Search and filter books

    function render() {

        const q = normalize(search.value);

        const matches = books.filter(b =>

            (!q || [

                b.title,
                b.author,
                b.category

            ].some(v => normalize(v).includes(q)))

            &&

            (!category.value ||
                slug(b.category) === category.value)

            &&

            (!condition.value ||
                slug(b.bookCondition) === condition.value)
        );

        grid.replaceChildren(...matches.map(card));

        count.textContent =
            `${matches.length} listing${matches.length === 1 ? '' : 's'} found`;

        empty.textContent =
            'No books match those filters. Try a different subject or condition.';

        empty.classList.toggle(
            'show',
            matches.length === 0
        );
    }

    // Detect homepage

    if (homeGrid) {

        await loadHome();

        return;
    }

    // Load marketplace books

    count.textContent = 'Loading listings...';

    empty.classList.remove('show');

    try {

        let page = 0;

        while (true) {

            const response = await fetch(

                `/api/books?page=${page}&size=50`,

                {
                    cache: 'no-store',
                    credentials: 'same-origin'
                }
            );

            if (!response.ok || response.redirected) {

                throw new Error('HTTP ' + response.status);
            }

            const data = await response.json();

            if (!Array.isArray(data.content)) {

                throw new Error('Unexpected API response');
            }

            books.push(...data.content);

            if (
                data.last ||
                data.content.length === 0 ||
                page + 1 >= data.totalPages
            ) {
                break;
            }

            page++;
        }

        // Dynamic category options

        for (const b of books) {

            const value = slug(b.category);

            if (
                value &&
                !Array.from(category.options)
                    .some(o => o.value === value)
            ) {

                category.add(
                    new Option(b.category, value)
                );
            }
        }

        category.value = slug(params.get('category'));

        if (category.selectedIndex < 0) {

            category.value = '';
        }

        search.value = params.get('search') || '';

        [search, category, condition].forEach(control => {

            control.addEventListener('input', render);

            control.addEventListener('change', render);

        });

        render();

    } catch (error) {

        console.error('BookSwap marketplace:', error);

        count.textContent = 'Unable to load listings';

        empty.textContent =
            'Could not load books. Please refresh and try again.';

        empty.classList.add('show');
    }

})();