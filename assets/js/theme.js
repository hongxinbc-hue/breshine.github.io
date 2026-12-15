(function ($) {
    'use strict';

    if (!$) return;

    var onePageHeader = $('.one_page');
    var navScroll = onePageHeader.find('.trading_menu .nav_scroll');
    if (navScroll.length && $.fn.onePageNav) {
        navScroll.onePageNav({
            currentClass: 'current',
            changeHash: false,
            scrollSpeed: 1000,
            scrollOffset: onePageHeader.height() || 0,
            scrollThreshold: 0.5,
            filter: '',
            easing: 'swing'
        });
        navScroll.children('li:first-child').addClass('current');
    }

    if (onePageHeader.length && $.fn.scrollToFixed) {
        onePageHeader.scrollToFixed({
            preFixed: function () {
                $(this).find('.scroll_fixed').addClass('prefix');
            },
            postFixed: function () {
                $(this).find('.scroll_fixed').addClass('postfix').removeClass('prefix');
            }
        });
    }

    if (window.WOW) {
        new WOW().init();
    }

    if ($.scrollUp) {
        $.scrollUp({
            scrollText: '<i class="icofont-thin-up"></i>',
            easingType: 'linear',
            scrollSpeed: 900,
            animation: 'fade'
        });
    }

    if ($.fn.venobox) {
        $('.venobox').venobox({
            numeratio: true,
            infinigall: true
        });
    }

    var homeSlider = $('#mainSlider_id2');
    var homeSlides = homeSlider.children('img');
    if (homeSlides.length > 1) {
        var homeSlideIndex = 0;
        var homeCaption = $('#htmlcaption1_3936').appendTo(homeSlider).addClass('breshine-slider-caption is-visible');
        var homeControls = $('<div class="nivo-controlNav breshine-slider-controls"></div>');
        var homeSlideTimer;

        homeSlides.addClass('breshine-slide').eq(0).addClass('is-active');
        homeSlides.each(function (index) {
            $('<a class="nivo-control" href="#" aria-label="Show slide ' + (index + 1) + '">' + (index + 1) + '</a>')
                .toggleClass('active', index === 0)
                .appendTo(homeControls);
        });
        homeSlider.after(homeControls);

        function showHomeSlide(index) {
            homeSlideIndex = index;
            homeSlides.removeClass('is-active').eq(index).addClass('is-active');
            homeControls.children('a').removeClass('active').eq(index).addClass('active');
            homeCaption.toggleClass('is-visible', index === 0);
        }

        function startHomeSlider() {
            homeSlideTimer = setInterval(function () {
                showHomeSlide((homeSlideIndex + 1) % homeSlides.length);
            }, 6000);
        }

        startHomeSlider();
        homeControls.on('click', 'a', function (event) {
            event.preventDefault();
            clearInterval(homeSlideTimer);
            showHomeSlide($(this).index());
            startHomeSlider();
        });
    }
})(window.jQuery);


/* Image-only UI safeguards. Catalogue PDFs and ordinary links stay available. */
(function () {
    'use strict';
    var imageTarget = 'img, picture, a:has(img), .br-card-brand, .br-card-model, .br-detail-thumb, .br-catalog-card, .br-zoom-image';
    var imageFile = /\.(?:avif|gif|jpe?g|png|svg|webp)(?:$|[?#])/i;
    function imageAction(event) {
        if (!(event.target instanceof Element)) return;
        var target = event.target;
        var link = target.closest('a');
        if (target.closest(imageTarget) || link && imageFile.test(link.getAttribute('href') || '')) event.preventDefault();
    }
    document.addEventListener('contextmenu', imageAction, true);
    document.addEventListener('dragstart', imageAction, true);
    var css = document.createElement('style');
    css.id = 'br-image-guard';
    css.textContent = 'img,picture,a:has(img),.br-detail-thumb,.br-catalog-card{-webkit-touch-callout:none;-webkit-user-drag:none}' +
      '.br-image-viewer{box-sizing:border-box;width:min(94vw,1020px);max-height:94dvh;border:0;border-radius:12px;padding:12px;background:#182623;color:#fff}' +
      '.br-image-viewer::backdrop{background:#111b18aa}' +
      '.br-image-viewer img{display:block;width:100%;height:auto;max-height:78dvh;object-fit:contain}' +
      '.br-image-viewer button{display:block;margin:0 0 8px auto;background:#fff;color:#182623;padding:6px 12px;border:0;border-radius:5px;font-weight:650}';
    document.head.appendChild(css);
    document.addEventListener('click', function (event) {
        var button = event.target instanceof Element && event.target.closest('button.br-detail-thumb');
        if (!button) return;
        var thumb = button.querySelector('img');
        var viewer = document.querySelector('.br-image-viewer');
        if (!viewer) {
            viewer = document.createElement('dialog');
            viewer.className = 'br-image-viewer';
            viewer.setAttribute('aria-label', 'Product photo');
            viewer.innerHTML = '<button type="button" autofocus>Close</button><img alt="" draggable="false">';
            viewer.querySelector('button').addEventListener('click', function () { viewer.close(); });
            viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
            document.body.appendChild(viewer);
        }
        var image = viewer.querySelector('img');
        image.src = thumb.currentSrc || thumb.src;
        image.alt = thumb.alt;
        if (typeof viewer.showModal === 'function' && !viewer.open) viewer.showModal();
    });
})();


/* Product header uses only top-level groups; subcategories live in the catalog. */
(function () {
    'use strict';
    var groups=[['led-light-source','LED SOURCES'],['home-lighting','HOME LIGHTING'],['outdoor-lighting','OUTDOOR LIGHTING'],['solar-lights','SOLAR LIGHTS']];
    document.querySelectorAll('.catalog-menu ul.catalog-options').forEach(function(menu){
        var items=groups.map(function(group){var li=document.createElement('li'),a=document.createElement('a');a.href='/products/?category='+group[0];a.textContent=group[1];li.append(a);return li;});
        menu.replaceChildren.apply(menu,items);
    });
}());

/* Close the Products disclosure without swallowing the click below it. */
(function () {
    'use strict';
    var openCatalogMenus = 'details.catalog-menu[open]';
    function dismissOutside(event) {
        document.querySelectorAll(openCatalogMenus).forEach(function (menu) {
            if (!menu.contains(event.target)) menu.open = false;
        });
    }
    document.addEventListener('pointerup', dismissOutside, true);
    document.addEventListener('click', function (event) {
        dismissOutside(event);
        if (!(event.target instanceof Element)) return;
        var link = event.target.closest('details.catalog-menu .catalog-options a[href]');
        if (link) link.closest('details.catalog-menu').open = false;
    }, true);
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        document.querySelectorAll(openCatalogMenus).forEach(function (menu) {
            var restoreFocus = menu.contains(document.activeElement);
            menu.open = false;
            var trigger = menu.querySelector('summary');
            if (restoreFocus && trigger) trigger.focus();
        });
    });
    window.addEventListener('pageshow', function (event) {
        if (!event.persisted) return;
        document.querySelectorAll(openCatalogMenus).forEach(function (menu) { menu.open = false; });
    });
}());
/* Keep the shared public footer address at building level. */
document.querySelectorAll('address.br-footer-address').forEach(function(address){
    address.childNodes.forEach(function(node){if(node.nodeType===3)node.nodeValue=node.nodeValue.replace(/^(\s*)716,\s*/,'$1');});
});
