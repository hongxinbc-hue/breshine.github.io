(function () {
    'use strict';

    var products = [];
    var activeCategory = 'ALL PRODUCTS';
    var grid = document.getElementById('em_load');
    var bar = document.querySelector('.br-catalog-bar');
    var filter = document.getElementById('filter');
    var displayLimit = 9;
    var activePage = 1;
    var pager = document.getElementById('br-catalog-pager');
    var prevPage = document.getElementById('br-catalog-previous');
    var nextPage = document.getElementById('br-catalog-next');
    var pageStatus = document.getElementById('br-catalog-page');
    var activeQuery = (new URLSearchParams(window.location.search).get('q') || '').trim().slice(0, 100);
    var searchStatus = document.getElementById('br-search-status');
    if (!grid || !bar || !filter || !pager) return;

    function alignPager() {
        var first = grid.firstElementChild;
        var gridStyle = getComputedStyle(grid);
        var paddingLeft = 0;
        var paddingRight = 0;
        var outer = bar.getBoundingClientRect();
        if (first && first.classList.contains('product-card')) {
            var firstBounds = first.getBoundingClientRect();
            var top = firstBounds.top;
            var right = firstBounds.right;
            Array.from(grid.children).forEach(function (card) {
                var rect = card.getBoundingClientRect();
                if (Math.abs(rect.top - top) < 2) right = Math.max(right, rect.right);
            });
            paddingLeft = Math.max(0, firstBounds.left - outer.left);
            if (!pager.hidden) paddingRight = Math.max(0, outer.right - right);
        } else if (gridStyle.justifyContent === 'center') {
            var columns = gridStyle.gridTemplateColumns.trim().split(/\s+/).map(parseFloat);
            var trackWidth = columns.reduce(function (sum, n) { return sum + n; }, 0) +
                Math.max(0, columns.length - 1) * (parseFloat(gridStyle.columnGap) || 0);
            var bounds = grid.getBoundingClientRect();
            if (Number.isFinite(trackWidth)) paddingLeft = Math.max(0, bounds.left + (bounds.width - trackWidth) / 2 - outer.left);
        }
        function inset(name, value) {
            var px = Math.ceil(value * 64) / 64 + 'px';
            if (bar.style.getPropertyValue(name) !== px) bar.style.setProperty(name, px);
        }
        inset('--br-grid-left-inset', paddingLeft);
        inset('--br-grid-right-inset', paddingRight);
    }
    window.addEventListener('resize', alignPager);
    if (window.ResizeObserver) {
        var observer = new ResizeObserver(alignPager);
        observer.observe(grid);
        observer.observe(bar);
    }
    function normalizeSearch(value) { return (value || '').toLowerCase().normalize('NFKC').replace(/[^a-z0-9]+/g, ' ').trim(); }

    function parseCsv(text) {
        var rows = [];
        var row = [];
        var cell = '';
        var quoted = false;

        for (var i = 0; i < text.length; i += 1) {
            var char = text[i];
            if (char === '"') {
                if (quoted && text[i + 1] === '"') {
                    cell += '"';
                    i += 1;
                } else {
                    quoted = !quoted;
                }
            } else if (char === ',' && !quoted) {
                row.push(cell);
                cell = '';
            } else if ((char === '\n' || char === '\r') && !quoted) {
                if (char === '\r' && text[i + 1] === '\n') i += 1;
                row.push(cell);
                if (row.some(function (value) { return value !== ''; })) rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += char;
            }
        }
        if (cell || row.length) {
            row.push(cell);
            rows.push(row);
        }

        var headerAliases = {
            '产品编号': 'id',
            '类目': 'category',
            '新品': 'is_new',
            '产品名称': 'name',
            '产品型号': 'model',
            '基本产品参数': 'specs',
            '图片路径': 'image',
            '图片说明': 'alt',
            '详情页': 'detail',
            '排序': 'sort_order',
            '展示': 'enabled'
        };
        var headers = rows.shift().map(function (header) {
            var cleanHeader = header.trim();
            return headerAliases[cleanHeader] || cleanHeader;
        });
        return rows.map(function (values) {
            var item = {};
            headers.forEach(function (header, index) { item[header] = (values[index] || '').trim(); });
            return item;
        });
    }

    function escapeHtml(value) {
        return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function escapeAttr(value) {
        return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function filteredProducts() {
        return products.filter(function (product) {
            if (!product.id || !product.image) return false;
            if (product.enabled && product.enabled !== '1') return false;
            if (activeQuery) {
                var raw = [product.id, product.model, product.name, product.specs, product.category].join(' ');
                var words = normalizeSearch(activeQuery).split(' ').filter(Boolean);
                var hay = normalizeSearch(raw);
                var compact = hay.replace(/ /g, '');
                return words.length > 0 && (compact.indexOf(words.join('')) !== -1 || words.every(function (word) { return hay.indexOf(word) !== -1; }));
            }
            if (activeCategory === 'ALL PRODUCTS') return true;
            if (activeCategory === 'NEW RELEASE') return product.is_new === '1';
            return product.category === activeCategory;
        });
    }

    function buildCategoryTabs() {
        var categories = ['CAMPING LIGHT', 'NIGHT LIGHT', 'CEILING LIGHT', 'LED LIGHT SOURCE', 'LED FLASH'];
        products.forEach(function (product) {
            if (!product.id || !product.image || !product.category) return;
            if (product.enabled && product.enabled !== '1') return;
            if (categories.indexOf(product.category) === -1) categories.push(product.category);
        });

        var hasNewProducts = products.some(function (p) { return p.id && p.image && p.is_new === '1' && (!p.enabled || p.enabled === '1'); });
        var requested = new URLSearchParams(window.location.search).get('category');
        var categoryBySlug = {'camping-light': 'CAMPING LIGHT', 'night-lamp': 'NIGHT LIGHT',
            'ceiling-lamp': 'CEILING LIGHT', 'led-light-source': 'LED LIGHT SOURCE', 'led-flash': 'LED FLASH'};
        var selectedCategory = categoryBySlug[requested] || '';
        activeCategory = activeQuery ? 'ALL PRODUCTS' : (categories.indexOf(selectedCategory) >= 0 ? selectedCategory : (hasNewProducts ? 'NEW RELEASE' : 'ALL PRODUCTS'));

        filter.replaceChildren();
        var tabNames = (hasNewProducts ? ['NEW RELEASE'] : []).concat(categories);
        tabNames.forEach(function (category) {
            var tab = document.createElement('li');
            tab.textContent = category === 'CEILING LIGHT' ? 'CEILING LAMP' : category === 'NIGHT LIGHT' ? 'NIGHT LAMP' : category === 'LED LIGHT SOURCE' ? 'LED SOURCE' : category;
            tab.dataset.category = category;
            tab.tabIndex = 0;
            tab.setAttribute('role', 'button');
            tab.setAttribute('aria-pressed', category === activeCategory ? 'true' : 'false');
            tab.classList.toggle('current_menu_item', category === activeCategory);
            filter.appendChild(tab);
        });
    }

    function productMarkup(product) {
        var image = '/' + escapeAttr(product.image.replace(/^[/]+/, ''));
        var alt = escapeAttr(product.alt || product.model || product.name || product.id);
        var rawModel = product.model || product.id;
        var model = escapeHtml(rawModel);
        var detail = /^products\/brn-s04[1-7]\/$/i.test(product.detail || '') ? '/' + escapeAttr(product.detail) :
            /^(RH38MINI|RHG3|RHE3S|RHC3PRO|BRN203|BRN102|BRN609|BRN607|BRC401)$/i.test(rawModel) ? '/products/' + rawModel.toLowerCase() + '.html' : '';
        return '<div class="col-lg-4 col-md-6 col-xs-12 col-sm-12 witr_all_mb_30 product-card">' +
            '<div class="single_protfolio"><button type="button" class="br-catalog-card" aria-haspopup="dialog" aria-label="Enlarge ' + escapeAttr(rawModel) + ' photo">' +
            '<img src="' + image + '" alt="' + alt + '" loading="lazy">' +
            '<span class="br-card-brand" aria-hidden="true"><img src="/assets/images/logo2.png" alt="" width="500" height="100"></span></button>' +
            (detail ? '<a class="br-card-model" href="' + detail + '" aria-label="View ' + escapeAttr(rawModel) + ' details">' + model + '</a>' :
            '<span class="br-card-model br-model-unlinked">' + model + '</span>') + '</div></div>';
    }

    function render() {
        var matches = filteredProducts();
        var totalPages = Math.max(1, Math.ceil(matches.length / displayLimit));
        activePage = Math.min(Math.max(1, activePage), totalPages);
        var start = (activePage - 1) * displayLimit;
        var end = Math.min(start + displayLimit, matches.length);
        grid.innerHTML = matches.slice(start, end).map(productMarkup).join('');
        if (!activeQuery && matches.length === 0) {
            grid.innerHTML = '<p class="br-catalog-empty">No products are listed in this category yet. <a href="/contact/">Contact us</a> for product information.</p>';
        }
        pager.hidden = totalPages < 2;
        prevPage.disabled = activePage === 1;
        nextPage.disabled = activePage === totalPages;
        pageStatus.textContent = activePage + ' / ' + totalPages;
        pageStatus.setAttribute('aria-label', 'Page ' + activePage + ' of ' + totalPages);
        searchStatus.hidden = !activeQuery;
        document.querySelectorAll('.br-nav-search-panel input[name=q]').forEach(function (input) { input.value = activeQuery; });
        if (activeQuery) {
            searchStatus.textContent = (matches.length ? (matches.length > displayLimit ? 'Showing ' + (start + 1) + '–' + end + ' of ' : '') + matches.length + ' matching product' + (matches.length === 1 ? '' : 's') : 'No matching products') + ' for “' + activeQuery + '”.';
        }
        alignPager();
    }

    pager.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button || button.disabled) return;
        activePage += button === nextPage ? 1 : -1;
        render();
        if (button.disabled) (button === nextPage ? prevPage : nextPage).focus({preventScroll:true});
    });

    function selectTab(tab) {
        var category = tab.dataset.category;
        filter.querySelectorAll('li').forEach(function (li) {
            var selected = li === tab;
            li.classList.toggle('current_menu_item', selected);
            li.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        activeQuery = '';
        var clean = new URL(window.location.href);
        clean.searchParams.delete('q');
        var slugs = {'CAMPING LIGHT':'camping-light','NIGHT LIGHT':'night-lamp','CEILING LIGHT':'ceiling-lamp','LED LIGHT SOURCE':'led-light-source','LED FLASH':'led-flash'};
        if (slugs[category]) clean.searchParams.set('category', slugs[category]);
        else clean.searchParams.delete('category');
        window.history.replaceState(null, '', clean);
        activeCategory = category;
        activePage = 1;
        render();
    }

    fetch('/data/products.csv', {cache:'no-cache'}).then(function (response) {
        if (!response.ok) throw new Error('Catalog HTTP ' + response.status);
        return response.text();
    }).then(function (csv) {
        products = parseCsv(csv.replace(/^\uFEFF/, ''));
        buildCategoryTabs();
        filter.addEventListener('click', function (event) {
            var tab = event.target.closest('li[data-category]');
            if (tab) selectTab(tab);
        });
        filter.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                var tab = event.target.closest('li[data-category]');
                if (tab) { event.preventDefault(); selectTab(tab); }
            }
        });
        render();
    }).catch(function (error) {
        console.warn('Product table could not be loaded; static product cards remain visible.', error);
    });
}());
