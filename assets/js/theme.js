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

/* Locally generated product QR codes. Every code points to a public canonical detail URL. */
(function () {
    var matrices={"/products/brn-s042/":[29,"/rob/BQAUG6ZJLt1K5XbohEuwTw9B/qqr+AbbgC3GGJe5uW8Uvs4rVEsNBLzhRY8l7kerwrk4i2TMnsZPdCDaEurplqIcWL2RGBH/gB3RH/6MetQXTEauntPpdT/Jm6wEksEqRCv67DRAA=="],"/products/brn-s041/":[29,"/vIb/BZAUG6XJLt1K5XbpZEuwQ49B/qqr+AcLgC3aGJbbuW8YeU4raDsNBtohRZ6g7kdyirk86iTMgdpPdBMKEus+FqIeoL2R7DH/gB7RH/7ketQUDEaunNPpddfJm6rkksEERCv73DRAA=="],"/products/brn-s043/":[29,"/oTD/Bdj0G6/bLt0PIXbrIMuwSoFB/qqr+AOoACfiUS6RXnNl9lxiJGU15C16KC27YH+3+52tDDi9RMwGUXhy8W2uexTmloVzajV/wB6hGP7lWsQU78Suv2fzdacqG6U228E8gzf7KKYAA=="],"/products/brn-s044/":[29,"/v0D/BNj0G6ScLt1qlXbrdYuwV5pB/qqr+ASHwCLqs/Ji51f5b/bIlNmnrY7dNEmnYH+Cf+xt6CPQ+71TBYkPR7PtmJqSRXqP3Dt/IBozEf6f+uwQZsQuuxf1dL8qG6Nxx8EYNe/67fNAA=="],"/products/brn-s045/":[29,"/lGT/BY4kG6Qqrt0M3XbrZ8uwSvdB/qqr+AAzQCqVliRScYyabkATouvuiY0PfWUBDcm61IHb4UdCl+x3ljIpnNk8rkGulzOqy6k+AB5fF/5kmtwSAkZuvjPndKnxe6tnHMEtfMv6n7pgA=="],"/products/brn-s046/":[29,"/szD/BLSEG6r/rt0mdXbp0ouwXN1B/qqr+ANJwCjcwkua2yYz/JVGtDFEIr6aKD4up2M2ydSNKq3oHaUiwqtTNn2+exSGxZkDatx/QBf1Hf7ZyowT6MTuiWfzdOtb26jSScEp1mP6+u8gA=="],"/products/brn-s047/":[29,"/rUD/BEj0G6ccLt1qlXbqlYuwWxpB/qqr+AVXwCL2s/MA51f1qHbIqKmnr+gdNFgiYH9bN+xpiWPQ5KFTBbrfR7I6GJqQvXqPKBt/IBkzEf73+uwTJsQuuRf1dFcqG6WRx8E2Ne/73fNAA=="],"/products/rh38mini.html":[33,"/vbGP8FnWFButaMrt01Xddut3DLsEf+VB/qqqv4A60YAn7pBy+bGr4et30DTsimF1ngvVFsahDHmAS/N4qnK9VSNc52KfBDfvRX1hd3V4LEgTfv0WmleJ8IK4juYfO8JerJn1w6K/QB/8kW/qVZqkFeP8cuoPH+N11c6punlRm8EpHB//slR2AA="],"/products/rhg3.html":[29,"/sWD/BJj0G6EcLt1rVXbrb4uwXopB/qqr+ARTwCL0U/JRNlf697bI9NhnrimbNEczYH9q92xsyaPQyo8TBYLPR7OuGJqCLfqPmR1/IBozEf73+uwS5sQusTf1dPcqG6Nxx8EQNe/6lfNAA=="],"/products/rhe3s.html":[29,"/qyb/BUQUG6RRLt1TJXboJEuwS89B/qqr+AYbgC3amJYa2W8Wfw4rBufNB2gfRYGi7kdKJjk4zszMpNyPdLhiEuimdqIIiz2RG7//gBURH/7yetQU/EZujHPvdavJm67kksEtRCv7FDRAA=="],"/products/rhc3pro.html":[29,"/uJD/BCyEG6lPrt0udXboqIuwUM1B/qqr+AOBwCjcQkoB6yY8pXVG7JCEIY/EKDGNZ2NKDVSLo4noNcJiwhNLNn5p2xSYGRkD3IJ/QB61Hf6VyowQCMRujcf1dONb26oyScEo1mP7Qu8gA=="],"/products/brn203.html":[29,"/orD/BZH0G6tLLt0iIXbrmMuwRBFB/qqr+AAwACf00S7oc3NvuZRiTGj15wzEKCIZYH82152vKQi9br0GUZG68W0rWxT674VzjVV/wBThGP6dWsQWr8Tuu2f1dc8qG6ZW28E9gzf7YKYAA=="],"/products/brn102.html":[29,"/kQb/BO7EG6qCLt1r5XbqseuwVilB/qqr+AcIwC+F9Piw5G8fp7jwOJSWay3fRZSug/F/Ww/kr9TMhr+UGUupf1twNqJGkAtKn6c+4BKRH/4XGuQUYcQutNPvdZkS+6t//0E1RCv6WYKAA=="],"/products/brn609.html":[29,"/osD/BAH0G6OcLt17FXbrTYuwVMpB/qqr+AXPwCL6M/JbalfwJL7I6iwnrFvDNEAjYH9+S+xroVPQ8d5TBXmnR7NxOJqc+HqPWTt/IB9zEf7P+uwS5sRuoxfzdIcqG6KRx8EXNe/7RfNAA=="],"/products/brn607.html":[29,"/lQb/BB/EG68KLt175XbrceuwWSlB/qqr+AfIwC+d9PhhhG8euTDwWphWa04/RYm/g/Ezqw/hoNTMpvGUGfKpf1jyNqJInAtKmic+4B6RH/4fGuQUocQuuNPvdXkS+6x//0EZRCv6QYKAA=="],"/products/brc401.html":[29,"/pMD/BNH0G6CcLt1blXbr7YuwX8pB/qqr+AePwCLwM/LyqlfxIr7IzFinrXkjNFyJYH9P+2xsCBfQ+fwTBQqXR7BpuJqehHqP+xt/IBZzEf7X+uwQpsRuqRfzdH8qG6Kxx8EjNe/6bfNAA=="],"/products/rh38.html":[29,"/tqb/BTAUG6VJLt1PJXbp/kuwSt9B/qqr+AVPgC3a+JbyaG8afQYrRjZNB8njRZiJ7keWEjk6DqDMgbIvdLB7EusnFqIMtD2Rrvf/gBrRH/6ketQWDEaulPPpdbfJm68kksEyRCv71DRAA=="],"/products/rh38pro.html":[29,"/uuD/BMD0G6MsLt1elXbrb4uwWQpB/qqr+AePwCLsM/KjV1fwoZ7I/ITnry9HNEORoH9nG2xtp0fQ2cQzBQOGR7PqOJqU9fqPriV/IBlzEf7L+uwTBsSup7fzdM8qG6MRx8EDNe/7FfNAA=="],"/products/rhe3.html":[29,"/tKb/BRAUG6VJLt1rJXbo3kuwSN9B/qqr+AZPgC3U+JfxGG8faA4rEpLNBN2HRYMT7keS6jk8rmzMsI4PdLEqEui8FqIUFD2RHpf/gBnRH/7setQXzEaulPPpdXfJm66EksElRCv6vDRAA=="],"/products/rhe3500.html":[29,"/hob/BILEG62SLt1i5XbrMeuwV/lB/qqr+AcMwC+P9PmBiG8aqJjwMpgWaW7fRY6vQ/GSC4/koMzMqpnUGSrJf1kktqJE6YtKv5k+4BiRH/5LGuQXAcTurHPvdUES+6pf/0EGRCv66YKAA=="],"/products/rhe3mini.html":[33,"/vbGP8FHWFBuvaMrt01Xddut3DLsEb+VB/qqqv4A60YAn6pBy+bGr4e/z0DTuyGF1mCp1FsKibHmEaut4rHKxVSNc42KfFD9vRVkhd3VsLXgTfv62mlertIK4vmYfO9oarJn1x6K/QB98kW/sVZqkF9P8cuo3H+N11c6punlRm8EtHB//slR2AA="],"/products/rhe3minipro.html":[33,"/rtFP8EcaVBumydLt1tvBduro9LsFQWFB/qqqv4B14sAi8De/PqqxqMYunNhDiNtwCj64oPOouSok0wyRaya5L7g52/PKTz88qOEtUplSoMTdgHrqCrUr6PKqInktEQqo8lB6jRd+AB20EW/tFOrUE1ukRuuA4/d09SxyuirxeEEoL/A/uPOgIA="],"/products/rhf3.html":[29,"/uqb/BdAUG6LJLt1jJXbpXkuwT99B/qqr+AVPgC3I+JcJmG8Vc44rCvLNB65nRZU27kd2srk6BSTMraIPdLqaEunvFqIInD2Re9f/gBbRH/78etQXDEaujvPpda/Jm63EksEKRCv6VDRAA=="],"/products/rhl4.html":[29,"/uWD/BFj0G6ecLt1fVXbrT4uwWYpB/qqr+AYTwCLmU/LB1lf5+r7IyPinrWlbNE0tYH/H9+xrLOvQypdTBbD/R7PxGJqatfqPHn1/IBYzEf63+uwSZsQuoTf1dC8qG6Pxx8EGNe/7DfNAA=="],"/products/rhm5.html":[29,"/hqb/BKbEG6oSLt1/JXbrU+uwWWlB/qqr+ATUwC+dlPkjOG8fYjjwHDzWa+7nRZ+og/FqZ4/gAWzMnKiUGUlhf1vsFqJG8YtKjoE+4BvRH/5fGuQWocRurvPpddkS+6u//0EmRCv78YKAA=="],"/products/rht1.html":[29,"/qqb/BXAUG6RJLt1XJXbo3kuwQt9B/qqr+AZPgC3a+JYoOG8bpo4rGlpNBM6nRZcJ7ke/ork9BizMqeAvdMH6EuuulqIECD2Rbff/gBPRH/7EetQXTEauiPPpdafJm6skksE6RCv7jDRAA=="],"/products/rhx1.html":[29,"/mxD/BbTEG62SLt1u4Xbpc+uwQElB/qqr+AXcwCC5lZ3Rn3NgcrjwDjgUYZlcKDeEo3MTpw/mgHS9cJa0GdiDd37x+xTcZQlCzyE+4BqhGP5fGuQSqcTum0fzdLsa26Vf/0EZgzf7OYKAA=="],"/products/rhx2.html":[29,"/kkT/BHcEG6QOLt01HXbor4uwWq5B/qqr+AITwCWr5UDDcIyWssE3VIMKGphpfWKYn4BqLsj8JQtCqOtzBLpNDpr/rkGeJfqOeeY+gBxfF/44CpQXEEdukBPndUjV66bjjsEKfMv61fNAA=="],"/products/rhx3.html":[29,"/vqb/BbAUG6VJLt1TJXbpnkuwSt9B/qqr+AQPgC3Q+JfzCG8Ysg4rDqrNBXunRZOf7kfHirk/7OjMhYhvdLiaEustlqIOzD2Rehf/gB7RH/6cetQWTEaumPPpdZfJm68EksE+RCv79DRAA=="]};
    var key=location.pathname.replace(/\/index\.html$/i,'/').toLowerCase();
    var data=matrices[key],main=document.querySelector('main.br-detail');
    if(!data||!main||main.querySelector('.br-product-qr'))return;
    var bits=atob(data[1]),count=data[0],ns='http://www.w3.org/2000/svg';
    var figure=document.createElement('figure'),caption=document.createElement('figcaption'),svg=document.createElementNS(ns,'svg'),paper=document.createElementNS(ns,'rect'),ink=document.createElementNS(ns,'path');
    figure.className='br-product-qr';figure.style.cssText='display:flex;align-items:center;gap:10px;margin:12px 0 0;color:#263732;font-size:13px;line-height:1.3';
    svg.setAttribute('viewBox','0 0 '+(count+8)+' '+(count+8));svg.setAttribute('width','110');svg.setAttribute('height','110');svg.setAttribute('role','img');svg.setAttribute('aria-label','QR code for this product page');svg.setAttribute('shape-rendering','crispEdges');svg.style.cssText='display:block;flex:none;background:white;border:1px solid #dce5e2';
    paper.setAttribute('width',count+8);paper.setAttribute('height',count+8);paper.setAttribute('fill','#fff');var d='';
    function dark(at){return (bits.charCodeAt(at>>3)&(128>>(at&7)))!==0;}
    for(var y=0;y<count;y++){for(var x=0;x<count;){if(!dark(y*count+x)){x++;continue;}var begin=x;while(x<count&&dark(y*count+x))x++;var length=x-begin;d+='M'+(begin+4)+' '+(y+4)+'h'+length+'v1h-'+length+'z';}}
    ink.setAttribute('fill','#000');ink.setAttribute('d',d);svg.append(paper,ink);
    caption.textContent='Scan for product details';figure.append(svg,caption);
    var actions=main.querySelector('.br-actions'),body=main.querySelector('.br-detail-grid > div:last-child');
    if(actions)actions.after(figure);else (body||main).append(figure);
}());
