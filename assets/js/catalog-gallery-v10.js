(function ($) {
    'use strict';

    var products = [];
    var activeCategory = 'ALL PRODUCTS';
    var $grid = $('#em_load');
    var displayLimit = 9;
    var activePage = 1;
    var $pager = $('#br-catalog-pager');
    var $prevPage = $('#br-catalog-previous');
    var $nextPage = $('#br-catalog-next');
    var $pageStatus = $('#br-catalog-page');
    var searchParams = new URLSearchParams(window.location.search);
    var activeQuery = (searchParams.get('q') || '').trim().slice(0, 100);
    var $searchStatus = $('#br-search-status');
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
        return $('<div>').text(value || '').html();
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

        var $tabs = $('#filter').empty();
        var tabNames = (hasNewProducts ? ['NEW RELEASE'] : []).concat(categories);
        tabNames.forEach(function (category) {
            $('<li>')
                .text(category === 'CEILING LIGHT' ? 'CEILING LAMP' : category === 'NIGHT LIGHT' ? 'NIGHT LAMP' : category === 'LED LIGHT SOURCE' ? 'LED SOURCE' : category)
                .attr({ 'data-category': category, 'tabindex': '0', 'role': 'button', 'aria-pressed': category === activeCategory ? 'true' : 'false' })
                .toggleClass('current_menu_item', category === activeCategory)
                .appendTo($tabs);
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
        if ($grid.data('isotope')) $grid.isotope('destroy');
        var matches = filteredProducts();
        var totalPages = Math.max(1, Math.ceil(matches.length / displayLimit));
        activePage = Math.min(Math.max(1, activePage), totalPages);
        var start = (activePage - 1) * displayLimit;
        var end = Math.min(start + displayLimit, matches.length);
        $grid.html(matches.slice(start, end).map(productMarkup).join(''));
        if (!activeQuery && matches.length === 0) {
            $grid.html('<p class="br-catalog-empty">No products are listed in this category yet. <a href="/contact/">Contact us</a> for product information.</p>');
        }
        $pager.prop('hidden', totalPages < 2);
        $prevPage.prop('disabled', activePage === 1);
        $nextPage.prop('disabled', activePage === totalPages);
        $pageStatus.text(activePage + ' / ' + totalPages);
        $pageStatus.attr('aria-label', 'Page ' + activePage + ' of ' + totalPages);
        $searchStatus.prop('hidden', !activeQuery);
        if (activeQuery) {
            $('.br-nav-search-panel input[name=q]').val(activeQuery);
            $searchStatus.text((matches.length ? (matches.length > displayLimit ? 'Showing ' + (start + 1) + '–' + end + ' of ' : '') + matches.length + ' matching product' + (matches.length === 1 ? '' : 's') : 'No matching products') + ' for “' + activeQuery + '”.');
        }
    }

    $pager.on('click', 'button', function () {
        activePage += this === $nextPage[0] ? 1 : -1;
        render();
        if (this.disabled) (this === $nextPage[0] ? $prevPage[0] : $nextPage[0]).focus({preventScroll:true});
    });

    function bindStaticProductTabs() {
        $('.filter_menu li').off('click').on('click', function () {
            var $tab = $(this);
            var selector = $tab.attr('data-filter');
            var $cards = $grid.children('.eportfolio_item');
            $('.filter_menu li').removeClass('current_menu_item');
            $tab.addClass('current_menu_item');
            if (!selector || selector === '*') {
                $cards.show();
                return;
            }
            $cards.hide().filter(selector).show();
        });
    }

    $.ajax({
        url: '/data/products.csv',
        dataType: 'text',
        cache: false
    }).done(function (csv) {
        products = parseCsv(csv.replace(/^\uFEFF/, ''));
        if (!$grid.length) return;
        buildCategoryTabs();
        $('.filter_menu li').off('click').on('click', function () {
            $('.filter_menu li').removeClass('current_menu_item').attr('aria-pressed', 'false');
            $(this).addClass('current_menu_item').attr('aria-pressed', 'true');
            if (activeQuery) {
                activeQuery = '';
                var clean = new URL(window.location.href);
                clean.searchParams.delete('q');
                window.history.replaceState(null, '', clean);
                $('.br-nav-search-panel input[name=q]').val('');
            }
            activeCategory = $(this).data('category');
            activePage = 1;
            render();
        });
        $('#filter li').on('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                $(this).trigger('click');
            }
        });
        render();
    }).fail(function () {
        console.warn('Product table could not be loaded; static product cards remain visible.');
        bindStaticProductTabs();
    });
}(jQuery));
