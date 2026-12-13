(function ($) {
    'use strict';

    var products = [];
    var activeCategory = 'ALL PRODUCTS';
    var $grid = $('#em_load');
    var pageSize = 12;
    var page = 1;
    var $pagination = $('#br-catalog-pagination');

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
            if (activeCategory === 'ALL PRODUCTS') return true;
            if (activeCategory === 'NEW RELEASE') return product.is_new === '1';
            return product.category === activeCategory;
        });
    }

    function buildCategoryTabs() {
        var categories = [];
        products.forEach(function (product) {
            if (!product.id || !product.image || !product.category) return;
            if (product.enabled && product.enabled !== '1') return;
            if (categories.indexOf(product.category) === -1) categories.push(product.category);
        });

        var hasNewProducts = products.some(function (p) { return p.id && p.image && p.is_new === '1' && (!p.enabled || p.enabled === '1'); });
        var requested = new URLSearchParams(window.location.search).get('category');
        var selectedCategory = requested === 'camping-light' ? 'CAMPING LIGHT' :
            requested === 'night-lamp' ? 'NIGHT LIGHT' : '';
        activeCategory = categories.indexOf(selectedCategory) >= 0 ? selectedCategory : 'ALL PRODUCTS';

        var $tabs = $('#filter').empty();
        var tabNames = (hasNewProducts ? ['ALL PRODUCTS', 'NEW RELEASE'] : ['ALL PRODUCTS']).concat(categories);
        tabNames.forEach(function (category) {
            $('<li>')
                .text(category)
                .attr({ 'data-category': category, 'tabindex': '0', 'role': 'button', 'aria-pressed': category === activeCategory ? 'true' : 'false' })
                .toggleClass('current_menu_item', category === activeCategory)
                .appendTo($tabs);
        });
    }

    function productMarkup(product) {
        var image = '/' + escapeAttr(product.image.replace(/^[/]+/, ''));
        var alt = escapeAttr(product.alt || product.model || product.name || product.id);
        var detail = /^(?:products\/silicone-tap-night-lights\/)(?:#brn-s04[1-7])?$/i.test(product.detail || '') ? '/' + escapeAttr(product.detail) : '';
        var attrs = detail ? 'href="' + detail + '"' : 'href="' + image + '" data-gall="productGallery"';
        return '<div class="col-lg-4 col-md-6 col-xs-12 col-sm-12 witr_all_mb_30 product-card">' +
            '<div class="single_protfolio"><a class="br-catalog-card' + (detail ? '' : ' venobox') + '" ' + attrs + '>' +
            '<img src="' + image + '" alt="' + alt + '" loading="lazy"></a></div></div>';
    }

    function render() {
        if ($grid.data('isotope')) $grid.isotope('destroy');
        var matches = filteredProducts();
        var total = Math.max(1, Math.ceil(matches.length / pageSize));
        page = Math.min(total, Math.max(1, page));
        var offset = (page - 1) * pageSize;
        $grid.html(matches.slice(offset, offset + pageSize).map(productMarkup).join(''));
        if ($.fn.venobox) $grid.find('.venobox').venobox();
        $pagination.prop('hidden', total <= 1);
        $('#br-catalog-prev').prop('disabled', page === 1);
        $('#br-catalog-next').prop('disabled', page === total);
        $('#br-catalog-page').text('Page ' + page + ' of ' + total);
    }

    $pagination.on('click', 'button', function () {
        page += this.id === 'br-catalog-next' ? 1 : -1;
        render();
        document.getElementById('br-catalog-title').focus({preventScroll:true});
        document.getElementById('br-catalog-title').scrollIntoView({block:'start'});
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
            activeCategory = $(this).data('category');
            page = 1;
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
