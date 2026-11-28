<?php 
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    // core component
    function pixe_main_scripts(){
?>
window.Pixe = window.Pixe || {};

// core size
window.pixeDisplay = 'desktop';
window.pixeTabletWidth = <?php echo esc_js(pixe_device_width('tablet')); ?>;
window.pixeMobileWidth = <?php echo esc_js(pixe_device_width('mobile')); ?>;

// core functions
Pixe.ready = function(callback){
    if( document.readyState === 'loading' ){
        document.addEventListener('DOMContentLoaded', callback, { once: true });
    }else{
        // async like jQuery ready, so helpers printed later in the same block exist
        setTimeout(callback, 0);
    }
};
Pixe.load = function(callback){
    if( document.readyState === 'complete' ){
        callback();
    }else{
        window.addEventListener('load', callback, { once: true });
    }
};
Pixe.getDisplaySize = function(){
    if( typeof(window.matchMedia) == 'function' ){
        if( window.matchMedia('(max-width: ' + pixeMobileWidth + 'px)').matches ){
            window.pixeDisplay = 'mobile'
        }else if( window.matchMedia('(max-width: ' + pixeTabletWidth + 'px)').matches ){
            window.pixeDisplay = 'tablet'
        }else{
            window.pixeDisplay = 'desktop';
        }
    }else{
        if( window.innerWidth <= pixeMobileWidth ){
            window.pixeDisplay = 'mobile'
        }else if( window.innerWidth <= pixeTabletWidth ){
            window.pixeDisplay = 'tablet'
        }else{
            window.pixeDisplay = 'desktop';
        }
    }
}

Pixe.getDisplaySize();
if( document.readyState === 'loading' ){
    Pixe.ready(Pixe.getDisplaySize);
}
window.addEventListener('resize', Pixe.getDisplaySize);

// Slide a native DOM element; display can be block, flex, grid, etc.
Pixe.slideUp = function(element, duration = 300){
    return pixeSlide(element, false, duration);
}
Pixe.slideDown = function(element, duration = 300, display = 'block'){
    return pixeSlide(element, true, duration, display);
}
function pixeSlide(element, open, duration, display){
    var current = getComputedStyle(element);
    var currentDisplay = current.display;
    var hidden = currentDisplay === 'none';
    var properties = ['height', 'paddingTop', 'paddingBottom', 'marginTop', 'marginBottom'];
    var from = {}, to = {};
    properties.forEach(function(property){ from[property] = hidden? '0px': current[property]; });
    if( element.pixeSlideFinish ){ element.pixeSlideFinish(); }
    // pin the display inline so a class toggled by the caller can't show or hide the element mid-animation
    element.style.display = open? display: currentDisplay;
    var natural = getComputedStyle(element);
    properties.forEach(function(property){ to[property] = open? natural[property]: '0px'; });
    if( duration === 0 || typeof(element.animate) !== 'function' || (!open && hidden) ){
        element.style.display = open? display: 'none';
        return function(){};
    }
    var overflow = element.style.overflow;
    element.style.overflow = 'hidden';
    var animation = element.animate([from, to], { duration: duration, easing: 'ease-in-out' });
    function finish(){
        if( element.pixeSlideFinish !== finish ) return;
        animation.onfinish = null;
        animation.cancel();
        element.style.overflow = overflow;
        element.style.display = open? display: 'none';
        delete element.pixeSlideFinish;
    }
    element.pixeSlideFinish = finish;
    animation.onfinish = finish;
    return finish;
}

// Animate CSS properties on a native element and retain their final values.
Pixe.animate = function(element, styles, duration = 400, complete){
    var from = {}, to = {};
    var computed = getComputedStyle(element);
    Object.keys(styles).forEach(function(key){
        from[key] = computed[key];
        to[key] = typeof styles[key] === 'number' && key !== 'opacity'? styles[key] + 'px': String(styles[key]);
    });
    if( element.pixeAnimation ){ element.pixeAnimation.cancel(); }
    Object.assign(element.style, to);
    if( typeof element.animate !== 'function' || duration === 0 ){
        if( complete ){ complete(); }
        return;
    }
    var animation = element.animate([from, to], { duration: duration, easing: 'ease-in-out' });
    element.pixeAnimation = animation;
    animation.onfinish = function(){
        if( element.pixeAnimation === animation ){ delete element.pixeAnimation; }
        if( complete ){ complete(); }
    };
};

// throttling
Pixe.throttle = function(func, threshold = 7, funcAlways){
    var timeout;

    return function throttled(){
        var obj = this, args = arguments;
        
        if( funcAlways ){
            funcAlways.apply(obj, args);
        }
        function delayed(){
            func.apply(obj, args);
            timeout = null;
        };

        if( !timeout ){
            timeout = setTimeout(delayed, threshold);
        }
    };
}

// debounce function
Pixe.debounce = function(func, threshold = 800, execAsap = false){
    if( !threshold ) return func;
    
    var timeout;

    return function debounced(){
        var obj = this, args = arguments;

        if( timeout ){
            clearTimeout(timeout);
        }else if( execAsap ){
            func.apply(obj, args);
        }

        timeout = setTimeout(function(){
            if( !execAsap ){
                func.apply(obj, args);
            }
            timeout = null;
        }, threshold);
    };
}

// format number
Pixe.formatNumber = function(number, decimalPoints = 2, thousandSeparator = ',', decimalSeparator = '.'){
    if(typeof number !== 'number') return '-';

    // Ensure the number is a float
    const parts = parseFloat(number).toFixed(decimalPoints).split('.');

    // Add the thousand separators to the integer part
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator);

    // Join integer and decimal part with the custom decimal separator
    return parts.join(decimalSeparator);
}

// Accept an Element, an array of Elements, or a NodeList.
Pixe.sequenceAnimation = function(items, options){
    var elements = items && items.nodeType? [items]: Array.from(items || []);
    var delay = options && typeof(options.delay) !== 'undefined'? options.delay: 150;
    var timeout = delay;

    elements.forEach(function(item){ item.classList.add('pixe-seq-anim'); });
    elements.forEach(function(item){
        setTimeout(function(){
            item.classList.add('pixe-animated');
        }, timeout);
        timeout += delay;
    });
}

Pixe.setCookie = function(cname, cvalue, expires){
    if( typeof(expires) != 'undefined' ){
        if( expires == 0 ){ expires = 86400; }

        var now = new Date();
        var new_time  = now.getTime() + (parseInt(expires) * 1000);
        now.setTime(new_time);

        expires = now.toGMTString();
    }

    document.cookie = cname + "=" + encodeURIComponent(cvalue) + "; expires=" + expires + "; path=/";
}

// end core functions
<?php
    }

    function pixe_ajax_script(){
?>
// Encode nested settings using the same PHP bracket notation.
Pixe.encodeFormData = function(data){
    var form = new URLSearchParams();
    function append(key, value){
        if( Array.isArray(value) ){
            value.forEach(function(item, index){
                if( /\[\]$/.test(key) ){
                    form.append(key, item == null? '': item);
                }else{
                    append(key + '[' + (item != null && typeof(item) === 'object'? index: '') + ']', item);
                }
            });
        }else if( value != null && Object.prototype.toString.call(value) === '[object Object]' ){
            Object.keys(value).forEach(function(name){ append(key + '[' + name + ']', value[name]); });
        }else{
            if( typeof(value) === 'function' ){ value = value(); }
            form.append(key, value == null? '': value);
        }
    }
    Object.keys(data).forEach(function(key){ append(key, data[key]); });
    return form;
}

// Familiar AJAX options; returns a Promise and passes a native Response to callbacks.
// An error callback handles the failure; without one the Promise rejects.
Pixe.ajax = async function(options){
    var response, status = 'error';
    try{
        var method = (options.method || options.type || 'GET').toUpperCase();
        var url = new URL(options.url, document.baseURI);
        var headers = new Headers(options.headers || {});
        var data = options.data;
        if( data != null && Object.prototype.toString.call(data) === '[object Object]' && options.processData !== false ){
            data = options.contentType && options.contentType.includes('application/json')? JSON.stringify(data): Pixe.encodeFormData(data);
        }
        if( method === 'GET' || method === 'HEAD' ){
            if( data != null ){
                new URLSearchParams(data).forEach(function(value, key){ url.searchParams.append(key, value); });
            }
            data = undefined;
        }else if( options.contentType ){
            headers.set('Content-Type', options.contentType);
        }else if( options.contentType !== false && (typeof data === 'string' || data instanceof URLSearchParams) && !headers.has('Content-Type') ){
            headers.set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
        }
        response = await fetch(url.href, {
            method: method,
            headers: headers,
            body: data,
            credentials: options.credentials || 'same-origin',
            signal: options.signal
        });
        if( !response.ok ){
            var error = new Error('Request failed: HTTP ' + response.status);
            error.response = response;
            throw error;
        }
        status = 'parsererror';
        var result = response.status === 204 || method === 'HEAD'? null:
            options.dataType === 'json'? await response.json(): await response.text();
        status = 'success';
        if( options.success ){ await options.success(result, status, response); }
        return result;
    }catch(error){
        status = error.name === 'AbortError'? 'abort': status === 'parsererror'? 'parsererror': 'error';
        if( options.error ){
            await options.error(response, status, error);
            return null;
        }
        throw error;
    }finally{
        if( options.complete ){ await options.complete(response, status); }
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('ajax', 'pixe_ajax_script');

    function pixe_replace_content_script(){
?>
// Replace server-rendered HTML; element initialization is handled by the caller.
Pixe.replaceContent = async function(container, html){
    var doc = container.ownerDocument;
    var template = doc.createElement('template');
    template.innerHTML = html;

    if( typeof(Pixe.beforeReplaceContent) === 'function' ){ Pixe.beforeReplaceContent(container); }
    container.replaceChildren(template.content);
    if( typeof(Pixe.afterReplaceContent) === 'function' ){ Pixe.afterReplaceContent(container); }

};
<?php
    }
    Pixe_Dependency::get()->register_core_script('replace-content', 'pixe_replace_content_script');

    function pixe_load_content_script(){
?>
// Resolve with HTML on success, or null after reporting an error (safe for existing callers).
Pixe.loadContent = function(settings, options){
    options = options || {};
    var data = { action: 'pixe_render_item', settings: settings };
    Object.keys(options.data || {}).forEach(function(key){
        if( typeof(options.data[key]) !== 'undefined' ){ data[key] = options.data[key]; }
    });
    if( !data.security && pixeData.nonce ){ data.security = pixeData.nonce; }
    if( typeof(Pixe.prepareContentRequest) === 'function' ){ data = Pixe.prepareContentRequest(data); }

    return Pixe.ajax({
        url: pixeData.ajaxUrl,
        type: 'POST',
        data: data,
        dataType: 'html',
        headers: {
            'Accept': 'text/html, */*; q=0.01',
            'X-Requested-With': 'XMLHttpRequest'
        },
        signal: options.signal
    }).then(async function(html){
        if( typeof(options.onSuccess) === 'function' ){
            await options.onSuccess(html);
        }else if( options.container ){
            if( html ){
                await Pixe.replaceContent(options.container, html);
                if( typeof(options.onUpdate) === 'function' ){ options.onUpdate(options.container); }
                if( typeof(Pixe.contentUpdated) === 'function' ){ Pixe.contentUpdated(options.container); }
            }else if( typeof(options.onEmpty) === 'function' ){
                options.onEmpty(options.container);
            }
        }
        return html;
    }).catch(function(error){
        if( typeof(options.onError) === 'function' ){
            options.onError(error);
        }else if( error.name !== 'AbortError' ){
            console.error('Pixe content request failed', error);
        }
        return null;
    });
}
<?php
    }
    Pixe_Dependency::get()->register_core_script('load-content', 'pixe_load_content_script');

    function pixe_on_images_ready_script(){
?>
// Accept native roots (Element/Document, array, or NodeList); inspect descendants.
Pixe.onImagesReady = function(container, callback){
    var roots = container && container.nodeType? [container]: Array.from(container || []);
    var images = new Set();
    roots.forEach(function(root){
        root.querySelectorAll('img').forEach(function(image){ images.add(image); });
    });

    // Complete includes cached, failed, and empty images: none need waiting.
    var pending = Array.from(images).filter(function(image){ return !image.complete; });
    var remaining = pending.length;
    if( remaining === 0 ){ callback(); return; }

    pending.forEach(function(image){
        var settled = false;
        function finish(){
            if( settled ) return;
            settled = true;
            image.removeEventListener('load', finish);
            image.removeEventListener('error', finish);
            remaining--;
            if( remaining === 0 ){ callback(); }
        }

        image.addEventListener('load', finish);
        image.addEventListener('error', finish);
        // Cover an image that completed between discovery and listener setup.
        if( image.complete ){ finish(); }
    });
}
<?php
    }
    Pixe_Dependency::get()->register_core_script('on-images-ready', 'pixe_on_images_ready_script');

    function pixe_init_listing_filters_script(){
?>
// Shared pagination and layout behavior for gallery, post and taxonomy lists.
Pixe.loadListing = function(item, list, config, options){
    options = Object.assign({paged: '', category: '', action: 'replace', scrollToTop: true}, options);
    var replace = options.action === 'replace';
    var paginationSelector = '.pixe-pagination, .pixe-load-more, .pixe-infinite-scroll';
    function pagination(){ return Array.from(list.parentElement.children).filter(function(node){ return node !== list && node.matches(paginationSelector); }); }
    var preload = document.createElement('div');
    preload.className = 'pixe-now-loading pixe-style-1';
    preload.innerHTML = '<div class="pixe-icon"></div>';
    if( replace ){
        Pixe.animate(list, {opacity: 0}, 300);
        pagination().forEach(function(node){ Pixe.animate(node, {opacity: 0}, 300); });
        Object.assign(preload.style, {position: 'absolute', top: list.offsetTop + 'px', left: '0px', right: '0px', opacity: '0'});
        list.after(preload);
        Pixe.animate(preload, {opacity: 1}, 300);
        if( options.scrollToTop ){ window.scrollTo({top: item.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25, behavior: 'smooth'}); }
    }else if( options.preloadTarget ){ options.preloadTarget.before(preload); }
    var data = {action: config.action};
    data[config.pageKey || 'paged'] = options.paged;
    if( config.categoryKey ){ data[config.categoryKey] = options.category; }
    return Pixe.loadContent(JSON.parse(list.getAttribute('data-query') || '{}'), {
        data: data,
        onSuccess: function(html){
            var template = document.createElement('template');
            template.innerHTML = html;
            var result = template.content.querySelector(config.list);
            var items = result? Array.from(result.children): [];
            var controls = Array.from(template.content.children).filter(function(node){ return node.matches(paginationSelector); });
            var layout = list.getAttribute('data-layout');
            if( layout === 'masonry' && list.pixeMasonry ){ list.pixeMasonry.update(items, replace); }
            else if( layout === 'justified' && list.pixeJustified ){ list.pixeJustified.update(items, replace); }
            else if( layout === 'carousel' && list.pixeCarousel ){ list.pixeCarousel.update(items); }
            else{
                if( replace ){
                    if( Pixe.beforeReplaceContent ){ Pixe.beforeReplaceContent(list); }
                    list.replaceChildren.apply(list, items);
                }else{ list.append.apply(list, items); }
                Pixe.sequenceAnimation(items);
            }
            if( replace && layout !== 'carousel' ){
                pagination().forEach(function(node){ node.remove(); });
                list.after.apply(list, controls);
                item.dispatchEvent(new Event('pixeupdate'));
            }
            preload.remove();
            Pixe.animate(list, {opacity: 1}, 300);
            if( options.onSuccess ){ options.onSuccess(); }
        },
        onError: function(error){
            preload.remove();
            Pixe.animate(list, {opacity: 1}, 300);
            pagination().forEach(function(node){ Pixe.animate(node, {opacity: 1}, 300); node.classList.remove('pixe-loading'); });
            console.error('Pixe list request failed', error);
        }
    });
};

Pixe.initListingFilters = function(item, list, config){
    var category = '';
    var filter = config.filter? item.querySelector(':scope > ' + config.filter): null;
    if( filter && Pixe.initFilterBar ){ Pixe.initFilterBar(filter); }
    function load(options){ options.category = category; return Pixe.loadListing(item, list, config, options); }
    function more(button){
        if( button.classList.contains('pixe-loading') ) return;
        var page = parseInt(button.getAttribute('data-page'));
        var max = parseInt(button.getAttribute('data-max-page'));
        button.classList.add('pixe-loading');
        load({paged: page, action: 'append', preloadTarget: button, onSuccess: function(){
            button.classList.remove('pixe-loading');
            button.setAttribute('data-page', page + 1);
            if( page >= max ){ button.remove(); }
        }});
    }
    item.addEventListener('click', function(e){
        var target = e.target.closest('[data-filter], .pixe-pagination [data-page], .pixe-load-more');
        if( !target || !item.contains(target) ) return;
        if( target.matches('[data-filter]') ){
            if( !filter || !filter.contains(target) || target.classList.contains('pixe-active') ) return;
            Array.from(target.parentElement.children).forEach(function(node){ node.classList.toggle('pixe-active', node === target); });
            category = target.getAttribute('data-filter');
            load({paged: 1, scrollToTop: false});
        }else if( target.matches('.pixe-load-more') ){ more(target); }
        else{
            if( target.classList.contains('pixe-active') ) return;
            load({paged: target.getAttribute('data-page')});
        }
        e.preventDefault();
        e.stopPropagation();
    });
    function update(){
        item.querySelectorAll(':scope > .pixe-infinite-scroll').forEach(function(button){
            function scroll(){
                if( !button.isConnected ){ window.removeEventListener('scroll', scroll); return; }
                if( button.getBoundingClientRect().top < window.innerHeight ){ more(button); }
            }
            window.addEventListener('scroll', scroll);
        });
    }
    item.addEventListener('pixeupdate', update);
    update();
};
<?php
    }
    Pixe_Dependency::get()->register_script('init-listing-filters', 'pixe_init_listing_filters_script');

    function pixe_init_listing_layout_script(){
?>
Pixe.initListingLayout = function(list, gallery = false){
    if( !list ) return;
    var layout = list.getAttribute('data-layout');
    if( layout === 'masonry' && Pixe.Masonry ){
        Pixe.onImagesReady(list, function(){ new Pixe.Masonry(list, {itemSelector: gallery? '.pixe-grid-item': '.pixe-column'}); });
    }else if( layout === 'justified' && Pixe.Justified ){
        Pixe.onImagesReady(list, function(){ new Pixe.Justified(list); });
    }else if( layout === 'carousel' && Pixe.Carousel ){
        new Pixe.Carousel(list, {gridSelector: '.pixe-column'});
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('init-listing-layout', 'pixe_init_listing_layout_script');

    function pixe_trigger_location_script(){
?>
var pixeTriggerCleanups = new WeakMap();
// Return a cleanup function; reinitializing an element replaces its old listener.
Pixe.triggerLocation = function(element, settings){
    settings = settings || {};
    if( pixeTriggerCleanups.has(element) ){ pixeTriggerCleanups.get(element)(); }
    var location = settings.location;
    if( typeof(location) === 'undefined' ){
        try { location = JSON.parse(element.getAttribute('data-trigger-location') || 'null'); }
        catch(error){ location = null; }
    }
    var active = true;
    function cleanup(){
        active = false;
        window.removeEventListener('scroll', animate);
        if( pixeTriggerCleanups.get(element) === cleanup ){ pixeTriggerCleanups.delete(element); }
    }
    function animate(){
        if( !active ) return;
        if( !element.isConnected ){ cleanup(); return; }
        var l = 1;
        if( location ){
            switch(window.pixeDisplay){
                case 'mobile':
                    if( location.m ){ l = location.m; break; }
                case 'tablet':
                    if( location.t ){ l = location.t; break; }
                case 'desktop':
                    if( location.d ){ l = location.d; break; }
            }
        }
        var top = element.getBoundingClientRect().top + window.scrollY;
        if( l == -1 || window.scrollY + window.innerHeight * l >= top ){
            cleanup();
            if( typeof(settings.onSuccess) === 'function' ){ settings.onSuccess(); }
        }
    }
    pixeTriggerCleanups.set(element, cleanup);
    window.addEventListener('scroll', animate, { passive: true });
    animate();
    return cleanup;
}
<?php
    }
    Pixe_Dependency::get()->register_script('trigger-location', 'pixe_trigger_location_script');

    function pixe_on_swipe_script(){
?>
// Dispatch native bubbling swipeleft/swiperight events once per element.
Pixe.onSwipe = function(element, settings){
    if( element.pixeSwipeReady ) return;
    element.pixeSwipeReady = true;
    settings = settings || {};
    var mouseEvent = typeof(settings.mouseEvent) === 'undefined'? true: settings.mouseEvent;
    var threshold = typeof(settings.swipeThreshold) === 'undefined'? 150: settings.swipeThreshold;
    var allowedTime = typeof(settings.allowedTime) === 'undefined'? 300: settings.allowedTime;
    var startX = 0;
    var startTime = 0;
    var gesture = null;
    var touchID = null;
    var lastTouchTime = -Infinity;

    function start(event){
        var touch = event.type === 'touchstart';
        if( !touch && (event.button !== 0 || Date.now() - lastTouchTime < 800) ) return;
        if( touch && event.touches.length !== 1 ){ cancel(); return; }
        var point = touch? event.touches[0]: event;
        if( touch ){ lastTouchTime = Date.now(); touchID = point.identifier; }
        gesture = touch? 'touch': 'mouse';
        startX = point.clientX;
        startTime = Date.now();
    }
    function end(event){
        var touch = event.type === 'touchend';
        if( gesture !== (touch? 'touch': 'mouse') ) return;
        var point = touch? Array.from(event.changedTouches).find(function(item){ return item.identifier === touchID; }): event;
        if( !point ) return;
        if( touch ){ lastTouchTime = Date.now(); }
        var distance = point.clientX - startX;
        var elapsed = Date.now() - startTime;
        cancel();
        if( elapsed <= allowedTime && Math.abs(distance) > threshold ){
            element.dispatchEvent(new CustomEvent(distance > 0? 'swiperight': 'swipeleft', { bubbles: true }));
        }
    }
    function cancel(){ gesture = null; touchID = null; }
    function leave(){ if( gesture === 'mouse' ){ cancel(); } }
    function preventDrag(event){ event.preventDefault(); }
    element.addEventListener('touchstart', start, { passive: true });
    element.addEventListener('touchend', end, { passive: true });
    element.addEventListener('touchcancel', cancel, { passive: true });
    if( mouseEvent ){
        element.addEventListener('mousedown', start);
        element.addEventListener('mouseup', end);
        element.addEventListener('mouseleave', leave);
        element.addEventListener('dragstart', preventDrag);
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('on-swipe', 'pixe_on_swipe_script');

    Pixe_Dependency::get()->register_connected_script(array(
        'init-listing-filters' => array('load-content'),
        'init-listing-layout' => array('on-images-ready'),
        'load-content' => array('ajax', 'replace-content'),
        'carousel' => array('on-swipe'),
        'collection_slider' => array('on-swipe')
    ));

    // lightbox script
    function pixe_lightbox_script(){
?>
Pixe.lightGallery = function(container){
    var lgPlugins = [];
    if( typeof(lgVideo) != 'undefined' ){ lgPlugins.push(lgVideo); }
    if( typeof(lgShare) != 'undefined' ){ lgPlugins.push(lgShare); }
    if( typeof(lgZoom) != 'undefined' ){ lgPlugins.push(lgZoom); }
    if( typeof(lgThumbnail) != 'undefined' ){ lgPlugins.push(lgThumbnail); }
    
    // lightGallery builds its markup by string concatenation, so escape what it reads from the page
    // (other item options can only come from data-*, which are removed below)
    function escUrl(url){ return url.replace(/["'<>\s]/g, encodeURIComponent); }
    function escItems(lg){
        if( !lg || !lg.galleryItems ) return;
        lg.galleryItems.forEach(function(item){
            if( typeof(item.alt) == 'string' ){
                item.alt = item.alt.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            }
            ['src', 'thumb'].forEach(function(key){
                if( typeof(item[key]) == 'string' ) item[key] = escUrl(item[key]);
            });
        });
    }

    var groups = [];
    container.querySelectorAll('.pixe-lightbox').forEach(function(link){
        if( link.getAttribute('data-lg-id') ) return;

        // Only web URLs (including relative URLs and fragments) may enter the lightbox.
        if( !link.getAttribute('href') || ['http:', 'https:'].indexOf(link.protocol) === -1 ){
            link.removeAttribute('href');
            link.classList.remove('pixe-lightbox');
            return;
        }

        // every data-* attribute becomes a lightGallery item option (data-sub-html is raw HTML), keep only ours
        // (lightbox group + the button / typography preset styles of the Button and Link elements)
        var keepAtts = ['data-lightbox-group', 'data-button-preset', 'data-typo-preset'];
        Array.prototype.slice.call(link.attributes).forEach(function(attr){
            if( attr.name.indexOf('data-') === 0 && keepAtts.indexOf(attr.name) === -1 ){
                link.removeAttribute(attr.name);
            }
        });
        
        // convert video file data
        var href = link.getAttribute('href');
        if( href && href.endsWith('.mp4') ){
            link.setAttribute('data-video', JSON.stringify({
                source: [{src: escUrl(href), type: "video/mp4"}],
                attributes: {preload: false, playsinline: true, controls: true, muted: false}
            }));
            link.removeAttribute('href');
        }

        var groupSlug = link.getAttribute('data-lightbox-group');

        // group images
        if( groupSlug ){
            if( groups.indexOf(groupSlug) == -1 ){
                groups.push(groupSlug);
            }

        // individual image
        }else{
            escItems(lightGallery(link, {
                selector: 'this',
                plugins: lgPlugins,
                zoomFromOrigin: false,
                download: false,
                getCaptionFromTitleOrAlt: false,
                mobileSettings: {
                    showCloseIcon: true
                }
            }));
        }
    });

    // group images
    for( var i in groups ){
        escItems(lightGallery(container, {
            selector: '.pixe-lightbox[data-lightbox-group="' + groups[i] + '"]',
            plugins: lgPlugins,
            zoomFromOrigin: false,
            getCaptionFromTitleOrAlt: false,
            mobileSettings: {
                showCloseIcon: true
            }
        }));
    }
};
Pixe.gLightbox = function(container){
    var groups = [];

    container.querySelectorAll('.pixe-lightbox').forEach(function(link){
        // Only web URLs (including relative URLs and fragments) may enter the lightbox.
        if( !link.getAttribute('href') || ['http:', 'https:'].indexOf(link.protocol) === -1 ){
            link.removeAttribute('href');
            link.classList.remove('pixe-lightbox');
            return;
        }
        if( link.classList.contains('pixe-lb-init') ) return;

        var groupSlug = link.getAttribute('data-lightbox-group');

        if( groupSlug ){
            if( groups.indexOf(groupSlug) == -1 ){
                groups.push(groupSlug);
            }
        }else{
            link.addEventListener('click', function(e){
                e.preventDefault();
                e.stopPropagation();
                if( ['http:', 'https:'].indexOf(this.protocol) === -1 ) return;
                GLightbox({
                    elements: [{ href: this.href }],
                    touchNavigation: true,
                    loop: false,
                    plyr: {
                        css: <?php echo wp_json_encode(add_query_arg('ver', PIXE_VERSION, PIXE_URL . '/plugins/glightbox/dist/css/plyr.css')); ?>,
                        js: <?php echo wp_json_encode(add_query_arg('ver', PIXE_VERSION, PIXE_URL . '/plugins/glightbox/dist/js/plyr.js')); ?>,
                        config: {
                            iconUrl: <?php echo wp_json_encode(PIXE_URL . '/plugins/glightbox/dist/plyr.svg'); ?>
                        }
                    }
                }).open();

            });
        }
        link.classList.add('pixe-lb-init');
    });
    
    // group images
    for( var i in groups ){
        GLightbox({
            selector: '.pixe-lightbox[data-lightbox-group="' + groups[i] + '"]',
            touchNavigation: true,
            loop: true,
            zoomable: true,
            plyr: {
                css: <?php echo wp_json_encode(add_query_arg('ver', PIXE_VERSION, PIXE_URL . '/plugins/glightbox/dist/css/plyr.css')); ?>,
                js: <?php echo wp_json_encode(add_query_arg('ver', PIXE_VERSION, PIXE_URL . '/plugins/glightbox/dist/js/plyr.js')); ?>,
                config: {
                    iconUrl: <?php echo wp_json_encode(PIXE_URL . '/plugins/glightbox/dist/plyr.svg'); ?>
                }
            }
        });
    }
};
Pixe.lightbox = function(container){
    if( typeof(lightGallery) != 'undefined' ){
        Pixe.lightGallery(container);
    }else if( typeof(GLightbox) != 'undefined' ){
        Pixe.gLightbox(container);
    }
};
Pixe.ready(function(){ Pixe.lightbox(document.body); });
<?php
    }
    Pixe_Dependency::get()->register_script('lightbox', 'pixe_lightbox_script');

    // background parallax script
    function pixe_bg_parallax_core_script(){
?>
// parallax background
Pixe.initParallaxBackground = function(container){
    container.querySelectorAll('.pixe-bg-image[data-parallax]').forEach(function(bg){
        var wrap = bg.parentElement;
        var speed = parseInt(bg.getAttribute('data-parallax')) / 100;
        if( speed === 0 ) return;

        function setHeight(){
            var newHeight = wrap.offsetHeight;
            var screenHeight = window.innerHeight;
            if( speed > 0 ){
                newHeight += (screenHeight - newHeight) * speed;
            }else if( speed < 0 ){
                newHeight += (screenHeight + newHeight) * Math.abs(speed);
            }
            bg.style.height = newHeight + 'px';
        }
        function setPosition(){
            var wrapTopPos = wrap.getBoundingClientRect().top + window.scrollY;
            var wrapBottomPos = wrapTopPos + wrap.offsetHeight;
            var scrollPos = window.scrollY;
            var screenHeight = window.innerHeight;
            if( scrollPos + screenHeight > wrapTopPos && scrollPos < wrapBottomPos ){
                if( speed > 0 ){
                    bg.style.transform = 'translate(0px, ' + ((scrollPos - wrapTopPos) * speed) + 'px)';
                }else if( speed < 0 ){
                    bg.style.transform = 'translate(0px, ' + ((scrollPos + screenHeight - wrapTopPos) * speed) + 'px)';
                }
            }
        }
        function update(){
            setHeight();
            setPosition();
        }
        update();
        Pixe.load(update);
        window.addEventListener('resize', update);
        window.addEventListener('scroll', Pixe.throttle(setPosition));
    });
};
<?php
    }
    function pixe_bg_parallax_script(){
?>
Pixe.ready(function(){ Pixe.initParallaxBackground(document.body); });
<?php
    }
    Pixe_Dependency::get()->register_core_script('bg-parallax', 'pixe_bg_parallax_core_script');
    Pixe_Dependency::get()->register_script('bg-parallax', 'pixe_bg_parallax_script');

    // background video script
    function pixe_video_core_script(){
?>
// video bg
Pixe.video = {
    vimeoJs: false,
    youtubeJs: false,
    youtubeIframeReady: false,
    mediaFrameId: 0,
    
    resizePortrait: function(item){
        if( !item || item.offsetWidth === 0 ) return;
        var videos = Array.from(item.querySelectorAll('.pixe-fvideo'));
        if( item.matches('.pixe-fvideo') ){ videos.push(item); }
        videos.forEach(function(fvideo){
            var iframe = Array.from(fvideo.children).find(function(child){ return child.matches('iframe'); });
            var container = fvideo.parentElement;
            if( !iframe || !container.matches('.pixe-fvideo-wrap') ) return;
            var ratio = parseInt(iframe.getAttribute('height')) / parseInt(iframe.getAttribute('width'));
            if( isNaN(ratio) ){ ratio = 0.5625; }
            if( container.offsetHeight / container.offsetWidth > ratio ){
                fvideo.style.width = container.offsetHeight / ratio + 'px';
                fvideo.style.height = container.offsetHeight + 'px';
            }else{
                fvideo.style.width = '';
                fvideo.style.height = '';
            }
        });
    },

    initVimeo: function(){
        var t = this;
        if( !t.vimeoJs ){
            t.vimeoJs = true;
            var tag = document.createElement('script');
            tag.src = "https://player.vimeo.com/api/player.js";

            var firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        }
    },

    initYoutube: function(){
        var t = this;
        if( !t.youtubeJs ){
            t.youtubeJs = true;
            var tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";

            var firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = function(){
                t.youtubeIframeReady = true;
            }
        }
    },

    initMedia: function(container){
        var t = this;
        container.querySelectorAll('[data-js-api]').forEach(function(media){
            var api = media.getAttribute('data-js-api');
            if( api === 'youtube' ){
                t.initYoutubeMedia(media);
            }else if( api === 'vimeo' ){
                t.initVimeoMedia(media);
            }else if( api === 'html5' ){
                t.setHtml5Video(media);
            }
        });
    },

    initVimeoMedia: function(iframe){
        var t = this;
        t.initVimeo();

        // set id if not exists
        var id = iframe.getAttribute('id');
        if( !id ){
            t.mediaFrameId++;
            id = 'pixe-iframe-media-' + t.mediaFrameId;
            iframe.setAttribute('id', id);
        } 

        if( typeof(Vimeo) != 'undefined' && Vimeo.Player && document.body.contains(iframe) ){
            t.setVimeoMedia(iframe);
        }else{
            var i = setInterval(function(){
                if( typeof(Vimeo) != 'undefined' && Vimeo.Player && document.body.contains(iframe) ){
                    t.setVimeoMedia(iframe);
                    clearInterval(i);
                }
            }, 500);
        }
    },

    setVimeoMedia: function(iframe){

        var startTime = iframe.getAttribute('data-start-time') || 0;
        var endTime = iframe.getAttribute('data-end-time') || 0;
        var isBackground = iframe.getAttribute('data-background');
        var isLoop = iframe.getAttribute('data-loop');
        var isMuted = iframe.getAttribute('data-muted');
        var isAutoplay = iframe.getAttribute('data-autoplay');

        // video atts
        var videoAtts = {
            id: iframe.getAttribute('data-video-id'),
            isLoop: isLoop? 1: 0
        };
        if( isBackground ){
            videoAtts.background = true;
        }

        // player
        var id = iframe.getAttribute('id');
        var fvideo = iframe.parentElement;
        fvideo.id = id;
        iframe.remove();

        var player = new Vimeo.Player(iframe.getAttribute('id'), videoAtts);
        fvideo.pixePlayer = player;
        fvideo.setAttribute('data-js-api', 'vimeo');

        player.on('loaded', function(){
            Pixe.video.resizePortrait(fvideo);
        });

        // action
        if( startTime ){
            player.setCurrentTime(startTime);
        }
        if( endTime ){
            player.addCuePoint(endTime);
            player.on('cuepoint', function(e){
                if( e.time == endTime ){
                    if( isLoop ){
                        player.setCurrentTime(startTime);
                    }else{
                        player.pause();
                    }
                }
            });
        }

        if( isBackground ){
            player.setVolume(0);
            player.play();
        }else{
            if( isMuted ){
                player.setVolume(0);
            }
            if( isAutoplay ){
                player.play();
            } 
        }

    },

    initYoutubeMedia: function(iframe){
        var t = this;
        t.initYoutube();

        // set id if not exists
        var id = iframe.getAttribute('id');
        if( !id ){
            t.mediaFrameId++;
            id = 'pixe-iframe-media-' + t.mediaFrameId;
            iframe.setAttribute('id', id);
        } 
        
        if( t.youtubeIframeReady && document.body.contains(iframe) ){
            t.setYoutubeMedia(iframe);
        }else{
            var i = setInterval(function(){
                if( t.youtubeIframeReady && document.body.contains(iframe) ){
                    t.setYoutubeMedia(iframe);
                    clearInterval(i);
                }
            }, 500);
        }
        
    },

    setYoutubeMedia: function(iframe){
        var t = this;
        var startTime = iframe.getAttribute('data-start-time') || 0;
        var endTime = iframe.getAttribute('data-end-time') || 0;
        var isBackground = iframe.getAttribute('data-background');
        var isLoop = iframe.getAttribute('data-loop');
        var isMuted = iframe.getAttribute('data-muted');
        var isAutoplay = iframe.getAttribute('data-autoplay');

        // video atts
        var videoAtts = {
            videoId: iframe.getAttribute('data-video-id'),
            events: {
                'onReady': function (event){
                    if( isBackground ){
                        event.target.mute();
                        event.target.playVideo();
                    }else{
                        if( isMuted ){
                            event.target.mute();
                        }
                        if( isAutoplay ){
                            event.target.playVideo();
                        }
                    }
                    
                },
                'onStateChange': function(event){
                    if( event.data == 0 && event.target && event.target.seekTo ){
                        if( isLoop ){
                            event.target.seekTo(startTime);
                        }else{
                            event.target.pauseVideo();
                        }
                        
                    }
                }
            }
        }
        if( iframe.getAttribute('data-background') ){
            videoAtts.playerVars = {
                'autoplay': 1, 
                'controls': 0,
                'rel': 0,
                'start': startTime,
                'end': endTime,
            };
        }else{
            videoAtts.playerVars = {
                'start': startTime,
                'end': endTime
            }
        }
        
        // init
        new YT.Player(iframe.getAttribute('id'), videoAtts);

        // resize video
        var playerFrame = document.getElementById(iframe.id);
        if( playerFrame && playerFrame.parentElement.matches('.pixe-fvideo') ){
            t.resizePortrait(playerFrame.parentElement);
        }
    },

    setHtml5Video: function(video){
        var loop = video.loop;
        var autoplay = video.autoplay;
        var startTime = video.getAttribute('data-start-time');
        var endTime = video.getAttribute('data-end-time');
        
        if( startTime ){
            video.addEventListener('loadedmetadata', function(){
                this.currentTime = startTime
            });
        }
        if( loop ){
            video.addEventListener('timeupdate', function(){
                if( (endTime && this.currentTime > endTime) || this.ended ){
                    this.currentTime = startTime? startTime: 0;
                    this.play();
                }
            });
        }
        
        if( autoplay && video.paused ){
            video.currentTime = startTime? startTime: 0;
            video.muted = true;
            video.play();
        }
    },

    playVideo: function(iframe){
        if( iframe.getAttribute('data-js-api') === 'youtube' ){
            var player = YT.get(iframe.id);
            player.playVideo();
        }else{
            var fvideo = iframe.closest('.pixe-fvideo');
            if( fvideo && fvideo.getAttribute('data-js-api') === 'vimeo' && fvideo.pixePlayer ){
                fvideo.pixePlayer.play();
            }
        }
    },
};
<?php
    }
    function pixe_bg_video_script(){
?>
Pixe.ready(function(){
    Pixe.video.resizePortrait(document.body);
    Pixe.video.initMedia(document.body);
});
<?php
    }
    Pixe_Dependency::get()->register_core_script('video-js', 'pixe_video_core_script');
    Pixe_Dependency::get()->register_script('video-js', 'pixe_bg_video_script');

    // animation script
    function pixe_animation_script(){
?>
Pixe.ready(function(){
    document.querySelectorAll('[data-anim-location]').forEach(function(item){
        var location = JSON.parse(item.getAttribute('data-anim-location') || '{}');
        var repeat = location && location.repeat;
        var startHidden = getComputedStyle(item).opacity == 0;
        var observer;
        // own animation only: these events bubble, and a child that animates forever (form spinner, rotating text) would lock the guard below
        item.addEventListener('animationstart', function(e){ if( e.target === item ){ item.classList.add('pixe-animating'); } });
        // re-check once the fade ends: a scroll back across the trigger during the fade is skipped by the guard below
        function end(e){ if( e.target !== item ) return; item.classList.remove('pixe-animating'); animate(); }
        item.addEventListener('animationend', end);
        item.addEventListener('animationcancel', end);
        function recheck(){ if( !document.hidden ){ animate(); } }
        function stop(){
            window.removeEventListener('scroll', animate);
            document.removeEventListener('visibilitychange', recheck);
            window.removeEventListener('pageshow', recheck);
            window.removeEventListener('focus', recheck);
            observer.disconnect();
        }
        function animate(){
            if( item.classList.contains('pixe-animating') ) return;
            var l = 1;
            switch(window.pixeDisplay){
                case 'mobile': if( location && location.m ){ l = location.m; break; }
                case 'tablet': if( location && location.t ){ l = location.t; break; }
                case 'desktop': if( location && location.d ){ l = location.d; break; }
            }
            if( l == -1 ){ item.classList.add('pixe-animated'); stop(); }
            else if( window.innerHeight * l >= item.getBoundingClientRect().top ){
                if( !item.classList.contains('pixe-animated') ){
                    item.classList.add('pixe-animated');
                    if( !repeat ){ stop(); }
                }
            // only repeat items hide again: a one-shot item stopped listening when it started, so if the screen got shorter
            // or the page bounced during the fade (mobile toolbar, in-app browser), hiding it here would leave it blank for good
            }else if( repeat && item.classList.contains('pixe-animated') ){
                if( startHidden ){ Pixe.animate(item, {opacity: 0}, 150, function(){ item.style.opacity = ''; }); }
                item.classList.remove('pixe-animated');
            }
        }
        // every item checks on every scroll until it has shown (one-shot) or for good (repeat)
        // the scroll listener is never dropped while an item is out of view: the observer only reports on rendered frames,
        // so in a hidden, covered or long-idle tab it can miss an item scrolling in and the item would stay invisible
        // the observer still checks on entering, so an item that lands in view after a jump or a layout shift shows without another scroll
        observer = new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                if( entry.isIntersecting || repeat ){ animate(); }
            });
        });
        observer.observe(item);
        window.addEventListener('scroll', animate);
        // the tab comes back (shown again, restored from back/forward cache, window focused): show what is already in view
        document.addEventListener('visibilitychange', recheck);
        window.addEventListener('pageshow', recheck);
        window.addEventListener('focus', recheck);
        animate();
    });
});
<?php
    }
    Pixe_Dependency::get()->register_script('animation', 'pixe_animation_script');

    // justified script
    function pixe_justified_script(){
?>
Pixe.Justified = function(container){
    var t = this;
    t.container = container;
    container.pixeJustified = t;
    t.items = Array.from(container.children).filter(function(item){ return item.matches('.pixe-grid-item'); });
    t.animate();
    t.onResize = Pixe.debounce(function(e){
        if( container.pixeJustified !== t || !container.isConnected ){
            window.removeEventListener('resize', t.onResize);
            container.removeEventListener('changeheight', t.onResize);
            return;
        }
        if( container.clientWidth !== t.containerWidth || e.type === 'changeheight' ){ t.animate(); }
    });
    container.addEventListener('changeheight', t.onResize);
    window.addEventListener('resize', t.onResize);
};
Pixe.Justified.prototype = {
    update: function(items, replace = true){
        this.items = replace? Array.from(items): this.items.concat(Array.from(items));
        this.animate();
    },
    animate: function(){
        var t = this;
        t.container.replaceChildren();
        t.containerWidth = t.container.clientWidth;
        var row;
        t.items.forEach(function(item){
            item.classList.remove('pixe-init');
            if( !row ){ row = document.createElement('div'); row.className = 'pixe-justified-row'; t.container.append(row); }
            row.append(item);
            if( row.getBoundingClientRect().right - item.getBoundingClientRect().right < 200 ){
                row.classList.add('pixe-stretch'); row = null;
            }
        });
        clearInterval(t.interval);
        var queue = t.items.slice();
        t.interval = setInterval(function(){
            if( queue.length ){ queue.shift().classList.add('pixe-init'); }
            else{ clearInterval(t.interval); t.interval = null; }
        }, 150);
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('justified', 'pixe_justified_script');

    // masonry script
    function pixe_masonry_script(){
?>
Pixe.Masonry = function(container, settings){
    this.container = container;
    this.settings = Object.assign({delay: 150, itemSelector: '.pixe-grid-item'}, settings);
    this.items = Array.from(container.children).filter(function(item){ return item.matches(this.settings.itemSelector); }, this);
    container.classList.add('pixe-masonry');
    container.pixeMasonry = this;
    this.currentCol = '';
    this.animate();
    var t = this;
    this.onResize = Pixe.debounce(function(){
        if( container.pixeMasonry !== t || !container.isConnected ){ window.removeEventListener('resize', t.onResize); return; }
        t.animate();
    });
    window.addEventListener('resize', this.onResize);
};
Pixe.Masonry.prototype = {
    update: function(items, replace = true){
        items = Array.from(items);
        if( replace ){
            this.items = items;
            this.currentCol = '';
            this.animate();
        }else{
            this.items.push.apply(this.items, items);
            items.forEach(this.addItem, this);
        }
    },
    animate: function(){
        var t = this;
        var col = t.container.getAttribute('data-col') || 4;
        if( window.pixeDisplay === 'tablet' || window.pixeDisplay === 'mobile' ){ col = t.container.getAttribute('data-tablet-col') || col; }
        if( window.pixeDisplay === 'mobile' ){ col = t.container.getAttribute('data-mobile-col') || col; }
        if( t.currentCol == col ) return;
        t.currentCol = col;
        t.container.replaceChildren();
        t.columns = [];
        t.queue = [];
        for( var i = 0; i < col; i++ ){
            var column = document.createElement('div');
            column.className = 'pixe-masonry-column';
            t.container.append(column);
            t.columns.push(column);
        }
        t.items.forEach(function(item){ item.classList.remove('pixe-init'); t.addItem(item); });
    },
    addItem: function(item){
        var t = this;
        item.classList.add('pixe-masonry-item');
        var column = t.columns.reduce(function(a, b){ return a.offsetHeight <= b.offsetHeight? a: b; });
        column.append(item);
        t.queue.push(item);
        if( !t.interval ){
            t.interval = setInterval(function(){
                if( t.queue.length ){ t.queue.shift().classList.add('pixe-init'); }
                else{ clearInterval(t.interval); t.interval = null; }
            }, t.settings.delay);
        }
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('masonry', 'pixe_masonry_script');

    // filter bar script
    function pixe_filter_bar_script(){
?>
Pixe.initFilterBar = function(filter){
    if( !filter ) return;
    var existing = filter.querySelector(':scope > .pixe-filter-bar');
    if( !filter.hasAttribute('data-filter-bar') || filter.getAttribute('data-filter-bar') === 'border' ){
        if( existing ){ existing.remove(); }
        return;
    }
    if( existing ){
        if( existing.pixeReposition ){ existing.pixeReposition(); }
        return;
    }
    var bar = document.createElement('div');
    bar.className = 'pixe-filter-bar';
    bar.append(document.createElement('span'));
    filter.append(bar);
    function move(target, duration){
        if( target ){ Pixe.animate(bar, {top: target.offsetTop + target.offsetHeight, left: target.offsetLeft, width: target.offsetWidth}, duration); }
    }
    function active(){ return filter.querySelector(':scope > .pixe-active'); }
    bar.pixeReposition = function(){ move(active(), 0); };
    move(active(), 0);
    function over(e){
        if( !bar.isConnected ){ cleanup(); return; }
        var target = e.target.closest('[data-filter]');
        if( target && filter.contains(target) && !target.contains(e.relatedTarget) ){ move(target, 150); }
    }
    function out(e){
        if( !bar.isConnected ){ cleanup(); return; }
        var target = e.target.closest('[data-filter]');
        if( target && filter.contains(target) && !target.contains(e.relatedTarget) ){ move(active(), 150); }
    }
    function resize(){
        if( !bar.isConnected ){ cleanup(); return; }
        move(active(), 0);
    }
    function cleanup(){
        filter.removeEventListener('mouseover', over);
        filter.removeEventListener('mouseout', out);
        window.removeEventListener('resize', resize);
    }
    filter.addEventListener('mouseover', over);
    filter.addEventListener('mouseout', out);
    window.addEventListener('resize', resize);
    // the item widths change when a web font swaps in after init
    if( document.fonts ){ document.fonts.ready.then(resize); }
    Pixe.load(resize);
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('filter-bar', 'pixe_filter_bar_script');

    // collection slider
    function pixe_collection_script(){
?>
Pixe.CollectionSlider = function(slider){
    var content = slider.querySelector(':scope > .pixe-collection-content');
    if( !content ) return;
    var slides = Array.from(content.children).filter(function(slide){ return slide.matches('.pixe-wrapper:not(.pixe-is-overlay)'); });
    if( !slides.length ) return;
    var settings = JSON.parse(slider.getAttribute('data-slider') || '{}');
    var index = 0, previous, timeout, endTime, paused = false, remaining;
    var bullet = slider.querySelector(':scope > .pixe-bullet');
    var bullets = [];
    function autoplay(duration){
        clearTimeout(timeout);
        if( !settings.autoplay || paused ) return;
        duration = duration || parseFloat(slides[index].getAttribute('data-slide-duration')) || settings['slide-duration'] || 7000;
        endTime = Date.now() + Number(duration);
        timeout = setTimeout(function(){ if( slider.isConnected ){ show((index + 1) % slides.length); } }, duration);
    }
    function show(next){
        index = next;
        if( previous ){
            var old = previous;
            old.classList.add('pixe-anim-out');
            old.pixeSlideTimeout = setTimeout(function(){ old.classList.remove('pixe-anim-in', 'pixe-anim-out', 'pixe-active-slide'); delete old.pixeSlideTimeout; }, settings['in-duration'] || 500);
        }
        var slide = slides[index];
        if( slide.pixeSlideTimeout ){
            clearTimeout(slide.pixeSlideTimeout); delete slide.pixeSlideTimeout;
            slide.classList.remove('pixe-anim-in', 'pixe-anim-out', 'pixe-active-slide');
        }
        slide.classList.add('pixe-active-slide');
        setTimeout(function(){ slide.classList.add('pixe-anim-in'); }, 20);
        bullets.forEach(function(node, i){ node.classList.toggle('pixe-active', i === index); });
        previous = slide;
        autoplay();
    }
    if( bullet ){
        bullet.classList.add('pixe-init'); bullet.replaceChildren();
        slides.forEach(function(slide, i){
            var node = document.createElement('span');
            node.addEventListener('click', function(){ if( i !== index ){ show(i); } });
            bullet.append(node); bullets.push(node);
        });
    }
    var nav = slider.querySelector(':scope > .pixe-navigation');
    if( nav ){
        nav.classList.add('pixe-init');
        nav.addEventListener('click', function(e){
            var button = e.target.closest('.pixe-prev, .pixe-next');
            if( button && nav.contains(button) ){ show((index + (button.matches('.pixe-prev')? -1: 1) + slides.length) % slides.length); }
        });
    }
    Pixe.onSwipe(content);
    content.addEventListener('swipeleft', function(){ show((index + 1) % slides.length); });
    content.addEventListener('swiperight', function(){ show((index - 1 + slides.length) % slides.length); });
    if( settings.autoplay && settings['pause-on-hover'] ){
        slider.addEventListener('mouseenter', function(){ paused = true; remaining = Math.max(0, endTime - Date.now()); clearTimeout(timeout); });
        slider.addEventListener('mouseleave', function(){ paused = false; autoplay(remaining); });
    }
    show(0);
};
Pixe.ready(function(){
    document.querySelectorAll('.pixe-collection-slider').forEach(function(item){ new Pixe.CollectionSlider(item); });
});
<?php
    }
    Pixe_Dependency::get()->register_script('collection_slider', 'pixe_collection_script');

    // collection carousel
    function pixe_collection_carousel(){
?>
Pixe.ready(function(){
    document.querySelectorAll('.pixe-collection-carousel').forEach(function(item){ new Pixe.Carousel(item, {slideSelector: '.pixe-collection-content', gridSelector: '.pixe-column', controlsArea: 'children', syncNavPosition: false}); });
});
<?php
    }
    Pixe_Dependency::get()->register_script('collection_carousel', 'pixe_collection_carousel');

    // carousel script
    function pixe_carousel_script(){
?>
Pixe.Carousel = function(container, settings){
    this.settings = Object.assign({
        slideSelector: '.pixe-slides', gridSelector: '.pixe-grid-item', controlsArea: 'siblings', syncNavPosition: true,
        loop: !container.getAttribute('data-loop'), start: parseInt(container.getAttribute('data-start') || '1') - 1,
        move: Math.max(1, parseInt(container.getAttribute('data-move') || '1')),
        autoplay: container.getAttribute('data-autoplay'), activeClass: !!container.getAttribute('data-active-class'),
        animationTime: parseInt(container.getAttribute('data-speed') || '500'), animationDelay: parseInt(container.getAttribute('data-delay') || '7000'),
        pauseOnHover: !!container.getAttribute('data-poh')
    }, settings);
    this.container = container;
    this.slides = Array.from(container.children).find(function(child){ return child.matches(this.settings.slideSelector); }, this);
    if( !this.slides || container.pixeCarousel ) return;
    this.images = Array.from(this.slides.children).filter(function(child){ return child.matches(this.settings.gridSelector); }, this);
    this.overflow = getComputedStyle(this.slides).overflow;
    container.classList.add('pixe-carousel');
    container.pixeCarousel = this;
    this.init();
    var t = this;
    Pixe.onSwipe(container);
    container.addEventListener('swipeleft', function(){ t.next(true); });
    container.addEventListener('swiperight', function(){ t.prev(true); });
    if( t.settings.pauseOnHover ){
        container.addEventListener('mouseenter', function(){ t.pause = true; });
        container.addEventListener('mouseleave', function(){ t.pause = false; });
    }
    t.onResize = Pixe.debounce(function(){
        if( !container.isConnected ){ window.removeEventListener('resize', t.onResize); return; }
        t.setLastSlide(); t.bulletInit(); t.animate(t.currentStep); t.positionNav();
    });
    window.addEventListener('resize', t.onResize);
    t.bindControls();
};
Pixe.Carousel.prototype = {
    controls: function(selector){
        var parent = this.settings.controlsArea === 'siblings'? this.container.parentElement: this.container;
        return Array.from(parent.children).find(function(child){ return child.matches(selector); });
    },
    init: function(){
        var t = this;
        t.steps = t.images.length;
        t.currentStep = Math.max(0, Math.min(t.settings.start, t.steps - 1));
        t.dupeBefore = []; t.dupeAfter = [];
        if( !t.steps ){ t.bulletInit(); return; }
        if( t.settings.loop ){
            t.dupeBefore = t.getDupe(t.images.slice(-3));
            t.dupeAfter = t.getDupe(t.images);
            if( t.images.reduce(function(width, image){ return width + image.offsetWidth; }, 0) < t.slides.offsetWidth ){
                t.dupeAfter = t.dupeAfter.concat(t.getDupe(t.images));
            }
            t.slides.prepend.apply(t.slides, t.dupeBefore);
            t.slides.append.apply(t.slides, t.dupeAfter);
        }
        t.firstSlide = t.slides.firstElementChild;
        t.currentPos = -t.images[t.currentStep].offsetLeft;
        t.setPos(t.currentPos);
        t.setLastSlide(); t.bulletInit(); t.setActiveClass(); t.animateBulletThumbnail(t.currentStep);
        t.startInterval();
    },
    update: function(elements){
        clearInterval(this.interval);
        cancelAnimationFrame(this.contAnimationFrame);
        cancelAnimationFrame(this.animationFrame);
        this.contAnimationFrame = null;
        this.isAnimated = false;
        this.slides.replaceChildren.apply(this.slides, Array.from(elements));
        this.images = Array.from(this.slides.children).filter(function(child){ return child.matches(this.settings.gridSelector); }, this);
        this.init();
    },
    getDupe: function(elements){
        return elements.map(function(element){
            var clone = element.cloneNode(true);
            clone.classList.add('pixe-dupe');
            var lightboxes = clone.querySelectorAll(':scope > .pixe-lightbox');
            if( lightboxes.length ){
                lightboxes.forEach(function(link){ link.classList.remove('pixe-lightbox'); link.removeAttribute('data-lightbox-group'); });
                clone.addEventListener('click', function(e){
                    element.querySelectorAll('img').forEach(function(img){ img.click(); });
                    e.preventDefault(); e.stopPropagation();
                });
            }
            return clone;
        });
    },
    setPos: function(position){
        if( this.overflow === 'hidden' ){ this.firstSlide.style.marginLeft = position + 'px'; }
        else{ this.slides.style.transform = 'translateX(' + position + 'px)'; }
    },
    setLastSlide: function(){
        if( !this.images.length ) return;
        this.steps = this.images.length;
        if( this.settings.autoplay === 'cont' && this.dupeAfter.length ){
            this.startPos = -this.images[0].offsetLeft;
            this.endPos = -this.dupeAfter[0].offsetLeft;
        }else if( !this.settings.loop ){
            var last = this.images[this.images.length - 1];
            var start = last.offsetLeft + last.offsetWidth - this.slides.offsetWidth - 5;
            var index = this.images.findIndex(function(image){ return image.offsetLeft >= start; });
            if( index >= 0 ){ this.steps = index + 1; }
        }
    },
    setActiveClass: function(){
        if( !this.settings.activeClass ) return;
        var t = this;
        Array.from(t.slides.children).forEach(function(image){
            var pos = image.offsetLeft + image.offsetWidth / 2 + (t.overflow === 'hidden'? 0: t.currentPos);
            var active = pos > 0 && pos < t.slides.offsetWidth;
            image.classList.toggle('pixe-active-slide', active);
            image.classList.toggle('pixe-inactive-slide', !active);
        });
    },
    startInterval: function(){
        var t = this;
        clearInterval(t.interval);
        if( !t.steps || t.settings.autoplay === 'no' ) return;
        if( t.settings.autoplay === 'cont' && t.dupeAfter.length ){
            if( t.contAnimationFrame ) return;
            var last = performance.now();
            var speed = (parseInt(t.container.getAttribute('data-speed')) || 50) * (t.container.getAttribute('data-direction') === 'right'? 1: -1);
            function frame(now){
                if( !t.container.isConnected ){ t.contAnimationFrame = null; return; }
                var delta = speed * (now - last) / 1000; last = now;
                if( !t.pause && !t.isAnimated ){
                    t.currentPos += delta;
                    if( delta > 0 && t.currentPos >= t.startPos ){ t.currentPos = t.endPos; }
                    else if( delta < 0 && t.currentPos <= t.endPos ){ t.currentPos = t.startPos; }
                    t.setPos(t.currentPos); t.setActiveClass();
                    var offset = -t.currentPos;
                    t.images.forEach(function(image, index){ if( image.offsetLeft <= offset + 1 ){ t.currentStep = index; } });
                    t.updateBullets();
                }
                t.contAnimationFrame = requestAnimationFrame(frame);
            }
            t.contAnimationFrame = requestAnimationFrame(frame);
        }else{
            t.interval = setInterval(function(){
                if( !t.container.isConnected ){ clearInterval(t.interval); return; }
                if( !t.pause ){ t.next(); }
            }, t.settings.animationDelay);
        }
    },
    next: function(reset){
        this.animate(this.currentStep === this.steps - 1? 0: Math.min(this.currentStep + this.settings.move, this.steps - 1));
        if( reset ){ this.startInterval(); }
    },
    prev: function(reset){
        this.animate(this.currentStep === 0? this.steps - 1: Math.max(0, this.currentStep - this.settings.move));
        if( reset ){ this.startInterval(); }
    },
    animate: function(index){
        var t = this, target = t.images[index];
        if( !target ) return;
        var from = t.currentPos;
        var offset = t.overflow === 'hidden'? t.currentPos: 0;
        var to = target === t.firstSlide && t.overflow === 'hidden'? 0: -target.offsetLeft + offset;
        if( t.settings.loop && t.settings.autoplay !== 'cont' && !t.isAnimated ){
            if( t.currentStep === t.steps - 1 && index === 0 ){ from = offset - t.dupeBefore[t.dupeBefore.length - 1].offsetLeft; }
            else if( t.currentStep === 0 && index === t.steps - 1 ){ from = offset - t.dupeAfter[0].offsetLeft; }
        }
        cancelAnimationFrame(t.animationFrame);
        t.isAnimated = true; t.currentStep = index;
        t.updateBullets(); t.animateBulletThumbnail(index);
        var start = performance.now();
        function frame(now){
            var progress = t.settings.animationTime? Math.min(1, (now - start) / t.settings.animationTime): 1;
            var eased = (1 - Math.cos(progress * Math.PI)) / 2;
            t.currentPos = from + (to - from) * eased;
            t.setPos(t.currentPos); t.setActiveClass();
            if( progress < 1 ){ t.animationFrame = requestAnimationFrame(frame); }else{ t.isAnimated = false; }
        }
        t.animationFrame = requestAnimationFrame(frame);
    },
    updateBullets: function(){
        var t = this;
        if( t.bullets ){ t.bullets.forEach(function(bullet, index){ bullet.classList.toggle('pixe-active', index === t.currentStep); }); }
    },
    bulletInit: function(){
        var t = this, bar = t.controls('.pixe-bullet');
        if( !bar ) return;
        bar.classList.add('pixe-init'); bar.replaceChildren();
        t.bullets = [];
        for( let index = 0; index < t.steps; index++ ){
            var bullet = document.createElement('span');
            bullet.addEventListener('click', function(){ t.animate(index); t.startInterval(); });
            bar.append(bullet); t.bullets.push(bullet);
        }
        t.updateBullets();
    },
    positionNav: function(){
        var nav = this.nav;
        if( !nav || !this.settings.syncNavPosition ) return;
        var position = nav.getAttribute('data-position');
        if( position === 'top' ){ this.slides.before(nav); }
        else if( position === 'inner' || position === 'outer' ){
            Object.assign(nav.style, {top: this.container.offsetTop + 'px', left: (position === 'outer'? -(this.container.getBoundingClientRect().left + window.scrollX): this.container.offsetLeft) + 'px', width: (position === 'outer'? document.body.offsetWidth: this.container.offsetWidth) + 'px', height: this.slides.offsetHeight + 'px'});
        }
    },
    bindControls: function(){
        var t = this;
        t.nav = t.controls('.pixe-navigation');
        if( t.nav ){
            t.nav.classList.add('pixe-init');
            t.nav.addEventListener('click', function(e){
                var button = e.target.closest('.pixe-prev, .pixe-next');
                if( !button || !t.nav.contains(button) ) return;
                if( button.matches('.pixe-prev') ){ t.prev(true); }else{ t.next(true); }
            });
            t.positionNav();
        }
        var thumbnails = t.container.parentElement.querySelector(':scope > .pixe-bullet-thumbnail');
        if( thumbnails ){
            thumbnails.classList.add('pixe-init');
            var slides = thumbnails.querySelector(':scope > .pixe-slides');
            if( slides ){ Array.from(slides.children).forEach(function(bullet, index){ bullet.addEventListener('click', function(){ t.animate(index); t.startInterval(); }); }); }
            t.animateBulletThumbnail(t.currentStep);
        }
        var touchNav = t.controls('.pixe-touch-navigation');
        if( touchNav && !t.settings.editor ){
            var touch = false;
            t.container.addEventListener('touchstart', function(){ touch = true; setTimeout(function(){ touch = false; }, 100); });
            t.container.addEventListener('mouseenter', function(){ if( !touch ){ touchNav.classList.add('pixe-active'); } });
            t.container.addEventListener('mouseleave', function(){ touchNav.classList.remove('pixe-active'); });
            t.container.addEventListener('mousemove', function(e){ if( !touch ){ touchNav.style.top = e.clientY + 'px'; touchNav.style.left = e.clientX + 'px'; } });
        }
    },
    animateBulletThumbnail: function(index){
        var bar = this.container.parentElement.querySelector(':scope > .pixe-bullet-thumbnail');
        var slides = bar && bar.querySelector(':scope > .pixe-slides');
        if( !slides || !slides.children[index] ) return;
        var items = Array.from(slides.children), current = items[index], last = items[items.length - 1];
        items.forEach(function(item, i){ item.classList.toggle('pixe-active', i === index); });
        var end = last.offsetLeft + last.offsetWidth;
        slides.classList.toggle('pixe-static', bar.clientWidth >= end);
        if( bar.clientWidth < end ){
            var position = Math.max(bar.clientWidth - end, Math.min(0, bar.clientWidth / 2 - current.offsetLeft - current.offsetWidth / 2));
            Pixe.animate(slides, {transform: 'translateX(' + position + 'px)'}, this.settings.animationTime);
        }else{ slides.style.transform = ''; }
    }
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('carousel', 'pixe_carousel_script');

    // input number
    function pixe_input_number_script(){
?>
Pixe.initInputNumber = function(input){
    if( !input.value ){ input.value = '0'; }
    if( input.parentElement.classList.contains('pixe-input-number') ) return;
    var wrap = document.createElement('div'); wrap.className = 'pixe-input-number';
    input.before(wrap); wrap.append(input);
    wrap.insertAdjacentHTML('beforeend', '<span class="pixe-plus" ><svg viewBox="0 0 12 11" ><path d="M5.41667 10.75V6.08333H0.75V4.91667H5.41667V0.25H6.58333V4.91667H11.25V6.08333H6.58333V10.75H5.41667Z" /></svg></span><span class="pixe-minus" ><svg viewBox="0 0 10 3" ><path d="M0.915527 2.08561V0.918945H9.0822V2.08561H0.915527Z" /></svg></span>');
    function change(e){
        var button = e.target.closest('.pixe-plus, .pixe-minus');
        if( !button || !wrap.contains(button) ) return;
        var value = parseInt(input.value) || 0;
        var next = value + (button.classList.contains('pixe-plus')? 1: -1);
        var min = parseInt(input.min) || 0;
        var max = input.max === ''? Infinity: parseInt(input.max);
        if( next >= min && next <= max ){
            input.value = next;
            input.dispatchEvent(new Event('change', {bubbles: true}));
        }
        e.preventDefault(); e.stopPropagation();
    }
    wrap.addEventListener('mousedown', change);
    wrap.addEventListener('touchstart', change, {passive: false});
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('input-number', 'pixe_input_number_script');

    // select-box
    function pixe_select_box_script(){
?>
Pixe.initSelectBox = function(select){
    if( select.multiple || select.parentElement.classList.contains('pixe-select-box') ) return;
    var wrap = document.createElement('div'); wrap.className = 'pixe-select-box';
    select.before(wrap); wrap.append(select);
    wrap.insertAdjacentHTML('beforeend', '<span class="pixe-icon" ><svg width="9" height="6" viewBox="0 0 9 6" ><path d="M1.42259 0.24405L4.41078 3.23222L7.39895 0.24405C7.72437 -0.08135 8.25195 -0.08135 8.57745 0.24405C8.61812 0.2848 8.6537 0.328634 8.6842 0.3748C8.89778 0.6983 8.8622 1.13788 8.57745 1.42263L5.00003 5.00005C4.8437 5.1563 4.63178 5.24405 4.41078 5.24405C4.1897 5.24405 3.97778 5.1563 3.82153 5.00005L0.244075 1.42263C-0.0813583 1.09713 -0.0813583 0.56955 0.244075 0.24405C0.284758 0.203408 0.3286 0.167817 0.374808 0.137308C0.698267 -0.0762583 1.13783 -0.0406667 1.42259 0.24405Z" /></svg></span>');
    function placeholder(){ select.classList.toggle('pixe-empty', !select.value); }
    placeholder(); select.addEventListener('change', placeholder);
};
<?php
    }
    Pixe_Dependency::get()->register_core_script('select-box', 'pixe_select_box_script');

    // footer script
    function pixe_fixed_footer_script(){
?>
Pixe.ready(function(){
    document.querySelectorAll('.pixe-fixed-footer-container').forEach(function(container){
        var footer = container.querySelector(':scope > footer');
        if( !footer ) return;
        var space;
        function size(){
            if( getComputedStyle(container).display === 'none' ) return;
            space = Array.from(container.parentElement.children).find(function(node){ return node.matches('.pixe-footer-space'); });
            if( !space ){ space = document.createElement('div'); space.className = 'pixe-footer-space'; container.before(space); }
            if( footer.matches('.pixe-style-locked, .pixe-style-parallax-locked') ){ space.style.height = footer.offsetHeight + 'px'; }
        }
        size(); Pixe.load(size); window.addEventListener('resize', size);
        if( footer.classList.contains('pixe-style-parallax-locked') ){
            footer.style.transform = 'translateY(50%)';
            window.addEventListener('scroll', function(){
                if( !space || getComputedStyle(container).display === 'none' ) return;
                var distance = window.innerHeight - space.getBoundingClientRect().top;
                if( distance > 0 ){ footer.style.transform = 'translateY(' + Math.max(0, 50 - distance * 50 / space.offsetHeight) + '%)'; }
            });
        }
    });
});
<?php
    }
    Pixe_Dependency::get()->register_script('fixed-footer', 'pixe_fixed_footer_script');

    // header script
    function pixe_sticky_header_script(){
?>
Pixe.ready(function(){
    document.querySelectorAll('.pixe-header.pixe-style-floating, .pixe-header.pixe-style-sticky').forEach(function(header){
        var floating = header.classList.contains('pixe-style-floating');
        var holder = document.createElement('div'); holder.className = 'pixe-float-header ' + (floating? 'pixe-style-floating': 'pixe-style-sticky');
        document.body.append(holder);
        var space = document.createElement('div'); space.className = 'pixe-header-sub';
        if( ['absolute', 'fixed'].indexOf(getComputedStyle(header).position) > -1 ){ space.style.position = 'absolute'; }
        var sticky = Array.from(header.children).find(function(node){ return !node.classList.contains('pixe-sticky-hidden'); });
        var stickyPos = 0;
        if( !floating && !sticky ) return;
        function top(node){ return node.getBoundingClientRect().top + window.scrollY; }
        var floatStart = floating && header.getAttribute('data-float-start'), section;
        function startPos(){
            if( floatStart === 'distance' ){
                var distance = header.getAttribute('data-float-distance') || '100vh';
                distance = parseFloat(distance) * (/vh$/.test(distance)? window.innerHeight / 100: 1);
                return isNaN(distance)? window.innerHeight: distance;
            }else if( floatStart === 'first-section' ){
                if( !section || !section.offsetHeight ){
                    section = Array.from(document.querySelectorAll('main.pixe-editor .pixe-wrapper')).find(function(node){
                        var parent = node.parentElement.closest('.pixe-wrapper');
                        return node.offsetHeight && !node.querySelector('.pixe-item-post-content') && (!parent || parent.querySelector('.pixe-item-post-content'));
                    });
                }
                if( section ) return top(section) + section.offsetHeight;
            }
            return false;
        }
        function check(){
            if( getComputedStyle(header).display === 'none' ) return;
            var start = floatStart? startPos(): false;
            var scroll = start !== false? window.scrollY: top(holder);
            if( !holder.classList.contains('pixe-active') ){
                var threshold = start !== false? start: floating? top(header) + header.offsetHeight + 100: top(sticky) - (parseFloat(getComputedStyle(sticky).marginTop) || 0);
                if( threshold < scroll ){
                    stickyPos = threshold;
                    space.style.height = header.offsetHeight + 'px'; header.after(space);
                    holder.append(header); holder.classList.add('pixe-active');
                    if( floating ){ holder.style.display = 'none'; Pixe.slideDown(holder, header.classList.contains('pixe-float-stay')? 0: 150); }
                }
            }else if( start !== false? Math.max(start - 100, 0) >= scroll: floating? top(space) + space.offsetHeight > scroll - 100: stickyPos >= scroll ){
                space.before(header); space.remove(); space.style.height = 'auto';
                holder.classList.remove('pixe-active');
                if( floating ){
                    var clone = header.cloneNode(true); holder.append(clone);
                    Pixe.slideUp(holder, 150);
                    setTimeout(function(){ clone.remove(); if( !holder.classList.contains('pixe-active') ){ holder.style.display = 'block'; } }, 150);
                }
            }
        }
        window.addEventListener('scroll', check);
        if( floatStart ){ Pixe.load(check); window.addEventListener('resize', check); }
    });
});
<?php
    }
    Pixe_Dependency::get()->register_script('sticky-header', 'pixe_sticky_header_script');

    // side header script
    function pixe_side_header_script(){
?>
Pixe.ready(function(){
    document.querySelectorAll('.pixe-side-header').forEach(function(sideHeader){
        var templateContent = sideHeader.closest('.pixe-template-content');
        var templateContainer = sideHeader.closest('.pixe-template-container');

        var state, prevScroll;
        var htmlTopMargin, templateTopPadding, templateBottomPadding;
        var windowHeight, contentHeight, sideHeaderHeight;

        function sideHeaderReset(){
            Pixe.animate(sideHeader, {'min-height': '0', position: '', top: '', left: '', bottom: '', width: ''}, 0);
            Pixe.animate(templateContent, {'min-height': ''}, 0);
            window.removeEventListener('scroll', sideHeaderScroll);
            window.removeEventListener('pixescroll', sideHeaderScroll);
        }
        function sideHeaderInit(){
            state = 'absolute-top';
            prevScroll = window.scrollY;
            htmlTopMargin = (parseFloat(getComputedStyle(document.documentElement).marginTop) || 0);
            templateTopPadding = (parseFloat(getComputedStyle(templateContainer).paddingTop) || 0);
            templateBottomPadding = (parseFloat(getComputedStyle(templateContainer).paddingBottom) || 0);

            windowHeight = window.innerHeight;
            contentHeight = templateContent.offsetHeight;
            sideHeaderHeight = sideHeader.offsetHeight;
        }
        function setState(value){
            if( state == value ) return;

            state = value;
            switch(state){
                case 'fixed-bottom': 
                    var leftOffset = (sideHeader.getBoundingClientRect().left + window.scrollX);
                    Pixe.animate(sideHeader, { position: 'fixed', top: 'auto', bottom: 0, left: leftOffset, width: sideHeader.offsetWidth }, 0);
                    break;
                case 'fixed-top':
                    var leftOffset = (sideHeader.getBoundingClientRect().left + window.scrollX);
                    Pixe.animate(sideHeader, { position: 'fixed', top: htmlTopMargin, bottom: 'auto', left: leftOffset, width: sideHeader.offsetWidth }, 0);
                    break;
                case 'absolute-bottom':
                    Pixe.animate(sideHeader, { position: '', top: 'auto', bottom: 0, left: '', width: '' }, 0);
                    break;
                case 'absolute-top':
                    Pixe.animate(sideHeader, { position: '', top: '', bottom: '', left: '', width: '' }, 0);
                    break;
                case 'absolute-middle':
                    var topOffset = (sideHeader.getBoundingClientRect().top + window.scrollY) - templateTopPadding - htmlTopMargin;
                    Pixe.animate(sideHeader, { position: '', top: topOffset, bottom: 'auto', left: '', width: '' }, 0);
                    break;
            }
        }
        function sideHeaderScroll(){
            var scrollPos = window.scrollY;
            var contentTop = (templateContent.getBoundingClientRect().top + window.scrollY);
            var windowBottom = scrollPos + windowHeight;
            var contentBottom = (templateContent.getBoundingClientRect().top + window.scrollY) + templateContent.offsetHeight;

            // absolute top
            if( scrollPos + htmlTopMargin <= contentTop ){
                setState('absolute-top');

            // absolute bottom
            }else if( windowBottom >= contentBottom ){
                setState('absolute-bottom');

            // scroll down
            }else if( prevScroll <= scrollPos ){
                var sideHeaderBottom = (sideHeader.getBoundingClientRect().top + window.scrollY) + sideHeaderHeight;
                if( windowBottom >= sideHeaderBottom ){
                    setState('fixed-bottom');
                }else if( state == 'fixed-top' && sideHeaderBottom > windowBottom ){
                    setState('absolute-middle');
                }

            // scroll up    
            }else{
                var sideHeaderTop = (sideHeader.getBoundingClientRect().top + window.scrollY);
                if( scrollPos + htmlTopMargin <= sideHeaderTop ){
                    setState('fixed-top');
                }else if( state == 'fixed-bottom' && sideHeaderTop < scrollPos + htmlTopMargin ){
                    setState('absolute-middle');
                }
            }

            // update scroll position
            prevScroll = scrollPos;
        }
        function sideHeaderSet(){
            var contentFrameHeight = windowHeight - htmlTopMargin - templateTopPadding - templateBottomPadding;
 
            // side header smaller than window height
            if( sideHeaderHeight <= contentFrameHeight ){
                Pixe.animate(sideHeader, {
                    'min-height': contentFrameHeight
                }, 0);
                setState('fixed-top');
            
            // side header longer than content
            }else if( sideHeaderHeight >= contentHeight ){
                Pixe.animate(templateContent, {
                    'min-height': sideHeaderHeight
                }, 0);

            // side header larger than window height && content longer than sideheader
            }else{
                Pixe.animate(sideHeader, {
                    'min-height': windowHeight - htmlTopMargin
                }, 0);

                window.addEventListener('scroll', sideHeaderScroll);
                window.addEventListener('pixescroll', sideHeaderScroll);
            }
        }

        sideHeaderInit();
        sideHeaderSet();

        window.dispatchEvent(new Event('pixescroll'));
        function update(){
            sideHeaderReset();
            sideHeaderInit();
            sideHeaderSet();
            window.dispatchEvent(new Event('pixescroll'));
        }
        Pixe.load(update);
        ['resize', 'initsideheader'].forEach(function(event){ window.addEventListener(event, update); });

    });
    

});
<?php
    }
    Pixe_Dependency::get()->register_script('side-header', 'pixe_side_header_script');

    // bottom header script
    function pixe_bottom_header_script(){
?>
Pixe.ready(function(){
    var header = document.querySelector('header.pixe-bottom-header');
    if( !header ) return;
    function size(){ document.body.style.paddingBottom = header.offsetHeight + 'px'; }
    size(); Pixe.load(size); window.addEventListener('resize', size);
});
<?php
    }
    Pixe_Dependency::get()->register_script('bottom-header', 'pixe_bottom_header_script');
