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
/* Product detail pages stand alone on mobile, so render the same silicone recommendations there. */
(function () {
    var found=location.pathname.match(/^\/products\/(brn-s04[1-7])\/?$/i),main=document.querySelector('main.br-detail');
    if(!found||!main||window.parent!==window)return;
    var selection=[['041','Round Cat'],['042','Mushroom'],['043','Little Chick'],['044','Little Dinosaur'],['045','Little Bear'],['046','Astronaut'],['047','Sitting Cat']].filter(function(item){return 'brn-s'+item[0]!==found[1].toLowerCase();});
    for(var i=selection.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=selection[i];selection[i]=selection[j];selection[j]=tmp;}
    var css=document.createElement('style');css.textContent=`.br-silicone-recommendations{margin:18px auto 24px}.br-silicone-rec-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 9px;padding:7px 10px;border:1px solid #dce3e7;border-radius:6px;background:#fff}.br-silicone-rec-bar h2{margin:0;color:#000;font-size:17px;font-weight:750;line-height:1.3;letter-spacing:.025em;text-transform:uppercase}.br-silicone-rec-controls{display:flex;gap:6px}.br-silicone-rec-controls button{display:grid;place-items:center;min-width:34px;min-height:30px;padding:0 8px;border:0;border-radius:4px;background:#03a9f4;color:white;font-family:inherit;font-size:28px;font-weight:700;line-height:1;cursor:pointer}.br-silicone-rec-controls button:disabled{opacity:.4;cursor:default}.br-silicone-rec-controls button:not(:disabled):hover{background:#007eae}.br-silicone-rec-row{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 30px)/4);gap:10px;overflow-x:auto;overscroll-behavior-inline:contain;scroll-snap-type:inline mandatory;scrollbar-width:none;padding:2px 2px 5px}.br-silicone-rec-row::-webkit-scrollbar{display:none}.br-silicone-rec-card{display:grid;gap:4px;align-content:start;scroll-snap-align:start;padding:6px 6px 8px;border:1px solid #dce5e8;border-radius:6px;background:#fff;color:#234556;text-align:center;font-size:13px;line-height:1.4}.br-silicone-rec-card img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain}.br-silicone-rec-card:focus-visible{outline:2px solid #03a9f4;outline-offset:-2px}@media(max-width:650px){.br-silicone-rec-row{grid-auto-columns:calc((100% - 10px)/2)}}`;document.head.append(css);
    var section=document.createElement('section'),heading=document.createElement('div'),title=document.createElement('h2'),controls=document.createElement('div'),row=document.createElement('div');
    section.className='br-wrap br-silicone-recommendations';section.setAttribute('aria-label','Related Products');heading.className='br-silicone-rec-bar';title.textContent='Related Products';controls.className='br-silicone-rec-controls';row.className='br-silicone-rec-row';row.tabIndex=0;row.setAttribute('aria-label','Scroll related products');
    selection.forEach(function(item){var suffix=item[0],id='BRN-S'+suffix,slug=id.toLowerCase(),link=document.createElement('a'),img=document.createElement('img'),label=document.createElement('span'),strong=document.createElement('strong');link.href='/products/'+slug+'/';link.className='br-silicone-rec-card';img.src='/assets/images/silicone-tap-lights/'+slug+'.webp';img.loading='lazy';img.alt='';strong.textContent=id;label.append(strong,' | '+item[1]+' Silicone Tap Night Light');link.append(img,label);row.append(link);});
    var arrows=[-1,1].map(function(step){var b=document.createElement('button');b.type='button';b.textContent=step<0?'‹':'›';b.setAttribute('aria-label',step<0?'Previous related products':'Next related products');b.addEventListener('click',function(){row.scrollBy({left:step*(row.firstElementChild.getBoundingClientRect().width+10),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});controls.append(b);return b;});
    function sync(){arrows[0].disabled=row.scrollLeft<=1;arrows[1].disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-1;}
    row.addEventListener('scroll',sync,{passive:true});if(window.ResizeObserver)new ResizeObserver(sync).observe(row);heading.append(title,controls);section.append(heading,row);main.after(section);sync();
}());

/* Remove legacy QR blocks from any cached product markup. */
document.querySelectorAll('main .br-product-qr').forEach(function(node){node.remove();});
/* Secondary navigation for phone screens; leave the original header alone. */
(function(){
    if(window.parent!==window||!document.querySelector('.catalog-mobile'))return;
    var css=document.createElement('style');css.textContent=`.br-mobile-float-nav{display:none}@media(max-width:991px){.br-mobile-float-nav{display:block;position:fixed;z-index:9995;right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(62px + env(safe-area-inset-bottom,0px));font-family:inherit}.br-mobile-float-nav>summary{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;list-style:none;cursor:pointer;background:#1b1919;color:#fff;border:1px solid #fff7;box-shadow:0 3px 12px #0004;touch-action:manipulation}.br-mobile-float-nav>summary::-webkit-details-marker{display:none}.br-mobile-float-nav>summary:focus-visible,.br-mobile-float-panel a:focus-visible,.br-mobile-float-panel details>summary:focus-visible{outline:2px solid #03a9f4;outline-offset:2px}.br-mobile-float-nav[open]>summary{background:#036e9a}.br-mobile-float-panel{position:absolute;right:0;bottom:calc(100% + 8px);width:min(205px,calc(100vw - 28px));max-height:55dvh;overflow:auto;padding:5px 7px;background:#fff;color:#202530;border:1px solid #d9e1e5;border-radius:9px;box-shadow:0 6px 24px #0003}.br-mobile-float-panel a,.br-mobile-float-panel details>summary{display:flex;min-height:40px;align-items:center;padding:5px 8px;border-radius:5px;color:#202530;font-size:13px;font-weight:650;line-height:1.25;cursor:pointer}.br-mobile-float-panel details>summary{display:list-item;min-height:0;padding:11px 8px}.br-mobile-float-panel details a{margin-left:9px}.br-mobile-float-panel a:is(:hover,:focus-visible),.br-mobile-float-panel details>summary:hover{color:#036e9a;background:#eef7fa}}`;document.head.append(css);
    var ball=document.createElement('details'),trigger=document.createElement('summary'),menu=document.createElement('nav');ball.className='br-mobile-float-nav';trigger.setAttribute('aria-label','Quick navigation');trigger.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';menu.className='br-mobile-float-panel';menu.setAttribute('aria-label','Quick navigation');
    function link(label,href,target){var a=document.createElement('a');a.textContent=label;a.href=href;target.append(a);}
    link('Home','/',menu);link('Products','/products/',menu);
    if(location.pathname.startsWith('/products/')){var groups=document.createElement('details'),label=document.createElement('summary');label.textContent='Product categories';groups.append(label);document.querySelectorAll('.catalog-mobile .catalog-options a').forEach(function(a){link(a.textContent.trim(),a.getAttribute('href'),groups);});menu.append(groups);}
    link('About Us','/about.html',menu);link('Contact','/contact/',menu);ball.append(trigger,menu);document.body.append(ball);
    document.addEventListener('pointerdown',function(e){if(ball.open&&!ball.contains(e.target))ball.open=false;});
    document.addEventListener('keydown',function(e){if(ball.open&&e.key==='Escape'){ball.open=false;trigger.focus();}});
    menu.addEventListener('click',function(e){if(e.target.closest('a[href]'))ball.open=false;});
}());
/* Standalone detail pages use the same product category heading as the catalog detail. */
(function(){
    if(window.parent!==window)return;
    var main=document.querySelector('main.br-detail'),inquiry=main&&main.querySelector('.br-actions a[href*="product="]');
    if(!main||!inquiry||!location.pathname.startsWith('/products/'))return;
    var model=new URL(inquiry.href,location.href).searchParams.get('product');if(!model)return;
    var key=model.toUpperCase(),info=/^BRN-S04[1-7]$/.test(key)?['SILICONE NIGHT LIGHTS','night-lamp&series=silicone-tap-lights']:/^BRN/.test(key)?['NIGHT LIGHTS','night-lamp']:/^BRC/.test(key)?['CEILING LIGHTS','ceiling-lamp']:key==='RHT1'?['HEADLAMPS','headlamps']:key==='RHF3'?['FLASHLIGHTS','led-flash']:/^RH/.test(key)?['CAMPING LIGHTS','camping-light']:null;
    if(!info)return;
    var style=document.createElement('style');style.textContent='.br-standalone-detail-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;margin:10px auto 0;padding:7px 10px;border:1px solid #dce3e7;border-radius:6px;background:#fff;color:#000;font-size:13px;letter-spacing:.025em}.br-standalone-detail-bar .br-detail-back{flex:none;background:#03a9f4;color:#fff;border-radius:4px;padding:5px 8px;font-weight:700}.br-standalone-detail-bar .br-detail-back:hover{background:#007eae}.br-standalone-detail-bar .br-detail-back:focus-visible{outline:2px solid #036e9a;outline-offset:2px}';document.head.append(style);
    var top=document.createElement('nav'),name=document.createElement('strong'),back=document.createElement('a');top.className='br-wrap br-standalone-detail-bar';top.setAttribute('aria-label','Product category');name.textContent=info[0]+' / '+model;back.className='br-detail-back';back.textContent='BACK';back.href='/products/?category='+info[1];top.append(name,back);main.prepend(top);
    var crumbs=main.querySelector('.br-crumbs');if(crumbs)crumbs.hidden=true;
}());
