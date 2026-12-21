(function () {
    'use strict';

    var products = [];
    var activeCategory = 'ALL PRODUCTS';
    var grid = document.getElementById('em_load');
    var bar = document.querySelector('.br-catalog-bar');
    var filter = document.getElementById('filter');
    var desktopCategory = window.matchMedia("(min-width:992px)"); var displayLimit = 9; desktopCategory.addEventListener("change", function () { activePage = 1; if (products.length) render(); });
    var activePage = 1;
    var pager = document.getElementById('br-catalog-pager');
    var prevPage = document.getElementById('br-catalog-previous');
    var nextPage = document.getElementById('br-catalog-next');
    var pageStatus = document.getElementById('br-catalog-page');
    var activeQuery = (new URLSearchParams(window.location.search).get('q') || '').trim().slice(0, 100);
    var searchStatus = document.getElementById('br-search-status');
    if (!grid || !bar || !filter || !pager) return;

    function alignPager() {
        var style = getComputedStyle(grid);
        var tracks = style.gridTemplateColumns.trim().split(/\s+/).map(parseFloat);
        var width = tracks.reduce(function (sum, track) { return sum + track; }, 0) +
            Math.max(0, tracks.length - 1) * (parseFloat(style.columnGap) || 0);
        var bounds = grid.getBoundingClientRect();
        var outer = bar.getBoundingClientRect();
        if (!Number.isFinite(width) || width <= 0) return;
        var left = bounds.left + (style.justifyContent === 'center' ? (bounds.width - width) / 2 : 0);
        function inset(name, value) {
            var px = Math.ceil(Math.max(0, value) * 64) / 64 + 'px';
            if (bar.style.getPropertyValue(name) !== px) bar.style.setProperty(name, px);
        }
        inset('--br-grid-left-inset', left - outer.left);
        inset('--br-grid-right-inset', outer.right - (left + width));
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

    var catalogGroups={'HOME LIGHTING':['NIGHT LIGHT','CEILING LIGHT'],'OUTDOOR LIGHTING':['CAMPING LIGHT','LED FLASH','HEADLAMPS'],'SOLAR LIGHTS':['SOLAR WALL LIGHTS','SOLAR STREET LIGHTS','SOLAR STAKE LIGHTS']};
    function primaryCategory(product){var model=(product.id||product.model||'').toUpperCase();return model==='RHF3'?'LED FLASH':model==='RHT1'?'HEADLAMPS':product.category;}
    // Products with an existing reviewed horizontal feature graphic.
    var releaseFeatureModels=new Set(['RH38MINI','RHG3','RHE3S','RHC3PRO','BRN203','BRN102','BRN609','BRN607','BRN-S042','BRC401']);
    function hasReleaseFeature(p){return releaseFeatureModels.has(String(p.id||p.model||'').toUpperCase());}
    var siliconeSeries = new URLSearchParams(window.location.search).get('series') === 'silicone-tap-lights'; function filteredProducts() {
        return products.filter(function (product) {
            if (!product.id || !product.image) return false;
            if (product.enabled && product.enabled !== '1') return false; if (siliconeSeries && !/^BRN-S04[1-7]$/i.test(product.model || product.id)) return false;
            if (activeQuery) {
                var raw = [product.id, product.model, product.name, product.specs, product.category].join(' ');
                var words = normalizeSearch(activeQuery).split(' ').filter(Boolean);
                var hay = normalizeSearch(raw);
                var compact = hay.replace(/ /g, '');
                return words.length > 0 && (compact.indexOf(words.join('')) !== -1 || words.every(function (word) { return hay.indexOf(word) !== -1; }));
            }
            if (activeCategory === 'ALL PRODUCTS') return true;
            if (activeCategory === 'NEW RELEASE') return product.is_new === '1' && hasReleaseFeature(product);
            var actual=primaryCategory(product);return actual===activeCategory||Boolean(catalogGroups[activeCategory]&&catalogGroups[activeCategory].includes(actual));
        });
    }

    function buildCategoryTabs() {
        var categories = ['LED LIGHT SOURCE','HOME LIGHTING','NIGHT LIGHT','CEILING LIGHT','OUTDOOR LIGHTING','CAMPING LIGHT','LED FLASH','HEADLAMPS','SOLAR LIGHTS','SOLAR WALL LIGHTS','SOLAR STREET LIGHTS','SOLAR STAKE LIGHTS'];
        products.forEach(function (product) {
            if (!product.id || !product.image || !product.category) return;
            if (product.enabled && product.enabled !== '1') return;
            if (categories.indexOf(product.category) === -1) categories.push(product.category);
        });

        var hasNewProducts = products.some(function (p) { return p.id && p.image && p.is_new === '1' && hasReleaseFeature(p) && (!p.enabled || p.enabled === '1'); });
        var requested = new URLSearchParams(window.location.search).get('category');
        var categoryBySlug = {'camping-light': 'CAMPING LIGHT', 'night-lamp': 'NIGHT LIGHT',
            'ceiling-lamp': 'CEILING LIGHT', 'led-light-source': 'LED LIGHT SOURCE', 'led-flash': 'LED FLASH', 'home-lighting': 'HOME LIGHTING', 'outdoor-lighting':'OUTDOOR LIGHTING','headlamps':'HEADLAMPS','solar-lights':'SOLAR LIGHTS','solar-wall-lights':'SOLAR WALL LIGHTS','solar-street-lights':'SOLAR STREET LIGHTS','solar-stake-lights':'SOLAR STAKE LIGHTS'};
        var selectedCategory = categoryBySlug[requested] || '';
        activeCategory = activeQuery ? 'ALL PRODUCTS' : (categories.indexOf(selectedCategory) >= 0 ? selectedCategory : (hasNewProducts ? 'NEW RELEASE' : 'ALL PRODUCTS'));

        filter.replaceChildren();
        var tabNames = (hasNewProducts ? ['NEW RELEASE'] : []).concat(categories);
        tabNames.forEach(function (category) {
            var tab = document.createElement('li');
            tab.textContent = ({'CEILING LIGHT':'Ceiling Lights','NIGHT LIGHT':'Night Lights','LED LIGHT SOURCE':'LED Sources','HOME LIGHTING':'Home Lighting','OUTDOOR LIGHTING':'Outdoor Lighting','CAMPING LIGHT':'Camping Lights','LED FLASH':'Flashlights','HEADLAMPS':'Headlamps','SOLAR LIGHTS':'Solar Lights','SOLAR WALL LIGHTS':'Wall Lights','SOLAR STREET LIGHTS':'Street Lights','SOLAR STAKE LIGHTS':'Stake Lights'})[category]||category;
            if(catalogGroups['HOME LIGHTING'].includes(category))tab.dataset.parent='HOME LIGHTING';
            if(catalogGroups['OUTDOOR LIGHTING'].includes(category))tab.dataset.parent='OUTDOOR LIGHTING';
            if(catalogGroups['SOLAR LIGHTS'].includes(category))tab.dataset.parent='SOLAR LIGHTS';
            if(catalogGroups[category]||category==='LED LIGHT SOURCE'||category==='SOLAR LIGHTS')tab.classList.add('br-primary-category');
            tab.dataset.category = category;
            tab.tabIndex = 0;
            tab.setAttribute('role', 'button');
            tab.setAttribute('aria-pressed', category === activeCategory ? 'true' : 'false');
            tab.classList.toggle('current_menu_item', category === activeCategory);
            filter.appendChild(tab);
        });
    }

    var campingWatts={RH38MINI:"2 W",RHG3:"2 W",RHC3PRO:"2 W",RH38:"2 W",RH38PRO:"3 W",RHL4:"2 W",RHE3:"15 W",RHE3MINI:"8 W",RHE3MINIPRO:"8 W",RHE3500:"15 W",RHM5:"8 W",RHX1:"2 W",RHX2:"2 W",RHX3:"2 W",RHT1:"4 W",RHF3:"1 W"};
    var whiteGridImages={RH38MINI:'data/images/RH38MINI-white.png',RHG3:'data/images/RHG3-white.png',RHE3S:'data/images/RHE3S-white.png',RHC3PRO:'data/images/RHC3PRO-white.png','BRN-S042':'assets/images/silicone-tap-lights/brn-s042.webp'};
    function gridProductImage(p){return whiteGridImages[String(p.id||p.model||'').toUpperCase()]||p.image;}
 function productMarkup(product, index) {
        var path = (activeCategory==='NEW RELEASE'?product.image:gridProductImage(product)).replace(/^[/]+/, '');
        var compact = /^data\/images\/(RH38MINI|RHG3|RHE3S|RHC3PRO|BRN203|BRN102|BRN609|BRN607|BRC401)\.png$/.test(path);
        var image = '/' + escapeAttr(compact ? path.replace(/\.png$/, '-card.webp') : path);
        var loading = index < 4 ? 'eager' : 'lazy';
        var alt = escapeAttr(product.alt || product.model || product.name || product.id);
        var rawModel = product.model || product.id;
        var model = escapeHtml(rawModel);
        var routeModel = product.id || rawModel;
        var sameModelPage = /^[a-z0-9-]+$/i.test(routeModel) && (product.detail || '') === 'products/' + routeModel.toLowerCase() + '.html';
        var detail = (sameModelPage || /^products\/brn-s04[1-7]\/$/i.test(product.detail || '')) ? '/' + escapeAttr(product.detail) :
            /^(RH38MINI|RHG3|RHE3S|RHC3PRO|BRN203|BRN102|BRN609|BRN607|BRC401)$/i.test(routeModel) ? '/products/' + routeModel.toLowerCase() + '.html' : '';
        if (activeCategory !== 'NEW RELEASE' && activeCategory !== 'ALL PRODUCTS' && detail) { var modelKey=routeModel.toUpperCase(); var watt=/^BRN-S04[1-7]$/.test(modelKey)?'0.5 W':campingWatts[modelKey]; var power=watt ? '<span class="br-camping-power">'+escapeHtml(watt)+'</span>' : ''; return '<div class="product-card br-camping-product"><div class="single_protfolio"><a class="br-catalog-card br-card-detail-link" href="'+detail+'" data-model="'+escapeAttr(rawModel)+'" aria-label="View '+escapeAttr(rawModel)+' details"><span class="br-camping-meta"><span class="br-camping-model">'+model+'</span>'+power+'</span><span class="br-camping-photo"><img src="'+image+'" alt="'+alt+'" loading="'+loading+'" decoding="async"></span></a></div></div>'; } return '<div class="col-lg-4 col-md-6 col-xs-12 col-sm-12 witr_all_mb_30 product-card">' +
            '<div class="single_protfolio"><button type="button" class="br-catalog-card" aria-haspopup="dialog" aria-label="Enlarge ' + escapeAttr(rawModel) + ' photo">' +
            '<img src="' + image + '" alt="' + alt + '" loading="' + loading + '" decoding="async">' +
            (sameModelPage ? '' : '<span class="br-card-brand" aria-hidden="true"><img src="/assets/images/logo2.png" alt="" width="500" height="100"></span>') + '</button>' +
            (detail ? '<a class="br-card-model" href="' + detail + '" aria-label="View ' + escapeAttr(rawModel) + ' details">' + model + '</a>' :
            '<span class="br-card-model br-model-unlinked">' + model + '</span>') + '</div></div>';
    }

    document.addEventListener('br-catalog-related',function(event){var req=event.detail,mount=req&&req.mount;if(!(mount instanceof HTMLElement))return;mount.replaceChildren();mount.hidden=true;var current=String(req.model||'').toUpperCase(),seen=new Set([current]),pool=[];var selected=products.find(function(p){return (p.model||'').toUpperCase()===current||(p.id||'').toUpperCase()===current;});filteredProducts().forEach(function(p){if(selected&&catalogGroups[activeCategory]&&primaryCategory(p)!==primaryCategory(selected))return;var model=p.model||p.id,key=model.toUpperCase(),routeKey=String(p.id||model).toUpperCase(),slug=routeKey.toLowerCase();if(!/^[a-z0-9-]+$/.test(slug)||seen.has(key)||p===selected)return;var detail=p.detail||'';if(detail!=='products/'+slug+'.html'&&detail!=='products/'+slug+'/'){if(!/^(RH38MINI|RHG3|RHE3S|RHC3PRO|BRN203|BRN102|BRN609|BRN607|BRC401)$/.test(routeKey))return;detail='products/'+slug+'.html';}seen.add(key);pool.push({p:p,model:model,detail:detail});});if(!pool.length)return;for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=pool[i];pool[i]=pool[j];pool[j]=tmp;}var compact={RH38MINI:'Compact Camping Lantern',RHG3:'Dual-Light Camping Lantern',RHE3S:'Rechargeable Camping Light',RHC3PRO:'Camping Lantern',BRN203:'Night Light',BRN102:'Night Light',BRN609:'Night Light',BRN607:'Night Light',BRC401:'Ceiling Light'};var styleId='br-related-carousel-style';if(!document.getElementById(styleId)){var style=document.createElement('style');style.id=styleId;style.textContent=`.br-related-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}.br-related-heading h2{margin:0}.br-related-controls{display:flex;gap:6px}.br-related-controls[hidden]{display:none}.br-related-controls button{min-width:34px;min-height:30px;border:1px solid #dce5e8;border-radius:5px;color:#17465b;background:#fff;cursor:pointer}.br-related-controls button:disabled{opacity:.4;cursor:default}.br-catalog-related .br-related-grid{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:calc((100% - 30px)/4);overflow-x:auto;overscroll-behavior-inline:contain;scroll-snap-type:inline mandatory;scrollbar-width:thin;padding:2px 2px 5px}.br-related-link{scroll-snap-align:start;align-content:start}.br-related-link span{overflow-wrap:anywhere}.br-related-link small{font-size:inherit;font-weight:400}@media(max-width:650px){.br-catalog-related .br-related-grid{grid-auto-columns:calc((100% - 10px)/2)}}`;document.head.append(style);}var label=document.createElement('h2');label.textContent='Related Products';var list=document.createElement('div');list.className='br-related-grid';pool.slice(0,6).forEach(function(item){var a=document.createElement('a'),im=document.createElement('img'),badge=document.createElement('span');a.className='br-related-link';a.href='/'+item.detail;a.dataset.model=item.model;a.setAttribute('aria-label','View '+item.model+' details');im.src='/'+gridProductImage(item.p).replace(/^[/]+/,'');im.alt='';im.loading='lazy';var desc=compact[(item.p.id||item.model).toUpperCase()]||item.p.name||item.p.specs||item.p.category||'Lighting Product';var short=document.createElement('small');short.textContent=' | '+desc;badge.textContent=item.model;badge.append(short);a.append(im,badge);list.append(a);});var heading=document.createElement('div'),controls=document.createElement('div');heading.className='br-related-heading';controls.className='br-related-controls';list.tabIndex=0;list.setAttribute('aria-label','Scroll related products');var arrows=[-1,1].map(function(direction){var button=document.createElement('button');button.type='button';button.textContent=direction<0?'‹':'›';button.setAttribute('aria-label',direction<0?'Previous related products':'Next related products');button.addEventListener('click',function(){var first=list.firstElementChild;if(first)list.scrollBy({left:direction*(first.getBoundingClientRect().width+10),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});controls.append(button);return button;});function sync(){var end=list.scrollWidth-list.clientWidth;controls.hidden=end<=1;arrows[0].disabled=list.scrollLeft<=1;arrows[1].disabled=list.scrollLeft>=end-1;}list.addEventListener('scroll',sync,{passive:true});if(mount.brRelatedObserver)mount.brRelatedObserver.disconnect();mount.brRelatedObserver=new ResizeObserver(sync);mount.brRelatedObserver.observe(list);heading.append(label,controls);mount.append(heading,list);mount.hidden=false;sync();});
    // Refresh only on entry to a top-level category, not when its pager is used.
    var primaryOrder=null, primaryOrderCategory='', primaryOrderLayout='';
    function shuffleForCatalog(items){
        for(var i=items.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=items[i];items[i]=items[j];items[j]=tmp;}
        return items;
    }
    function topLevelOrder(items){
        if(activeCategory==='NEW RELEASE')return shuffleForCatalog(items.slice()).slice(0,12);
        if(!catalogGroups[activeCategory]&&activeCategory!=='LED LIGHT SOURCE'&&activeCategory!=='SOLAR LIGHTS')return items;
        var columns=desktopCategory.matches?4:(window.matchMedia('(min-width:768px)').matches?3:2);
        var layout=columns+':'+displayLimit;
        if(primaryOrder&&primaryOrderCategory===activeCategory&&primaryOrderLayout===layout)return primaryOrder;
        function rowCategory(p){var model=String(p.model||p.id||'').toUpperCase();return activeCategory==='HOME LIGHTING'&&/^BRN-S04[1-7]$/.test(model)?'SILICONE NIGHT LIGHTS':primaryCategory(p);}
        var buckets=new Map();
        shuffleForCatalog(items.slice()).forEach(function(p){
            var key=rowCategory(p);
            if(!buckets.has(key))buckets.set(key,[]);
            buckets.get(key).push(p);
        });
        var out=[], keys=Array.from(buckets.keys());
        while(out.length<items.length){
            var row=[], rowCounts=new Map(), perRow=Math.min(columns,displayLimit-(out.length%displayLimit),items.length-out.length);
            while(row.length<perRow){
                var available=shuffleForCatalog(keys.filter(function(key){return buckets.get(key).length>0;}));
                available.sort(function(a,b){return (rowCounts.get(a)||0)-(rowCounts.get(b)||0)||buckets.get(b).length-buckets.get(a).length;});
                var key=available[0];
                rowCounts.set(key,(rowCounts.get(key)||0)+1);
                row.push(buckets.get(key).pop());
            }
            out=out.concat(shuffleForCatalog(row));
        }
        // Spread each chosen page's products evenly among its actual rows.
        for(var offset=0;offset<out.length;offset+=displayLimit){
            var page=out.slice(offset,offset+displayLimit), groups=new Map(), rows=[];
            page.forEach(function(p){var key=rowCategory(p);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);});
            for(var index=0;index<page.length;index+=columns)rows.push({limit:Math.min(columns,page.length-index),items:[],counts:new Map()});
            Array.from(groups).sort(function(a,b){return b[1].length-a[1].length;}).forEach(function(entry){
                var key=entry[0];entry[1].forEach(function(product){
                    var available=shuffleForCatalog(rows.filter(function(row){return row.items.length<row.limit;}));
                    available.sort(function(a,b){return (a.counts.get(key)||0)-(b.counts.get(key)||0)||a.items.length-b.items.length;});
                    var target=available[0];target.items.push(product);target.counts.set(key,(target.counts.get(key)||0)+1);
                });
            });
            var mixed=[];rows.forEach(function(row){mixed=mixed.concat(shuffleForCatalog(row.items));});
            for(var n=0;n<mixed.length;n++)out[offset+n]=mixed[n];
        }
        primaryOrderCategory=activeCategory;primaryOrderLayout=layout;primaryOrder=out;
        return out;
    }
    window.matchMedia('(min-width:768px)').addEventListener('change',function(){if(products.length&&!grid.hidden)render();});
 function render() {
        displayLimit = activeCategory === "NEW RELEASE" || (desktopCategory.matches && activeCategory !== "ALL PRODUCTS") ? 12 : 9; var matches = topLevelOrder(filteredProducts());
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
        clean.searchParams.delete('q'); clean.searchParams.delete('series'); siliconeSeries = false;
        var slugs = {'CAMPING LIGHT':'camping-light','NIGHT LIGHT':'night-lamp','CEILING LIGHT':'ceiling-lamp','LED LIGHT SOURCE':'led-light-source','LED FLASH':'led-flash','HOME LIGHTING':'home-lighting','OUTDOOR LIGHTING':'outdoor-lighting','HEADLAMPS':'headlamps','SOLAR LIGHTS':'solar-lights','SOLAR WALL LIGHTS':'solar-wall-lights','SOLAR STREET LIGHTS':'solar-street-lights','SOLAR STAKE LIGHTS':'solar-stake-lights'};
        if (slugs[category]) clean.searchParams.set('category', slugs[category]);
        else clean.searchParams.delete('category');
        window.history.replaceState(null, '', clean);
        activeCategory = category;
        primaryOrder=null;
        activePage = 1;
        render();
    }

    function readTable(path) {
        return fetch(path, {cache:'no-cache'}).then(function (response) {
            if (!response.ok) throw new Error('Catalog HTTP ' + response.status);
            return response.text();
        }).then(function (csv) {
            return parseCsv(csv.replace(/^\uFEFF/, '')).filter(function (item) { return item.id; });
        });
    }

    Promise.all([readTable('/data/products.csv'), readTable('/products/runhui-catalog.csv'), readTable('/products/shengke-catalog.csv').catch(function(){return [];})]).then(function (tables) {
        var existing = tables[0];
        var ids = new Set(existing.map(function (p) { return p.id.toLowerCase(); }));
        var newItems = tables[1].filter(function (p) { return !ids.has(p.id.toLowerCase()); });
        var insertAt = existing.reduce(function (index, p, i) { return p.category === 'CAMPING LIGHT' ? i + 1 : index; }, 0);
        products = existing.slice(0, insertAt).concat(newItems, existing.slice(insertAt), tables[2]);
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
