window.Pixe = window.Pixe || {};

(function($){
    "use strict";

    // for translation
    const { __, _x, sprintf } = wp.i18n;
    window.pixe_esc_html = function(text){
        const textNode = document.createTextNode(text);
        return textNode.textContent;
    }
    
    // keyboard actions
    $.pixeKeyboardAction = {
        undo: { ctrl: true, key: 'z' },
        redo: { ctrl: true, key: 'y' },
        redoMac: { ctrl: true, shift: true, key: 'z' },
        nav: { ctrl: true, key: 'i' },
        duplicate: { ctrl: true, key: 'd' },
        copy: { ctrl: true, key: 'c' },
        paste: { ctrl: true, key: 'v' },
        pasteStyle: { ctrl: true, shift: true, key: 'v' },
        delete: { shift: true, key: 'backspace' },
        save: { ctrl: true, key: 's' },
        preview: { ctrl: true, key: 'e' }
    };
    $.pixeGetKeyboardAction = function(e){
        const mod = e.ctrlKey || e.metaKey;
        const shift = e.shiftKey;
        const key = e.key?.toLowerCase();

        for( var slug in $.pixeKeyboardAction ){
            var action = $.pixeKeyboardAction[slug];
            var actionMod = $.pixeKeyboardAction[slug].ctrl? true: false;
            var actionShift = $.pixeKeyboardAction[slug].shift? true: false;

            if( actionMod == mod && actionShift == shift && action.key == key ){
                if( ['copy', 'paste'].indexOf(slug) >= 0 ){
                    var eTarget = $(e.target);
                    if( eTarget.is('input, textarea') ){
                        return false;
                    }
                }

                return slug;
            }

        }

        return false;
    }

    // scroll notice
    $.fn.pixeScrollNotice = function(){
        return $(this).find('.pixe-scrollbar').each(function(){
            var container = $(this);
            var notice = container.siblings('.pixe-scroll-notice');

            container.off('scroll.pixeScrollNotice');

            if( this.scrollHeight <= this.clientHeight ){
                notice.remove();
                return;
            }

            if( !notice.length ){
                notice = $('<div class="pixe-scroll-notice" ><span>Scroll for more ' + $.pixeGetAdminIcon('downward') + '</span></div>');
                notice.insertAfter(container);
            }

            if( container.css('position') == 'static' ){
                container.css('position', 'relative');
            }

            var toggleNotice = function(){
                var isAtBottom = this.scrollTop + this.clientHeight >= this.scrollHeight - 2;

                notice.stop(true, true)[isAtBottom? 'fadeOut': 'fadeIn'](300);
            };

            container.on('scroll.pixeScrollNotice', toggleNotice);
            toggleNotice.call(this);
        });
    }

    // search box item
    $.pixeBuilderSearchBox = function(placeholder = 'Search'){
        var search = $('<div class="pixe-admin-settings-search" ></div>');
        search.append('<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.67819 0C2.5422 0 0 2.53705 0 5.66667C0 8.79627 2.5422 11.3333 5.67819 11.3333C7.00514 11.3333 8.22662 10.8784 9.19311 10.1173L12.4156 13.3333C12.6766 13.5937 13.0995 13.5937 13.3604 13.3333C13.6213 13.073 13.6213 12.6509 13.3604 12.3905L10.1378 9.17453C10.9005 8.20993 11.3564 6.991 11.3564 5.66667C11.3564 2.53705 8.81414 0 5.67819 0ZM1.33604 5.66667C1.33604 3.27343 3.28007 1.33333 5.67819 1.33333C8.07625 1.33333 10.0203 3.27343 10.0203 5.66667C10.0203 6.86347 9.535 7.94587 8.74847 8.7308C7.96202 9.51573 6.87742 10 5.67819 10C3.28007 10 1.33604 8.05993 1.33604 5.66667Z" fill="var(--pixe--svg--color, #BBBEC9)"/></svg>');
        search.append('<input type="text" value="" placeholder="' + $.pixeEscAttr(placeholder) + '" />');
        return search;
    },

    // util function
    Pixe.debounce=function(t,u=800,i=!1){return u?function(){var n=this,e=arguments;o?clearTimeout(o):i&&t.apply(n,e),o=setTimeout(function(){i||t.apply(n,e),o=null},u)}:t;var o};

    // to readable php array
    $.pixeToPHPArray = function(object, depth = 0, linebreak = true, tab = 1){
        var key = !Array.isArray(object);
        var first = true;

        var ret;
        ret  = 'array(';
        ret += linebreak? "\n" + "\t".repeat(tab): '';
        for( var i in object ){
            var childLineBreaks = (i == '_elements');
            var childTab = childLineBreaks? tab + 1: tab;

            ret += first? '': ', ';
            ret += !first && linebreak? "\n" + "\t".repeat(tab): '';
            ret += key? "'" + i + "' => ": '';

            if( typeof(object[i]) == 'object' ){
                ret += $.pixeToPHPArray(object[i], depth + 1, childLineBreaks, childTab);
            }else if( typeof(object[i]) == 'string' ){
                ret += "'" + object[i].replaceAll("'", "\\'") + "'";
            }else{
                ret += "'" + object[i] + "'";
            }
            
            first = false;
        }
        ret += linebreak? "\n" + "\t".repeat(tab - 1): '';
        ret += ')';
        ret += depth == 0? ';': '';

        return ret;
    }

    // pixe strip html
    $.pixeStripTags = function(html){
        if( !html ) return '';

        var div = document.createElement("div");
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    }

    // get ajax images
    $.pixeImageData = {}
    $.pixeGetImage = function(id, size, url, extraClass){
        if( !size ) size = 'full';

        var img;
        if( $.pixeImageData[id + '-' + size] ){
            img = $($.pixeImageData[id + '-' + size]);
            if( extraClass ) img.addClass(extraClass);
            return img;
        }else{
            img = $('<img />');
            if( extraClass ) img.addClass(extraClass);
            if( !id ){
                img.attr('src', url);
            }else{
                var ajaxData = $.pixeGetAjaxData({
                    action: 'pixe_get_image',
                    id: id,
                    size: size
                });

                $.pixeAjax({
                    ajaxData: ajaxData,
                    onSuccess: function(data){
                        if( data.status == 'success' ){
                            var newImage = $(data.content);
                            if( extraClass ) newImage.addClass(extraClass);

                            img.replaceWith(newImage);
                            $.pixeImageData[id + '-' + size] = data.content;
                        }else{
                            img.attr('src', url);
                        }
                    },
                    onError: function(){
                        img.attr('src', url);
                    }
                });
            }
            
            return img;
        }
    }

    // return aspect ration string ( support for obsolete data )
    $.pixeGetAspectRatio = function(ratio, custom){
        if( isFinite(ratio) ){
            return 1 / parseFloat(ratio);
        }else if( ratio == 'custom' ){
            if( custom && custom.w && custom.h ){
                return parseFloat(custom.w) / parseFloat(custom.h);
            }else{
                return '1 / 1';
            }
        }else{
            return ratio;
        }
    }

    // download file
    $.pixeDownloadFile = function(data, name){
        var json = JSON.stringify(data);
        var blob = new Blob([json], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        
        // create link and click to download
        var a = document.createElement("a");
        a.href = url;
        a.download = name + ".json";
        document.body.appendChild(a);
        a.click();

        // clean up
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // pro version notice message
    $.pixeProBadge = function(icon = false){
        if( icon ){
            return '<span class="pixe-pro-badge" >' + $.pixeGetAdminIcon('bolt') + 'PRO</span>';
        }else{
            return '<span class="pixe-pro-badge" >PRO</span>';
        }
    }
    $.pixeProUpgradeButton = function(text, suffix = '', icon = 'bolt'){
        var icon = $.pixeGetAdminIcon(icon);

        if( !text || !pixei18n.upgrade[text] ){
            // pixeProActive only means the Pro plugin is running, not that a license
            // was ever activated, so the fallback label must fit both cases.
            if( $.pixeProActive ){
                text = pixei18n.upgrade.seeProPlans;
            }else{
                text = pixei18n.upgrade.upgradeNow;
            }
        }else{
            text = pixei18n.upgrade[text];
        }

        return '<a class="pixe-pro-upgrade-now pixe-link" href="https://pixebuilder.com/pricing' + $.pixeEscAttr(suffix) + '" target="_blank" >' + icon + text + '</a>';
    }
    $.pixeProPopupNotice = function(type = ''){
        var button  = '<div class="pixe-button-wrap">';
            button += $.pixeProUpgradeButton('', type? '?source=' + type: '');
            button += '<input class="pixe-cancel" type="button" value="' + $.pixeEscHtml(pixei18n.button.cancel) + '">';
            button += '</div>';
            
        $.pixeConfirmationBox({
            title: pixei18n.upgrade.upgradeNow,
            message: pixei18n.upgrade.upgradeContent + button,
            customButton: true,
            confirmText: '',
            cancelText: ''
        });
    }
    $.pixeProNotice = function(type = 'content-restrict', subtype = ''){
        var html = '<div class="pixe-pro-notice pixe-type-' + $.pixeEscAttr(type);
            html += subtype? ' pixe-subtype-' + subtype: '';
            html += '" >';
        switch(type){
            case 'content-restrict':
                html += $.pixeGetAdminIcon('lock');
                html += '<div class="pixe-title" >This feature is available on Pro</div>';
                html += '<div class="pixe-message" >' + 'This option is avilable for the Pro plan. Please upgrade to use.' + '</div>';
                html += $.pixeProUpgradeButton('seeProPlans', '?source=content-restrict');
                html += '<div class="pixe-foot" >' + $.pixeGetAdminIcon('guard') + '30-day refund guarantee</div>';
                break;
            case 'feature':
                html += $.pixeGetAdminIcon('bolt-2');
                if( subtype == 'variables' ){
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.variableCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.variableDescription + '</div>';
                    html += '<ul class="pixe-slim" >' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Reusable variables</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Project-wide control</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Auto-sync sitewide</li>' +
                    '</ul>';
                    html += $.pixeProUpgradeButton('', '?utm_source=page_builder&utm_medium=variable_manager&utm_campaign=upgrade', 'upgrade');
                }else if( subtype == 'buttons' ){ 
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.buttonCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.buttonDescription + '</div>';
                    html += '<ul class="pixe-slim" >' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Reusable presets</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Brand consistency</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Advanced controls</li>' +
                    '</ul>';
                    html += $.pixeProUpgradeButton('', '?utm_source=page_builder&utm_medium=button_preset&utm_campaign=upgrade', 'upgrade');
                }else if( subtype == 'block' ){
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.blockCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.blockDescription + '</div>';
                    html += '<ul class="pixe-slim" >' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Save custom blocks & pages</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Reuse across projects</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Sync updates everywhere</li>' +
                    '</ul>';
                    var source = pixeData.pageType? pixeData.pageType: 'page_builder';
                    html += $.pixeProUpgradeButton('', '?utm_source=' + source + '&utm_medium=custom_blocks&utm_campaign=upgrade', 'upgrade');
                }else if( subtype == 'template' ){
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.templateCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.templateDescription + '</div>';
                    html += '<ul class="pixe-slim" >' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Header, Footer & Popup Builders</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Post & Taxonomy Template</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Custom Template Builder</li>' +
                    '</ul>';
                    var source = pixeData.pageType? pixeData.pageType: 'page_builder';
                    html += $.pixeProUpgradeButton('', '?utm_source=' + source + '&utm_medium=upgrade_button&utm_campaign=upgrade', 'upgrade');
                }else if( subtype == 'control' ){
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.controlCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.controlDescription + '</div>';
                    html += '<ul>' +
                    '<li>Bullet</li>' +
                    '<li>Navigation</li>' +
                    '<li>Touch Nav</li>' +
                    '<li>Pagination</li>' +
                    '</ul>';
                    html += $.pixeProUpgradeButton('', '?utm_source=page_builder&utm_medium=nav_presets&utm_campaign=upgrade', 'upgrade');
                }else if( subtype == 'icon' ){
                    html += '<div class="pixe-caption">' + pixei18n.upgrade.controlCaption + '</div>';
                    html += '<div class="pixe-title">' + pixei18n.upgrade.title + '</div>';
                    html += '<div class="pixe-description">' + pixei18n.upgrade.controlDescription + '</div>';
                    html += '<ul class="pixe-slim" >' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Saved icon styles</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'Sitewide icon consistency</li>' +
                    '<li>' + $.pixeGetAdminIcon('check') + 'One-click style sync</li>' +
                    '</ul>';
                    html += $.pixeProUpgradeButton('', '?utm_source=page_builder&utm_medium=icon_presets&utm_campaign=upgrade', 'upgrade');
                }
                
                break;
        }
        html += '</div>'; // settings notice

        return html;
    }
    $.pixeProSectionFilter = function(content){
        content.append($.pixeProNotice());

        var contentFilter = $('<div class="pixe-pro-section-content-restrict" ></div>');
        contentFilter.appendTo(content);

        return contentFilter;
    }

    // copy clipboard
    $.fn.pixeCopyClipboard = function(){
        $(this).find('.pixe-copy-clipboard').on('click', function(){
            var button = $(this);
            var text = button.siblings('.pixe-clipboard').text();

            navigator.clipboard.writeText(text).then(function(){

            }).catch(function(err){
                console.log('Cannot copy: ', err);
            });

            button.addClass('pixe-loading');
            setTimeout(function(){
                button.removeClass('pixe-loading');
            }, 1000);
        });
    }

    // escape functions
    $.pixeEscAttr = function(str){
        if (typeof str !== 'string') return str;
        var map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        };
        return str.replace(/[&<>"']/g, m => map[m]);
    }
    $.pixeEscHtml = $.pixeEscAttr;
    $.pixeEscTextarea = function(str){
        var textarea = document.createElement('textarea');
        textarea.textContent = str;
        return textarea.innerHTML;
    }

    // preview text
    $.pixePreviewText = function(text, title){
        var html  = '<div class="pixe-preview-text" >';
            html += $.pixeGetAdminIcon('info-16');
            html += '<div class="pixe-message" >';
            if( title ){
                html += '<div class="pixe-preview-title" >' + title + '</div>';
            }
            html += '<div class="pixe-text" >' + text + '</div>';
            html += '</div>';
            html += '</div>';
        return html;
    }

    // add responsive class to element
    $.pixeResponsiveClass = function(item, responsive, displayType = 'block'){
        if( !item || !item.length ) return;
        item.removeClass('pixe-hide-desktop pixe-hide-tablet pixe-hide-mobile pixe-display-block pixe-display-flex');

        if( responsive && responsive.length ){
            if( responsive.indexOf('desktop') >= 0 ){
                item.addClass('pixe-hide-desktop');
            }
            if( responsive.indexOf('tablet') >= 0 ){
                item.addClass('pixe-hide-tablet');
            }
            if( responsive.indexOf('mobile') >= 0 ){
                item.addClass('pixe-hide-mobile');
            }
            item.addClass('pixe-display-' + displayType);
        }
    }

    // do success on exists in html node
    $.pixeOnExists = function(item, onSuccess){
        var count = 0;
        var maxLoop = 20;
        var interval = setInterval(function(){
            count++;
            if( item[0].isConnected ){
                onSuccess();
                clearInterval(interval);
            }else if( count > maxLoop ){
                clearInterval(interval);
            }
        }, 100);
    }

    // for getting ajax data
    $.pixeGetAjaxData = function(settings){
        settings = $.extend({
            security: pixeData.nonce
        }, settings);

        return settings;
    }
    // Editor integration for the shared native content loader.
    Pixe.beforeReplaceContent = function(container){
        $.cleanData(container.querySelectorAll('*'));
    };
    Pixe.prepareContentRequest = function(data){
        if( $.pixeEditor ){
            data['is-admin'] = true;
            ['type', 'part', 'id', 'site'].forEach(function(key){ data[key] = pixeData[key]; });
        }
        return data;
    };
    // template.innerHTML leaves <script> inert, run them the way jQuery .html() used to
    Pixe.afterReplaceContent = function(container){
        var doc = container.ownerDocument;
        container.querySelectorAll('script').forEach(function(script){
            var type = script.getAttribute('type');
            if( type && !/^module$|\/(?:java|ecma)script/i.test(type) ) return;
            var clone = doc.createElement('script');
            Array.from(script.attributes).forEach(function(attr){ clone.setAttribute(attr.name, attr.value); });
            clone.text = script.textContent;
            script.replaceWith(clone);
        });
    };
    Pixe.contentUpdated = function(){
        if( window.pixeEditor && $.pixeEditorEvents && $.pixeEditorEvents.visualchange ){
            window.pixeEditor.trigger('visualchange');
        }
    };

    $.pixeAjax = function(settings){
        settings = $.extend({
            ajaxData: {},
            onError: function(){},
            onSuccess: function(){},
            defaultErrorAction: true,
        }, settings);

        $.ajax({
            type: 'POST',
            url: pixeData.ajaxUrl,
            data: settings.ajaxData,
            dataType: 'json',
            error: function(jqXHR, textStatus, errorThrown){
                console.log(settings.ajaxData.action, jqXHR, textStatus, errorThrown);
                if( typeof(settings.onError) == 'function' ){ settings.onError(); }
            },
            success: function(data){
                if( data.status == 'failed' ){
                    if( (data.head || data.message) && settings.defaultErrorAction ){

                        // the server already escapes (esc_html__), decode first so ' is not shown as &#039;
                        var decodeText = function(str){
                            if( typeof str !== 'string' ) return str;
                            var textarea = document.createElement('textarea');
                            textarea.innerHTML = str;
                            return textarea.value;
                        };
                        $.pixeConfirmationBox({
                            title: $.pixeEscHtml(decodeText(data.head)),
                            message: $.pixeEscHtml(decodeText(data.message)),
                            confirmText: 'Cancel',
                            cancelText: ''
                        });
                    }else{
                        console.log(data);
                    }
                    if( typeof(settings.onError) == 'function' ){ settings.onError(data); }
                }else{
                    if( typeof(settings.onSuccess) == 'function' ){ settings.onSuccess(data); }
                }
                if( data.debug ){
                    console.log(data);
                }
            }
        });
    }
    
    // get state slug
    $.pixeGetStateSlug = function(slug, device, pointer){
        if( device && device != 'desktop' ){
            slug = device + '-' + slug; 
        }
        if( pointer && pointer != 'normal' ){
            slug = slug + '-' + pointer;
        }

        return slug;
    };
    $.pixeGetStateValue = function(data, slug, device = '', pointer = '', group = ''){
        var value;
        
        // group input
        if( group ){
            var groupSlug = $.pixeGetStateSlug(group, device, pointer);
            if( data[groupSlug] && data[groupSlug][slug] ){
                value = data[groupSlug][slug];
            }

        // non group input
        }else{
            var dataSlug = $.pixeGetStateSlug(slug, device, pointer);
            value = data[dataSlug];
        }

        return value;
    }

    // clean css
    $.pixeCleanCss = function(css) {
        return css.trim();
    };

    // clean svg tag
    $.pixeCleanSvg = function(html){
        if( !html ) return '';

        // purify unsafe svg
        html = DOMPurify.sanitize(html, { USE_PROFILES: { svg: true } });

        // remove namespace attributes
        html = html.replace(/\s+xmlns(?::[\w.-]+)?=(["'])[\s\S]*?\1/gi, '');

        // use variable color while preserving explicit non-color paint values
        html = html.replace(/\s+(fill|stroke)=(["'])([\s\S]*?)\2/gi, function(match, attr, quote, color){
            var cleanColor = color.trim();
            var normalized = cleanColor.toLowerCase();
            var keepColor = !cleanColor ||
                normalized == 'none' ||
                normalized == 'currentcolor' ||
                normalized == 'inherit' ||
                normalized == 'transparent' ||
                normalized.indexOf('url(') == 0 ||
                normalized.indexOf('var(') == 0;

            if( keepColor ) return match;

            return ' ' + attr + '=' + quote + 'var(--pixe--svg--color, ' + cleanColor + ')' + quote;
        });

        // var hasPaintAttr = /\s(?:fill|stroke)=(["'])[\s\S]*?\1/i.test(html);
        // if( !hasPaintAttr ){
        //     html = html.replace(/<svg\b/i, '<svg fill="var(--pixe--svg--color, currentColor)"');
        // }

        // remove line breaks
        html = html.replace(/\r\n|\n|\r/g, '');
        
        return html;
    }

    // union array
    $.pixeUnion = function(a, b){
        var ret = [];

        if( a ){
            for( var i in a ){
                if( ret.indexOf(a[i]) == -1 ){
                    ret.push(a[i]);
                }
            }
        }
        
        if( b ){
            for( var i in b ){
                if( ret.indexOf(b[i]) == -1 ){
                    ret.push(b[i]);
                }
            }
        }

        return ret;
    }
    $.pixeAdd = function(arr, value){
        if( arr.indexOf(value) === -1 ){
            arr.push(value);
        }
    }

    // tooltip
    $.fn.pixeTipText = function(){

        $(this).on('mouseenter', '[data-tip-text]', function(){
            var target = $(this);
            var tipText;

            // show only after hovering for 1 second
            var timer = setTimeout(function(){
                if( !$.contains(document.documentElement, target[0]) ) return;

                tipText = $('<div class="pixe-tip-text" ></div>');
                tipText.append(target.attr('data-tip-text'));
                tipText.appendTo(document.body);

                var pos = {
                    left: target.offset().left + (target.outerWidth() / 2),
                    top: target.offset().top
                }
                tipText.css(pos).fadeIn(150);
            }, 1000);

            // hide on leave or press ( the button may move, re-render or be removed )
            function hideTipText(){
                clearTimeout(timer);
                if( tipText ) tipText.remove();
                target.off('mouseleave', hideTipText).off('mousedown', hideTipText);
            }
            target.on('mouseleave', hideTipText).on('mousedown', hideTipText);

        });

    }

    // set or unset value
    $.pixeSetData = function(settings, slug, value, clone = false){
        if( !settings ) return;
        
        if( typeof(value) == 'object' ){
            if( Object.keys(value).length ){
                if( clone ){
                    settings[slug] = $.pixeClone(value);
                }else{
                    settings[slug] = value;
                }
            }else{
                delete settings[slug];
            }
        }else{
            if( value ){
                settings[slug] = value;
            }else{
                delete settings[slug];
            }
        }
    }

    // add dependency
    $.pixeAddDependency = function(item, type, value){
        // only an omitted value means "add"; an explicit undefined (unset option) means "remove"
        if( arguments.length < 3 ){ value = true; }

        var dependency = item.data('dependency');

        if( value ){
            if( !dependency ){ dependency = {}; }
            dependency[type] = value;
        }else{
            if( dependency && dependency[type] ){
                delete dependency[type];
            }
        }

        if( dependency ){
            item.data('dependency', dependency);
        }else{
            item.removeData('dependency');
        }
    }
    $.pixeAddTypoDependency = function(item, typos){
        var typoDep = [];
        var familyDep = [];

        if( typos && typos.length ){
            for( var i in typos ){
                if( !typos[i] ) continue;

                if( typos[i].preset ){
                    $.pixeAdd(typoDep, typos[i].preset); 
                }
                var usedFamilies = $.pixeTypoStyle.getPresetFamily(typos[i]);
                familyDep = $.pixeUnion(familyDep, usedFamilies);
            }
        }

        // set dep
        if( typoDep.length ){
            $.pixeAddDependency(item, 'typo-preset', typoDep);
        }else{
            $.pixeAddDependency(item, 'typo-preset', false);
        }
        if( familyDep.length ){
            $.pixeAddDependency(item, 'font-family', familyDep);
        }else{
            $.pixeAddDependency(item, 'font-family', false);
        }
    }
    $.pixeAddIconDependency = function(item, icons){
        
        // get all dependency
        var iconDep = [];
        if( icons && icons.length ){
            for( var i in icons ){
                if( icons[i] && icons[i] != 'none' ){
                    if( icons[i].type != 'image' && icons[i].type != 'svg' ){
                        $.pixeAdd(iconDep, icons[i].type);
                    }
                }
            }
        }
        
        // set dep
        if( iconDep.length ){
            $.pixeAddDependency(item, 'icon-dep', iconDep);
        }else{
            $.pixeAddDependency(item, 'icon-dep', false);
        }
    }
    $.pixeAddButtonDependency = function(item, presets){

        // get all dependency
        var buttonDep = [];
        if( presets && presets.length ){
            for( var i in presets ){
                if( presets[i] ){
                    $.pixeAdd(buttonDep, presets[i]);
                }
            }
        }

        // set dep
        if( buttonDep.length ){
            $.pixeAddDependency(item, 'button-preset', buttonDep);
        }else{
            $.pixeAddDependency(item, 'button-preset', false);
        }
    }
    $.pixeAddLightboxDependency = function(item, linkTo, defaultValue){
        if( !linkTo ){ linkTo = defaultValue; }

        var hasLightbox = linkTo && (['image-lb', 'image-custom-lb', 'video-lb', 'video-custom-lb'].indexOf(linkTo) >= 0);
        $.pixeAddDependency(item, 'lightbox', hasLightbox);
    }
    $.pixeAddPopupDependency = function(item, linkTo, popup){
        if( linkTo == 'popup' && popup ){
            $.pixeAddDependency(item, 'template', [popup]);
            $.pixeAddDependency(item, 'popup');
        }else{
            $.pixeAddDependency(item, 'template', false);
            $.pixeAddDependency(item, 'popup', false);
        }
    }

    // add css
    $.pixeAddCss = function(item, type, css, device = 'desktop'){
        var style = item.data('style');

        if( css ){
            if( !style ){ style = {}; }
            if( !style[device] ){ style[device] = {} }
            style[device][type] = css;
        }else{
            if( style && style[device] && style[device][type] ){
                delete style[device][type];
            }

            if( style && style[device] && !Object.keys(style[device]).length ){ delete style[device]; }
            if( style && !Object.keys(style).length ){ style = undefined; }
        }
        
        if( style ){
            item.data('style', style);
        }else{
            item.removeData('style');
        }
    }

    // clear selection
    $.pixeClearSelection = function(){
        if( window.getSelection ){
            window.getSelection().removeAllRanges();
        }else if( document.selection ){
            document.selection.empty();
        }
    }

    // compare object
    $.pixeCompare = function(obj1, obj2){
        if( obj1 == obj2 ) return true;
        if( typeof(obj1) != 'object' || typeof(obj2) != 'object' ) return false; // string vs obj case
        if( Array.isArray(obj1) != Array.isArray(obj2) ) return false; // array & object case
        if( Object.keys(obj1).length != Object.keys(obj2).length ) return false; // object length case

        for( var i in obj1 ){
            if( typeof(obj1[i]) == 'object' && typeof(obj2[i]) == 'object' ){
                if( !$.pixeCompare(obj1[i], obj2[i]) ) return false;
            }else if( obj1[i] != obj2[i] ){
                 return false;
            }
            
        }

        return true;
    };

    // create new expression similar to contain with ignored case
    $.expr[':'].pixecontainsi = function(a, i, m){
        return $(a).text().toLowerCase().indexOf(m[3].toLowerCase()) >= 0;
    };

    // drag resize
    $.fn.pixeDragResize = function(args){
        args = $.extend({
            selector: '',
            itemSelector: '',
            bodyFocusClass: '',
            onResize: function(item, handler, diff){}
        }, args);

        $(this).on('mousedown', args.selector, function(e){
            if( e.buttons != 1 || $(e.target).is('.pixe-action, input') || $(e.target).parent('.pixe-action').length ) return;
            $.pixeClearSelection();

            var handler = $(this);
            var item = $(this).closest(args.itemSelector);
            var settings = item.data('settings');
            var lastPos = e.pageY;

            item.addClass('pixe-focus');
            handler.addClass('pixe-focus');
            $(document.body).addClass('pixe-no-user-select');
            if(args.bodyFocusClass){ $(document.body).addClass(args.bodyFocusClass); }

            // for history
            var slug = ($.pixeEditor.viewport == 'desktop')? 'padding': $.pixeEditor.viewport + '-padding';
            var oldPadding = $.pixeClone(settings[slug]);

            // bind move event
            function resizePadding(e){
                e.preventDefault();

                // if move
                var diff = e.pageY - lastPos;
                if( diff != 0 ){
                    args.onResize(item, handler, diff);
                    lastPos = e.pageY;
                }

                // unbind event after finish
                if( e.buttons != 1 ){
                    item.removeClass('pixe-focus');
                    handler.removeClass('pixe-focus');
                    $(document.body).removeClass('pixe-no-user-select');
                    if(args.bodyFocusClass){ $(document.body).removeClass(args.bodyFocusClass); }

                    $(window).off('mousemove mouseup', resizePadding);

                    // add to history
                    if( !$.pixeCompare(oldPadding, settings[slug]) ){
                        var action = $.pixeHistory.createAction(item, 'edit', slug);
                        $.pixeHistory.setActionStep(action, item, slug, oldPadding, true);
                        $.pixeHistory.setActionStep(action, item, slug, settings[slug]);
                        $.pixeHistory.addAction(action);

                        // update panel settings
                        $.pixeEditor.updateSettingsPanel(item, slug, settings[slug]);
                    }
                }
            }
            $(window).on('mousemove mouseup', resizePadding);
        });

    }

    // sortable
    $.fn.pixeSortable = function(settings){
        settings = $.extend({
            selector: '',
            noSelector: '',
            onChange: function(){},
            onBeforeChange: function(){}
        }, settings);
        if( !settings.selector ) return;

        var container = $(this);
        container.addClass('pixe-sortable');
        
        container.on('mousedown', settings.selector, function(e){
            if( e.buttons !== 1 ) return;
            if( settings.noSelector && $(e.target).closest(settings.noSelector).length ) return;
            e.preventDefault();

            var item = $(this);
            item.addClass('pixe-sortable-target');

            // duplicate item
            var dupe = item.clone(false);
            dupe.addClass('pixe-sortable-dupe');
            dupe.appendTo(container);

            // dragging handler
            var handler = $('<div class="pixe-sortable-handler"></div>');
            handler.css({ width: item.outerWidth(), height: item.outerHeight() });
            handler.appendTo(document.body);

            // position
            var dropAfter = undefined;
            
            function dropItem(){
                item.removeClass('pixe-sortable-target');
                handler.remove();
                dupe.remove();

                settings.onBeforeChange();
                if( dropAfter ){
                    item.insertAfter(dropAfter);
                }else{
                    container.prepend(item);
                }
                settings.onChange();
            }
            function moveItem(me){
                var pos = { top: me.pageY, left: me.pageX };
                handler.css(pos);

                // check the drop position
                dropAfter = undefined;
                container.children(settings.selector).each(function(){
                    if( $(this).is(dupe) ) return true;

                    var left = $(this).offset().left;
                    var top = $(this).offset().top;
                    var width = $(this).outerWidth();
                    var height = $(this).outerHeight();

                    if( pos.top < top ) return false;
                    if( pos.top > top + height ){
                        dropAfter = $(this);
                        return true;
                    }
                    if( pos.left > left + (width / 2) ){
                        dropAfter = $(this);
                        return true;
                    }
                    return false;
                });

                // preview 
                if( dropAfter && (dropAfter.is(item) || dropAfter.next().is(item)) ){
                    item.removeClass('pixe-sortable-preview');
                    dupe.removeClass('pixe-sortable-preview');
                }else{
                    item.addClass('pixe-sortable-preview');
                    dupe.addClass('pixe-sortable-preview');
                    if( dropAfter ){
                        dupe.insertAfter(dropAfter);
                    }else{
                        container.prepend(dupe);
                    }
                }

                // mouse up event
                if( me.buttons !== 1 ){
                    $(document.body).off('mousemove', moveItem);
                    dropItem();
                }
            }
            $(document.body).on('mousemove', moveItem);
            
            

        });
    }

    // draggable
    $.fn.pixeDraggable = function(settings){
        settings = $.extend({
            handlerClass: '',
            frameSelector: ''
        }, settings);

        $(this).on('mousedown', function(e){
            if( e.buttons !== 1 ) return;

            var target = $(e.target);
            if( !target.is(settings.handlerClass) ){
                if( target.closest('.pixe-combobox, .pixe-picker-wrap, .pixe-action, .pixe-edit, .pixe-remove, .pixe-close, .pixe-sortable, .pixe-no-drag').length || 
                    !target.is('div, label') || 
                    !target.closest(settings.handlerClass).length ){
                    return;
                }
            }
            e.preventDefault();

            var isMove = false;
            var frame = $(e.target).closest(settings.frameSelector);
            var currentPos = { top: parseInt(frame.css('top')), left: parseInt(frame.css('left')) };
            var initialPos = { top: e.pageY, left: e.pageX };

            // bind move event
            function moveFrame(me){
                var newPos = { top: me.pageY, left: me.pageX };
                if( !isMove && (Math.abs(initialPos.top - newPos.top) + Math.abs(initialPos.left - newPos.left) > 5) ){
                    isMove = true;
                }
                if( isMove ){
                    frame.css({
                        top: currentPos.top + newPos.top - initialPos.top,
                        left: currentPos.left + newPos.left - initialPos.left,
                        right: 'auto'
                    });
                }
                
                if( me.buttons !== 1 ){
                    $(document.body).off('mousemove mouseup', moveFrame);
                }
            }
            $(document.body).on('mousemove mouseup', moveFrame);

        });

    }

    // change utc timestamp to string
    $.pixeFormatDate = function(date){
        var time  = date.toLocaleString('en', { month: 'short' });
            time += ' ' + date.getDate();
            time += ', ' + ('0' + date.getHours()).slice(-2) + ':' + ('0' + date.getMinutes()).slice(-2);

        return time;
    }
    $.pixeDateDiff = function(date){
        var currentDate = new Date();
        var time;
        var s = Math.floor((currentDate.getTime() - date.getTime()) / 1000);

        if( s < 60 ){
            time = s + (s > 1?' seconds ago': ' second ago');    
        }else if( s < 3600 ){
            var m = Math.floor(s / 60);
            time = m + (m > 1?' minutes ago': ' minute ago');
        }else if( s < 86400 ){
            var h = Math.floor(s / 3600);
            time = h + (h > 1?' hours ago': ' hour ago');
        }else{
            var d = Math.floor(s / 86400);
            time = d + (d > 1?' days ago': ' day ago');
        }

        return time;
    }

    // lightbox
    $.pixeImageLightboxPopup = function(url, settings){
        settings = $.extend({
            parentPopup: undefined
        }, settings);

        // add image
        var image = $('<img />');
        image.attr('src', url);

        // lightbox
        var lb = new $.pixeLightboxPopup({
            class: 'pixe-lightbox-image',
            content: image
        });
        var container = lb.lb.children('.pixe-lb-container');
            container.addClass('pixe-loading-icon-black pixe-loading');

        // remove class loading on finished    
        image.on('load', function(){
            container.removeClass('pixe-loading');
        });
        if( image[0].complete ){
            container.removeClass('pixe-loading');
        }

        // if has parent popup
        if( settings.parentPopup ){
            var parentPopup = settings.parentPopup.data('pixe-popup');
            parentPopup.addChildPopup(lb.lb);
        }
    }
    $.pixeLightboxPopup = function(settings){
        var t = this;

        settings = $.extend({
            class: '',
            title: '',
            content: '',
            closeEvent: true,
            onClose: function(){}
        }, settings);

        t.settings = settings;

        // create element
        t.lb = $('<div class="pixe-lb" style="display: none;" ></div>');
        $(document.body).addClass('pixe-lb-open');
        $(document.body).append(t.lb);
        if( settings.class ){ t.lb.addClass(settings.class); }
        t.lb.fadeIn(150);

        var container =  $('<div class="pixe-lb-container" ></div>');
        container.appendTo(t.lb);

        // title
        if( settings.title ){
            var title = $('<div class="pixe-lb-title" ></div>');
            title.append(settings.title);
            title.append($.pixeGetAdminIcon('cancel', {class: 'pixe-close'}));
            title.appendTo(container);

            title.on('click', '.pixe-close', function(){
                t.close();
            });
        }

        // content
        var content = $('<div class="pixe-lb-content pixe-scrollbar" ></div>');
        content.append(settings.content);
        content.appendTo(container);

        // bind
        content.pixeTmce();

        // bind close
        if( settings.closeEvent ){
            t.lb.on('mousedown', function(e){
                t.mouseDownElem = $(e.target);
            });
            t.lb.on('click', function(e){
                if( t.mouseDownElem.hasClass('pixe-lb') && !t.mouseDownElem.hasClass('pixe-edit') ){
                    t.close();
                }
            });
        }
        
    }
    $.pixeLightboxPopup.prototype.close = function(){ 
        var t = this;

        // close event
        if( t.settings.onClose ){
            t.settings.onClose();
        }

        // close action
        $(document.body).removeClass('pixe-lb-open');
        t.lb.fadeOut(150, function(){ $(this).remove(); });

    };

    // check if 2 items overlapped
    $.pixeIsOverlapping = function(rect1, rect2){
        return !(
            rect1.left + rect1.width <= rect2.left ||  // rect1 is to the left of rect2
            rect2.left + rect2.width <= rect1.left ||  // rect2 is to the left of rect1
            rect1.top + rect1.height <= rect2.top ||   // rect1 is above rect2
            rect2.top + rect2.height <= rect1.top      // rect2 is above rect1
        );
    }

    // popup box
    $.pixeSetPopupPosition = function(settings, popupBox){

        var screenOffset = 20;
        var scrollTop = window.scrollY;
        var windowWidth = window.innerWidth;
        var windowHeight = window.innerHeight;
        var pointerOffset = 0; // arrow position & offset
        var invalidPos = false;

        // set position
        var typePos, topPos, leftPos;
        var width = popupBox.outerWidth();
        var height = popupBox.outerHeight();

        // content
        var contentLeft, contentTop, contentWidth, contentHeight;
        if( settings.targetArea ){
            contentLeft = settings.targetArea.offset().left;
            contentTop = settings.targetArea.offset().top;
            contentWidth = settings.targetArea.outerWidth();
            contentHeight = settings.targetArea.outerHeight();
        }

        // parent popup
        var parentPopup = settings.target.closest('.pixe-popup');
        var parentLeft, parentTop, parentWidth, parentHeight;
        if( parentPopup.length ){
            parentLeft = parentPopup.offset().left;
            parentTop = parentPopup.offset().top;
            parentWidth = parentPopup.outerWidth();
            parentHeight = parentPopup.outerHeight();
        }

        // get the popup position
        function getPosition(target, pos){
            typePos = pos;

            switch(pos){
                case 'left':
                    topPos = target.offset().top + ((target.outerHeight() - height) / 2);
                    leftPos = target.offset().left - width;
                    if( settings.targetPointer ) leftPos -= settings.targetPointerOffset;
                    break;
                case 'right':
                    topPos = target.offset().top + ((target.outerHeight() - height) / 2);
                    leftPos = target.offset().left + target.outerWidth();
                    if( settings.targetPointer ) leftPos += settings.targetPointerOffset;
                    break;
                case 'bottom':
                    topPos = target.offset().top + target.outerHeight();
                    leftPos = target.offset().left;
                    break;
                case 'bottom-center':
                    topPos =  target.offset().top + target.outerHeight();
                    leftPos = target.offset().left + ((target.outerWidth() - width) / 2);
                    if( settings.targetPointer ) topPos += settings.targetPointerOffset;
                    break;
                case 'bottom-left':
                    topPos =  target.offset().top + target.outerHeight();
                    leftPos = target.offset().left;
                    break;
                case 'top':
                    topPos = target.offset().top - height;
                    leftPos = target.offset().left;
                    break;
                case 'top-center':
                    topPos = target.offset().top - height;
                    leftPos = target.offset().left + ((target.outerWidth() - width) / 2);
                    if( settings.targetPointer ) topPos -= settings.targetPointerOffset;
                    break;
                case 'top-left':
                    topPos = target.offset().top - height;
                    leftPos = target.offset().left;
                    break;
                case 'overlay':
                    topPos = target.offset().top;
                    leftPos = target.offset().left;
                    break;
            }
        }

        // adjust position when out of frame
        function fixOverflowPopup(all = false){
            pointerOffset = 0;
            
            // flow top bottom
            if( all || (typePos == 'left' || typePos == 'right') ){
                if( topPos < scrollTop + screenOffset ){
                    pointerOffset = topPos - scrollTop - screenOffset;
                    topPos = scrollTop + screenOffset;
                }else if( topPos + height + screenOffset > scrollTop + windowHeight ){
                    pointerOffset = topPos + height + screenOffset - (scrollTop + windowHeight);
                    topPos = scrollTop + windowHeight - height - screenOffset; 
                }
            }

            // flow left right
            if( all || (typePos != 'left' && typePos != 'right') ){
                if( leftPos <= screenOffset ){
                    pointerOffset = leftPos - screenOffset;
                    leftPos = screenOffset; 
                }else if( leftPos + width >= windowWidth - screenOffset ){
                    pointerOffset = leftPos + width - (windowWidth - screenOffset);
                    leftPos = windowWidth - screenOffset - width;
                }
            } 
        }
        
        // check if outside screen or overlapped with content
        function checkPopupPosition(ignoreContent = false){

            // if overflow out of screen
            invalidPos = (
                topPos < scrollTop ||
                topPos + height > scrollTop + windowHeight ||
                leftPos < 0 ||
                leftPos + width > windowWidth
            );
            
            // if overlap with content
            if( invalidPos || ignoreContent || !settings.targetArea ) return;
            invalidPos = $.pixeIsOverlapping({
                left: contentLeft,
                top: contentTop,
                width: contentWidth,
                height: contentHeight
            }, {
                left: leftPos,
                top: topPos,
                width: width,
                height: height
            });
        }

        // initial position
        if( !settings.position || settings.position == 'target-area' ){
            invalidPos = true;
        }else{
            getPosition(settings.target, settings.position);
            fixOverflowPopup();
            checkPopupPosition();
        }

        // check content area to see possible location
        if( invalidPos && settings.targetArea && settings.targetAreaPos ){
            for( var i in settings.targetAreaPos ){
                getPosition(settings.targetArea, settings.targetAreaPos[i]);
                fixOverflowPopup();
                checkPopupPosition();

                // check if overlapped with parent popup
                if( !invalidPos && parentPopup.length && !settings.ignoreParentPos ){
                    invalidPos = $.pixeIsOverlapping({
                        left: parentLeft,
                        top: parentTop,
                        width: parentWidth,
                        height: parentHeight
                    }, {
                        left: leftPos,
                        top: topPos,
                        width: width,
                        height: height
                    });
                }

                // if valid position
                if( !invalidPos ) break;
            }
        }

        // if original is bottom check the top
        if( invalidPos ){
            if( settings.position == 'bottom-center' ){
                getPosition(settings.target, 'top-center');
                fixOverflowPopup();
                checkPopupPosition(true);
            }else if( settings.position == 'bottom' ){
                getPosition(settings.target, 'top');
                fixOverflowPopup();
                checkPopupPosition(true);
            }
        }

        // if all invalid get back to bottom pos
        if( invalidPos ){
            getPosition(settings.target, settings.position);
            if( popupBox.hasClass('pixe-style-settings-popup') ){
                fixOverflowPopup(true);
            }else{
                fixOverflowPopup();
            }
        }

        // side popup wider than the room beside the target ( narrow screens )
        // keep it inside the screen and drop the pointer as it no longer sits next to the target
        var noPointer = false;
        if( typePos == 'left' || typePos == 'right' ){
            var edgeOffset = 16;
            var scrollLeft = window.scrollX;
            var minLeft = scrollLeft + edgeOffset;
            var maxLeft = scrollLeft + windowWidth - edgeOffset - width;
            if( leftPos < minLeft || leftPos > maxLeft ){

                // move to the screen side away from the target ( over the canvas, not the sidebar )
                var targetCenter = settings.target.offset().left + (settings.target.outerWidth() / 2);
                leftPos = (targetCenter < scrollLeft + (windowWidth / 2))? maxLeft: minLeft;
                leftPos = Math.max(minLeft, Math.min(leftPos, maxLeft));
                noPointer = true;
            }
        }

        // set position
        popupBox.addClass('pixe-pos-' + typePos);
        popupBox.css({top: topPos, left: leftPos});
        settings.position = typePos;

        // popup pointer
        if( settings.targetPointer && !noPointer ){
            var pointer = $('<div class="pixe-popup-pointer" ></div>');
            pointer.appendTo(popupBox);

            if( typePos == 'left' || typePos == 'right' ){
                pointer.css('margin-top', pointerOffset);
            }else{
                pointer.css('margin-left', pointerOffset);
            }
        }
    }
    $.pixePopup = function( settings ){
        var t = this;
        
        t.settings = $.extend({
            content: '',
            target: '', // target override
            targetArea: undefined,
            targetAreaPos: ['top-center', 'right', 'left', 'bottom-center'],
            targetPointer: false,
            targetPointerOffset: 16,
            position: 'bottom',
            style: '',
            targetFocus: false,
            closeEvent: true,
            closeOnMediaSelection: true,
            onClose: function(){},
            afterClose: function(){}
        }, settings);

        t.parentPopup = false;
        t.childPopup = false;

        // create popupbox
        t.popupBox = $('<div class="pixe-popup pixe-box-sizing" ></div>');
        t.popupBox.data('pixe-popup', t);
        t.popupBox.addClass(t.settings.style);
        t.popupBox.append(t.settings.content);
        $(document.body).append(t.popupBox);

        // custom position of the popup box
        if( t.settings.customPosition ){
            t.popupBox.css(t.settings.customPosition);
        
        // position by target button
        }else if( (t.settings.target || t.settings.targetArea) && t.settings.position ){
            $.pixeSetPopupPosition(t.settings, t.popupBox);
        }

        // registered parent popup
        if( t.settings.target ){
            var parentPopup = t.settings.target.closest('.pixe-popup');
            if( parentPopup.length ){
                t.parentPopup = parentPopup.data('pixe-popup');
                t.parentPopup.addChildPopup(t.popupBox);
            }
        }

        // focus class
        if( t.settings.targetFocus ){
            t.settings.targetFocus.addClass('pixe-focus');
            t.settings.targetFocus.trigger('pixe-focus');
        }

        // animate
        t.popupBox.css('display', 'none');
        t.popupBox.fadeIn(150);

        // media selection
        if( !t.settings.closeOnMediaSelection ){
            t.stayOpenTrue = function(){
                t.stayOpen(true);
            }
            t.stayOpenFalse = function(){
                t.stayOpen(false);
            }
            $(document.body).on('uploadframeopen', t.stayOpenTrue);
            $(document.body).on('uploadframeclose', t.stayOpenFalse);
        }

        // click outside, resize window, unbind event
        t.clickOutside = function(e){
            if( e.which == 3 ) return;
            if( t.popupBox.hasClass('pixe-stay-open') ) return;
            var target = $(e.target);

            if( e.type == 'closesubpopup' ){
                if( t.popupBox.hasClass('pixe-main-popup') ) return;
            }else if( e.type == 'mousedown' ){
                if( target.closest('.pixe-confirmation').length ) return;
                if( t.popupBox.is(target) || t.popupBox.has(target).length ) return;
                if( t.isTargetChildPopup(target) ){ return; }
            }
            
            t.close();

            if( t.settings.target.length && target.closest(t.settings.target).length ){
                t.settings.target.addClass('pixe-target-close');
            }
        };
        t.resizeWindow = function(e){
            t.close();
        }

        if( t.settings.closeEvent ){
            t.popupBox.on('closecurrentpopup', t.clickOutside);
            $(window).on('mousedown closepopup closesubpopup', t.clickOutside);
            $(window).on('resize', t.resizeWindow);
        }
    }
    $.pixePopup.prototype.close = function(){ 
        var t = this;
        if( t.popupBox.hasClass('pixe-persist') ) return;
        
        $(window).off('mousedown closepopup closesubpopup', t.clickOutside);
        $(window).off('resize', t.resizeWindow);

        if( !t.settings.closeOnMediaSelection ){
            $(document.body).off('uploadframeopen', t.stayOpenTrue);
            $(document.body).off('uploadframeclose', t.stayOpenFalse);
        }

        // remove current object from parent popup
        if( t.parentPopup ){
            t.parentPopup.removeChildPopup(t.popupBox);
        }
        
        // remove focus class
        if( t.settings.targetFocus ){
            t.settings.targetFocus.removeClass('pixe-focus');
            t.settings.targetFocus.trigger('pixe-blur');
        }

        // close event
        t.settings.onClose();
        t.popupBox.addClass('pixe-destroy').fadeOut(150, function(){
            t.settings.afterClose();
            $(this).remove();
        });

    };
    $.pixePopup.prototype.stayOpen = function(status){
        var t = this;
        
        if( status ){
            t.popupBox.addClass('pixe-stay-open');
        }else{
            t.popupBox.removeClass('pixe-stay-open');
        }
    }
    // add remove child popup to prevent parent popup from closing
    $.pixePopup.prototype.addChildPopup = function(childPopup){
        var t = this;
        if( t.childPopup ){
            t.childPopup = t.childPopup.add(childPopup);
        }else{
            t.childPopup = childPopup;
        }
    }
    $.pixePopup.prototype.removeChildPopup = function(childPopup){
        var t = this;
        t.childPopup = t.childPopup.not(childPopup);

        if( t.childPopup.length == 0 ){
            t.childPopup = false;
        }
    }
    $.pixePopup.prototype.isTargetChildPopup = function(target){
        var t = this;
        if( !t.childPopup ) return false;
        if( target.closest(t.childPopup).length ) return true;
        
        var isChild = false;
        t.childPopup.each(function(){
            if( !$(this).hasClass('pixe-popup') ) return;

            var popupData = $(this).data('pixe-popup');
            if( popupData.isTargetChildPopup(target) ){
                isChild = true;
            }
        });

        return isChild;
    }

    // get icons
    $.pixeGetAdminIcon = function(type, atts){

        var extraClass = 'pixe-admin-icon pixe-icon pixe-type-svg';
        extraClass += (atts && atts['class'])? ' ' + atts['class']: '';

        var data = atts && atts['data']? atts['data']: '';

        var icon = '';
        switch(type){
            case 'downward':
                icon = '<svg width="8" height="9" viewBox="0 0 8 9" fill="none"><path d="M4 8.66667L0 4.66667L0.933333 3.73333L3.33333 6.13333V0H4.66667V6.13333L7.06667 3.73333L8 4.66667L4 8.66667Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'magic':
                icon = '<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M11.2933 0.795252L12.04 1.54192C12.107 1.60715 12.1603 1.68515 12.1967 1.77131C12.233 1.85748 12.2518 1.95006 12.2518 2.04358C12.2518 2.13711 12.233 2.22969 12.1967 2.31586C12.1603 2.40202 12.107 2.48002 12.04 2.54525L2.5433 12.0419C2.47807 12.1089 2.40007 12.1622 2.31391 12.1986C2.22774 12.235 2.13516 12.2537 2.04163 12.2537C1.9481 12.2537 1.85552 12.235 1.76936 12.1986C1.68319 12.1622 1.60519 12.1089 1.53997 12.0419L0.793299 11.2953C0.726983 11.2296 0.674339 11.1515 0.638411 11.0654C0.602483 10.9793 0.583984 10.8869 0.583984 10.7936C0.583984 10.7003 0.602483 10.6079 0.638411 10.5218C0.674339 10.4357 0.726983 10.3576 0.793299 10.2919L10.29 0.795252C10.3556 0.728936 10.4337 0.676293 10.5198 0.640365C10.606 0.604436 10.6983 0.585938 10.7916 0.585938C10.8849 0.585938 10.9773 0.604436 11.0634 0.640365C11.1495 0.676293 11.2277 0.728936 11.2933 0.795252Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.58203 3.50195L9.33203 5.25195" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.33203 2.91797V5.2513" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 7.58398V9.91732" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.25 0.583984V1.75065" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.49935 4.08398H1.16602" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6654 8.75195H9.33203" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.83268 1.16797H4.66602" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'layout':
                icon = '<svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path d="M15.0007 0.833984H1.66732C1.20708 0.833984 0.833984 1.20708 0.833984 1.66732V5.83398C0.833984 6.29422 1.20708 6.66732 1.66732 6.66732H15.0007C15.4609 6.66732 15.834 6.29422 15.834 5.83398V1.66732C15.834 1.20708 15.4609 0.833984 15.0007 0.833984Z" stroke="var(--pixe--svg--color, #475569)" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.50065 10H1.66732C1.20708 10 0.833984 10.3731 0.833984 10.8333V15C0.833984 15.4602 1.20708 15.8333 1.66732 15.8333H7.50065C7.96089 15.8333 8.33398 15.4602 8.33398 15V10.8333C8.33398 10.3731 7.96089 10 7.50065 10Z" stroke="var(--pixe--svg--color, #475569)" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.0013 10H12.5013C12.0411 10 11.668 10.3731 11.668 10.8333V15C11.668 15.4602 12.0411 15.8333 12.5013 15.8333H15.0013C15.4615 15.8333 15.8346 15.4602 15.8346 15V10.8333C15.8346 10.3731 15.4615 10 15.0013 10Z" stroke="var(--pixe--svg--color, #475569)" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'plus':
                icon = '<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M0.666016 5.33008H9.99352" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.32812 0.666016V9.99352" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'loading':
                icon = '<svg width="44" height="45" viewBox="0 0 44 45" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M25.9187 44.029C24.9442 44.0223 24.007 43.6536 23.289 42.9945C22.5711 42.3355 22.1237 41.4332 22.0338 40.4628C21.9438 39.4924 22.2177 38.5232 22.8022 37.7434C23.3867 36.9637 24.2402 36.4289 25.1968 36.2431C27.7521 35.6432 30.0883 34.34 31.9413 32.4811C33.7942 30.6221 35.0897 28.2815 35.6812 25.7244C35.7832 25.2139 35.9859 24.7288 36.2774 24.2975C36.569 23.8662 36.9435 23.4973 37.3792 23.2124C37.8149 22.9275 38.303 22.7322 38.815 22.638C39.327 22.5439 39.8526 22.5526 40.3612 22.6638C40.8697 22.775 41.3511 22.9865 41.777 23.2858C42.2029 23.5851 42.565 23.9662 42.842 24.407C43.119 24.8478 43.3054 25.3393 43.3903 25.8529C43.4752 26.3666 43.4569 26.8919 43.3365 27.3984H43.3434C42.434 31.4177 40.41 35.0992 37.5038 38.0206C34.5975 40.9421 30.9266 42.9852 26.9121 43.9156V43.9087C26.5834 43.9947 26.2448 44.0374 25.905 44.0359L25.9187 44.029Z" fill="#0487FF"/></svg>';
                break;
            case 'gear':
                icon = '<svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.04295 11.25C9.69985 11.25 11.0429 9.90683 11.0429 8.25C11.0429 6.59314 9.69985 5.25 8.04295 5.25C6.38611 5.25 5.04297 6.59314 5.04297 8.25C5.04297 9.90683 6.38611 11.25 8.04295 11.25ZM8.04295 9.75C8.8714 9.75 9.54295 9.07845 9.54295 8.25C9.54295 7.42155 8.8714 6.75 8.04295 6.75C7.21457 6.75 6.54295 7.42155 6.54295 8.25C6.54295 9.07845 7.21457 9.75 8.04295 9.75Z" fill="#A9B5C1"/><path fill-rule="evenodd" clip-rule="evenodd" d="M10.3814 0.648667L10.6829 2.86055C10.9283 2.98098 11.1643 3.11768 11.3894 3.26924L13.4566 2.42417C13.8038 2.28225 14.2024 2.4186 14.39 2.7434L15.9853 5.5066C16.1728 5.83141 16.0916 6.2448 15.7951 6.47449L14.0293 7.84245C14.0383 7.97715 14.0429 8.11305 14.0429 8.25C14.0429 8.38695 14.0383 8.52285 14.0293 8.65755L15.7951 10.0255C16.0916 10.2552 16.1728 10.6686 15.9853 10.9934L14.39 13.7566C14.2024 14.0814 13.8038 14.2177 13.4566 14.0758L11.3894 13.2308C11.1643 13.3823 10.9283 13.519 10.6829 13.6394L10.3814 15.8513C10.3307 16.2229 10.0133 16.5 9.6382 16.5H6.44757C6.07252 16.5 5.75513 16.2229 5.70445 15.8513L5.40283 13.6394C5.15744 13.519 4.92149 13.3823 4.69636 13.2308L2.62919 14.0758C2.28203 14.2177 1.88339 14.0814 1.69586 13.7566L0.100538 10.9934C-0.0869915 10.6686 -0.00575893 10.2552 0.290731 10.0255L2.05653 8.65755C2.04749 8.52285 2.04291 8.38695 2.04291 8.25C2.04291 8.11305 2.04749 7.97715 2.05653 7.84245L0.290731 6.47449C-0.00575893 6.2448 -0.0869914 5.83141 0.100531 5.5066L1.69586 2.7434C1.88339 2.4186 2.28202 2.28225 2.62919 2.42417L4.69636 3.26924C4.92149 3.11768 5.15744 2.98098 5.40283 2.86055L5.70445 0.648667C5.75513 0.27705 6.07252 0 6.44757 0H9.6382C10.0133 0 10.3307 0.27705 10.3814 0.648667ZM9.30467 3.85503L10.0221 4.20711C10.2059 4.29731 10.3828 4.39979 10.5518 4.51354L11.216 4.96067L13.4183 4.06036L14.3589 5.68964L12.4792 7.14585L12.5327 7.94287C12.5394 8.04412 12.5429 8.14657 12.5429 8.25C12.5429 8.35343 12.5394 8.45588 12.5327 8.55713L12.4792 9.35415L14.3589 10.8104L13.4183 12.4397L11.216 11.5393L10.5518 11.9865C10.3828 12.1002 10.2059 12.2026 10.0221 12.2929L9.30467 12.645L8.9836 15H7.10222L6.78107 12.645L6.06371 12.2929C5.87992 12.2026 5.703 12.1002 5.53405 11.9865L4.86988 11.5393L2.66757 12.4397L1.72691 10.8104L3.60662 9.35415L3.55316 8.55713C3.54638 8.45588 3.5429 8.35343 3.5429 8.25C3.5429 8.14657 3.54638 8.04412 3.55316 7.94287L3.60662 7.14585L1.72691 5.68964L2.66756 4.06036L4.86987 4.96067L5.53405 4.51354C5.703 4.39979 5.87991 4.29732 6.06371 4.20712L6.78107 3.85503L7.10222 1.5H8.9836L9.30467 3.85503Z" fill="#A9B5C1"/></svg>';
                break;
            case 'reset':
                icon = '<svg width="11" height="10" viewBox="0 0 11 10" fill="none"><path d="M4.87501 8.39583C2.9305 8.39583 1.35417 6.81953 1.35417 4.875C1.35417 2.9305 2.9305 1.35417 4.87501 1.35417C6.06299 1.35417 7.1135 1.94253 7.75115 2.84375H6.55418C6.18021 2.84375 5.87709 3.14689 5.87709 3.52083C5.87709 3.8948 6.18021 4.19792 6.55418 4.19792H9.39793C9.57749 4.19792 9.74969 4.12658 9.87671 3.99961C10.0037 3.87265 10.075 3.70041 10.075 3.52083V0.677083C10.075 0.303138 9.77184 0 9.39793 0C9.02396 0 8.72085 0.303138 8.72085 0.677083V1.87878C7.82872 0.735291 6.43772 0 4.87501 0C2.18261 0 0 2.18261 0 4.875C0 7.56741 2.18261 9.75 4.87501 9.75C6.9549 9.75 8.73059 8.44745 9.43086 6.61359C9.58296 6.21519 9.26089 5.82292 8.83438 5.82292H8.78086C8.47699 5.82292 8.21639 6.0287 8.09273 6.30625C7.54429 7.53751 6.30989 8.39583 4.87501 8.39583Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'menu':
                icon = '<svg width="14" height="11" viewBox="0 0 14 11" fill="none"><path d="M0 1.5V0H13.5V1.5H0ZM0 10.5V9H13.5V10.5H0ZM0 6V4.5H13.5V6H0Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'recycle':
                icon = '<svg width="12" height="16" viewBox="0 0 12 16"><path d="M0.779167 10.6604C0.519444 10.2118 0.324653 9.75139 0.194792 9.27917C0.0649305 8.80695 0 8.32292 0 7.82709C0 6.24514 0.548958 4.89931 1.64687 3.78958C2.74479 2.67986 4.08472 2.125 5.66667 2.125H5.79062L4.65729 0.991667L5.64896 0L8.48229 2.83333L5.64896 5.66667L4.65729 4.675L5.79062 3.54167H5.66667C4.48611 3.54167 3.48264 3.95781 2.65625 4.79011C1.82986 5.6224 1.41667 6.63472 1.41667 7.82709C1.41667 8.13403 1.45208 8.43507 1.52292 8.73021C1.59375 9.02535 1.7 9.31459 1.84167 9.59792L0.779167 10.6604ZM5.68437 15.5833L2.85104 12.75L5.68437 9.91667L6.67604 10.9083L5.54271 12.0417H5.66667C6.84722 12.0417 7.85069 11.6255 8.67708 10.7932C9.50347 9.96094 9.91667 8.94861 9.91667 7.75625C9.91667 7.44931 9.88125 7.14827 9.81042 6.85313C9.73958 6.55799 9.63333 6.26875 9.49166 5.98542L10.5542 4.92292C10.8139 5.37153 11.0087 5.83195 11.1385 6.30417C11.2684 6.77639 11.3333 7.26042 11.3333 7.75625C11.3333 9.3382 10.7844 10.684 9.68646 11.7938C8.58854 12.9035 7.24861 13.4583 5.66667 13.4583H5.54271L6.67604 14.5917L5.68437 15.5833Z" fill="white"/></svg>';
                break;
            case 'bolt':
                icon = '<svg width="12" height="15" viewBox="0 0 12 15" ><path d="M4.9125 12.15L8.79375 7.5H5.79375L6.3375 3.24375L2.86875 8.25H5.475L4.9125 12.15ZM3 15L3.75 9.75H0L6.75 0H8.25L7.5 6H12L4.5 15H3Z" fill="var(--pixe--svg--color, #D77534)" /></svg>';
                break;
            case 'bolt-2':
                icon = '<svg width="28" height="31" viewBox="0 0 28 31" fill="none" ><path d="M2.4215 18.0037C2.15341 18.0046 1.89058 17.9294 1.66352 17.7869C1.43646 17.6444 1.2545 17.4404 1.13878 17.1985C1.02306 16.9567 0.97833 16.687 1.00979 16.4208C1.04125 16.1546 1.1476 15.9027 1.3165 15.6945L15.3415 1.24452C15.4467 1.12309 15.5901 1.04103 15.7481 1.01181C15.906 0.982594 16.0693 1.00796 16.2109 1.08374C16.3526 1.15952 16.4643 1.28121 16.5277 1.42884C16.5911 1.57647 16.6024 1.74127 16.5598 1.89619L13.8398 10.4245C13.7596 10.6392 13.7327 10.8701 13.7613 11.0974C13.79 11.3248 13.8733 11.5418 14.0043 11.7299C14.1352 11.9179 14.3098 12.0714 14.5131 12.1772C14.7164 12.2829 14.9423 12.3378 15.1715 12.337H25.0882C25.3562 12.3361 25.6191 12.4113 25.8461 12.5538C26.0732 12.6963 26.2552 12.9004 26.3709 13.1422C26.4866 13.384 26.5313 13.6537 26.4999 13.9199C26.4684 14.1862 26.3621 14.438 26.1932 14.6462L12.1682 29.0962C12.063 29.2176 11.9196 29.2997 11.7616 29.3289C11.6036 29.3581 11.4404 29.3328 11.2987 29.257C11.157 29.1812 11.0453 29.0595 10.9819 28.9119C10.9185 28.7642 10.9072 28.5994 10.9498 28.4445L13.6698 19.9162C13.75 19.7015 13.777 19.4706 13.7483 19.2433C13.7197 19.0159 13.6363 18.7989 13.5054 18.6108C13.3744 18.4228 13.1998 18.2693 12.9965 18.1635C12.7932 18.0578 12.5673 18.0029 12.3382 18.0037H2.4215Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'upgrade':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.95327 9.6608C5.89379 9.43023 5.77361 9.21981 5.60523 9.05144C5.43686 8.88306 5.22644 8.76288 4.99587 8.7034L0.908425 7.64939C0.838689 7.6296 0.777313 7.5876 0.733609 7.52976C0.689906 7.47193 0.66626 7.40142 0.66626 7.32893C0.66626 7.25644 0.689906 7.18592 0.733609 7.12809C0.777313 7.07025 0.838689 7.02825 0.908425 7.00846L4.99587 5.95379C5.22636 5.89436 5.43672 5.77428 5.60509 5.60603C5.77346 5.43778 5.89368 5.2275 5.95327 4.99705L7.00728 0.909607C7.02687 0.839596 7.06883 0.777917 7.12675 0.73398C7.18467 0.690043 7.25538 0.66626 7.32808 0.66626C7.40078 0.66626 7.47148 0.690043 7.5294 0.73398C7.58733 0.777917 7.62928 0.839596 7.64888 0.909607L8.70222 4.99705C8.7617 5.22762 8.88188 5.43804 9.05025 5.60642C9.21863 5.77479 9.42905 5.89497 9.65962 5.95445L13.7471 7.00779C13.8174 7.02718 13.8793 7.06909 13.9235 7.1271C13.9677 7.18511 13.9916 7.25601 13.9916 7.32893C13.9916 7.40184 13.9677 7.47274 13.9235 7.53075C13.8793 7.58876 13.8174 7.63067 13.7471 7.65006L9.65962 8.7034C9.42905 8.76288 9.21863 8.88306 9.05025 9.05144C8.88188 9.21981 8.7617 9.43023 8.70222 9.6608L7.64821 13.7482C7.62862 13.8183 7.58666 13.8799 7.52874 13.9239C7.47082 13.9678 7.40011 13.9916 7.32741 13.9916C7.25471 13.9916 7.18401 13.9678 7.12608 13.9239C7.06816 13.8799 7.0262 13.8183 7.00661 13.7482L5.95327 9.6608Z" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6565 1.33325V3.99897" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.9902 2.66528H11.3245" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.99634 10.6604V11.9933" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.66318 11.3264H1.33032" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'file':
                icon = '<svg width="12" height="15" viewBox="0 0 12 15" fill="none"><path d="M7.99935 0.666992H1.99935C1.64573 0.666992 1.30659 0.807468 1.05654 1.05752C0.806491 1.30756 0.666016 1.6467 0.666016 2.00033V12.667C0.666016 13.0206 0.806491 13.3598 1.05654 13.6098C1.30659 13.8598 1.64573 14.0003 1.99935 14.0003H9.99935C10.353 14.0003 10.6921 13.8598 10.9422 13.6098C11.1922 13.3598 11.3327 13.0206 11.3327 12.667V4.00033L7.99935 0.666992Z" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.33398 0.666992V3.33366C7.33398 3.68728 7.47446 4.02642 7.72451 4.27647C7.97456 4.52652 8.3137 4.66699 8.66732 4.66699H11.334" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.66732 7.33398C4.49051 7.33398 4.32094 7.40422 4.19591 7.52925C4.07089 7.65427 4.00065 7.82384 4.00065 8.00065V8.66732C4.00065 8.84413 3.93041 9.0137 3.80539 9.13872C3.68036 9.26375 3.5108 9.33398 3.33398 9.33398C3.5108 9.33398 3.68036 9.40422 3.80539 9.52925C3.93041 9.65427 4.00065 9.82384 4.00065 10.0007V10.6673C4.00065 10.8441 4.07089 11.0137 4.19591 11.1387C4.32094 11.2637 4.49051 11.334 4.66732 11.334" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.33398 11.334C7.5108 11.334 7.68036 11.2637 7.80539 11.1387C7.93041 11.0137 8.00065 10.8441 8.00065 10.6673V10.0007C8.00065 9.82384 8.07089 9.65427 8.19591 9.52925C8.32094 9.40422 8.49051 9.33398 8.66732 9.33398C8.49051 9.33398 8.32094 9.26375 8.19591 9.13872C8.07089 9.0137 8.00065 8.84413 8.00065 8.66732V8.00065C8.00065 7.82384 7.93041 7.65427 7.80539 7.52925C7.68036 7.40422 7.5108 7.33398 7.33398 7.33398" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'image':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11.3327 0.666992H1.99935C1.26297 0.666992 0.666016 1.26395 0.666016 2.00033V11.3337C0.666016 12.07 1.26297 12.667 1.99935 12.667H11.3327C12.0691 12.667 12.666 12.07 12.666 11.3337V2.00033C12.666 1.26395 12.0691 0.666992 11.3327 0.666992Z" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.66536 5.99967C5.40174 5.99967 5.9987 5.40272 5.9987 4.66634C5.9987 3.92996 5.40174 3.33301 4.66536 3.33301C3.92898 3.33301 3.33203 3.92996 3.33203 4.66634C3.33203 5.40272 3.92898 5.99967 4.66536 5.99967Z" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.666 8.66744L10.6087 6.61011C10.3586 6.36015 10.0196 6.21973 9.66602 6.21973C9.31246 6.21973 8.97339 6.36015 8.72335 6.61011L2.66602 12.6674" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'warning':
                icon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5 1.5 21h21L12 2.5Zm1 14.5h-2v-2h2v2Zm0-4h-2V9h2v4Z"/></svg>';
                break;
            case 'info':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 13.75C10.9518 13.75 13.75 10.9518 13.75 7.5C13.75 4.04822 10.9518 1.25 7.5 1.25C4.04822 1.25 1.25 4.04822 1.25 7.5C1.25 10.9518 4.04822 13.75 7.5 13.75Z" stroke="var(--pixe--svg--color, #111827)" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 10V7.5" stroke="var(--pixe--svg--color, #111827)" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 5H7.50583" stroke="var(--pixe--svg--color, #111827)" stroke-width="1.28333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'info-16':
                icon = '<svg width="19" height="19" viewBox="0 0 19 19" fill="none"><path d="M9.24935 17.5833C13.8517 17.5833 17.5827 13.8524 17.5827 9.25C17.5827 4.64763 13.8517 0.916668 9.24935 0.916668C4.64698 0.916668 0.916016 4.64763 0.916016 9.25C0.916016 13.8524 4.64698 17.5833 9.24935 17.5833Z" stroke="var(--pixe--svg--color, #1F8FFF)" stroke-width="1.83333" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.25 12.5833V9.25" stroke="var(--pixe--svg--color, #1F8FFF)" stroke-width="1.83333" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.25 5.91666H9.25833" stroke="var(--pixe--svg--color, #1F8FFF)" stroke-width="1.83333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'template':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 12H12V3.75H1.5V12Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'templatePart':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 12H12V1.5H1.5V12ZM5.625 5.25H10.125C10.4375 5.25 10.7031 5.14062 10.9219 4.92188C11.1406 4.70312 11.25 4.4375 11.25 4.125C11.25 3.8125 11.1406 3.54688 10.9219 3.32812C10.7031 3.10938 10.4375 3 10.125 3H5.625C5.3125 3 5.04688 3.10938 4.82812 3.32812C4.60938 3.54688 4.5 3.8125 4.5 4.125C4.5 4.4375 4.60938 4.70312 4.82812 4.92188C5.04688 5.14062 5.3125 5.25 5.625 5.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'assignTemplate':
                icon = '<svg width="14" height="15" viewBox="0 0 14 15" fill="none"><path d="M5.7 9.1875L4.0875 7.575C3.95 7.4375 3.775 7.36875 3.5625 7.36875C3.35 7.36875 3.175 7.4375 3.0375 7.575C2.9 7.7125 2.83125 7.8875 2.83125 8.1C2.83125 8.3125 2.9 8.4875 3.0375 8.625L5.175 10.7625C5.325 10.9125 5.5 10.9875 5.7 10.9875C5.9 10.9875 6.075 10.9125 6.225 10.7625L10.4625 6.525C10.6 6.3875 10.6688 6.2125 10.6688 6C10.6688 5.7875 10.6 5.6125 10.4625 5.475C10.325 5.3375 10.15 5.26875 9.9375 5.26875C9.725 5.26875 9.55 5.3375 9.4125 5.475L5.7 9.1875ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3C0 2.5875 0.146875 2.23438 0.440625 1.94063C0.734375 1.64688 1.0875 1.5 1.5 1.5H4.65C4.8125 1.05 5.08437 0.6875 5.46562 0.4125C5.84688 0.1375 6.275 0 6.75 0C7.225 0 7.65313 0.1375 8.03438 0.4125C8.41563 0.6875 8.6875 1.05 8.85 1.5H12C12.4125 1.5 12.7656 1.64688 13.0594 1.94063C13.3531 2.23438 13.5 2.5875 13.5 3V13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15H1.5ZM1.5 13.5H12V3H1.5V13.5ZM6.75 2.4375C6.9125 2.4375 7.04688 2.38438 7.15313 2.27813C7.25938 2.17188 7.3125 2.0375 7.3125 1.875C7.3125 1.7125 7.25938 1.57812 7.15313 1.47187C7.04688 1.36563 6.9125 1.3125 6.75 1.3125C6.5875 1.3125 6.45313 1.36563 6.34688 1.47187C6.24063 1.57812 6.1875 1.7125 6.1875 1.875C6.1875 2.0375 6.24063 2.17188 6.34688 2.27813C6.45313 2.38438 6.5875 2.4375 6.75 2.4375Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'block':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 6C1.0875 6 0.734375 5.85313 0.440625 5.55937C0.146875 5.26562 0 4.9125 0 4.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H4.5C4.9125 0 5.26562 0.146875 5.55937 0.440625C5.85313 0.734375 6 1.0875 6 1.5V4.5C6 4.9125 5.85313 5.26562 5.55937 5.55937C5.26562 5.85313 4.9125 6 4.5 6H1.5ZM1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V9C0 8.5875 0.146875 8.23438 0.440625 7.94063C0.734375 7.64688 1.0875 7.5 1.5 7.5H4.5C4.9125 7.5 5.26562 7.64688 5.55937 7.94063C5.85313 8.23438 6 8.5875 6 9V12C6 12.4125 5.85313 12.7656 5.55937 13.0594C5.26562 13.3531 4.9125 13.5 4.5 13.5H1.5ZM9 6C8.5875 6 8.23438 5.85313 7.94063 5.55937C7.64688 5.26562 7.5 4.9125 7.5 4.5V1.5C7.5 1.0875 7.64688 0.734375 7.94063 0.440625C8.23438 0.146875 8.5875 0 9 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V4.5C13.5 4.9125 13.3531 5.26562 13.0594 5.55937C12.7656 5.85313 12.4125 6 12 6H9ZM9 13.5C8.5875 13.5 8.23438 13.3531 7.94063 13.0594C7.64688 12.7656 7.5 12.4125 7.5 12V9C7.5 8.5875 7.64688 8.23438 7.94063 7.94063C8.23438 7.64688 8.5875 7.5 9 7.5H12C12.4125 7.5 12.7656 7.64688 13.0594 7.94063C13.3531 8.23438 13.5 8.5875 13.5 9V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H9ZM1.5 4.5H4.5V1.5H1.5V4.5ZM9 4.5H12V1.5H9V4.5ZM9 12H12V9H9V12ZM1.5 12H4.5V9H1.5V12Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'page':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 0C0.671572 0 0 0.671572 0 1.5V12C0 12.8285 0.671572 13.5 1.5 13.5H12C12.8285 13.5 13.5 12.8285 13.5 12V1.5C13.5 0.671572 12.8285 0 12 0H1.5ZM12 4.5H1.5V1.5H12V4.5ZM12 12H6V6H12V12ZM4.5 12V6H1.5V12H4.5Z" fill="var(--pixe--svg--color, #1F2430)"/></svg>';
                break;
            case 'customBlock':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M0 1.5C0 0.671572 0.671572 0 1.5 0H4.5C5.32845 0 6 0.671572 6 1.5V4.5C6 5.32845 5.32845 6 4.5 6H1.5C0.671572 6 0 5.32845 0 4.5V1.5ZM1.5 1.5H4.5V4.5H1.5V1.5Z" fill="var(--pixe--svg--color, #1F2430)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 7.5C0.671572 7.5 0 8.17155 0 9V12C0 12.8284 0.671572 13.5 1.5 13.5H4.5C5.32845 13.5 6 12.8284 6 12V9C6 8.17155 5.32845 7.5 4.5 7.5H1.5ZM1.5 9H4.5V12H1.5V9Z" fill="var(--pixe--svg--color, #1F2430)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M9 0C8.17155 0 7.5 0.671572 7.5 1.5V4.5C7.5 5.32845 8.17155 6 9 6H12C12.8284 6 13.5 5.32845 13.5 4.5V1.5C13.5 0.671572 12.8284 0 12 0H9ZM9 1.5H12V4.5H9V1.5Z" fill="var(--pixe--svg--color, #1F2430)"/><path d="M10.5 13.5C10.0858 13.5 9.75 13.1642 9.75 12.75V11.25H8.25C7.83577 11.25 7.5 10.9142 7.5 10.5C7.5 10.0858 7.83577 9.75 8.25 9.75H9.75V8.25C9.75 7.83577 10.0858 7.5 10.5 7.5C10.9142 7.5 11.25 7.83577 11.25 8.25V9.75H12.75C13.1642 9.75 13.5 10.0858 13.5 10.5C13.5 10.9142 13.1642 11.25 12.75 11.25H11.25V12.75C11.25 13.1642 10.9142 13.5 10.5 13.5Z" fill="var(--pixe--svg--color, #1F2430)"/></svg>';
                break;
            case 'customPage':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 11.25H10.5C10.7125 11.25 10.8906 11.1781 11.0344 11.0344C11.1781 10.8906 11.25 10.7125 11.25 10.5C11.25 10.2875 11.1781 10.1094 11.0344 9.96563C10.8906 9.82188 10.7125 9.75 10.5 9.75H3C2.7875 9.75 2.60938 9.82188 2.46563 9.96563C2.32188 10.1094 2.25 10.2875 2.25 10.5C2.25 10.7125 2.32188 10.8906 2.46563 11.0344C2.60938 11.1781 2.7875 11.25 3 11.25ZM1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 12H12V1.5H1.5V12Z" fill="var(--pixe--svg--color, #1F2430)"/></svg>';
                break;
            case 'download':
                icon = '<svg width="17" height="15" viewBox="0 0 17 15" fill="none"><path d="M8.08203 8.08301V14.083L5.08203 11.083" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.08203 14.083L11.082 11.083" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.37729 9.78444C1.76474 9.24858 1.28516 8.57765 0.976417 7.82462C0.667676 7.0716 0.538232 6.25711 0.598308 5.44548C0.658383 4.63384 0.906332 3.84728 1.32258 3.14792C1.73882 2.44856 2.31195 1.85555 2.99672 1.41572C3.68149 0.975886 4.45914 0.701277 5.26826 0.613578C6.07738 0.525879 6.89581 0.627493 7.65891 0.910393C8.42202 1.19329 9.1089 1.64973 9.66532 2.24367C10.2217 2.8376 10.6325 3.55277 10.865 4.33268H12.2075C12.9366 4.33259 13.6461 4.56858 14.2298 5.00533C14.8136 5.44208 15.2402 6.05611 15.4459 6.75554C15.6515 7.45498 15.6252 8.20221 15.3708 8.88543C15.1164 9.56865 14.6476 10.1511 14.0345 10.5457" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'pages':
                icon = '<svg width="13" height="13" viewBox="0 0 13 13" ><path d="M3.13188 11.2569V4.36625C3.13188 4.0225 3.25688 3.73083 3.50688 3.49125C3.75688 3.25167 4.05375 3.13188 4.3975 3.13188H11.2569C11.6006 3.13188 11.8949 3.25427 12.1397 3.49906C12.3845 3.74385 12.5069 4.03813 12.5069 4.38188V9.38188L9.38188 12.5069H4.38188C4.03813 12.5069 3.74385 12.3845 3.49906 12.1397C3.25427 11.8949 3.13188 11.6006 3.13188 11.2569ZM0.0225 2.66313C-0.04 2.31938 0.0277083 2.00948 0.225625 1.73344C0.423542 1.4574 0.694375 1.28813 1.03813 1.22563L7.81938 0.0225C8.16313 -0.04 8.47302 0.0277083 8.74906 0.225625C9.0251 0.423542 9.19438 0.694375 9.25688 1.03813L9.41313 1.88188H8.13188L8.0225 1.25688L1.25688 2.46L1.88188 5.99125V10.3506C1.71521 10.2569 1.57198 10.1319 1.45219 9.97563C1.3324 9.81938 1.25688 9.64229 1.22563 9.44438L0.0225 2.66313ZM4.38188 4.38188V11.2569H8.75688V8.75688H11.2569V4.38188H4.38188Z" fill="#1C1B1F"/></svg>';
                break;
            case 'play':
                icon = '<svg width="11" height="12" viewBox="0 0 11 12" ><path fill-rule="evenodd" clip-rule="evenodd" d="M0 10.5815C0 11.6081 1.11148 12.2495 2.00037 11.7359L10.0019 7.11288C10.8903 6.59962 10.8903 5.31722 10.0019 4.80395L2.00037 0.180836C1.11148 -0.332744 0 0.308737 0 1.33533V10.5815ZM9.3348 5.95842L1.33333 10.5815V1.33533L9.3348 5.95842Z" fill="#383C49"/></svg>';
                break;
            case 'text-ai':
                icon = '<svg width="17" height="18" viewBox="0 0 17 18" ><path d="M14.2162 12.7185L16.635 13.8113L14.2162 14.9032L13.125 17.3213L12.033 14.904L9.615 13.8113L12.033 12.7193L13.125 10.3012L14.2162 12.7185ZM15.6863 4.43625L5.0955 15.0263C4.88659 15.2354 4.6385 15.4014 4.36543 15.5146C4.09235 15.6279 3.79963 15.6862 3.504 15.6863H0L0.000750035 12.1823C0.000678543 11.5857 0.237539 11.0135 0.65925 10.5915L11.25 0L15.6863 4.43625ZM3.43275 1.75125L5.058 2.56125L3.43275 3.36975L2.625 4.99425L1.8165 3.36975L0.192 2.56125L1.8165 1.75125L2.625 0.12825L3.43275 1.75125ZM1.5 14.1863H3.504C3.60254 14.1861 3.70008 14.1666 3.79107 14.1288C3.88205 14.0909 3.96468 14.0355 4.03425 13.9657L5.3145 12.6863L3 10.3717L1.7205 11.6513C1.57984 11.7919 1.50079 11.9826 1.50075 12.1815L1.5 14.1863Z" /></svg>';
                break;
            case 'image-ai':
                icon = '<svg width="19" height="19" viewBox="0 0 19 19" style="fill: none;" ><path d="M0.750244 8.89538C1.26269 8.80259 1.78245 8.75615 2.30323 8.75663C4.41125 8.75663 6.34181 9.50775 7.84543 10.7578" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.75407 14.0914H2.08443C1.73058 14.0914 1.39123 13.9508 1.14102 13.7006C0.89081 13.4504 0.750244 13.1111 0.750244 12.7573V2.08414C0.750244 1.7303 0.89081 1.39096 1.14102 1.14076C1.39123 0.890561 1.73058 0.75 2.08443 0.75H12.7579C13.1117 0.75 13.4511 0.890561 13.7013 1.14076C13.9515 1.39096 14.0921 1.7303 14.0921 2.08414V6.75363" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.42066 7.42019C8.86297 7.42019 9.28716 7.24449 9.59992 6.93174C9.91268 6.61899 10.0884 6.19481 10.0884 5.75251C10.0884 5.31022 9.91268 4.88604 9.59992 4.57329C9.28716 4.26054 8.86297 4.08484 8.42066 4.08484C7.97835 4.08484 7.55416 4.26054 7.2414 4.57329C6.92864 4.88604 6.75293 5.31022 6.75293 5.75251C6.75293 6.19481 6.92864 6.61899 7.2414 6.93174C7.55416 7.24449 7.97835 7.42019 8.42066 7.42019ZM9.77352 14.0028C9.30522 13.9215 9.30522 13.249 9.77352 13.1677C10.6024 13.0227 11.3695 12.6345 11.9772 12.0525C12.5849 11.4705 13.0058 10.7209 13.1864 9.89902L13.2144 9.76961C13.3158 9.30666 13.9749 9.304 14.0803 9.76561L14.115 9.91637C14.3013 10.735 14.7257 11.4803 15.3346 12.0583C15.9435 12.6364 16.7099 13.0214 17.5371 13.165C18.0081 13.2477 18.0081 13.9228 17.5371 14.0055C16.7099 14.1491 15.9435 14.5341 15.3346 15.1122C14.7257 15.6902 14.3013 16.4355 14.115 17.2541L14.0803 17.4049C13.9749 17.8665 13.3158 17.8638 13.2144 17.4009L13.1864 17.2715C13.0058 16.4496 12.5849 15.7001 11.9772 15.118C11.3695 14.536 10.6024 14.1478 9.77352 14.0028Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'image-browse':
                icon = '<svg width="16" height="16" viewBox="0 0 16 16" ><path d="M6.53125 11.0833L5.225 9.34167C5.10625 9.18334 4.94792 9.10417 4.75 9.10417C4.55208 9.10417 4.39375 9.18334 4.275 9.34167L2.85 11.2417C2.74444 11.3736 2.73125 11.5122 2.81042 11.6573C2.88958 11.8024 3.00833 11.875 3.16667 11.875H11.0833C11.2417 11.875 11.3604 11.8024 11.4396 11.6573C11.5188 11.5122 11.5056 11.3736 11.4 11.2417L9.44063 8.62917C9.29549 8.60278 9.14692 8.56979 8.99492 8.53021C8.84292 8.49063 8.69461 8.44445 8.55 8.39167L6.53125 11.0833ZM1.58333 15.0417C1.14792 15.0417 0.775306 14.8868 0.4655 14.577C0.155694 14.2672 0.000527778 13.8943 0 13.4583V2.375C0 1.93959 0.155167 1.56697 0.4655 1.25717C0.775833 0.947364 1.14844 0.792197 1.58333 0.791669H4.75C4.97431 0.791669 5.16246 0.867669 5.31446 1.01967C5.46646 1.17167 5.54219 1.35956 5.54167 1.58334C5.54114 1.80711 5.46514 1.99527 5.31367 2.14779C5.16219 2.30032 4.97431 2.37606 4.75 2.375H1.58333V13.4583H12.6667V10.826C12.6667 10.6017 12.7427 10.4138 12.8947 10.2624C13.0467 10.1109 13.2346 10.0349 13.4583 10.0344C13.6821 10.0338 13.8703 10.1098 14.0228 10.2624C14.1753 10.4149 14.2511 10.6028 14.25 10.826V13.4583C14.25 13.8938 14.0951 14.2666 13.7853 14.577C13.4755 14.8873 13.1026 15.0422 12.6667 15.0417H1.58333ZM10.3313 7.125C9.35486 7.125 8.52361 6.77878 7.8375 6.08634C7.15139 5.39389 6.80833 4.55261 6.80833 3.5625C6.80833 2.57239 7.15482 1.73138 7.84779 1.03946C8.54076 0.347544 9.38178 0.00105796 10.3708 2.40445e-06C11.3599 -0.00105315 12.2012 0.345433 12.8947 1.03946C13.5882 1.73349 13.9344 2.5745 13.9333 3.5625C13.9333 3.91875 13.8806 4.26181 13.775 4.59167C13.6694 4.92153 13.5375 5.225 13.3792 5.50209L15.2396 7.3625C15.3847 7.50764 15.4573 7.69236 15.4573 7.91667C15.4573 8.14097 15.3847 8.3257 15.2396 8.47084C15.0944 8.61597 14.9097 8.68854 14.6854 8.68854C14.4611 8.68854 14.2764 8.61597 14.1313 8.47084L12.2313 6.57084C11.9542 6.75556 11.6573 6.8941 11.3406 6.98646C11.024 7.07882 10.6875 7.125 10.3313 7.125ZM10.3708 5.54167C10.925 5.54167 11.3934 5.35035 11.776 4.96771C12.1587 4.58507 12.35 4.11667 12.35 3.5625C12.35 3.00834 12.1587 2.53993 11.776 2.15729C11.3934 1.77466 10.925 1.58334 10.3708 1.58334C9.81667 1.58334 9.34826 1.77466 8.96563 2.15729C8.58299 2.53993 8.39167 3.00834 8.39167 3.5625C8.39167 4.11667 8.58299 4.58507 8.96563 4.96771C9.34826 5.35035 9.81667 5.54167 10.3708 5.54167Z" /></svg>';
                break;
            case 'select':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" ><path d="M6.125 0V10.6531L1.225 5.75313L0 7L7 14L14 7L12.775 5.75313L7.875 10.6531V0H6.125Z" /></svg>';
                break;
            case 'light':
                icon = '<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6 1.25V1.83333M6 11.1667V11.75M0.75 6.5H1.33333M10.6667 6.5H11.25M9.71233 2.78767L9.29992 3.20008M2.70008 9.79992L2.28767 10.2123M2.28767 2.78767L2.70008 3.20008M9.29992 9.79992L9.71233 10.2123M8.33333 6.5C8.33333 7.78867 7.28867 8.83333 6 8.83333C4.71134 8.83333 3.66667 7.78867 3.66667 6.5C3.66667 5.21134 4.71134 4.16667 6 4.16667C7.28867 4.16667 8.33333 5.21134 8.33333 6.5Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                break;
            case 'dark':
                icon = '<svg width="12" height="13" viewBox="0 0 12 13" fill="none"><path d="M10.366 6.76314C10.3152 7.70355 9.99312 8.60913 9.43867 9.3704C8.88421 10.1317 8.12112 10.7161 7.24164 11.0529C6.36215 11.3897 5.40393 11.4646 4.4828 11.2685C3.56166 11.0723 2.71706 10.6136 2.05108 9.94769C1.38511 9.28178 0.926274 8.43723 0.730044 7.51611C0.533814 6.595 0.608591 5.63677 0.945335 4.75725C1.28208 3.87773 1.86637 3.11458 2.62759 2.56004C3.3888 2.00551 4.29434 1.68334 5.23475 1.63247C5.45413 1.62056 5.56896 1.88164 5.4525 2.06743C5.06298 2.69065 4.89619 3.42749 4.97935 4.1577C5.06251 4.88791 5.39071 5.56838 5.91038 6.08805C6.43006 6.60772 7.11053 6.93592 7.84074 7.01908C8.57095 7.10224 9.30778 6.93545 9.931 6.54593C10.1173 6.42947 10.3779 6.54377 10.366 6.76314Z" stroke="var(--pixe--svg--color, #4F525A)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'option-pace':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M9.27188 1.97813C9.09062 1.79688 9 1.575 9 1.3125C9 1.05 9.09062 0.828125 9.27188 0.646875C9.45312 0.465625 9.675 0.375 9.9375 0.375C10.2 0.375 10.4219 0.465625 10.6031 0.646875C10.7844 0.828125 10.875 1.05 10.875 1.3125C10.875 1.575 10.7844 1.79688 10.6031 1.97813C10.4219 2.15937 10.2 2.25 9.9375 2.25C9.675 2.25 9.45312 2.15937 9.27188 1.97813ZM9.27188 14.3531C9.09062 14.1719 9 13.95 9 13.6875C9 13.425 9.09062 13.2031 9.27188 13.0219C9.45312 12.8406 9.675 12.75 9.9375 12.75C10.2 12.75 10.4219 12.8406 10.6031 13.0219C10.7844 13.2031 10.875 13.425 10.875 13.6875C10.875 13.95 10.7844 14.1719 10.6031 14.3531C10.4219 14.5344 10.2 14.625 9.9375 14.625C9.675 14.625 9.45312 14.5344 9.27188 14.3531ZM12.2719 4.60313C12.0906 4.42188 12 4.2 12 3.9375C12 3.675 12.0906 3.45313 12.2719 3.27188C12.4531 3.09063 12.675 3 12.9375 3C13.2 3 13.4219 3.09063 13.6031 3.27188C13.7844 3.45313 13.875 3.675 13.875 3.9375C13.875 4.2 13.7844 4.42188 13.6031 4.60313C13.4219 4.78438 13.2 4.875 12.9375 4.875C12.675 4.875 12.4531 4.78438 12.2719 4.60313ZM12.2719 11.7281C12.0906 11.5469 12 11.325 12 11.0625C12 10.8 12.0906 10.5781 12.2719 10.3969C12.4531 10.2156 12.675 10.125 12.9375 10.125C13.2 10.125 13.4219 10.2156 13.6031 10.3969C13.7844 10.5781 13.875 10.8 13.875 11.0625C13.875 11.325 13.7844 11.5469 13.6031 11.7281C13.4219 11.9094 13.2 12 12.9375 12C12.675 12 12.4531 11.9094 12.2719 11.7281ZM13.3969 8.16562C13.2156 7.98438 13.125 7.7625 13.125 7.5C13.125 7.2375 13.2156 7.01562 13.3969 6.83438C13.5781 6.65313 13.8 6.5625 14.0625 6.5625C14.325 6.5625 14.5469 6.65313 14.7281 6.83438C14.9094 7.01562 15 7.2375 15 7.5C15 7.7625 14.9094 7.98438 14.7281 8.16562C14.5469 8.34688 14.325 8.4375 14.0625 8.4375C13.8 8.4375 13.5781 8.34688 13.3969 8.16562ZM7.5 15C6.4625 15 5.4875 14.8031 4.575 14.4094C3.6625 14.0156 2.86875 13.4813 2.19375 12.8063C1.51875 12.1313 0.984375 11.3375 0.590625 10.425C0.196875 9.5125 0 8.5375 0 7.5C0 6.4625 0.196875 5.4875 0.590625 4.575C0.984375 3.6625 1.51875 2.86875 2.19375 2.19375C2.86875 1.51875 3.6625 0.984375 4.575 0.590625C5.4875 0.196875 6.4625 0 7.5 0V1.5C5.825 1.5 4.40625 2.08125 3.24375 3.24375C2.08125 4.40625 1.5 5.825 1.5 7.5C1.5 9.175 2.08125 10.5938 3.24375 11.7563C4.40625 12.9187 5.825 13.5 7.5 13.5V15ZM6.44063 8.55938C6.14688 8.26562 6 7.9125 6 7.5C6 7.4375 6.00312 7.37188 6.00937 7.30313C6.01562 7.23438 6.03125 7.16875 6.05625 7.10625L4.5 5.55L5.55 4.5L7.10625 6.05625C7.15625 6.04375 7.2875 6.025 7.5 6C7.9125 6 8.26562 6.14688 8.55938 6.44063C8.85313 6.73438 9 7.0875 9 7.5C9 7.9125 8.85313 8.26562 8.55938 8.55938C8.26562 8.85313 7.9125 9 7.5 9C7.0875 9 6.73438 8.85313 6.44063 8.55938Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-recycle':
                icon = '<svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path d="M5.79375 14.3438C4.49375 13.7437 3.4375 12.8375 2.625 11.625C1.8125 10.4125 1.40625 9.04375 1.40625 7.51875C1.40625 7.19375 1.42188 6.875 1.45312 6.5625C1.48438 6.25 1.5375 5.94375 1.6125 5.64375L0.75 6.15L0 4.85625L3.58125 2.79375L5.64375 6.35625L4.33125 7.10625L3.31875 5.34375C3.18125 5.68125 3.07813 6.03125 3.00938 6.39375C2.94063 6.75625 2.90625 7.13125 2.90625 7.51875C2.90625 8.73125 3.2375 9.83438 3.9 10.8281C4.5625 11.8219 5.44375 12.5562 6.54375 13.0312L5.79375 14.3438ZM11.5312 5.25V3.75H13.575C13 3.0375 12.3062 2.48438 11.4937 2.09063C10.6812 1.69688 9.81875 1.5 8.90625 1.5C8.21875 1.5 7.56875 1.60625 6.95625 1.81875C6.34375 2.03125 5.78125 2.33125 5.26875 2.71875L4.51875 1.40625C5.14375 0.96875 5.825 0.625 6.5625 0.375C7.3 0.125 8.08125 0 8.90625 0C9.89375 0 10.8375 0.184375 11.7375 0.553125C12.6375 0.921875 13.4438 1.45625 14.1562 2.15625V1.125H15.6562V5.25H11.5312ZM11.0438 16.5L7.4625 14.4375L9.525 10.875L10.8188 11.625L9.75 13.4625C11.225 13.25 12.4531 12.5813 13.4344 11.4563C14.4156 10.3313 14.9062 9.0125 14.9062 7.5C14.9062 7.3625 14.9031 7.23438 14.8969 7.11563C14.8906 6.99688 14.875 6.875 14.85 6.75H16.3688C16.3813 6.875 16.3906 6.99688 16.3969 7.11563C16.4031 7.23438 16.4062 7.3625 16.4062 7.5C16.4062 9.1875 15.9031 10.6969 14.8969 12.0281C13.8906 13.3594 12.5813 14.2563 10.9688 14.7188L11.7938 15.2062L11.0438 16.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option':
                icon = '<svg width="14" height="16" viewBox="0 0 14 16" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.75 7.56766C9.75 9.22448 8.40682 10.5677 6.75 10.5677C5.09314 10.5677 3.75 9.22448 3.75 7.56766C3.75 5.91077 5.09314 4.56763 6.75 4.56763C8.40682 4.56763 9.75 5.91077 9.75 7.56766ZM8.25 7.56766C8.25 8.39603 7.57845 9.06766 6.75 9.06766C5.92155 9.06766 5.25 8.39603 5.25 7.56766C5.25 6.73921 5.92155 6.06763 6.75 6.06763C7.57845 6.06763 8.25 6.73921 8.25 7.56766Z" fill="var(--pixe--svg--color, #99ADBF)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.50045 0.201201C7.03612 -0.0670669 6.46388 -0.0670669 5.99955 0.201201L0.749587 3.23454C0.28572 3.50255 0 3.9976 0 4.53334V10.6019C0 11.1377 0.285712 11.6327 0.74958 11.9007L5.99955 14.9341C6.46388 15.2024 7.03612 15.2024 7.50045 14.9341L12.7505 11.9007C13.2143 11.6327 13.5 11.1377 13.5 10.6019V4.53334C13.5 3.9976 13.2143 3.50255 12.7505 3.23454L7.50045 0.201201ZM12 4.53334L6.75 1.5L1.5 4.53334V10.6019L6.75 13.6352L12 10.6019V4.53334Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
                break;
            case 'option-color':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M8.26641 4.02581C8.20146 3.40789 7.64789 2.95962 7.02996 3.02456C6.41204 3.08951 5.96379 3.64308 6.02871 4.261C6.09366 4.87892 6.64724 5.32718 7.26516 5.26224C7.88309 5.19729 8.33136 4.64372 8.26641 4.02581Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M11.3513 5.3984C11.2864 4.78048 10.7328 4.33221 10.1149 4.39715C9.497 4.4621 9.04873 5.01567 9.11368 5.63359C9.17855 6.25147 9.73213 6.69974 10.3501 6.63479C10.968 6.56992 11.4163 6.01634 11.3513 5.3984Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M5.53299 6.00994C5.46805 5.39202 4.91448 4.94375 4.29656 5.00869C3.67864 5.07364 3.23037 5.62721 3.29532 6.24514C3.36027 6.86307 3.91383 7.31134 4.53175 7.24639C5.14967 7.18144 5.59794 6.62787 5.53299 6.00994Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M5.8865 9.36632C5.82156 8.74847 5.26799 8.30019 4.65008 8.36514C4.03216 8.43002 3.58388 8.98359 3.64883 9.60152C3.71378 10.2194 4.26734 10.6677 4.88526 10.6028C5.50318 10.5378 5.95145 9.98424 5.8865 9.36632Z" fill="var(--pixe--svg--color, #383C49)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.5243 0C11.6397 0 15 3.33617 15 7.45155C15 9.46852 13.2322 11.029 11.2309 10.7788L10.7123 10.714C9.91837 10.6148 9.29265 11.378 9.5457 12.1371C10.0152 13.5455 8.94712 15 7.4625 15C3.36784 15 0 11.6379 0 7.5432C0 3.40108 3.38216 0 7.5243 0ZM10.8984 9.2256L11.4169 9.29047C12.523 9.4287 13.5 8.56627 13.5 7.45155C13.5 4.17091 10.8175 1.5 7.5243 1.5C4.21549 1.5 1.5 4.22461 1.5 7.5432C1.5 10.8079 4.19476 13.5 7.4625 13.5C7.94385 13.5 8.26192 13.0292 8.12265 12.6114C7.52062 10.8054 9.0093 8.9895 10.8984 9.2256Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-gallery':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.25 9H12.75L10.1625 5.625L8.4375 7.875L7.275 6.375L5.25 9ZM4.5 12C4.0875 12 3.73437 11.8531 3.44062 11.5594C3.14687 11.2656 3 10.9125 3 10.5V1.5C3 1.0875 3.14687 0.734375 3.44062 0.440625C3.73437 0.146875 4.0875 0 4.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V10.5C15 10.9125 14.8531 11.2656 14.5594 11.5594C14.2656 11.8531 13.9125 12 13.5 12H4.5ZM4.5 10.5H13.5V1.5H4.5V10.5ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3H1.5V13.5H12V15H1.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-layout':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M0 7.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H6V7.5H0ZM7.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V4.5H7.5V0ZM7.5 13.5V6H13.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H7.5ZM0 9H6V13.5H1.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V9ZM1.5 6H4.5V1.5H1.5V6ZM9 3H12V1.5H9V3ZM9 7.5V12H12V7.5H9ZM1.5 10.5V12H4.5V10.5H1.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-link':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7.53554 2.34995C7.2752 2.6103 6.85327 2.6105 6.59294 2.35016C6.3326 2.0898 6.3326 1.6677 6.59294 1.40734L6.82834 1.17157C8.3904 -0.390523 10.9231 -0.390523 12.4852 1.17157C14.0473 2.73367 14.0473 5.26633 12.4852 6.82845L10.8353 8.47832C9.2732 10.0404 6.74067 10.0404 5.17856 8.47852C4.91825 8.21818 4.91838 7.79592 5.17872 7.53558C5.43907 7.27525 5.8612 7.27525 6.12154 7.53558C7.16294 8.57678 8.85114 8.57685 9.89247 7.53552L11.5423 5.88565C12.5837 4.84422 12.5837 3.15578 11.5423 2.11438C10.5009 1.07298 8.81254 1.07298 7.77114 2.11438L7.53554 2.34995Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M7.06424 12.2493L6.82844 12.4851C5.26633 14.0472 2.73367 14.0472 1.17158 12.4851C-0.390525 10.923 -0.390525 8.39034 1.17158 6.82827L2.82149 5.17833C4.38358 3.61624 6.91638 3.61639 8.47851 5.17849C8.73884 5.43884 8.73904 5.86087 8.47864 6.12121C8.21831 6.38154 7.79591 6.38147 7.53551 6.12114C6.49411 5.07974 4.8057 5.07974 3.7643 6.12114L2.11438 7.77107C1.07298 8.81247 1.07298 10.5009 2.11438 11.5423C3.15578 12.5837 4.84422 12.5837 5.88564 11.5423L6.12164 11.3067C6.38198 11.0463 6.80411 11.0463 7.06444 11.3067C7.32478 11.567 7.32458 11.9889 7.06424 12.2493Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-overlay':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.85 9.375H7.05L7.65 7.65H10.3875L10.9875 9.375H12.15L9.6 2.625H8.4L5.85 9.375ZM7.9875 6.675L8.9625 3.8625H9.0375L10.0125 6.675H7.9875ZM4.5 12C4.0875 12 3.73438 11.8531 3.44063 11.5594C3.14688 11.2656 3 10.9125 3 10.5V1.5C3 1.0875 3.14688 0.734375 3.44063 0.440625C3.73438 0.146875 4.0875 0 4.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V10.5C15 10.9125 14.8531 11.2656 14.5594 11.5594C14.2656 11.8531 13.9125 12 13.5 12H4.5ZM4.5 10.5H13.5V1.5H4.5V10.5ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3H1.5V13.5H12V15H1.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-align-left':
                icon = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2.25 5.25C2.25 4.83579 2.58579 4.5 3 4.5H15C15.4142 4.5 15.75 4.83579 15.75 5.25C15.75 5.66421 15.4142 6 15 6H3C2.58579 6 2.25 5.66421 2.25 5.25Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M3 8C2.58579 8 2.25 8.33577 2.25 8.75C2.25 9.16415 2.58579 9.5 3 9.5H9.75C10.1642 9.5 10.5 9.16415 10.5 8.75C10.5 8.33577 10.1642 8 9.75 8H3Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M2.25 12.25C2.25 11.8358 2.58579 11.5 3 11.5H12C12.4142 11.5 12.75 11.8358 12.75 12.25C12.75 12.6642 12.4142 13 12 13H3C2.58579 13 2.25 12.6642 2.25 12.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-divider':
                icon = '<svg width="13" height="2" viewBox="0 0 13 2" fill="none"><path d="M13 0V2L0 2V0L13 0Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-icon':
                icon = '<svg width="17" height="16" viewBox="0 0 17 16" fill="none"><path d="M7.5 15.75C6.4625 15.75 5.4875 15.5531 4.575 15.1594C3.6625 14.7656 2.86875 14.2313 2.19375 13.5563C1.51875 12.8813 0.984375 12.0875 0.590625 11.175C0.196875 10.2625 0 9.2875 0 8.25C0 7.2125 0.196875 6.2375 0.590625 5.325C0.984375 4.4125 1.51875 3.61875 2.19375 2.94375C2.86875 2.26875 3.6625 1.73438 4.575 1.34063C5.4875 0.946875 6.4625 0.75 7.5 0.75C8.0375 0.75 8.55625 0.803125 9.05625 0.909375C9.55625 1.01562 10.0375 1.16875 10.5 1.36875V3.05625C10.0625 2.80625 9.59063 2.60938 9.08438 2.46563C8.57813 2.32188 8.05 2.25 7.5 2.25C5.8375 2.25 4.42188 2.83438 3.25313 4.00313C2.08438 5.17188 1.5 6.5875 1.5 8.25C1.5 9.9125 2.08438 11.3281 3.25313 12.4969C4.42188 13.6656 5.8375 14.25 7.5 14.25C9.1625 14.25 10.5781 13.6656 11.7469 12.4969C12.9156 11.3281 13.5 9.9125 13.5 8.25C13.5 7.85 13.4594 7.4625 13.3781 7.0875C13.2969 6.7125 13.1875 6.35 13.05 6H14.6625C14.775 6.3625 14.8594 6.72813 14.9156 7.09688C14.9719 7.46563 15 7.85 15 8.25C15 9.2875 14.8031 10.2625 14.4094 11.175C14.0156 12.0875 13.4813 12.8813 12.8063 13.5563C12.1313 14.2313 11.3375 14.7656 10.425 15.1594C9.5125 15.5531 8.5375 15.75 7.5 15.75ZM13.5 4.5V3H12V1.5H13.5V0H15V1.5H16.5V3H15V4.5H13.5ZM10.125 7.5C10.4375 7.5 10.7031 7.39062 10.9219 7.17188C11.1406 6.95312 11.25 6.6875 11.25 6.375C11.25 6.0625 11.1406 5.79688 10.9219 5.57812C10.7031 5.35938 10.4375 5.25 10.125 5.25C9.8125 5.25 9.54688 5.35938 9.32813 5.57812C9.10938 5.79688 9 6.0625 9 6.375C9 6.6875 9.10938 6.95312 9.32813 7.17188C9.54688 7.39062 9.8125 7.5 10.125 7.5ZM4.875 7.5C5.1875 7.5 5.45313 7.39062 5.67188 7.17188C5.89063 6.95312 6 6.6875 6 6.375C6 6.0625 5.89063 5.79688 5.67188 5.57812C5.45313 5.35938 5.1875 5.25 4.875 5.25C4.5625 5.25 4.29688 5.35938 4.07813 5.57812C3.85938 5.79688 3.75 6.0625 3.75 6.375C3.75 6.6875 3.85938 6.95312 4.07813 7.17188C4.29688 7.39062 4.5625 7.5 4.875 7.5ZM7.5 12.375C8.35 12.375 9.12188 12.1344 9.81563 11.6531C10.5094 11.1719 11.0125 10.5375 11.325 9.75H3.675C3.9875 10.5375 4.49063 11.1719 5.18438 11.6531C5.87813 12.1344 6.65 12.375 7.5 12.375Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-spaces':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M9.00091 0.75C9.00091 1.16421 9.33668 1.5 9.75091 1.5H12.4403L9.00091 4.93934C8.70803 5.23223 8.70803 5.70711 9.00091 6C9.29378 6.29287 9.76868 6.29287 10.0616 6L13.5009 2.56066V5.25C13.5009 5.66421 13.8367 6 14.2509 6C14.6651 6 15.0009 5.66422 15.0009 5.25V0.75C15.0009 0.33579 14.6651 0 14.2509 0H9.75091C9.33668 0 9.00091 0.33579 9.00091 0.75Z" fill="var(--pixe--svg--color, #383C49)"/><path d="M5.99999 14.2501C5.99999 13.8358 5.6642 13.5001 5.24999 13.5001H2.56066L5.99999 10.0607C6.29288 9.76783 6.29288 9.29293 5.99999 9.00005C5.7071 8.70718 5.23223 8.70718 4.93933 9.00005L1.5 12.4394V9.75005C1.5 9.33583 1.16421 9.00005 0.75 9.00005C0.33579 9.00005 0 9.33583 0 9.75005V14.2501C0 14.6643 0.335783 15.0001 0.75 15.0001H5.24999C5.6642 15.0001 5.99999 14.6643 5.99999 14.2501Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-typo':
                icon = '<svg width="14" height="15" viewBox="0 0 14 15" fill="none"><path d="M7.5 13.5V14.25C7.5 14.4625 7.42813 14.6406 7.28438 14.7844C7.14063 14.9281 6.9625 15 6.75 15C6.5375 15 6.35938 14.9281 6.21563 14.7844C6.07188 14.6406 6 14.4625 6 14.25V11.25C6 11.0375 6.07188 10.8594 6.21563 10.7156C6.35938 10.5719 6.5375 10.5 6.75 10.5C6.9625 10.5 7.14063 10.5719 7.28438 10.7156C7.42813 10.8594 7.5 11.0375 7.5 11.25V12H12.75C12.9625 12 13.1406 12.0719 13.2844 12.2156C13.4281 12.3594 13.5 12.5375 13.5 12.75C13.5 12.9625 13.4281 13.1406 13.2844 13.2844C13.1406 13.4281 12.9625 13.5 12.75 13.5H7.5ZM0.75 13.5C0.5375 13.5 0.359375 13.4281 0.215625 13.2844C0.071875 13.1406 0 12.9625 0 12.75C0 12.5375 0.071875 12.3594 0.215625 12.2156C0.359375 12.0719 0.5375 12 0.75 12H3.75C3.9625 12 4.14062 12.0719 4.28438 12.2156C4.42812 12.3594 4.5 12.5375 4.5 12.75C4.5 12.9625 4.42812 13.1406 4.28438 13.2844C4.14062 13.4281 3.9625 13.5 3.75 13.5H0.75ZM4.95 6.69375H8.56875L9.20625 8.53125C9.25625 8.66875 9.34375 8.78125 9.46875 8.86875C9.59375 8.95625 9.73125 9 9.88125 9C10.1313 9 10.3313 8.89375 10.4813 8.68125C10.6313 8.46875 10.6562 8.24375 10.5562 8.00625L7.74375 0.4875C7.68125 0.3375 7.5875 0.21875 7.4625 0.13125C7.3375 0.04375 7.19375 0 7.03125 0H6.46875C6.30625 0 6.1625 0.04375 6.0375 0.13125C5.9125 0.21875 5.81875 0.3375 5.75625 0.4875L2.925 8.025C2.8375 8.2625 2.86563 8.48437 3.00938 8.69062C3.15313 8.89687 3.35 9 3.6 9C3.7625 9 3.90313 8.95625 4.02188 8.86875C4.14062 8.78125 4.23125 8.6625 4.29375 8.5125L4.95 6.69375ZM5.4 5.4L6.7125 1.66875H6.7875L8.1 5.4H5.4Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-bar':
                icon = '<svg width="14" height="4" viewBox="0 0 14 4" fill="none"><rect width="14" height="4" rx="2" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-controls':
                icon = '<svg width="14" height="12" viewBox="0 0 14 12" fill="none"><path d="M3 12L0 9L3 6L4.06875 7.05L2.86875 8.25H6V9.75H2.86875L4.05 10.95L3 12ZM8.25 9.75C8.0375 9.75 7.85938 9.67812 7.71563 9.53437C7.57188 9.39062 7.5 9.2125 7.5 9C7.5 8.7875 7.57188 8.60937 7.71563 8.46562C7.85938 8.32187 8.0375 8.25 8.25 8.25C8.4625 8.25 8.64062 8.32187 8.78438 8.46562C8.92813 8.60937 9 8.7875 9 9C9 9.2125 8.92813 9.39062 8.78438 9.53437C8.64062 9.67812 8.4625 9.75 8.25 9.75ZM11.25 9.75C11.0375 9.75 10.8594 9.67812 10.7156 9.53437C10.5719 9.39062 10.5 9.2125 10.5 9C10.5 8.7875 10.5719 8.60937 10.7156 8.46562C10.8594 8.32187 11.0375 8.25 11.25 8.25C11.4625 8.25 11.6406 8.32187 11.7844 8.46562C11.9281 8.60937 12 8.7875 12 9C12 9.2125 11.9281 9.39062 11.7844 9.53437C11.6406 9.67812 11.4625 9.75 11.25 9.75ZM10.5 6L9.43125 4.95L10.6313 3.75H7.5V2.25H10.6313L9.45 1.05L10.5 0L13.5 3L10.5 6ZM2.25 3.75C2.0375 3.75 1.85938 3.67812 1.71563 3.53437C1.57188 3.39062 1.5 3.2125 1.5 3C1.5 2.7875 1.57188 2.60937 1.71563 2.46562C1.85938 2.32187 2.0375 2.25 2.25 2.25C2.4625 2.25 2.64062 2.32187 2.78438 2.46562C2.92813 2.60937 3 2.7875 3 3C3 3.2125 2.92813 3.39062 2.78438 3.53437C2.64062 3.67812 2.4625 3.75 2.25 3.75ZM5.25 3.75C5.0375 3.75 4.85938 3.67812 4.71562 3.53437C4.57188 3.39062 4.5 3.2125 4.5 3C4.5 2.7875 4.57188 2.60937 4.71562 2.46562C4.85938 2.32187 5.0375 2.25 5.25 2.25C5.4625 2.25 5.64062 2.32187 5.78438 2.46562C5.92812 2.60937 6 2.7875 6 3C6 3.2125 5.92812 3.39062 5.78438 3.53437C5.64062 3.67812 5.4625 3.75 5.25 3.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-crop':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V9H1.5V12H4.5V13.5H1.5ZM9 13.5V12H12V9H13.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H9ZM0 4.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H4.5V1.5H1.5V4.5H0ZM12 4.5V1.5H9V0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V4.5H12Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-filter':
                icon = '<svg width="14" height="9" viewBox="0 0 14 9" fill="none"><path d="M6 9C5.7875 9 5.60938 8.92813 5.46562 8.78438C5.32188 8.64062 5.25 8.4625 5.25 8.25C5.25 8.0375 5.32188 7.85938 5.46562 7.71563C5.60938 7.57188 5.7875 7.5 6 7.5H7.5C7.7125 7.5 7.89063 7.57188 8.03438 7.71563C8.17813 7.85938 8.25 8.0375 8.25 8.25C8.25 8.4625 8.17813 8.64062 8.03438 8.78438C7.89063 8.92813 7.7125 9 7.5 9H6ZM3 5.25C2.7875 5.25 2.60938 5.17812 2.46563 5.03438C2.32188 4.89062 2.25 4.7125 2.25 4.5C2.25 4.2875 2.32188 4.10938 2.46563 3.96562C2.60938 3.82187 2.7875 3.75 3 3.75H10.5C10.7125 3.75 10.8906 3.82187 11.0344 3.96562C11.1781 4.10938 11.25 4.2875 11.25 4.5C11.25 4.7125 11.1781 4.89062 11.0344 5.03438C10.8906 5.17812 10.7125 5.25 10.5 5.25H3ZM0.75 1.5C0.5375 1.5 0.359375 1.42813 0.215625 1.28437C0.071875 1.14062 0 0.9625 0 0.75C0 0.5375 0.071875 0.359375 0.215625 0.215625C0.359375 0.071875 0.5375 0 0.75 0H12.75C12.9625 0 13.1406 0.071875 13.2844 0.215625C13.4281 0.359375 13.5 0.5375 13.5 0.75C13.5 0.9625 13.4281 1.14062 13.2844 1.28437C13.1406 1.42813 12.9625 1.5 12.75 1.5H0.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-image':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M6.75 4.6875C6.75 5.41238 6.16238 6 5.4375 6C4.71263 6 4.125 5.41238 4.125 4.6875C4.125 3.96263 4.71263 3.375 5.4375 3.375C6.16238 3.375 6.75 3.96263 6.75 4.6875Z" fill="var(--pixe--svg--color, #383C49)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M0 1.5C0 0.671572 0.671572 0 1.5 0H12C12.8285 0 13.5 0.671572 13.5 1.5V12C13.5 12.8285 12.8285 13.5 12 13.5H1.5C0.671572 13.5 0 12.8285 0 12V1.5ZM1.5 7.70835L2.02139 7.24485C2.58203 6.74655 3.4246 6.73898 3.99412 7.22707L5.625 8.625L8.68935 5.56065C9.2751 4.97488 10.2249 4.97488 10.8106 5.56065L12 6.75V1.5H1.5V7.70835ZM9.75 6.6213L12 8.8713V12H1.5V9.71527L3.01793 8.36602L4.64881 9.76387C5.24392 10.2739 6.1314 10.2399 6.68565 9.68565L9.75 6.6213Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-tag':
                icon = '<svg width="15" height="9" viewBox="0 0 15 9" fill="none"><path d="M5.55 7.95L2.1 4.5L5.55 1.05L4.5 0L0 4.5L4.5 9L5.55 7.95ZM9.45 7.95L12.9 4.5L9.45 1.05L10.5 0L15 4.5L10.5 9L9.45 7.95Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-extra-text':
                icon = '<svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path d="M7.5 11.25V6.75H5.25V5.25H11.25V6.75H9V11.25H7.5ZM0 16.5V12H1.5V4.5H0V0H4.5V1.5H12V0H16.5V4.5H15V12H16.5V16.5H12V15H4.5V16.5H0ZM4.5 13.5H12V12H13.5V4.5H12V3H4.5V4.5H3V12H4.5V13.5ZM1.5 3H3V1.5H1.5V3ZM13.5 3H15V1.5H13.5V3ZM13.5 15H15V13.5H13.5V15ZM1.5 15H3V13.5H1.5V15Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-horizontal':
                icon = '<svg width="16" height="13" viewBox="0 0 16 13" fill="none"><path d="M2.83333 9.64583L4.39583 11.2083C4.54861 11.3611 4.625 11.5521 4.625 11.7812C4.625 12.0104 4.54861 12.2083 4.39583 12.375C4.22917 12.5417 4.03125 12.625 3.80208 12.625C3.57292 12.625 3.375 12.5417 3.20833 12.375L0.229167 9.39583C0.145833 9.3125 0.0868056 9.22222 0.0520833 9.125C0.0173611 9.02778 0 8.92361 0 8.8125C0 8.70139 0.0173611 8.59722 0.0520833 8.5C0.0868056 8.40278 0.145833 8.3125 0.229167 8.22917L3.22917 5.22917C3.39583 5.0625 3.59028 4.98264 3.8125 4.98958C4.03472 4.99653 4.22917 5.08333 4.39583 5.25C4.54861 5.41667 4.62847 5.61111 4.63542 5.83333C4.64236 6.05555 4.5625 6.25 4.39583 6.41667L2.83333 7.97917H7.97917C8.21528 7.97917 8.4132 8.05903 8.57292 8.21875C8.73264 8.37847 8.8125 8.57639 8.8125 8.8125C8.8125 9.04861 8.73264 9.24653 8.57292 9.40625C8.4132 9.56597 8.21528 9.64583 7.97917 9.64583H2.83333ZM13.125 4.64583H7.97917C7.74306 4.64583 7.54514 4.56597 7.38542 4.40625C7.2257 4.24653 7.14583 4.04861 7.14583 3.8125C7.14583 3.57639 7.2257 3.37847 7.38542 3.21875C7.54514 3.05903 7.74306 2.97917 7.97917 2.97917H13.125L11.5625 1.41667C11.4097 1.26389 11.3333 1.07292 11.3333 0.84375C11.3333 0.614583 11.4097 0.416667 11.5625 0.25C11.7292 0.0833333 11.9271 0 12.1563 0C12.3854 0 12.5833 0.0833333 12.75 0.25L15.7292 3.22917C15.8125 3.3125 15.8715 3.40278 15.9062 3.5C15.941 3.59722 15.9583 3.70139 15.9583 3.8125C15.9583 3.92361 15.941 4.02778 15.9062 4.125C15.8715 4.22222 15.8125 4.3125 15.7292 4.39583L12.7292 7.39583C12.5625 7.5625 12.3681 7.64236 12.1458 7.63542C11.9236 7.62847 11.7292 7.54167 11.5625 7.375C11.4097 7.20833 11.3299 7.01389 11.3229 6.79167C11.316 6.56944 11.3958 6.375 11.5625 6.20833L13.125 4.64583Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-left':
                icon = '<svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M6.63139 1.88679L2.66818 5.85004L6.63139 9.81325C7.06297 10.2449 7.06297 10.9446 6.63139 11.3763C6.57735 11.4302 6.51921 11.4774 6.45798 11.5179C6.02892 11.8012 5.4459 11.754 5.06823 11.3763L0.323494 6.63156C0.116259 6.42422 -0.000124246 6.14315 -0.000124233 5.85004C-0.000124221 5.55681 0.116259 5.27575 0.323494 5.06851L5.06823 0.323717C5.49995 -0.107906 6.19968 -0.107906 6.63139 0.323717C6.6853 0.377676 6.7325 0.435823 6.77297 0.497109C7.05622 0.926113 7.00901 1.50911 6.63139 1.88679Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'option-right':
                icon = '<svg width="7" height="12" viewBox="0 0 7 12" fill="none"><path d="M0.323487 9.81324L4.28672 5.85001L0.323487 1.8868C-0.108116 1.45516 -0.108116 0.755355 0.323487 0.323719C0.755201 -0.107907 1.45494 -0.107907 1.88665 0.323719L6.63136 5.06848C6.83863 5.27572 6.95508 5.55689 6.95508 5.85001C6.95508 6.14312 6.83863 6.4243 6.63136 6.63154L1.88665 11.3763C1.45494 11.8079 0.7552 11.8079 0.323487 11.3763C-0.108116 10.9447 -0.108116 10.2448 0.323487 9.81324Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-tune':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7.5 4.5V3H9.75V0H11.25V3H13.5V4.5H7.5ZM9.75 13.5V6H11.25V13.5H9.75ZM2.25 13.5V10.5H0V9H6V10.5H3.75V13.5H2.25ZM2.25 7.5V0H3.75V7.5H2.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-vertical':
                icon = '<svg width="13" height="16" viewBox="0 0 13 16" fill="none"><path d="M3.8125 8.8125C3.57639 8.8125 3.37847 8.73264 3.21875 8.57292C3.05903 8.4132 2.97917 8.21528 2.97917 7.97917V2.83333L1.41667 4.39583C1.26389 4.54861 1.07292 4.625 0.84375 4.625C0.614583 4.625 0.416667 4.54861 0.25 4.39583C0.0833333 4.22917 0 4.03125 0 3.80208C0 3.57292 0.0833333 3.375 0.25 3.20833L3.22917 0.229167C3.3125 0.145833 3.40278 0.0868056 3.5 0.0520833C3.59722 0.0173611 3.70139 0 3.8125 0C3.92361 0 4.02778 0.0173611 4.125 0.0520833C4.22222 0.0868056 4.3125 0.145833 4.39583 0.229167L7.39583 3.22917C7.5625 3.39583 7.64236 3.59028 7.63542 3.8125C7.62847 4.03472 7.54167 4.22917 7.375 4.39583C7.20833 4.54861 7.01389 4.62847 6.79167 4.63542C6.56944 4.64236 6.375 4.5625 6.20833 4.39583L4.64583 2.83333V7.97917C4.64583 8.21528 4.56597 8.4132 4.40625 8.57292C4.24653 8.73264 4.04861 8.8125 3.8125 8.8125ZM8.8125 15.9583C8.70139 15.9583 8.59722 15.941 8.5 15.9062C8.40278 15.8715 8.3125 15.8125 8.22917 15.7292L5.22917 12.7292C5.0625 12.5625 4.98264 12.3681 4.98958 12.1458C4.99653 11.9236 5.08333 11.7292 5.25 11.5625C5.41667 11.4097 5.61111 11.3299 5.83333 11.3229C6.05555 11.316 6.25 11.3958 6.41667 11.5625L7.97917 13.125V7.97917C7.97917 7.74306 8.05903 7.54514 8.21875 7.38542C8.37847 7.2257 8.57639 7.14583 8.8125 7.14583C9.04861 7.14583 9.24653 7.2257 9.40625 7.38542C9.56597 7.54514 9.64583 7.74306 9.64583 7.97917V13.125L11.2083 11.5625C11.3611 11.4097 11.5521 11.3333 11.7812 11.3333C12.0104 11.3333 12.2083 11.4097 12.375 11.5625C12.5417 11.7292 12.625 11.9271 12.625 12.1563C12.625 12.3854 12.5417 12.5833 12.375 12.75L9.39583 15.7292C9.3125 15.8125 9.22222 15.8715 9.125 15.9062C9.02778 15.941 8.92361 15.9583 8.8125 15.9583Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-video':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4.875 10.125L10.125 6.75L4.875 3.375V10.125ZM1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 12H12V1.5H1.5V12Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-button':
                icon = '<svg width="15" height="9" viewBox="0 0 15 9" fill="none"><path d="M1.5 9C1.0875 9 0.734375 8.85313 0.440625 8.55938C0.146875 8.26562 0 7.9125 0 7.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V7.5C15 7.9125 14.8531 8.26562 14.5594 8.55938C14.2656 8.85313 13.9125 9 13.5 9H1.5ZM1.5 7.5H13.5V1.5H1.5V7.5ZM3.9375 6.75H5.0625V5.0625H6.75V3.9375H5.0625V2.25H3.9375V3.9375H2.25V5.0625H3.9375V6.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-copy':
                icon = '<svg width="13" height="15" viewBox="0 0 13 15" fill="none"><path d="M4.5 12C4.0875 12 3.73438 11.8531 3.44063 11.5594C3.14688 11.2656 3 10.9125 3 10.5V1.5C3 1.0875 3.14688 0.734375 3.44063 0.440625C3.73438 0.146875 4.0875 0 4.5 0H11.25C11.6625 0 12.0156 0.146875 12.3094 0.440625C12.6031 0.734375 12.75 1.0875 12.75 1.5V10.5C12.75 10.9125 12.6031 11.2656 12.3094 11.5594C12.0156 11.8531 11.6625 12 11.25 12H4.5ZM4.5 10.5H11.25V1.5H4.5V10.5ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3H1.5V13.5H9.75V15H1.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-form':
                icon = '<svg width="17" height="15" viewBox="0 0 17 15" fill="none"><path d="M7.5 6.75L1.5 3V10.5H9V12H1.5C1.0875 12 0.734375 11.8531 0.440625 11.5594C0.146875 11.2656 0 10.9125 0 10.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V5.25H13.5V3L7.5 6.75ZM7.5 5.25L13.5 1.5H1.5L7.5 5.25ZM13.5 15C12.675 15 11.9688 14.7063 11.3813 14.1188C10.7937 13.5313 10.5 12.825 10.5 12V8.625C10.5 8.1 10.6813 7.65625 11.0438 7.29375C11.4062 6.93125 11.85 6.75 12.375 6.75C12.9 6.75 13.3438 6.93125 13.7062 7.29375C14.0687 7.65625 14.25 8.1 14.25 8.625V12H12.75V8.625C12.75 8.525 12.7125 8.4375 12.6375 8.3625C12.5625 8.2875 12.475 8.25 12.375 8.25C12.275 8.25 12.1875 8.2875 12.1125 8.3625C12.0375 8.4375 12 8.525 12 8.625V12C12 12.4125 12.1469 12.7656 12.4406 13.0594C12.7344 13.3531 13.0875 13.5 13.5 13.5C13.9125 13.5 14.2656 13.3531 14.5594 13.0594C14.8531 12.7656 15 12.4125 15 12V9H16.5V12C16.5 12.825 16.2063 13.5313 15.6188 14.1188C15.0313 14.7063 14.325 15 13.5 15ZM1.5 3V1.5V10.5V3Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-input':
                icon = '<svg width="15" height="12" viewBox="0 0 15 12" fill="none"><path d="M1.5 12C1.0875 12 0.734375 11.8531 0.440625 11.5594C0.146875 11.2656 0 10.9125 0 10.5V8.25H1.5V10.5H13.5V1.5H1.5V3.75H0V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V10.5C15 10.9125 14.8531 11.2656 14.5594 11.5594C14.2656 11.8531 13.9125 12 13.5 12H1.5ZM7.125 9.375L6.075 8.2875L7.63125 6.75H0V5.25H7.63125L6.075 3.7125L7.125 2.625L10.5 6L7.125 9.375Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-refresh':
                icon = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 12C4.325 12 2.90625 11.4187 1.74375 10.2562C0.58125 9.09375 0 7.675 0 6C0 4.325 0.58125 2.90625 1.74375 1.74375C2.90625 0.58125 4.325 0 6 0C6.8625 0 7.6875 0.178125 8.475 0.534375C9.2625 0.890625 9.9375 1.4 10.5 2.0625V0H12V5.25H6.75V3.75H9.9C9.5 3.05 8.95312 2.5 8.25937 2.1C7.56562 1.7 6.8125 1.5 6 1.5C4.75 1.5 3.6875 1.9375 2.8125 2.8125C1.9375 3.6875 1.5 4.75 1.5 6C1.5 7.25 1.9375 8.3125 2.8125 9.1875C3.6875 10.0625 4.75 10.5 6 10.5C6.9625 10.5 7.83125 10.225 8.60625 9.675C9.38125 9.125 9.925 8.4 10.2375 7.5H11.8125C11.4625 8.825 10.75 9.90625 9.675 10.7437C8.6 11.5812 7.375 12 6 12Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-border':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 13.5V12H4.5V13.5H3ZM6 13.5V12H7.5V13.5H6ZM9 13.5V12H10.5V13.5H9ZM12 13.5V12H13.5V13.5H12ZM12 10.5V9H13.5V10.5H12ZM12 7.5V6H13.5V7.5H12ZM12 4.5V3H13.5V4.5H12ZM0 13.5V0H13.5V1.5H1.5V13.5H0Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-border-inner':
                icon = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><mask id="mask0_19167_30427" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="18" height="18"><rect x="0.5" y="0.5" width="17" height="17" fill="var(--pixe--svg--color, #D9D9D9)" stroke="var(--pixe--svg--color, #383C49)"/></mask><g mask="url(#mask0_19167_30427)"><path d="M15.7373 14.2627V15.7373H14.2627V14.2627H15.7373ZM12.7373 14.2627V15.7373H11.2627V14.2627H12.7373ZM9.7373 2.2627V8.2627H15.7373V9.7373H9.7373V15.7373H8.2627V9.7373H2.2627V8.2627H8.2627V2.2627H9.7373ZM6.7373 14.2627V15.7373H5.2627V14.2627H6.7373ZM3.7373 14.2627V15.7373H2.2627V14.2627H3.7373ZM15.7373 11.2627V12.7373H14.2627V11.2627H15.7373ZM3.7373 11.2627V12.7373H2.2627V11.2627H3.7373ZM15.7373 5.2627V6.7373H14.2627V5.2627H15.7373ZM3.7373 5.2627V6.7373H2.2627V5.2627H3.7373ZM15.7373 2.2627V3.7373H14.2627V2.2627H15.7373ZM12.7373 2.2627V3.7373H11.2627V2.2627H12.7373ZM6.7373 2.2627V3.7373H5.2627V2.2627H6.7373ZM3.7373 2.2627V3.7373H2.2627V2.2627H3.7373Z" fill="var(--pixe--svg--color, #1C1B1F)" stroke="var(--pixe--svg--color, #383C49)" stroke-width="0.025"/></g></svg>';
                break;
            case 'option-clock':
                icon = '<svg width="16" height="15" viewBox="0 0 16 15" fill="none"><path d="M7.9875 14.7375C7.05 14.7375 6.17187 14.5594 5.35312 14.2031C4.53437 13.8469 3.82187 13.3656 3.21562 12.7594C2.60937 12.1531 2.12812 11.4406 1.77187 10.6219C1.41562 9.80312 1.2375 8.925 1.2375 7.9875C1.2375 7.05 1.41562 6.17187 1.77187 5.35312C2.12812 4.53437 2.60937 3.82187 3.21562 3.21562C3.82187 2.60937 4.53437 2.12812 5.35312 1.77187C6.17187 1.41562 7.05 1.2375 7.9875 1.2375C8.925 1.2375 9.80312 1.41562 10.6219 1.77187C11.4406 2.12812 12.1531 2.60937 12.7594 3.21562C13.3656 3.82187 13.8469 4.53437 14.2031 5.35312C14.5594 6.17187 14.7375 7.05 14.7375 7.9875C14.7375 8.925 14.5594 9.80312 14.2031 10.6219C13.8469 11.4406 13.3656 12.1531 12.7594 12.7594C12.1531 13.3656 11.4406 13.8469 10.6219 14.2031C9.80312 14.5594 8.925 14.7375 7.9875 14.7375ZM10.0875 11.1375L11.1375 10.0875L8.7375 7.6875V4.2375H7.2375V8.2875L10.0875 11.1375ZM3.1875 0L4.2375 1.05L1.05 4.2375L0 3.1875L3.1875 0ZM12.7875 0L15.975 3.1875L14.925 4.2375L11.7375 1.05L12.7875 0ZM7.9875 13.2375C9.45 13.2375 10.6906 12.7281 11.7094 11.7094C12.7281 10.6906 13.2375 9.45 13.2375 7.9875C13.2375 6.525 12.7281 5.28437 11.7094 4.26562C10.6906 3.24687 9.45 2.7375 7.9875 2.7375C6.525 2.7375 5.28437 3.24687 4.26562 4.26562C3.24687 5.28437 2.7375 6.525 2.7375 7.9875C2.7375 9.45 3.24687 10.6906 4.26562 11.7094C5.28437 12.7281 6.525 13.2375 7.9875 13.2375Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-counter':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M9.9375 2.25C9.675 2.25 9.45312 2.15937 9.27187 1.97812C9.09062 1.79687 9 1.575 9 1.3125C9 1.05 9.09062 0.828125 9.27187 0.646875C9.45312 0.465625 9.675 0.375 9.9375 0.375C10.2 0.375 10.4219 0.465625 10.6031 0.646875C10.7844 0.828125 10.875 1.05 10.875 1.3125C10.875 1.575 10.7844 1.79687 10.6031 1.97812C10.4219 2.15937 10.2 2.25 9.9375 2.25ZM9.9375 14.625C9.675 14.625 9.45312 14.5344 9.27187 14.3531C9.09062 14.1719 9 13.95 9 13.6875C9 13.425 9.09062 13.2031 9.27187 13.0219C9.45312 12.8406 9.675 12.75 9.9375 12.75C10.2 12.75 10.4219 12.8406 10.6031 13.0219C10.7844 13.2031 10.875 13.425 10.875 13.6875C10.875 13.95 10.7844 14.1719 10.6031 14.3531C10.4219 14.5344 10.2 14.625 9.9375 14.625ZM12.9375 4.875C12.675 4.875 12.4531 4.78437 12.2719 4.60312C12.0906 4.42187 12 4.2 12 3.9375C12 3.675 12.0906 3.45312 12.2719 3.27187C12.4531 3.09062 12.675 3 12.9375 3C13.2 3 13.4219 3.09062 13.6031 3.27187C13.7844 3.45312 13.875 3.675 13.875 3.9375C13.875 4.2 13.7844 4.42187 13.6031 4.60312C13.4219 4.78437 13.2 4.875 12.9375 4.875ZM12.9375 12C12.675 12 12.4531 11.9094 12.2719 11.7281C12.0906 11.5469 12 11.325 12 11.0625C12 10.8 12.0906 10.5781 12.2719 10.3969C12.4531 10.2156 12.675 10.125 12.9375 10.125C13.2 10.125 13.4219 10.2156 13.6031 10.3969C13.7844 10.5781 13.875 10.8 13.875 11.0625C13.875 11.325 13.7844 11.5469 13.6031 11.7281C13.4219 11.9094 13.2 12 12.9375 12ZM14.0625 8.4375C13.8 8.4375 13.5781 8.34687 13.3969 8.16562C13.2156 7.98437 13.125 7.7625 13.125 7.5C13.125 7.2375 13.2156 7.01562 13.3969 6.83437C13.5781 6.65312 13.8 6.5625 14.0625 6.5625C14.325 6.5625 14.5469 6.65312 14.7281 6.83437C14.9094 7.01562 15 7.2375 15 7.5C15 7.7625 14.9094 7.98437 14.7281 8.16562C14.5469 8.34687 14.325 8.4375 14.0625 8.4375ZM7.5 15C6.4625 15 5.4875 14.8031 4.575 14.4094C3.6625 14.0156 2.86875 13.4812 2.19375 12.8062C1.51875 12.1312 0.984375 11.3375 0.590625 10.425C0.196875 9.5125 0 8.5375 0 7.5C0 6.4625 0.196875 5.4875 0.590625 4.575C0.984375 3.6625 1.51875 2.86875 2.19375 2.19375C2.86875 1.51875 3.6625 0.984375 4.575 0.590625C5.4875 0.196875 6.4625 0 7.5 0V1.5C5.825 1.5 4.40625 2.08125 3.24375 3.24375C2.08125 4.40625 1.5 5.825 1.5 7.5C1.5 9.175 2.08125 10.5937 3.24375 11.7562C4.40625 12.9187 5.825 13.5 7.5 13.5V15ZM7.5 9C7.0875 9 6.73437 8.85312 6.44062 8.55937C6.14687 8.26562 6 7.9125 6 7.5C6 7.4375 6.00312 7.37187 6.00937 7.30312C6.01562 7.23437 6.03125 7.16875 6.05625 7.10625L4.5 5.55L5.55 4.5L7.10625 6.05625C7.15625 6.04375 7.2875 6.025 7.5 6C7.9125 6 8.26562 6.14687 8.55937 6.44062C8.85312 6.73437 9 7.0875 9 7.5C9 7.9125 8.85312 8.26562 8.55937 8.55937C8.26562 8.85312 7.9125 9 7.5 9Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-code':
                icon = '<svg width="15" height="12" viewBox="0 0 15 12" fill="none"><path d="M9 12V10.5H11.25C11.4625 10.5 11.6406 10.4281 11.7844 10.2844C11.9281 10.1406 12 9.9625 12 9.75V8.25C12 7.775 12.1375 7.34375 12.4125 6.95625C12.6875 6.56875 13.05 6.29375 13.5 6.13125V5.86875C13.05 5.70625 12.6875 5.43125 12.4125 5.04375C12.1375 4.65625 12 4.225 12 3.75V2.25C12 2.0375 11.9281 1.85937 11.7844 1.71562C11.6406 1.57187 11.4625 1.5 11.25 1.5H9V0H11.25C11.875 0 12.4062 0.21875 12.8437 0.65625C13.2812 1.09375 13.5 1.625 13.5 2.25V3.75C13.5 3.9625 13.5719 4.14062 13.7156 4.28437C13.8594 4.42812 14.0375 4.5 14.25 4.5H15V7.5H14.25C14.0375 7.5 13.8594 7.57187 13.7156 7.71562C13.5719 7.85937 13.5 8.0375 13.5 8.25V9.75C13.5 10.375 13.2812 10.9062 12.8437 11.3437C12.4062 11.7812 11.875 12 11.25 12H9ZM3.75 12C3.125 12 2.59375 11.7812 2.15625 11.3437C1.71875 10.9062 1.5 10.375 1.5 9.75V8.25C1.5 8.0375 1.42812 7.85937 1.28437 7.71562C1.14062 7.57187 0.9625 7.5 0.75 7.5H0V4.5H0.75C0.9625 4.5 1.14062 4.42812 1.28437 4.28437C1.42812 4.14062 1.5 3.9625 1.5 3.75V2.25C1.5 1.625 1.71875 1.09375 2.15625 0.65625C2.59375 0.21875 3.125 0 3.75 0H6V1.5H3.75C3.5375 1.5 3.35937 1.57187 3.21562 1.71562C3.07187 1.85937 3 2.0375 3 2.25V3.75C3 4.225 2.8625 4.65625 2.5875 5.04375C2.3125 5.43125 1.95 5.70625 1.5 5.86875V6.13125C1.95 6.29375 2.3125 6.56875 2.5875 6.95625C2.8625 7.34375 3 7.775 3 8.25V9.75C3 9.9625 3.07187 10.1406 3.21562 10.2844C3.35937 10.4281 3.5375 10.5 3.75 10.5H6V12H3.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-indicator':
                icon = '<svg width="10" height="5" viewBox="0 0 10 5" fill="none"><path d="M5 5L0 0H10L5 5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-list':
                icon = '<svg width="14" height="8" viewBox="0 0 14 8" fill="none"><path d="M0 7.5V6H10.5V7.5H0ZM0 4.5V3H10.5V4.5H0ZM0 1.5V0H10.5V1.5H0ZM12.75 7.5C12.5375 7.5 12.3594 7.42813 12.2156 7.28438C12.0719 7.14063 12 6.9625 12 6.75C12 6.5375 12.0719 6.35938 12.2156 6.21563C12.3594 6.07188 12.5375 6 12.75 6C12.9625 6 13.1406 6.07188 13.2844 6.21563C13.4281 6.35938 13.5 6.5375 13.5 6.75C13.5 6.9625 13.4281 7.14063 13.2844 7.28438C13.1406 7.42813 12.9625 7.5 12.75 7.5ZM12.75 4.5C12.5375 4.5 12.3594 4.42812 12.2156 4.28438C12.0719 4.14062 12 3.9625 12 3.75C12 3.5375 12.0719 3.35938 12.2156 3.21562C12.3594 3.07187 12.5375 3 12.75 3C12.9625 3 13.1406 3.07187 13.2844 3.21562C13.4281 3.35938 13.5 3.5375 13.5 3.75C13.5 3.9625 13.4281 4.14062 13.2844 4.28438C13.1406 4.42812 12.9625 4.5 12.75 4.5ZM12.75 1.5C12.5375 1.5 12.3594 1.42813 12.2156 1.28437C12.0719 1.14062 12 0.9625 12 0.75C12 0.5375 12.0719 0.359375 12.2156 0.215625C12.3594 0.071875 12.5375 0 12.75 0C12.9625 0 13.1406 0.071875 13.2844 0.215625C13.4281 0.359375 13.5 0.5375 13.5 0.75C13.5 0.9625 13.4281 1.14062 13.2844 1.28437C13.1406 1.42813 12.9625 1.5 12.75 1.5Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'option-location':
                icon = '<svg width="11" height="15" viewBox="0 0 11 15" fill="none"><path d="M5.25 15C3.925 15 2.84375 14.7906 2.00625 14.3719C1.16875 13.9531 0.75 13.4125 0.75 12.75C0.75 12.45 0.840625 12.1719 1.02188 11.9156C1.20313 11.6594 1.45625 11.4375 1.78125 11.25L2.9625 12.3562C2.85 12.4062 2.72813 12.4625 2.59688 12.525C2.46563 12.5875 2.3625 12.6625 2.2875 12.75C2.45 12.95 2.825 13.125 3.4125 13.275C4 13.425 4.6125 13.5 5.25 13.5C5.8875 13.5 6.50313 13.425 7.09688 13.275C7.69063 13.125 8.06875 12.95 8.23125 12.75C8.14375 12.65 8.03125 12.5687 7.89375 12.5062C7.75625 12.4437 7.625 12.3875 7.5 12.3375L8.6625 11.2125C9.0125 11.4125 9.28125 11.6406 9.46875 11.8969C9.65625 12.1531 9.75 12.4375 9.75 12.75C9.75 13.4125 9.33125 13.9531 8.49375 14.3719C7.65625 14.7906 6.575 15 5.25 15ZM5.26875 10.875C6.50625 9.9625 7.4375 9.04687 8.0625 8.12812C8.6875 7.20937 9 6.2875 9 5.3625C9 4.0875 8.59375 3.125 7.78125 2.475C6.96875 1.825 6.125 1.5 5.25 1.5C4.375 1.5 3.53125 1.825 2.71875 2.475C1.90625 3.125 1.5 4.0875 1.5 5.3625C1.5 6.2 1.80625 7.07187 2.41875 7.97812C3.03125 8.88437 3.98125 9.85 5.26875 10.875ZM5.25 12.75C3.4875 11.45 2.17188 10.1875 1.30313 8.9625C0.434375 7.7375 0 6.5375 0 5.3625C0 4.475 0.159375 3.69687 0.478125 3.02812C0.796875 2.35937 1.20625 1.8 1.70625 1.35C2.20625 0.9 2.76875 0.5625 3.39375 0.3375C4.01875 0.1125 4.6375 0 5.25 0C5.8625 0 6.48125 0.1125 7.10625 0.3375C7.73125 0.5625 8.29375 0.9 8.79375 1.35C9.29375 1.8 9.70313 2.35937 10.0219 3.02812C10.3406 3.69687 10.5 4.475 10.5 5.3625C10.5 6.5375 10.0656 7.7375 9.19688 8.9625C8.32813 10.1875 7.0125 11.45 5.25 12.75ZM5.25 6.75C5.6625 6.75 6.01563 6.60312 6.30938 6.30937C6.60313 6.01562 6.75 5.6625 6.75 5.25C6.75 4.8375 6.60313 4.48437 6.30938 4.19062C6.01563 3.89687 5.6625 3.75 5.25 3.75C4.8375 3.75 4.48438 3.89687 4.19063 4.19062C3.89688 4.48437 3.75 4.8375 3.75 5.25C3.75 5.6625 3.89688 6.01562 4.19063 6.30937C4.48438 6.60312 4.8375 6.75 5.25 6.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-menu':
                icon = '<svg width="14" height="9" viewBox="0 0 14 9" fill="none"><path d="M0 9V7.5H13.5V9H0ZM0 5.25V3.75H13.5V5.25H0ZM0 1.5V0H13.5V1.5H0Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-paypal':
                icon = '<svg width="15" height="17" viewBox="0 0 15 17" fill="none"><path d="M4.15625 10.0195C4.00781 10.7617 3.52539 14.0645 3.33984 14.9922C3.33984 15.0664 3.30273 15.1035 3.22852 15.1035H0.482422C0.185547 15.1035 0 14.8438 0.0371094 14.584L2.18945 0.779297C2.26367 0.408203 2.56055 0.148438 2.93164 0.148438C8.60938 0.148438 9.05469 0 10.502 0.59375C12.7285 1.44727 12.9512 3.52539 12.1348 5.78906C11.3555 8.08984 9.46289 9.0918 6.93945 9.12891C5.34375 9.16602 4.37891 8.86914 4.15625 10.0195ZM13.2852 4.67578C13.2109 4.63867 13.1738 4.63867 13.1738 4.75C13.0996 5.1582 12.9883 5.56641 12.8398 5.97461C11.3555 10.2051 7.23633 9.83398 5.23242 9.83398C5.00977 9.83398 4.86133 9.98242 4.82422 10.2051C4.00781 15.4004 3.82227 16.4766 3.82227 16.4766C3.78516 16.7363 3.9707 16.959 4.23047 16.959H6.56836C6.90234 16.959 7.16211 16.7363 7.23633 16.4023C7.27344 16.2168 7.19922 16.625 7.75586 13.0254C7.94141 12.209 8.3125 12.2832 8.86914 12.2832C11.5039 12.2832 13.5449 11.2441 14.1387 8.12695C14.3984 6.82812 14.3242 5.49219 13.2852 4.67578Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-separator':
                icon = '<svg width="2" height="13" viewBox="0 0 2 13" fill="none"><path d="M0 0H2V13H0V0Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-fit':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M0 13.5V0H1.5V13.5H0ZM12 13.5V0H13.5V13.5H12ZM3 7.5V6H4.5V7.5H3ZM6 7.5V6H7.5V7.5H6ZM9 7.5V6H10.5V7.5H9Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'option-price':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M6.8625 15C6.675 15 6.4875 14.9625 6.3 14.8875C6.1125 14.8125 5.94375 14.7 5.79375 14.55L0.43125 9.1875C0.28125 9.0375 0.171875 8.87187 0.103125 8.69062C0.034375 8.50937 0 8.325 0 8.1375C0 7.95 0.034375 7.7625 0.103125 7.575C0.171875 7.3875 0.28125 7.21875 0.43125 7.06875L7.03125 0.45C7.16875 0.3125 7.33125 0.203125 7.51875 0.121875C7.70625 0.040625 7.9 0 8.1 0H13.4812C13.8937 0 14.2469 0.146875 14.5406 0.440625C14.8344 0.734375 14.9812 1.0875 14.9812 1.5V6.88125C14.9812 7.08125 14.9437 7.27187 14.8687 7.45312C14.7937 7.63437 14.6875 7.79375 14.55 7.93125L7.93125 14.55C7.78125 14.7 7.6125 14.8125 7.425 14.8875C7.2375 14.9625 7.05 15 6.8625 15ZM6.8625 13.5L13.4812 6.8625V1.5H8.11875L1.5 8.1375L6.8625 13.5ZM11.6062 4.5C11.9187 4.5 12.1844 4.39062 12.4031 4.17187C12.6219 3.95312 12.7312 3.6875 12.7312 3.375C12.7312 3.0625 12.6219 2.79687 12.4031 2.57812C12.1844 2.35937 11.9187 2.25 11.6062 2.25C11.2937 2.25 11.0281 2.35937 10.8094 2.57812C10.5906 2.79687 10.4812 3.0625 10.4812 3.375C10.4812 3.6875 10.5906 3.95312 10.8094 4.17187C11.0281 4.39062 11.2937 4.5 11.6062 4.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-progress':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 15C6.475 15 5.50625 14.8031 4.59375 14.4094C3.68125 14.0156 2.88437 13.4781 2.20312 12.7969C1.52187 12.1156 0.984375 11.3187 0.590625 10.4062C0.196875 9.49375 0 8.525 0 7.5C0 6.4625 0.196875 5.49062 0.590625 4.58437C0.984375 3.67812 1.52187 2.88437 2.20312 2.20312C2.88437 1.52187 3.68125 0.984375 4.59375 0.590625C5.50625 0.196875 6.475 0 7.5 0C7.7125 0 7.89062 0.071875 8.03437 0.215625C8.17812 0.359375 8.25 0.5375 8.25 0.75C8.25 0.9625 8.17812 1.14062 8.03437 1.28437C7.89062 1.42812 7.7125 1.5 7.5 1.5C5.8375 1.5 4.42187 2.08437 3.25312 3.25312C2.08437 4.42187 1.5 5.8375 1.5 7.5C1.5 9.1625 2.08437 10.5781 3.25312 11.7469C4.42187 12.9156 5.8375 13.5 7.5 13.5C9.1625 13.5 10.5781 12.9156 11.7469 11.7469C12.9156 10.5781 13.5 9.1625 13.5 7.5C13.5 7.2875 13.5719 7.10937 13.7156 6.96562C13.8594 6.82187 14.0375 6.75 14.25 6.75C14.4625 6.75 14.6406 6.82187 14.7844 6.96562C14.9281 7.10937 15 7.2875 15 7.5C15 8.525 14.8031 9.49375 14.4094 10.4062C14.0156 11.3187 13.4781 12.1156 12.7969 12.7969C12.1156 13.4781 11.3219 14.0156 10.4156 14.4094C9.50937 14.8031 8.5375 15 7.5 15Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-scrolling':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M12 1.5V0H13.5V1.5H12ZM12 13.5V12H13.5V13.5H12ZM9 1.5V0H10.5V1.5H9ZM9 13.5V12H10.5V13.5H9ZM6 1.5V0H7.5V1.5H6ZM3 1.5V0H4.5V1.5H3ZM3 13.5V12H4.5V13.5H3ZM0 13.5V0H1.5V13.5H0ZM8.25 9.75L5.25 6.75L8.25 3.75L9.3 4.8L8.11875 6H13.5V7.5H8.11875L9.3 8.7L8.25 9.75ZM6 13.5V12H7.5V13.5H6Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'option-search':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M12.45 13.5L7.725 8.775C7.35 9.075 6.91875 9.3125 6.43125 9.4875C5.94375 9.6625 5.425 9.75 4.875 9.75C3.5125 9.75 2.35938 9.27812 1.41563 8.33438C0.471875 7.39062 0 6.2375 0 4.875C0 3.5125 0.471875 2.35938 1.41563 1.41563C2.35938 0.471875 3.5125 0 4.875 0C6.2375 0 7.39062 0.471875 8.33438 1.41563C9.27812 2.35938 9.75 3.5125 9.75 4.875C9.75 5.425 9.6625 5.94375 9.4875 6.43125C9.3125 6.91875 9.075 7.35 8.775 7.725L13.5 12.45L12.45 13.5ZM4.875 8.25C5.8125 8.25 6.60938 7.92188 7.26562 7.26562C7.92188 6.60938 8.25 5.8125 8.25 4.875C8.25 3.9375 7.92188 3.14062 7.26562 2.48438C6.60938 1.82812 5.8125 1.5 4.875 1.5C3.9375 1.5 3.14062 1.82812 2.48438 2.48438C1.82812 3.14062 1.5 3.9375 1.5 4.875C1.5 5.8125 1.82812 6.60938 2.48438 7.26562C3.14062 7.92188 3.9375 8.25 4.875 8.25Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'option-avatar':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M2.8875 11.325C3.525 10.8375 4.2375 10.4531 5.025 10.1719C5.8125 9.89062 6.6375 9.75 7.5 9.75C8.3625 9.75 9.1875 9.89062 9.975 10.1719C10.7625 10.4531 11.475 10.8375 12.1125 11.325C12.55 10.8125 12.8906 10.2312 13.1344 9.58125C13.3781 8.93125 13.5 8.2375 13.5 7.5C13.5 5.8375 12.9156 4.42187 11.7469 3.25312C10.5781 2.08437 9.1625 1.5 7.5 1.5C5.8375 1.5 4.42187 2.08437 3.25312 3.25312C2.08437 4.42187 1.5 5.8375 1.5 7.5C1.5 8.2375 1.62187 8.93125 1.86562 9.58125C2.10937 10.2312 2.45 10.8125 2.8875 11.325ZM7.5 8.25C6.7625 8.25 6.14062 7.99687 5.63437 7.49062C5.12812 6.98437 4.875 6.3625 4.875 5.625C4.875 4.8875 5.12812 4.26562 5.63437 3.75937C6.14062 3.25312 6.7625 3 7.5 3C8.2375 3 8.85937 3.25312 9.36562 3.75937C9.87187 4.26562 10.125 4.8875 10.125 5.625C10.125 6.3625 9.87187 6.98437 9.36562 7.49062C8.85937 7.99687 8.2375 8.25 7.5 8.25ZM7.5 15C6.4625 15 5.4875 14.8031 4.575 14.4094C3.6625 14.0156 2.86875 13.4812 2.19375 12.8062C1.51875 12.1312 0.984375 11.3375 0.590625 10.425C0.196875 9.5125 0 8.5375 0 7.5C0 6.4625 0.196875 5.4875 0.590625 4.575C0.984375 3.6625 1.51875 2.86875 2.19375 2.19375C2.86875 1.51875 3.6625 0.984375 4.575 0.590625C5.4875 0.196875 6.4625 0 7.5 0C8.5375 0 9.5125 0.196875 10.425 0.590625C11.3375 0.984375 12.1312 1.51875 12.8062 2.19375C13.4812 2.86875 14.0156 3.6625 14.4094 4.575C14.8031 5.4875 15 6.4625 15 7.5C15 8.5375 14.8031 9.5125 14.4094 10.425C14.0156 11.3375 13.4812 12.1312 12.8062 12.8062C12.1312 13.4812 11.3375 14.0156 10.425 14.4094C9.5125 14.8031 8.5375 15 7.5 15ZM7.5 13.5C8.1625 13.5 8.7875 13.4031 9.375 13.2094C9.9625 13.0156 10.5 12.7375 10.9875 12.375C10.5 12.0125 9.9625 11.7344 9.375 11.5406C8.7875 11.3469 8.1625 11.25 7.5 11.25C6.8375 11.25 6.2125 11.3469 5.625 11.5406C5.0375 11.7344 4.5 12.0125 4.0125 12.375C4.5 12.7375 5.0375 13.0156 5.625 13.2094C6.2125 13.4031 6.8375 13.5 7.5 13.5ZM7.5 6.75C7.825 6.75 8.09375 6.64375 8.30625 6.43125C8.51875 6.21875 8.625 5.95 8.625 5.625C8.625 5.3 8.51875 5.03125 8.30625 4.81875C8.09375 4.60625 7.825 4.5 7.5 4.5C7.175 4.5 6.90625 4.60625 6.69375 4.81875C6.48125 5.03125 6.375 5.3 6.375 5.625C6.375 5.95 6.48125 6.21875 6.69375 6.43125C6.90625 6.64375 7.175 6.75 7.5 6.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-comment':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M0 15V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V10.5C15 10.9125 14.8531 11.2656 14.5594 11.5594C14.2656 11.8531 13.9125 12 13.5 12H3L0 15ZM2.3625 10.5H13.5V1.5H1.5V11.3437L2.3625 10.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-keyboard':
                icon = '<svg width="17" height="13" viewBox="0 0 17 13" fill="none"><path d="M1.5 12.75C1.0875 12.75 0.734375 12.6031 0.440625 12.3094C0.146875 12.0156 0 11.6625 0 11.25V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H15C15.4125 0 15.7656 0.146875 16.0594 0.440625C16.3531 0.734375 16.5 1.0875 16.5 1.5V11.25C16.5 11.6625 16.3531 12.0156 16.0594 12.3094C15.7656 12.6031 15.4125 12.75 15 12.75H1.5ZM1.5 11.25H15V1.5H1.5V11.25ZM5.25 9.75H11.25V9H5.25V9.75ZM3 7.5H4.5V6H3V7.5ZM6 7.5H7.5V6H6V7.5ZM9 7.5H10.5V6H9V7.5ZM12 7.5H13.5V6H12V7.5ZM3 4.5H4.5V3H3V4.5ZM6 4.5H7.5V3H6V4.5ZM9 4.5H10.5V3H9V4.5ZM12 4.5H13.5V3H12V4.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-badge':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M0 7.50082C0 6.40082 0.2125 5.38207 0.6375 4.44457C1.0625 3.50707 1.64375 2.69457 2.38125 2.00707C3.11875 1.31957 3.96875 0.79769 4.93125 0.44144C5.89375 0.0851902 6.925 -0.0554348 8.025 0.0195652C8.2375 0.0445652 8.40625 0.13519 8.53125 0.29144C8.65625 0.44769 8.7 0.632065 8.6625 0.844565C8.625 1.05707 8.52187 1.22582 8.35312 1.35082C8.18437 1.47582 7.99375 1.53207 7.78125 1.51957C6.91875 1.48207 6.10938 1.60394 5.35313 1.88519C4.59688 2.16644 3.93125 2.58207 3.35625 3.13207C2.78125 3.68207 2.32812 4.32894 1.99688 5.07269C1.66563 5.81644 1.5 6.62582 1.5 7.50082C1.5 9.17582 2.08125 10.5946 3.24375 11.7571C4.40625 12.9196 5.825 13.5008 7.5 13.5008C8.3625 13.5008 9.16563 13.3352 9.90938 13.0039C10.6531 12.6727 11.3 12.2196 11.85 11.6446C12.425 11.0446 12.85 10.3633 13.125 9.60081C13.4 8.83832 13.5188 8.04457 13.4813 7.21957C13.4688 7.00707 13.525 6.81644 13.65 6.64769C13.775 6.47894 13.9438 6.37582 14.1562 6.33832C14.3687 6.30082 14.5531 6.34457 14.7094 6.46957C14.8656 6.59457 14.9563 6.76332 14.9813 6.97582C15.0563 8.06332 14.9156 9.08832 14.5594 10.0508C14.2031 11.0133 13.6875 11.8633 13.0125 12.6008C12.3 13.3758 11.4688 13.9696 10.5188 14.3821C9.56875 14.7946 8.5625 15.0008 7.5 15.0008C6.4625 15.0008 5.4875 14.8039 4.575 14.4102C3.6625 14.0164 2.86875 13.4821 2.19375 12.8071C1.51875 12.1321 0.984375 11.3383 0.590625 10.4258C0.196875 9.51332 0 8.53832 0 7.50082ZM12 5.25082C11.375 5.25082 10.8438 5.03206 10.4062 4.59456C9.96875 4.15706 9.75 3.62581 9.75 3.00081C9.75 2.37582 9.96875 1.84457 10.4062 1.40707C10.8438 0.969565 11.375 0.750815 12 0.750815C12.625 0.750815 13.1562 0.969565 13.5938 1.40707C14.0312 1.84457 14.25 2.37582 14.25 3.00081C14.25 3.62581 14.0312 4.15706 13.5938 4.59456C13.1562 5.03206 12.625 5.25082 12 5.25082Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-cart':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M4.5 15C4.0875 15 3.73438 14.8531 3.44063 14.5594C3.14688 14.2656 3 13.9125 3 13.5C3 13.0875 3.14688 12.7344 3.44063 12.4406C3.73438 12.1469 4.0875 12 4.5 12C4.9125 12 5.26562 12.1469 5.55937 12.4406C5.85313 12.7344 6 13.0875 6 13.5C6 13.9125 5.85313 14.2656 5.55937 14.5594C5.26562 14.8531 4.9125 15 4.5 15ZM12 15C11.5875 15 11.2344 14.8531 10.9406 14.5594C10.6469 14.2656 10.5 13.9125 10.5 13.5C10.5 13.0875 10.6469 12.7344 10.9406 12.4406C11.2344 12.1469 11.5875 12 12 12C12.4125 12 12.7656 12.1469 13.0594 12.4406C13.3531 12.7344 13.5 13.0875 13.5 13.5C13.5 13.9125 13.3531 14.2656 13.0594 14.5594C12.7656 14.8531 12.4125 15 12 15ZM3.8625 3L5.6625 6.75H10.9125L12.975 3H3.8625ZM3.15 1.5H14.2125C14.5 1.5 14.7188 1.62812 14.8688 1.88437C15.0188 2.14062 15.025 2.4 14.8875 2.6625L12.225 7.4625C12.0875 7.7125 11.9031 7.90625 11.6719 8.04375C11.4406 8.18125 11.1875 8.25 10.9125 8.25H5.325L4.5 9.75H13.5V11.25H4.5C3.9375 11.25 3.5125 11.0031 3.225 10.5094C2.9375 10.0156 2.925 9.525 3.1875 9.0375L4.2 7.2L1.5 1.5H0V0H2.4375L3.15 1.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-check-list':
                icon = '<svg width="15" height="14" viewBox="0 0 15 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V12C15 12.4125 14.8531 12.7656 14.5594 13.0594C14.2656 13.3531 13.9125 13.5 13.5 13.5H1.5ZM1.5 12H13.5V1.5H1.5V12ZM2.25 10.5H6V9H2.25V10.5ZM9.4125 9L13.125 5.2875L12.0563 4.21875L9.4125 6.88125L8.34375 5.8125L7.29375 6.88125L9.4125 9ZM2.25 7.5H6V6H2.25V7.5ZM2.25 4.5H6V3H2.25V4.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-review':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 9H5.2875L9.0375 5.25C9.15 5.1375 9.23438 5.00938 9.29062 4.86563C9.34688 4.72188 9.375 4.58125 9.375 4.44375C9.375 4.30625 9.34375 4.17188 9.28125 4.04063C9.21875 3.90938 9.1375 3.7875 9.0375 3.675L8.3625 2.9625C8.25 2.85 8.125 2.76562 7.9875 2.70937C7.85 2.65313 7.70625 2.625 7.55625 2.625C7.41875 2.625 7.27812 2.65313 7.13437 2.70937C6.99062 2.76562 6.8625 2.85 6.75 2.9625L3 6.7125V9ZM4.125 7.875V7.1625L6.01875 5.26875L6.39375 5.60625L6.73125 5.98125L4.8375 7.875H4.125ZM6.39375 5.60625L6.73125 5.98125L6.01875 5.26875L6.39375 5.60625ZM6.88125 9H12V7.5H8.38125L6.88125 9ZM0 15V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H13.5C13.9125 0 14.2656 0.146875 14.5594 0.440625C14.8531 0.734375 15 1.0875 15 1.5V10.5C15 10.9125 14.8531 11.2656 14.5594 11.5594C14.2656 11.8531 13.9125 12 13.5 12H3L0 15ZM2.3625 10.5H13.5V1.5H1.5V11.3438L2.3625 10.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-star':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.1375 11.1188L7.5 9.69375L9.8625 11.1375L9.24375 8.4375L11.325 6.6375L8.5875 6.39375L7.5 3.84375L6.4125 6.375L3.675 6.61875L5.75625 8.4375L5.1375 11.1188ZM2.86875 14.25L4.0875 8.98125L0 5.4375L5.4 4.96875L7.5 0L9.6 4.96875L15 5.4375L10.9125 8.98125L12.1312 14.25L7.5 11.4563L2.86875 14.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-page':
                icon = '<svg width="12" height="11" viewBox="0 0 12 11" fill="none"><path d="M1.28333 11L0 9.71667L4.21667 5.5L0 1.28333L1.28333 0L6.78333 5.5L1.28333 11ZM9.53334 11V0H11.3667V11H9.53334Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-night':
                icon = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M15.7382 9.36431C15.6679 10.6664 15.222 11.9203 14.4543 12.9744C13.6866 14.0284 12.63 14.8376 11.4123 15.304C10.1945 15.7704 8.86773 15.874 7.59231 15.6025C6.3169 15.3309 5.14745 14.6957 4.22533 13.7737C3.30321 12.8517 2.6679 11.6823 2.3962 10.4069C2.12449 9.1315 2.22803 7.80472 2.69429 6.58692C3.16055 5.36913 3.96958 4.31245 5.02357 3.54464C6.07755 2.77682 7.33138 2.33074 8.63349 2.26031C8.93724 2.24381 9.09624 2.60531 8.93499 2.86256C8.39565 3.72548 8.16471 4.74571 8.27986 5.75677C8.395 6.76784 8.84943 7.71002 9.56898 8.42957C10.2885 9.14912 11.2307 9.60355 12.2418 9.71869C13.2528 9.83383 14.2731 9.60289 15.136 9.06356C15.394 8.90231 15.7547 9.06056 15.7382 9.36431Z" stroke="var(--pixe--svg--color, #4F525A)" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'option-option':
                icon = '<svg width="15" height="13" viewBox="0 0 15 13" fill="none"><path d="M11.4375 12.375C10.65 12.375 9.98438 12.1031 9.44063 11.5594C8.89688 11.0156 8.625 10.35 8.625 9.5625C8.625 8.775 8.89688 8.10938 9.44063 7.56563C9.98438 7.02188 10.65 6.75 11.4375 6.75C12.225 6.75 12.8906 7.02188 13.4344 7.56563C13.9781 8.10938 14.25 8.775 14.25 9.5625C14.25 10.35 13.9781 11.0156 13.4344 11.5594C12.8906 12.1031 12.225 12.375 11.4375 12.375ZM11.4375 10.875C11.8 10.875 12.1094 10.7469 12.3656 10.4906C12.6219 10.2344 12.75 9.925 12.75 9.5625C12.75 9.2 12.6219 8.89062 12.3656 8.63437C12.1094 8.37813 11.8 8.25 11.4375 8.25C11.075 8.25 10.7656 8.37813 10.5094 8.63437C10.2531 8.89062 10.125 9.2 10.125 9.5625C10.125 9.925 10.2531 10.2344 10.5094 10.4906C10.7656 10.7469 11.075 10.875 11.4375 10.875ZM1.125 10.3125V8.8125H7.125V10.3125H1.125ZM2.8125 5.625C2.025 5.625 1.35938 5.35313 0.815625 4.80937C0.271875 4.26562 0 3.6 0 2.8125C0 2.025 0.271875 1.35938 0.815625 0.815625C1.35938 0.271875 2.025 0 2.8125 0C3.6 0 4.26563 0.271875 4.80938 0.815625C5.35313 1.35938 5.625 2.025 5.625 2.8125C5.625 3.6 5.35313 4.26562 4.80938 4.80937C4.26563 5.35313 3.6 5.625 2.8125 5.625ZM2.8125 4.125C3.175 4.125 3.48438 3.99688 3.74063 3.74063C3.99688 3.48438 4.125 3.175 4.125 2.8125C4.125 2.45 3.99688 2.14062 3.74063 1.88438C3.48438 1.62813 3.175 1.5 2.8125 1.5C2.45 1.5 2.14063 1.62813 1.88438 1.88438C1.62813 2.14062 1.5 2.45 1.5 2.8125C1.5 3.175 1.62813 3.48438 1.88438 3.74063C2.14063 3.99688 2.45 4.125 2.8125 4.125ZM7.125 3.5625V2.0625H13.125V3.5625H7.125Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-cart-plus':
                icon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M7.5 6V3.75H5.25V2.25H7.5V0H9V2.25H11.25V3.75H9V6H7.5ZM4.5 15.75C4.0875 15.75 3.73438 15.6031 3.44063 15.3094C3.14688 15.0156 3 14.6625 3 14.25C3 13.8375 3.14688 13.4844 3.44063 13.1906C3.73438 12.8969 4.0875 12.75 4.5 12.75C4.9125 12.75 5.26562 12.8969 5.55937 13.1906C5.85313 13.4844 6 13.8375 6 14.25C6 14.6625 5.85313 15.0156 5.55937 15.3094C5.26562 15.6031 4.9125 15.75 4.5 15.75ZM12 15.75C11.5875 15.75 11.2344 15.6031 10.9406 15.3094C10.6469 15.0156 10.5 14.6625 10.5 14.25C10.5 13.8375 10.6469 13.4844 10.9406 13.1906C11.2344 12.8969 11.5875 12.75 12 12.75C12.4125 12.75 12.7656 12.8969 13.0594 13.1906C13.3531 13.4844 13.5 13.8375 13.5 14.25C13.5 14.6625 13.3531 15.0156 13.0594 15.3094C12.7656 15.6031 12.4125 15.75 12 15.75ZM0 2.25V0.75H2.45625L5.64375 7.5H10.8938L13.8188 2.25H15.525L12.225 8.2125C12.0875 8.4625 11.9031 8.65625 11.6719 8.79375C11.4406 8.93125 11.1875 9 10.9125 9H5.325L4.5 10.5H13.5V12H4.5C3.9375 12 3.50937 11.7563 3.21562 11.2688C2.92188 10.7812 2.9125 10.2875 3.1875 9.7875L4.2 7.95L1.5 2.25H0Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-file':
                icon = '<svg width="12" height="15" viewBox="0 0 12 15" fill="none"><path d="M3 12H9V10.5H3V12ZM3 9H9V7.5H3V9ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H7.5L12 4.5V13.5C12 13.9125 11.8531 14.2656 11.5594 14.5594C11.2656 14.8531 10.9125 15 10.5 15H1.5ZM6.75 5.25V1.5H1.5V13.5H10.5V5.25H6.75Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-footer':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 9H12V1.5H1.5V9ZM1.5 10.5V12H12V10.5H1.5Z" fill="var(--pixe--svg--color, #1C1B1F)"/></svg>';
                break;
            case 'option-speaker':
                icon = '<svg width="13" height="12" viewBox="0 0 13 12" fill="none"><path d="M12 6.45625H10.5C10.2875 6.45625 10.1094 6.38438 9.96563 6.24063C9.82188 6.09688 9.75 5.91875 9.75 5.70625C9.75 5.49375 9.82188 5.31563 9.96563 5.17188C10.1094 5.02813 10.2875 4.95625 10.5 4.95625H12C12.2125 4.95625 12.3906 5.02813 12.5344 5.17188C12.6781 5.31563 12.75 5.49375 12.75 5.70625C12.75 5.91875 12.6781 6.09688 12.5344 6.24063C12.3906 6.38438 12.2125 6.45625 12 6.45625ZM8.7 9.30625C8.825 9.13125 8.9875 9.03125 9.1875 9.00625C9.3875 8.98125 9.575 9.03125 9.75 9.15625L10.95 10.0562C11.125 10.1812 11.225 10.3438 11.25 10.5437C11.275 10.7437 11.225 10.9312 11.1 11.1062C10.975 11.2812 10.8125 11.3812 10.6125 11.4062C10.4125 11.4312 10.225 11.3813 10.05 11.2563L8.85 10.3562C8.675 10.2312 8.575 10.0687 8.55 9.86875C8.525 9.66875 8.575 9.48125 8.7 9.30625ZM10.95 1.35625L9.75 2.25625C9.575 2.38125 9.3875 2.43125 9.1875 2.40625C8.9875 2.38125 8.825 2.28125 8.7 2.10625C8.575 1.93125 8.525 1.74375 8.55 1.54375C8.575 1.34375 8.675 1.18125 8.85 1.05625L10.05 0.15625C10.225 0.03125 10.4125 -0.01875 10.6125 0.00625C10.8125 0.03125 10.975 0.13125 11.1 0.30625C11.225 0.48125 11.275 0.66875 11.25 0.86875C11.225 1.06875 11.125 1.23125 10.95 1.35625ZM3 7.95625H0.75C0.5375 7.95625 0.359375 7.88438 0.215625 7.74063C0.071875 7.59688 0 7.41875 0 7.20625V4.20625C0 3.99375 0.071875 3.81563 0.215625 3.67188C0.359375 3.52813 0.5375 3.45625 0.75 3.45625H3L5.475 0.98125C5.7125 0.74375 5.98438 0.690625 6.29062 0.821875C6.59687 0.953125 6.75 1.1875 6.75 1.525V9.8875C6.75 10.225 6.59687 10.4594 6.29062 10.5906C5.98438 10.7219 5.7125 10.6687 5.475 10.4312L3 7.95625ZM5.25 3.34375L3.6375 4.95625H1.5V6.45625H3.6375L5.25 8.06875V3.34375Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-layout2':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM1.5 12H6V1.5H1.5V12ZM7.5 12H12V6.75H7.5V12ZM7.5 5.25H12V1.5H7.5V5.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-crown':
                icon = '<svg width="17" height="15" viewBox="0 0 17 15" fill="none"><path d="M3.38466 14.25C3.04716 14.25 2.74716 14.1469 2.48466 13.9406C2.22216 13.7344 2.04091 13.4688 1.94091 13.1437L0.0284091 6.20625C-0.0340909 5.96875 0.00653409 5.75 0.150284 5.55C0.294034 5.35 0.490909 5.25 0.740909 5.25H4.30341L7.60341 0.3375C7.66591 0.2375 7.75341 0.15625 7.86591 0.09375C7.97841 0.03125 8.09716 0 8.22216 0C8.34716 0 8.46591 0.03125 8.57841 0.09375C8.69091 0.15625 8.77841 0.2375 8.84091 0.3375L12.1409 5.25H15.7409C15.9909 5.25 16.1878 5.35 16.3315 5.55C16.4753 5.75 16.5159 5.96875 16.4534 6.20625L14.5409 13.1437C14.4409 13.4688 14.2597 13.7344 13.9972 13.9406C13.7347 14.1469 13.4347 14.25 13.0972 14.25H3.38466ZM3.36591 12.75H13.1159L14.7659 6.75H1.71591L3.36591 12.75ZM8.24091 11.25C8.65341 11.25 9.00653 11.1031 9.30028 10.8094C9.59403 10.5156 9.74091 10.1625 9.74091 9.75C9.74091 9.3375 9.59403 8.98438 9.30028 8.69063C9.00653 8.39688 8.65341 8.25 8.24091 8.25C7.82841 8.25 7.47528 8.39688 7.18153 8.69063C6.88778 8.98438 6.74091 9.3375 6.74091 9.75C6.74091 10.1625 6.88778 10.5156 7.18153 10.8094C7.47528 11.1031 7.82841 11.25 8.24091 11.25ZM6.12216 5.25H10.3409L8.22216 2.1L6.12216 5.25Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-nav':
                icon = '<svg width="16" height="13" viewBox="0 0 16 13" fill="none"><path d="M0 8.61111V6.88889H6.88889V8.61111H0ZM0 12.0556V10.3333H6.88889V12.0556H0ZM0 5.16667V3.44444H6.88889V5.16667H0ZM0 1.72222V0H6.88889V1.72222H0ZM10.3333 12.0556C9.85972 12.0556 9.45428 11.8869 9.11701 11.5497C8.77975 11.2124 8.61111 10.8069 8.61111 10.3333V1.72222C8.61111 1.24861 8.77975 0.843171 9.11701 0.505903C9.45428 0.168634 9.85972 0 10.3333 0H13.7778C14.2514 0 14.6568 0.168634 14.9941 0.505903C15.3314 0.843171 15.5 1.24861 15.5 1.72222V10.3333C15.5 10.8069 15.3314 11.2124 14.9941 11.5497C14.6568 11.8869 14.2514 12.0556 13.7778 12.0556H10.3333ZM10.3333 10.3333H13.7778V1.72222H10.3333V10.3333Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-table2':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 13.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5ZM6 9H1.5V12H6V9ZM7.5 9V12H12V9H7.5ZM6 7.5V4.5H1.5V7.5H6ZM7.5 7.5H12V4.5H7.5V7.5ZM1.5 3H12V1.5H1.5V3Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'option-table':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M0 12V1.5C0 1.0875 0.146875 0.734375 0.440625 0.440625C0.734375 0.146875 1.0875 0 1.5 0H12C12.4125 0 12.7656 0.146875 13.0594 0.440625C13.3531 0.734375 13.5 1.0875 13.5 1.5V12C13.5 12.4125 13.3531 12.7656 13.0594 13.0594C12.7656 13.3531 12.4125 13.5 12 13.5H1.5C1.0875 13.5 0.734375 13.3531 0.440625 13.0594C0.146875 12.7656 0 12.4125 0 12ZM7.5 7.5V12H12V7.5H7.5ZM7.5 6H12V1.5H7.5V6ZM6 6V1.5H1.5V6H6ZM6 7.5H1.5V12H6V7.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
            case 'check':
                icon = '<svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M12.9528 1.21072C13.2303 0.93494 13.2316 0.486451 12.9559 0.20899C12.68 -0.0684714 12.2316 -0.0698312 11.9541 0.205944L4.43957 7.675L1.20756 4.46413C0.930024 4.18844 0.481536 4.18993 0.205824 4.46746C-0.0698874 4.74498 -0.0684141 5.19343 0.209111 5.46918L3.94048 9.1761C4.21676 9.45058 4.66282 9.45051 4.93904 9.17596L12.9528 1.21072Z" fill="var(--pixe--svg--color, white)"/></svg>';
                break;
            case 'check-circle':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.33268 14.0003C11.0146 14.0003 13.9993 11.0156 13.9993 7.33366C13.9993 3.65176 11.0146 0.666992 7.33268 0.666992C3.65078 0.666992 0.666016 3.65176 0.666016 7.33366C0.666016 11.0156 3.65078 14.0003 7.33268 14.0003Z" stroke="var(--pixe--svg--color, #14965D)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.33203 7.33333L6.66536 8.66667L9.33203 6" stroke="var(--pixe--svg--color, #14965D)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'cancel':
                icon = '<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M9.49434 0.213568C9.77908 -0.0711858 10.2408 -0.0711931 10.5255 0.213568C10.8103 0.498323 10.8103 0.960009 10.5255 1.24476L6.4007 5.36959L10.5255 9.49434C10.8103 9.77908 10.8103 10.2408 10.5255 10.5255C10.2408 10.8103 9.77908 10.8103 9.49434 10.5255L5.36952 6.40078L1.24477 10.5255C1.24032 10.53 1.23583 10.5344 1.23129 10.5387C0.945625 10.8102 0.493877 10.8058 0.213571 10.5255C5.45445e-06 10.312 -0.0533916 9.99885 0.0533948 9.73555C0.0889855 9.64776 0.142383 9.56551 0.213571 9.49434L4.33833 5.36959L0.213571 1.2448C-0.0711904 0.960046 -0.0711904 0.498359 0.213571 0.213605C0.498325 -0.0711569 0.960012 -0.0711569 1.24477 0.213605L5.36952 4.33833L9.49434 0.213568Z" fill="var(--pixe--svg--color, #A9B5C1)"/></svg>';
                break;
            case 'edit':
                icon = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.68934 8.93571C5.40803 9.21696 5.25 9.59848 5.25 9.99636V12.0001C5.25 12.4142 5.58579 12.7501 6 12.7501H8.0037C8.4015 12.7501 8.78303 12.592 9.06435 12.3107L16.1894 5.18568C16.7751 4.59989 16.7751 3.65014 16.1894 3.06436L14.9357 1.81068C14.3499 1.22489 13.4001 1.22489 12.8144 1.81068L5.68934 8.93571ZM8.0037 11.2501H6.75V9.99636L13.875 2.87134L15.1287 4.12502L8.0037 11.2501Z" fill="var(--pixe--svg--color, #99ADBF)"/><path d="M7.5 3C7.5 3.41422 7.16422 3.75001 6.75 3.75001H3V15H14.25V11.25C14.25 10.8358 14.5858 10.5 15 10.5C15.4142 10.5 15.75 10.8358 15.75 11.25V15C15.75 15.8284 15.0785 16.5 14.25 16.5H3C2.17157 16.5 1.5 15.8284 1.5 15V3.75001C1.5 2.92158 2.17157 2.25 3 2.25H6.75C7.16422 2.25 7.5 2.58579 7.5 3Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
                break;
            case 'edit2':
                icon = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M5.83398 10.5H11.084" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.38607 0.945686C8.61829 0.713467 8.93324 0.583008 9.26165 0.583008C9.59006 0.583008 9.90502 0.713467 10.1372 0.945686C10.3695 1.17791 10.4999 1.49286 10.4999 1.82127C10.4999 2.14968 10.3695 2.46463 10.1372 2.69685L3.1314 9.70327C2.99262 9.84204 2.82108 9.94356 2.63265 9.99844L0.957318 10.4873C0.907123 10.5019 0.853915 10.5028 0.803265 10.4898C0.752615 10.4768 0.706384 10.4505 0.669412 10.4135C0.63244 10.3765 0.606086 10.3303 0.59311 10.2797C0.580133 10.229 0.581011 10.1758 0.595651 10.1256L1.08448 8.45027C1.13945 8.26205 1.24096 8.09072 1.37965 7.9521L8.38607 0.945686Z" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'copy':
                icon = '<svg width="13" height="15" viewBox="0 0 13 15" fill="none"><path d="M4.5 12C4.0875 12 3.73438 11.8531 3.44063 11.5594C3.14688 11.2656 3 10.9125 3 10.5V1.5C3 1.0875 3.14688 0.734375 3.44063 0.440625C3.73438 0.146875 4.0875 0 4.5 0H11.25C11.6625 0 12.0156 0.146875 12.3094 0.440625C12.6031 0.734375 12.75 1.0875 12.75 1.5V10.5C12.75 10.9125 12.6031 11.2656 12.3094 11.5594C12.0156 11.8531 11.6625 12 11.25 12H4.5ZM4.5 10.5H11.25V1.5H4.5V10.5ZM1.5 15C1.0875 15 0.734375 14.8531 0.440625 14.5594C0.146875 14.2656 0 13.9125 0 13.5V3H1.5V13.5H9.75V15H1.5Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
                break;
            case 'remove':
                icon = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7.5 7.5C7.91422 7.5 8.25 7.83579 8.25 8.25002V12C8.25 12.4142 7.91422 12.75 7.5 12.75C7.08579 12.75 6.75 12.4142 6.75 12V8.25002C6.75 7.83579 7.08579 7.5 7.5 7.5Z" fill="var(--pixe--svg--color, #99ADBF)"/><path d="M10.5 7.5C10.9142 7.5 11.25 7.83579 11.25 8.25002V12C11.25 12.4142 10.9142 12.75 10.5 12.75C10.0858 12.75 9.75 12.4142 9.75 12V8.25002C9.75 7.83579 10.0858 7.5 10.5 7.5Z" fill="var(--pixe--svg--color, #99ADBF)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M6.75 0.75C5.92157 0.75 5.25 1.42157 5.25 2.25V3.75H2.25C1.83579 3.75 1.5 4.08578 1.5 4.5C1.5 4.91421 1.83579 5.25 2.25 5.25H3.08824L3.66694 15.0881C3.71359 15.881 4.37014 16.5 5.16436 16.5H12.8356C13.6298 16.5 14.2864 15.881 14.333 15.0881L14.9118 5.25H15.75C16.1642 5.25 16.5 4.91421 16.5 4.5C16.5 4.08578 16.1642 3.75 15.75 3.75H12.75V2.25C12.75 1.42157 12.0784 0.75 11.25 0.75H6.75ZM4.59083 5.25L5.16436 15H12.8356L13.4092 5.25H4.59083ZM6.75 2.25H11.25V3.75H6.75V2.25Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
                break;
            case 'remove2':
                icon = '<svg width="12" height="13" viewBox="0 0 12 13" fill="none"><path d="M0.583984 2.91602H11.084" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.91667 2.91602V11.0827C9.91667 11.666 9.33333 12.2493 8.75 12.2493H2.91667C2.33333 12.2493 1.75 11.666 1.75 11.0827V2.91602" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 2.91634V1.74967C3.5 1.16634 4.08333 0.583008 4.66667 0.583008H7C7.58333 0.583008 8.16667 1.16634 8.16667 1.74967V2.91634" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.66797 5.83301V9.33301" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 5.83301V9.33301" stroke="var(--pixe--svg--color, #94A3B8)" stroke-width="1.16667" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'plus':
                icon = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.84372 10.4688C4.84372 10.9002 5.19353 11.25 5.62497 11.25C6.05647 11.25 6.40622 10.9002 6.40622 10.4688V6.40625H10.4687C10.9002 6.40625 11.25 6.05644 11.25 5.625C11.25 5.1935 10.9002 4.84375 10.4687 4.84375H6.40622V0.78125C6.40622 0.349781 6.05647 0 5.62497 0C5.19353 0 4.84372 0.349775 4.84372 0.78125V4.84375H0.78125C0.349781 4.84375 0 5.1935 0 5.625C0 6.05644 0.349781 6.40625 0.78125 6.40625H4.84372V10.4688Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'icon':
                icon = '<svg width="17" height="16" viewBox="0 0 17 16" fill="none"><path d="M7.5 15.75C6.4625 15.75 5.4875 15.5531 4.575 15.1594C3.6625 14.7656 2.86875 14.2313 2.19375 13.5563C1.51875 12.8813 0.984375 12.0875 0.590625 11.175C0.196875 10.2625 0 9.2875 0 8.25C0 7.2125 0.196875 6.2375 0.590625 5.325C0.984375 4.4125 1.51875 3.61875 2.19375 2.94375C2.86875 2.26875 3.6625 1.73438 4.575 1.34063C5.4875 0.946875 6.4625 0.75 7.5 0.75C8.0375 0.75 8.55625 0.803125 9.05625 0.909375C9.55625 1.01562 10.0375 1.16875 10.5 1.36875V3.05625C10.0625 2.80625 9.59063 2.60938 9.08438 2.46563C8.57813 2.32188 8.05 2.25 7.5 2.25C5.8375 2.25 4.42188 2.83438 3.25313 4.00313C2.08438 5.17188 1.5 6.5875 1.5 8.25C1.5 9.9125 2.08438 11.3281 3.25313 12.4969C4.42188 13.6656 5.8375 14.25 7.5 14.25C9.1625 14.25 10.5781 13.6656 11.7469 12.4969C12.9156 11.3281 13.5 9.9125 13.5 8.25C13.5 7.85 13.4594 7.4625 13.3781 7.0875C13.2969 6.7125 13.1875 6.35 13.05 6H14.6625C14.775 6.3625 14.8594 6.72813 14.9156 7.09688C14.9719 7.46563 15 7.85 15 8.25C15 9.2875 14.8031 10.2625 14.4094 11.175C14.0156 12.0875 13.4813 12.8813 12.8063 13.5563C12.1313 14.2313 11.3375 14.7656 10.425 15.1594C9.5125 15.5531 8.5375 15.75 7.5 15.75ZM13.5 4.5V3H12V1.5H13.5V0H15V1.5H16.5V3H15V4.5H13.5ZM10.125 7.5C10.4375 7.5 10.7031 7.39062 10.9219 7.17188C11.1406 6.95312 11.25 6.6875 11.25 6.375C11.25 6.0625 11.1406 5.79688 10.9219 5.57812C10.7031 5.35938 10.4375 5.25 10.125 5.25C9.8125 5.25 9.54688 5.35938 9.32813 5.57812C9.10938 5.79688 9 6.0625 9 6.375C9 6.6875 9.10938 6.95312 9.32813 7.17188C9.54688 7.39062 9.8125 7.5 10.125 7.5ZM4.875 7.5C5.1875 7.5 5.45313 7.39062 5.67188 7.17188C5.89063 6.95312 6 6.6875 6 6.375C6 6.0625 5.89063 5.79688 5.67188 5.57812C5.45313 5.35938 5.1875 5.25 4.875 5.25C4.5625 5.25 4.29688 5.35938 4.07813 5.57812C3.85938 5.79688 3.75 6.0625 3.75 6.375C3.75 6.6875 3.85938 6.95312 4.07813 7.17188C4.29688 7.39062 4.5625 7.5 4.875 7.5ZM7.5 12.375C8.35 12.375 9.12188 12.1344 9.81563 11.6531C10.5094 11.1719 11.0125 10.5375 11.325 9.75H3.675C3.9875 10.5375 4.49063 11.1719 5.18438 11.6531C5.87813 12.1344 6.65 12.375 7.5 12.375Z" fill="var(--pixe--svg--color, #4F525A)"/></svg>';
                break;
            case 'color':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 0C3.3675 0 0 3.3675 0 7.5C0 11.6325 3.3675 15 7.5 15C8.535 15 9.375 14.16 9.375 13.125C9.375 12.6675 9.2025 12.225 8.895 11.8725C8.835 11.7975 8.7975 11.715 8.7975 11.625C8.7975 11.415 8.9625 11.25 9.1725 11.25H10.5C12.9825 11.25 15 9.2325 15 6.75C15 3.03 11.6325 0 7.5 0ZM11.625 8.25C11.0025 8.25 10.5 7.7475 10.5 7.125C10.5 6.5025 11.0025 6 11.625 6C12.2475 6 12.75 6.5025 12.75 7.125C12.75 7.7475 12.2475 8.25 11.625 8.25ZM9.375 5.25C8.7525 5.25 8.25 4.7475 8.25 4.125C8.25 3.5025 8.7525 3 9.375 3C9.9975 3 10.5 3.5025 10.5 4.125C10.5 4.7475 9.9975 5.25 9.375 5.25ZM2.25 7.125C2.25 6.5025 2.7525 6 3.375 6C3.9975 6 4.5 6.5025 4.5 7.125C4.5 7.7475 3.9975 8.25 3.375 8.25C2.7525 8.25 2.25 7.7475 2.25 7.125ZM6.75 4.125C6.75 4.7475 6.2475 5.25 5.625 5.25C5.0025 5.25 4.5 4.7475 4.5 4.125C4.5 3.5025 5.0025 3 5.625 3C6.2475 3 6.75 3.5025 6.75 4.125Z" fill="var(--pixe--svg--color, #4F525A)"/></svg>';
                break;
            case 'expand':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M0 13.5V9H1.5V10.95L3.825 8.625L4.875 9.675L2.55 12H4.5V13.5H0ZM9 13.5V12H10.95L8.625 9.675L9.675 8.625L12 10.95V9H13.5V13.5H9ZM3.825 4.875L1.5 2.55V4.5H0V0H4.5V1.5H2.55L4.875 3.825L3.825 4.875ZM9.675 4.875L8.625 3.825L10.95 1.5H9V0H13.5V4.5H12V2.55L9.675 4.875Z" fill="var(--pixe--svg--color, #464646)"/></svg>';
                break;
            case 'button':
                icon = '<svg width="19" height="11" viewBox="0 0 19 11" fill="none"><path d="M1.73243 10.5417C1.24831 10.5417 0.838542 10.374 0.503125 10.0385C0.167708 9.70313 0 9.29336 0 8.80924V1.73243C0 1.24831 0.167708 0.838542 0.503125 0.503125C0.838542 0.167708 1.24831 0 1.73243 0H16.4759C16.96 0 17.3698 0.167708 17.7052 0.503125C18.0406 0.838542 18.2083 1.24831 18.2083 1.73243V8.80924C18.2083 9.29336 18.0406 9.70313 17.7052 10.0385C17.3698 10.374 16.96 10.5417 16.4759 10.5417H1.73243ZM1.73243 9.10417H16.4759C16.562 9.10417 16.6327 9.07654 16.6879 9.02127C16.7432 8.96601 16.7708 8.89533 16.7708 8.80924V1.73243C16.7708 1.64634 16.7432 1.57566 16.6879 1.5204C16.6327 1.46513 16.562 1.4375 16.4759 1.4375H1.73243C1.64634 1.4375 1.57566 1.46513 1.5204 1.5204C1.46513 1.57566 1.4375 1.64634 1.4375 1.73243V8.80924C1.4375 8.89533 1.46513 8.96601 1.5204 9.02127C1.57566 9.07654 1.64634 9.10417 1.73243 9.10417ZM4.69943 7.90625H5.84224V5.84224H7.90625V4.69943H5.84224V2.63542H4.69943V4.69943H2.63542V5.84224H4.69943V7.90625Z" fill="var(--pixe--svg--color, #4F525A)"/></svg>';
                break;
            case 'folder-plus':
                icon = '<svg width="15" height="14" viewBox="0 0 15 14" fill="none"><path d="M14.0833 11.4167C14.0833 11.7703 13.9429 12.1094 13.6928 12.3595C13.4428 12.6095 13.1036 12.75 12.75 12.75H2.08333C1.72971 12.75 1.39057 12.6095 1.14052 12.3595C0.890476 12.1094 0.75 11.7703 0.75 11.4167V2.08333C0.75 1.72971 0.890476 1.39057 1.14052 1.14052C1.39057 0.890476 1.72971 0.75 2.08333 0.75H5.41667L6.75 2.75H12.75C13.1036 2.75 13.4428 2.89048 13.6928 3.14052C13.9429 3.39057 14.0833 3.72971 14.0833 4.08333V11.4167Z" stroke="var(--pixe--svg--color, #4F525A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.41602 6.08331V10.0833" stroke="var(--pixe--svg--color, #4F525A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.41602 8.08331H9.41602" stroke="var(--pixe--svg--color, #4F525A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'toggle-open':
                icon = '<svg width="12" height="8" viewBox="0 0 12 8" fill="none"><path d="M6 7.4L0 1.4L1.4 0L6 4.6L10.6 0L12 1.4L6 7.4Z" fill="#A9B5C1"/></svg>';
                break;
            case 'toggle-close':
                icon = '<svg width="8" height="12" viewBox="0 0 8 12" fill="none"><path d="M4.6 6L0 1.4L1.4 0L7.4 6L1.4 12L0 10.6L4.6 6Z" fill="#A9B5C1"/></svg>';
                break;
            case 'bookmark':
                icon = '<svg width="12" height="15" viewBox="0 0 12 15" fill="none"><path d="M0 15V1.66667C0 1.20833 0.163194 0.815972 0.489583 0.489583C0.815972 0.163194 1.20833 0 1.66667 0H10C10.4583 0 10.8507 0.163194 11.1771 0.489583C11.5035 0.815972 11.6667 1.20833 11.6667 1.66667V15L5.83333 12.5L0 15ZM1.66667 12.4583L5.83333 10.6667L10 12.4583V1.66667H1.66667V12.4583Z" fill="var(--pixe--svg--color, white)"/></svg>';
                break;
            case 'download-file':
                icon = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M6.66667 10L2.5 5.83333L3.66667 4.625L5.83333 6.79167V0H7.5V6.79167L9.66667 4.625L10.8333 5.83333L6.66667 10ZM1.66667 13.3333C1.20833 13.3333 0.815972 13.1701 0.489583 12.8437C0.163194 12.5174 0 12.125 0 11.6667V9.16667H1.66667V11.6667H11.6667V9.16667H13.3333V11.6667C13.3333 12.125 13.1701 12.5174 12.8437 12.8437C12.5174 13.1701 12.125 13.3333 11.6667 13.3333H1.66667Z" fill="var(--pixe--svg--color, #4F525A)"/></svg>';
                break;
            case 'lock':
                icon = '<svg width="13" height="16" viewBox="0 0 13 16" fill="none"><path d="M11.375 5.33333H10.5625V3.80952C10.5625 1.70667 8.7425 0 6.5 0C4.2575 0 2.4375 1.70667 2.4375 3.80952V5.33333H1.625C0.73125 5.33333 0 6.01905 0 6.85714V14.4762C0 15.3143 0.73125 16 1.625 16H11.375C12.2688 16 13 15.3143 13 14.4762V6.85714C13 6.01905 12.2688 5.33333 11.375 5.33333ZM4.0625 3.80952C4.0625 2.54476 5.15125 1.52381 6.5 1.52381C7.84875 1.52381 8.9375 2.54476 8.9375 3.80952V5.33333H4.0625V3.80952ZM10.5625 14.4762H2.4375C1.99062 14.4762 1.625 14.1333 1.625 13.7143V7.61905C1.625 7.2 1.99062 6.85714 2.4375 6.85714H10.5625C11.0094 6.85714 11.375 7.2 11.375 7.61905V13.7143C11.375 14.1333 11.0094 14.4762 10.5625 14.4762ZM6.5 12.1905C7.39375 12.1905 8.125 11.5048 8.125 10.6667C8.125 9.82857 7.39375 9.14286 6.5 9.14286C5.60625 9.14286 4.875 9.82857 4.875 10.6667C4.875 11.5048 5.60625 12.1905 6.5 12.1905Z" fill="var(--pixe--svg--color, #0487FF)"/></svg>';
                break;
            case 'guard':
                icon = '<svg width="13" height="16" viewBox="0 0 13 16" fill="none"><path d="M5.36494 10.3688L9.65175 6.08194L8.53369 4.96388L5.36494 8.13263L3.78544 6.55763L2.67187 7.67119L5.36494 10.3688ZM6.15244 15.3139C4.37081 14.868 2.9 13.852 1.74 12.2659C0.58 10.6798 0 8.91844 0 6.98194V2.30175L6.15244 0L12.3049 2.30175V6.98194C12.3049 8.91844 11.7249 10.6798 10.5649 12.2659C9.40487 13.852 7.93406 14.868 6.15244 15.3139ZM6.15244 13.5326C7.43156 13.1021 8.49237 12.2771 9.33487 11.0576C10.1774 9.838 10.5986 8.48013 10.5986 6.984V3.4785L6.15244 1.8135L1.70625 3.48075V6.98194C1.70625 8.47944 2.1275 9.838 2.97 11.0576C3.8125 12.2771 4.87331 13.1021 6.15244 13.5326Z" fill="var(--pixe--svg--color, #4F525A)"/></svg>';
                break;
            case 'favourite':
                icon = '<svg width="20" height="20" viewBox="0 0 24 24" ><path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" fill="var(--pixe--svg--color, #0487ff00)" stroke="var(--pixe--svg--color-outline, #99ADBF)" stroke-width="2" stroke-linejoin="round" /></svg>';
                break;
            case 'upload':
                icon = '<svg width="17" height="15" viewBox="0 0 17 15" fill="none"><path d="M8.16406 8.16455V14.1646" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.16407 9.58875C1.60685 9.01944 1.1865 8.33079 0.934849 7.57496C0.683198 6.81913 0.606852 6.01594 0.711593 5.22623C0.816334 4.43652 1.09941 3.68101 1.53939 3.01691C1.97937 2.35281 2.56471 1.79754 3.25107 1.39317C3.93743 0.988796 4.70682 0.74592 5.50095 0.682938C6.29508 0.619957 7.09313 0.738521 7.83465 1.02965C8.57617 1.32078 9.24171 1.77684 9.78087 2.36328C10.32 2.94973 10.7187 3.65118 10.9466 4.4145H12.2891C13.0132 4.41442 13.7182 4.64725 14.2998 5.07859C14.8815 5.50992 15.309 6.1169 15.5191 6.80986C15.7293 7.50282 15.7111 8.245 15.4671 8.92679C15.2231 9.60857 14.7662 10.1938 14.1641 10.596" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.16406 11.1646L8.16406 8.16455L11.1641 11.1646" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                break;
            case 'settings':
                icon = '<svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.04295 11.25C9.69985 11.25 11.0429 9.90683 11.0429 8.25C11.0429 6.59314 9.69985 5.25 8.04295 5.25C6.38611 5.25 5.04297 6.59314 5.04297 8.25C5.04297 9.90683 6.38611 11.25 8.04295 11.25ZM8.04295 9.75C8.8714 9.75 9.54295 9.07845 9.54295 8.25C9.54295 7.42155 8.8714 6.75 8.04295 6.75C7.21457 6.75 6.54295 7.42155 6.54295 8.25C6.54295 9.07845 7.21457 9.75 8.04295 9.75Z" fill="var(--pixe--svg--color, #383C49)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M10.3814 0.648667L10.6829 2.86055C10.9283 2.98098 11.1643 3.11768 11.3894 3.26924L13.4566 2.42417C13.8038 2.28225 14.2024 2.4186 14.39 2.7434L15.9853 5.5066C16.1728 5.83141 16.0916 6.2448 15.7951 6.47449L14.0293 7.84245C14.0383 7.97715 14.0429 8.11305 14.0429 8.25C14.0429 8.38695 14.0383 8.52285 14.0293 8.65755L15.7951 10.0255C16.0916 10.2552 16.1728 10.6686 15.9853 10.9934L14.39 13.7566C14.2024 14.0814 13.8038 14.2177 13.4566 14.0758L11.3894 13.2308C11.1643 13.3823 10.9283 13.519 10.6829 13.6394L10.3814 15.8513C10.3307 16.2229 10.0133 16.5 9.6382 16.5H6.44757C6.07252 16.5 5.75513 16.2229 5.70445 15.8513L5.40283 13.6394C5.15744 13.519 4.92149 13.3823 4.69636 13.2308L2.62919 14.0758C2.28203 14.2177 1.88339 14.0814 1.69586 13.7566L0.100538 10.9934C-0.0869915 10.6686 -0.00575893 10.2552 0.290731 10.0255L2.05653 8.65755C2.04749 8.52285 2.04291 8.38695 2.04291 8.25C2.04291 8.11305 2.04749 7.97715 2.05653 7.84245L0.290731 6.47449C-0.00575893 6.2448 -0.0869914 5.83141 0.100531 5.5066L1.69586 2.7434C1.88339 2.4186 2.28202 2.28225 2.62919 2.42417L4.69636 3.26924C4.92149 3.11768 5.15744 2.98098 5.40283 2.86055L5.70445 0.648667C5.75513 0.27705 6.07252 0 6.44757 0H9.6382C10.0133 0 10.3307 0.27705 10.3814 0.648667ZM9.30467 3.85503L10.0221 4.20711C10.2059 4.29731 10.3828 4.39979 10.5518 4.51354L11.216 4.96067L13.4183 4.06036L14.3589 5.68964L12.4792 7.14585L12.5327 7.94287C12.5394 8.04412 12.5429 8.14657 12.5429 8.25C12.5429 8.35343 12.5394 8.45588 12.5327 8.55713L12.4792 9.35415L14.3589 10.8104L13.4183 12.4397L11.216 11.5393L10.5518 11.9865C10.3828 12.1002 10.2059 12.2026 10.0221 12.2929L9.30467 12.645L8.9836 15H7.10222L6.78107 12.645L6.06371 12.2929C5.87992 12.2026 5.703 12.1002 5.53405 11.9865L4.86988 11.5393L2.66757 12.4397L1.72691 10.8104L3.60662 9.35415L3.55316 8.55713C3.54638 8.45588 3.5429 8.35343 3.5429 8.25C3.5429 8.14657 3.54638 8.04412 3.55316 7.94287L3.60662 7.14585L1.72691 5.68964L2.66756 4.06036L4.86987 4.96067L5.53405 4.51354C5.703 4.39979 5.87991 4.29732 6.06371 4.20712L6.78107 3.85503L7.10222 1.5H8.9836L9.30467 3.85503Z" fill="var(--pixe--svg--color, #383C49)"/></svg>';
                break;
        }

        return '<span class="' + extraClass + '" ' + data + ' >' + icon + '</span>';
    }
    $.pixeEmptyNotice = function(type){
        var icon, caption, title, description;

        switch(type){
            case 'google-font':
                icon = '<svg width="37" height="37" viewBox="0 0 37 37" fill="none" ><path d="M14.8918 24.1669C14.743 23.5901 14.4424 23.0638 14.0212 22.6426C13.6 22.2214 13.0736 21.9207 12.4968 21.7719L2.27181 19.1353C2.09736 19.0857 1.94382 18.9807 1.83449 18.836C1.72517 18.6913 1.66602 18.5149 1.66602 18.3336C1.66602 18.1522 1.72517 17.9759 1.83449 17.8312C1.94382 17.6865 2.09736 17.5814 2.27181 17.5319L12.4968 14.8936C13.0734 14.7449 13.5996 14.4445 14.0208 14.0236C14.442 13.6028 14.7427 13.0767 14.8918 12.5003L17.5285 2.27525C17.5775 2.10012 17.6824 1.94582 17.8273 1.83591C17.9722 1.726 18.1491 1.6665 18.331 1.6665C18.5128 1.6665 18.6897 1.726 18.8346 1.83591C18.9795 1.94582 19.0845 2.10012 19.1335 2.27525L21.7685 12.5003C21.9173 13.077 22.2179 13.6034 22.6391 14.0246C23.0603 14.4458 23.5867 14.7465 24.1635 14.8953L34.3885 17.5302C34.5643 17.5788 34.7194 17.6836 34.8299 17.8287C34.9404 17.9738 35.0002 18.1512 35.0002 18.3336C35.0002 18.516 34.9404 18.6933 34.8299 18.8385C34.7194 18.9836 34.5643 19.0884 34.3885 19.1369L24.1635 21.7719C23.5867 21.9207 23.0603 22.2214 22.6391 22.6426C22.2179 23.0638 21.9173 23.5901 21.7685 24.1669L19.1318 34.3919C19.0828 34.5671 18.9778 34.7213 18.8329 34.8313C18.688 34.9412 18.5112 35.0007 18.3293 35.0007C18.1474 35.0007 17.9706 34.9412 17.8257 34.8313C17.6808 34.7213 17.5758 34.5671 17.5268 34.3919L14.8918 24.1669Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'Find a Typeface';
                title = 'Search Google Fonts';
                description = 'Use the search panel below to browse font families and add them to this project.';
                break;
            case 'custom-font':
                icon = '<svg width="37" height="34" viewBox="0 0 37 34" fill="none" ><path d="M18.3281 18.3286V31.6619" stroke="var(--pixe--admin--color, #0487FF)" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.99503 21.4937C3.75677 20.2286 2.82264 18.6982 2.26342 17.0186C1.7042 15.339 1.53454 13.5541 1.7673 11.7992C2.00006 10.0443 2.62912 8.3654 3.60686 6.88962C4.58459 5.41384 5.88534 4.17992 7.41059 3.28131C8.93583 2.38271 10.6456 1.84298 12.4103 1.70302C14.175 1.56307 15.9485 1.82654 17.5963 2.47349C19.2441 3.12045 20.7231 4.13391 21.9213 5.43712C23.1194 6.74033 24.0052 8.29911 24.5117 9.99539H27.495C29.1042 9.99521 30.6708 10.5126 31.9633 11.4711C33.2559 12.4297 34.2059 13.7785 34.673 15.3184C35.1401 16.8583 35.0995 18.5076 34.5572 20.0227C34.015 21.5378 32.9998 22.8383 31.6617 23.7321" stroke="var(--pixe--admin--color, #0487FF)" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6621 24.9953L18.3288 18.3286L24.9954 24.9953" stroke="var(--pixe--admin--color, #0487FF)" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'start your font library';
                title = 'Add your first custom font';
                description = 'Upload a font file or create a named font entry so it appears in your design controls.';
                break;
            case 'favourite-block':
                icon = '<svg width="33" height="34" viewBox="0 0 33 34" fill="none" ><path d="M14.25 5.96004C14.8541 6.36301 15.4043 6.84554 15.8865 7.39533C15.9651 7.48169 16.0601 7.55053 16.1656 7.5976C16.2711 7.64467 16.385 7.66895 16.5 7.66895C16.615 7.66895 16.7289 7.64467 16.8344 7.5976C16.9399 7.55053 17.0349 7.48169 17.1135 7.39533C18.2257 6.11097 19.692 5.20519 21.3175 4.79855C22.9429 4.39191 24.6502 4.5037 26.2123 5.11904C27.7744 5.73437 29.1171 6.82407 30.0617 8.2431C31.0063 9.66212 31.508 11.3432 31.5 13.0625C31.5 15.9485 29.997 18.2363 28.2195 20.239M23.9505 24.5741L18.762 29.7325C18.4825 30.0625 18.1379 30.3275 17.7511 30.51C17.3642 30.6925 16.9441 30.7883 16.5184 30.7911C16.0928 30.7939 15.6715 30.7035 15.2824 30.5261C14.8934 30.3486 14.5455 30.0881 14.262 29.7618L6 21.5417C3.75 19.2292 1.5 16.6083 1.5 13.0625C1.50011 11.5751 1.8809 10.1139 2.60414 8.82559C3.32739 7.53726 4.36765 6.46713 5.6205 5.72262M1.5 1.5L31.5 32.3333" stroke="var(--pixe--svg--color, #0487ff)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'Favourites';
                title = pixei18n.template.emptyFavouriteBlocksTitle;
                description = 'Hover over any block and click the heart icon to save it here. Or browse your saved items across Blocks, Websites, and Pages.';
                break;
            case 'navigator':
                icon = '<svg width="23" height="18" viewBox="0 0 23 18" fill="none"><path d="M0 15V12.5C0 11.125 1.125 10 2.5 10H20C21.375 10 22.5 11.125 22.5 12.5V15C22.5 16.375 21.375 17.5 20 17.5H2.5C1.125 17.5 0 16.375 0 15ZM0 2.5V5C0 6.375 1.125 7.5 2.5 7.5H20C21.375 7.5 22.5 6.375 22.5 5V2.5C22.5 1.125 21.375 0 20 0H2.5C1.125 0 0 1.125 0 2.5Z" fill="#0487FF"/></svg>';
                caption = 'Navigator';
                title = 'Nothing here yet';
                description = 'Select or add page content and your structure will appear here for quick navigation.';
                break;
            default:
                return '';
        }

        var html  = '<div class="pixe-message-content-empty" >';
            html += '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >' + icon + '</span>';
            html += '<div class="pixe-caption" >' + $.pixeEscHtml(caption) + '</div>';
            html += '<div class="pixe-title" >' + $.pixeEscHtml(title) + '</div>';
            html += '<div class="pixe-description" >' + $.pixeEscHtml(description) + '</div>';
            html += '</div>';

        return html;
    }
    $.pixeShowAdminIcon = function(){
        var iconTypes = [];
        $.pixeGetAdminIcon.toString().replace(/case\s+['"]([^'"]+)['"]\s*:/g, function(match, type){
            iconTypes.push(type);
        });

        var target = $(document.body);
        var list = $('<div class="pixe-admin-icon-list" ></div>');
        for( var i = 0; i < iconTypes.length; i++ ){
            var type = iconTypes[i];
            var item = $('<div class="pixe-admin-icon-list-item" ></div>');
            item.append($.pixeGetAdminIcon(type));
            item.append('<span class="pixe-admin-icon-list-name" >' + $.pixeEscHtml(type) + '</span>');
            list.append(item);
        }

        $(document.body).append(list);
        $(document.body).append('<style>.pixe-admin-icon-list{ display: flex; flex-wrap: wrap; background: #eaeaea; }.pixe-admin-icon-list > div{ width: 150px; }.pixe-admin-icon-list > div svg{ width: 20px; color: #0bac00; }</style>');
    }
    $.pixeGetIconPreset = function(type, atts){
        if( !pixeData.adminIconPreset || !pixeData.adminIconPreset[type] ) return; 
        
        var extraClass = 'pixe-icon pixe-type-svg';
        extraClass += (atts && atts['class'])? ' ' + atts['class']: '';

        return '<span class="' + extraClass + '" >' + pixeData.adminIconPreset[type] + '</span>';
    }
    // font icons as inline svg, same markup and data as pixe_get_svg_icon()
    // a set loads once from its json file (pixeData.svgIconUrls); until then an icon is a pending placeholder that is filled in place
    $.pixeSvgIcons = {
        sets: {},
        callbacks: {},

        // icon type + value -> set + name, false for a value with no svg (e.g. "fas fa-house fa-spin")
        parse: function(type, value){
            if( typeof(value) != 'string' ) return false;

            var classes = value.trim().split(/\s+/);
            if( type == 'font-awesome' ){
                var styles = { 'fa': 'fas', 'fas': 'fas', 'fa-solid': 'fas', 'far': 'far', 'fa-regular': 'far', 'fab': 'fab', 'fa-brands': 'fab' };
                if( classes.length != 2 || !styles[classes[0]] || classes[1].indexOf('fa-') !== 0 ) return false;
                return { set: styles[classes[0]], name: classes[1].substr(3) };
            }else if( type == 'lucide' ){
                if( classes.length != 1 || value.indexOf('lucide-') !== 0 ) return false;
                return { set: 'lucide', name: value.substr(7) };
            }else if( type == 'material-symbols' ){
                return { set: 'material-symbols', name: value.trim() };
            }
            return false;
        },

        load: function(sets, callback){
            var t = this;
            var waiting = $.grep(sets, function(set){ return typeof(t.sets[set]) != 'object'; });
            if( !waiting.length ){
                if( callback ) callback();
                return;
            }

            var count = waiting.length;
            $.each(waiting, function(i, set){
                t.callbacks[set] = t.callbacks[set] || [];
                t.callbacks[set].push(function(){
                    if( --count == 0 && callback ) callback();
                });
                if( t.sets[set] == 'loading' ) return;

                var url = (typeof(pixeData) != 'undefined' && pixeData.svgIconUrls)? pixeData.svgIconUrls[set]: '';
                if( !url ){
                    t.loaded(set, {});
                    return;
                }

                t.sets[set] = 'loading';
                $.ajax({
                    url: url,
                    type: 'GET',
                    dataType: 'json'
                }).done(function(data){
                    t.loaded(set, data);
                }).fail(function(){
                    t.loaded(set, {});
                });
            });
        },

        loaded: function(set, data){
            this.sets[set] = (data && typeof(data) == 'object' && !Array.isArray(data))? data: {};
            this.fillPending(set);

            var callbacks = this.callbacks[set] || [];
            this.callbacks[set] = [];
            $.each(callbacks, function(i, fn){ fn(); });
        },

        glyph: function(set, name){
            var data = this.sets[set];
            if( typeof(data) != 'object' ) return false;

            var glyph = Object.prototype.hasOwnProperty.call(data, name)? data[name]: false;
            for( var i = 0; i < 3 && typeof(glyph) == 'string'; i++ ){
                glyph = Object.prototype.hasOwnProperty.call(data, glyph)? data[glyph]: false;
            }
            return Array.isArray(glyph)? glyph: false;
        },

        // the lucide class on the svg only where it renders as an icon (pixe_get_svg_icon), the icon picker shows the bare glyph
        svg: function(set, glyph, extraClass){
            var paint = (set == 'lucide')? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"': 'fill="currentColor"';
            return '<svg class="pixe-svg-glyph' + (extraClass? ' ' + extraClass: '') + '" viewBox="0 0 ' + glyph[0] + ' ' + glyph[1] + '" width="' + (Math.round(glyph[0] / glyph[1] * 10000) / 10000) + 'em" height="1em" aria-hidden="true" focusable="false" >' +
                '<path d="' + glyph[2] + '" ' + paint + ' /></svg>';
        },

        // a class value missing from the svg data prints as <i class>, same as pixe_get_icon_class_fallback()
        // so an icon font loaded by the theme or another plugin can still show it (e.g. Elegant Font "icon_tools" saved as font-awesome)
        classes: function(type, value){
            if( type == 'material-symbols' || typeof(value) != 'string' ) return '';

            return value.trim();
        },

        fallback: function(classes){
            return classes? '<i class="' + $.pixeEscAttr(classes) + '" aria-hidden="true" ></i>': '';
        },

        // markup inside the icon wrapper; '' when there is nothing to show
        get: function(type, value){
            var icon = this.parse(type, value);
            var classes = this.classes(type, value);
            if( !icon ) return this.fallback(classes);

            var lucide = (icon.set == 'lucide')? 'pixe-svg-lucide': '';
            if( typeof(this.sets[icon.set]) != 'object' ){
                this.load([icon.set]);
                return '<svg class="pixe-svg-glyph pixe-svg-pending' + (lucide? ' ' + lucide: '') + '" viewBox="0 0 1 1" data-set="' + icon.set + '" data-name="' + $.pixeEscAttr(icon.name) + '" ' +
                    (classes? 'data-fallback="' + $.pixeEscAttr(classes) + '" ': '') + 'aria-hidden="true" ></svg>';
            }

            var glyph = this.glyph(icon.set, icon.name);
            return glyph? this.svg(icon.set, glyph, lucide): this.fallback(classes);
        },

        fillPending: function(set){
            var t = this;
            var docs = [document];
            $('iframe').each(function(){
                try{ if( this.contentDocument ) docs.push(this.contentDocument); }catch(e){}
            });

            $.each(docs, function(i, doc){
                $(doc).find('svg.pixe-svg-pending[data-set="' + set + '"]').each(function(){
                    var glyph = t.glyph(set, $(this).attr('data-name'));
                    if( glyph ){
                        // outerHTML parses the svg in the placeholder's own document (the editor iframe)
                        this.outerHTML = t.svg(set, glyph, $(this).hasClass('pixe-svg-lucide')? 'pixe-svg-lucide': '');
                    }else if( $(this).attr('data-fallback') ){
                        this.outerHTML = t.fallback($(this).attr('data-fallback'));
                    }else{
                        $(this).remove();
                    }
                });
            });
        }
    };

    $.pixeGetIcon = function(icon, atts){
        var ret = '';
        var extraClass  = (atts && atts['icon-class'])? atts['icon-class']: 'pixe-icon';
            extraClass += (atts && atts['class'])? ' ' + atts['class']: '';

        if( typeof(icon) == 'object' && icon.value ){
            if( icon.type == 'font-awesome' || icon.type == 'lucide' || icon.type == 'material-symbols' ){
                extraClass += ' pixe-type-font';
                ret += $.pixeSvgIcons.get(icon.type, icon.value);
            }else if( icon.value.type == 'svg' ){
                extraClass += ' pixe-type-svg';
                ret += icon.value.svg;
            }else{
                extraClass += ' pixe-type-image';
                if( icon.value.url ){
                    ret += $('<img>').attr('src', icon.value.url).prop('outerHTML');
                }
            }
        }

        if( ret ){
            ret = '<span class="' + extraClass + '" >' + ret + '</span>';
        }

        return ret;
    }

    // hover animation style
    $.pixeHoverAnimationCss = function(type, settings){
        settings = $.extend({
            selector: '',
            hoverSelector: '',
            duration: ''
        }, settings);

        var transition = '';
        if( settings.delay ){
            transition += 'transition-delay: ' + settings.delay + 'ms;';
        }
        if( settings.duration ){
            transition += 'transition-duration: ' + settings.duration + 'ms;';
        }

        switch(type){
            // in
            case 'fade-in':
                return (settings.selector? settings.selector + '{ opacity: 0; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; }';
            case 'zoom-in-show':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: scale(0.8); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: scale(1); }';
            case 'zoom-out-show':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: scale(1.2); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: scale(1); }';
            case 'slide-in-up':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: translateY(30px); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: translateY(0); }';
            case 'slide-in-down':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: translateY(-30px); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: translateY(0); }';
            case 'slide-in-left':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: translateX(-30px); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: translateX(0); }';
            case 'slide-in-right':
                return (settings.selector? settings.selector + '{ opacity: 0; transform: translateX(30px); ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 1; transform: translateX(0); }';
            case 'slide-in-up-full':
                return (settings.selector? settings.selector + '{ opacity: 1; transform: translateY(100%); ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateY(0); }';
            case 'slide-in-down-full':
                return (settings.selector? settings.selector + '{ opacity: 1; transform: translateY(-100%); ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateY(0); }';
            case 'slide-in-left-full':
                return (settings.selector? settings.selector + '{ opacity: 1; transform: translateX(-100%); ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateX(0); }';
            case 'slide-in-right-full':
                return (settings.selector? settings.selector + '{ opacity: 1; transform: translateX(100%); ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateX(0); }';
            // out
            case 'fade-out':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; }';
            case 'zoom-in-hide':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: scale(0.8); }';
            case 'zoom-out-hide':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: scale(1.2); }';
            case 'slide-out-up':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: translateY(-30px); }';
            case 'slide-out-down':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: translateY(30px); }';
            case 'slide-out-left':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: translateX(-30px); }';
            case 'slide-out-right':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ opacity: 0; transform: translateX(30px); }';
            case 'slide-out-up-full':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateY(-100%); }';
            case 'slide-out-down-full':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateY(100%); }';
            case 'slide-out-left-full':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateX(-100%); }';
            case 'slide-out-right-full':
                return (settings.selector? settings.selector + '{ opacity: 1; ' + transition + ' }': '') + settings.hoverSelector + '{ transform: translateX(100%); }';
        }

        return '';
    }

    $.pixeCustomFontLabel = function(name){
        var entry = (pixeData.typoPreset.customFontData || {})[name];
        var fallback = ((entry && entry.fallback) || '').trim();
        return name + (fallback? ', ' + fallback: '');
    };

    // css variable slug of a custom font, same as pixe_custom_font_slugs() in admin/utility.php
    $.pixeCustomFontSlug = function(name, fontData){
        var base = String(name).replace(/[^A-Za-z0-9]+/g, '-').toLowerCase().replace(/^-+|-+$/g, '') || 'font';
        var usedSlugs = Object.keys(fontData || {}).map(function(key){ return fontData[key] && fontData[key].slug; });
        var slug = base;
        var suffix = 2;
        while( usedSlugs.indexOf(slug) != -1 ) slug = base + '-' + suffix++;
        return slug;
    };

    // format custom css selector 
    $.pixeGetCss = function(type, data, displayType = true){
        if( !data ) return '';
        var value = '';

        switch( type ){
            
            case 'font-family':
                var family = '';
                var variable = $.pixeGetVariable(data);
                if( variable ){
                    value += 'font-family: var(' + variable + ');';
                    break;
                }else if( pixeData.typoPreset && pixeData.typoPreset.customFont && pixeData.typoPreset.customFont[data] ){
                    var fontEntry = (pixeData.typoPreset.customFontData || {})[data];
                    if( fontEntry && fontEntry.slug ){
                        value += 'font-family: var(--pixe--font--' + fontEntry.slug + ');';
                        break;
                    }
                    family = data;
                }else if( pixeData.typoPreset && pixeData.typoPreset.googleFont[data] ){
                    family = pixeData.typoPreset.googleFont[data].font.replaceAll('\'', '"');
                }else{
                    family = data;
                }
                if( /[,"']/.test(family) ){
                    value += 'font-family: ' + data + ';';
                }else{
                    value += 'font-family: "' + data + '";';
                }
                break; 

            case 'gap':
                if( typeof(data) == 'string' ){
                    value += 'gap: ' + data + ';'; 
                }else if( data.x && data.y ){
                    value += 'gap: ' + data.y + ' ' + data.x + ';'; 
                }else if( data.x ){
                    value += 'column-gap: ' + data.x + ';';
                }else if( data.y ){
                    value += 'row-gap: ' + data.y + ';';
                }
                break;

            case 'transform':
                var transform = '';
                if( data.x && data.y ){
                    transform += 'translate(' + data.x + ', ' + data.y + ') ';
                }else if( data.x ){
                    transform += 'translateX(' + data.x + ') ';
                }else if( data.y ){
                    transform += 'translateY(' + data.y + ') ';
                }
                
                if( data.rotate ){
                    transform += 'rotate(' + parseFloat(data.rotate) + 'deg) ';
                }
                if( data['scale-x'] || data['scale-y'] ){
                    transform += 'scale(';
                    transform += data['scale-x']? data['scale-x']: '1';
                    transform += ',';
                    transform += data['scale-y']? data['scale-y']: '1';
                    transform += ') ';
                }else if( data.scale ){
                    transform += 'scale(' + parseFloat(data.scale) + ',' + parseFloat(data.scale) + ') ';
                }
                if( data['skew-x'] && data['skew-y'] ){
                    transform += 'skew(' + data['skew-x'] + 'deg, ' + data['skew-y'] + 'deg) ';
                }else if( data['skew-x'] ){
                    transform += 'skewX(' + data['skew-x'] + 'deg) ';
                }else if( data['skew-y'] ){
                    transform += 'skewY(' + data['skew-y'] + 'deg) ';
                }
                if( transform ){
                    value += 'transform: ' + transform.trim() + ';';
                }
                break;
            
            case 'transition-delay':
            case 'transition-duration':
            case 'animation-delay':
            case 'animation-duration':
                if( isNaN(data) ){
                    value += type + ':' + data + ';';
                }else{
                    value += type + ':' + data + 'ms;';
                }
                break;

            case 'margin':
            case 'padding':
                if( typeof(data) == 'string' ){
                    value += type + ':' + data + ';';
                }else{
                    if( data.top && data.right && data.bottom && data.left ){ 
                        value += type + ':' + data.top + ' ' + data.right + ' ' + data.bottom + ' ' + data.left + ';';
                    }else{ 
                        if( data.top ){ value += type + '-top:' + data.top + ';'; }
                        if( data.right ){ value += type + '-right: ' + data.right + ';'; }
                        if( data.bottom ){ value += type + '-bottom: ' + data.bottom + ';'; }
                        if( data.left ){ value += type + '-left: ' + data.left + ';'; }
                    }
                }
                break;
            
            case 'color':
            case 'fill':
            case 'stroke':
            case 'border-color':
                var color = $.pixeGetColor(data);
                if( color.css ){
                    value += type + ': ' + color.css + ';';
                }
                break; 

            case 'opacity':
                var opacity = parseInt(data);
                if( opacity === 0 || opacity ){
                    if( opacity > 1 ){
                        opacity = opacity / 100;
                    }
                    value += type + ': ' + opacity + ';';
                }
                break;

            case 'background':
                var color = $.pixeGetColor(data);
                if( color.type == 'gradient' ){
                    if( color.css ){
                        value += displayType? ('background-image: ' + color.css + ';'): color.css;
                    }
                }else if( color.type == 'preset' || color.type == 'variable' ){
                    if( color.css ){
                        value += displayType? ('background: ' + color.css + ';'): color.css;
                    }
                }else if( color.css ){
                    value += displayType? ('background: ' + color.css + ';'): color.css;
                }
                break;

            case 'background-image':
                if( data.url ){
                    value += 'background-image: url("' + data.url + '");'; 
                }
                break;
            case 'background-color':
                var color = $.pixeGetColor(data);
                if( color.type == 'gradient' ){
                    if( color.css ){
                        value += 'background: ' + color.css + ';';
                    }
                }else if( color.css ){
                    value += 'background-color: ' + color.css + ';';
                }
                break;
            case 'border':
                if( data.width ){
                    var color = $.pixeGetColor(data.color);
                    if( color.css && data.width.top == data.width.right && data.width.top == data.width.bottom && data.width.top == data.width.left ){
                        value += 'border: ' + data.width.top + ' ';
                        value += (data.style? data.style: 'solid') + ' ';
                        value += (color.css? color.css: '') + ';';
                    }else{
                        value += 'border-width: ';
                        value += (data.width.top? data.width.top: '0') + ' ';
                        value += (data.width.right? data.width.right: '0') + ' ';
                        value += (data.width.bottom? data.width.bottom: '0') + ' ';
                        value += (data.width.left? data.width.left: '0') + ';';
                        value += 'border-style: ' + (data.style? data.style: 'solid') + ';';
                        value += (color.css? 'border-color: ' + color.css + ';': '');
                    }
                }else if( data.color ){
                    var color = $.pixeGetColor(data.color);
                    value += (color.css? 'border-color: ' + color.css + ';': '');
                }
                if( data.radius ){
                    value += 'border-radius: ';
                    value += (data.radius['top-left']? data.radius['top-left']: '0') + ' ';
                    value += (data.radius['top-right']? data.radius['top-right']: '0') + ' ';
                    value += (data.radius['bottom-right']? data.radius['bottom-right']: '0') + ' ';
                    value += (data.radius['bottom-left']? data.radius['bottom-left']: '0') + ';';
                }
                break;

            case 'border-width':
                value += 'border-width: ';
                if( typeof(data) == 'string' ){
                    value += data + ';';
                }else{
                    value += (data.top? data.top: '0') + ' ';
                    value += (data.right? data.right: '0') + ' ';
                    value += (data.bottom? data.bottom: '0') + ' ';
                    value += (data.left? data.left: '0') + ';';
                }
                break;

            case 'border-radius':
                value += 'border-radius: ';
                if( typeof(data) == 'string' ){
                    value += data + ';';
                }else{
                    value += (data['top-left']? data['top-left']: '0') + ' ';
                    value += (data['top-right']? data['top-right']: '0') + ' ';
                    value += (data['bottom-right']? data['bottom-right']: '0') + ' ';
                    value += (data['bottom-left']? data['bottom-left']: '0') + ';';
                }
                break;

            case 'shadow':
                if( data.type == 'v' ){
                    if( data.variable ){
                        value += 'box-shadow: ' + data.variable;
                    }
                }else if( data.spread ){
                    var color = $.pixeGetColor(data.color);
                    value += 'box-shadow: ' + (data.x? data.x: '0') + ' ' + (data.y? data.y: '0') + ' ' + (data.blur? data.blur + ' ':'') + data.spread;
                    value += (data.style? ' ' + data.style: '');
                    value += (color.css? ' ' + color.css: ' #000000') + ';';
                }
                break;

            case 'width': 
                var type = $.pixeGetUnit(data);
                if( type == 'col' ){
                    value += 'width: var(--pixe--width--' + data.replace('/', '-') + ');';
                }else{
                    value += 'width: ' + data + ';';
                }
                break;
            
            case 'blend':
                if( data ){
                    value += 'mix-blend-mode:' + data + ';';
                }
                break;

            case 'filter':
                switch(data['filter']){
                    case 'blur':
                        if( data['filter-px'] ){
                            value += type + ': ' + data['filter'] + '(' + parseFloat(data['filter-px']) + 'px);';
                        }
                        break;
                    case 'brightness':
                    case 'contrast':
                    case 'grayscale':
                    case 'invert':
                    case 'opacity':
                    case 'saturate':
                    case 'sepia':
                        if( data['filter-percent'] ){
                            value += type + ': ' + data['filter'] + '(' + parseFloat(data['filter-percent']) + '%);';
                        }
                        break;
                    case 'hue-rotate':
                        if( data['filter-deg'] ){
                            value += type + ': ' + data['filter'] + '(' + parseFloat(data['filter-deg']) + 'deg);';
                        }
                        break;
                }
                break;

            case 'filters':
                if( data ){
                    var filter = '';
                    for( var slug in data ){
                        switch(slug){
                            case 'blur':
                                if( data[slug] ){
                                    filter += slug + '(' + parseFloat(data[slug]) + 'px) ';
                                }
                                break;
                            case 'brightness':
                            case 'contrast':
                            case 'grayscale':
                            case 'invert':
                            case 'opacity':
                            case 'saturate':
                            case 'sepia':
                                if( data[slug] ){
                                    filter += slug + '(' + parseFloat(data[slug]) + '%) ';
                                }
                                break;
                            case 'hue-rotate':
                                if( data[slug] ){
                                    filter += slug + '(' + parseFloat(data[slug]) + 'deg) ';
                                }
                                break;
                        }
                    }

                    if( filter ){
                        value += 'filter: ' + filter + ';';
                    }
                }
                break;

            case 'mask':
                if( data.shape == 'custom' ){
                    if( data.image && data.image.url ){
                        value += 'mask-image: url(\'' + data.image.url + '\');';
                        value += '-webkit-mask-image: url(\'' + data.image.url + '\');';
                    }
                }else if( data.shape != 'none' ){
                    var css = $.pixeSvgBackground(data.shape);
                    if( css ){
                        value += "mask-image: " + css + ';';
                        value += "-webkit-mask-image: " + css + ';';
                    }
                }else if( data.shape == 'none' ){
                    value += "mask-image: none;";
                    value += "-webkit-mask-image: none;";
                }
                if( data.position ){
                    if( data.position == 'custom' ){
                        var pos = (data['pos-x']? data['pos-x']: '0') + ' ' + (data['pos-y']? data['pos-y']: '0');
                        value += 'mask-position: ' + pos + ';';
                        value += '-webkit-mask-position: ' + pos + ';';
                    }else{
                        value += 'mask-position: ' + data.position.replace('-', ' ') + ';';
                        value += '-webkit-mask-position: ' + data.position.replace('-', ' ') + ';';
                    }
                }
                if( data.size ){
                    if( data.size == 'custom' && data.scale ){
                        value += 'mask-size: ' + data.scale + ';';
                        value += '-webkit-mask-size: ' + data.scale + ';';
                    }else{
                        value += 'mask-size: ' + data.size + ';';
                        value += '-webkit-mask-size: ' + data.size + ';';
                    }
                }
                if( data.repeat ){
                    value += 'mask-repeat: ' + data.repeat + ';';
                    value += '-webkit-mask-repeat: ' + data.repeat + ';';
                }
                break;
            
            case 'align-margin':
                if( data == 'left' ){
                    value += 'margin-left: 0;margin-right: auto;';
                }else if( data == 'right' ){
                    value += 'margin-right: 0;margin-left: auto;';
                }else if( data == 'center' ){
                    value += 'margin-left: auto;margin-right: auto;';
                }
                break;
            
            case 'align-content':
            case 'align-self':
            case 'align-items':
            case 'justify-content':
                if( data == 'top' || data == 'left' ){ 
                    data = 'flex-start'; 
                }else if( data == 'bottom' || data == 'right' ){
                    data = 'flex-end';
                }
                value += type + ': ' + data + ';';
                break;

            case 'background-size':
                var rawValue = '';
                if( typeof(data) == 'string' ){
                    rawValue = data;
                }else{
                    if( data.size && data.size == 'custom' ){
                        rawValue += data.scale;
                    }else if( data.size ){
                        rawValue += data.size;
                    }
                }

                if( rawValue && displayType ){
                    value = type + ': ' + rawValue + ';';
                }else{
                    value = rawValue;
                }
                break;

            case 'background-position':
            case 'object-position':
                var rawValue = '';
                if( typeof(data) == 'string' ){
                    rawValue = data;
                }else if( data.position ){
                    if( data.position == 'custom' ){
                        rawValue += (data['pos-x']? data['pos-x']: '0') + ' ' + (data['pos-y']? data['pos-y']: '0');
                    }else{
                        if( !data['pos-x'] && !data['pos-y'] ){
                            rawValue += data.position.replace('-', ' ');
                        }else{
                            var x = '50%', y = '50%';
                            if( data.position.indexOf('top') != '-1' ){ y = ''; }
                            if( data.position.indexOf('bottom') != '-1' ){ y = '100%'; }
                            if( data.position.indexOf('left') != '-1' ){ x = ''; }
                            if( data.position.indexOf('right') != '-1' ){ x = '100%'; }
                            if( data['pos-x'] ){ x = x? 'calc(' + x + ' + ' + data['pos-x'] + ')': data['pos-x']; }
                            if( data['pos-y'] ){ y = y? 'calc(' + y + ' + ' + data['pos-y'] + ')': data['pos-y']; }
                            x = x? x: '0';
                            y = y? y: '0';
                            rawValue += x + ' ' + y;
                        }
                    }
                }

                if( rawValue && displayType ){
                    value = type + ': ' + rawValue + ';';
                }else{
                    value = rawValue;
                }
                break;

            case 'custom':
                value = data;
                break;

            default: 
                value += type + ': ' + data + ';';
                break;
        }

        return value;
    }
    $.pixeSetCss = function(selector, data){
        var css = '';
        for(var type in data){
            css += $.pixeGetCss(type, data[type]);
        }
        if( !css ) return '';

        return selector + '{' + css + '}';
    }

    // deep clone object
    $.pixeClone = function(obj){
        if( obj === null || typeof(obj) !== 'object' ) return obj;
        return JSON.parse(JSON.stringify(obj));
    }

    // get uniq id
    $.pixeGetUniqueId = function(){
        var uniqueId = window.pixeEditor.data('unique-id');

        if( !uniqueId ){
            uniqueId = 0;
        }

        uniqueId++;
        window.pixeEditor.data('unique-id', uniqueId);
        return uniqueId;
    }

    // get builder area value
    $.pixeGetEditorVal = function(item, styles = []){
        item = item.filter(function(){
            if( $(this).is('.pixe-column, pixe-wrapper, .pixe-item') ){
                if( !$(this).data('settings') ){
                    return false;
                }
            }

            return true;
        });

        var settings = item.data('settings');
        var data = '';
        var childData;

        if( item.data('style') ){
            styles.push(item.data('style'));
        }

        // return array
        if( item.hasClass('pixe-editor') || item.hasClass('pixe-tab-container') ){
            data = [];
            item.children().each(function(){
                if( $(this).hasClass('pixe-preview-element') || $(this).prop("tagName") == 'STYLE' ) return; // post template preview element
                childData = $.pixeGetEditorVal($(this), styles);
                if( childData ){
                    data.push(childData);
                }
            });

        // return object
        }else{
            data = settings;

            // find child item
            if( item.hasClass('pixe-collection') ){
                data._elements = [];
                item.children('.pixe-collection-content').children('.pixe-wrapper, .pixe-column, .pixe-item').each(function(){
                    childData = $.pixeGetEditorVal($(this), styles);
                    if( childData ){
                        data._elements.push(childData);
                    }
                });
            }else if( item.hasClass('pixe-wrapper') ){
                data._elements = [];
                item.children('.pixe-wrapper-content').children('.pixe-wrapper, .pixe-column, .pixe-item').each(function(){
                    childData = $.pixeGetEditorVal($(this), styles);
                    if( childData ){
                        data._elements.push(childData);
                    }
                });
            }else if( item.hasClass('pixe-column') ){
                data._elements = [];
                item.children('.pixe-column-content').children('.pixe-wrapper, .pixe-column, .pixe-item').each(function(){
                    childData = $.pixeGetEditorVal($(this), styles);
                    if( childData ){
                        data._elements.push(childData);
                    }
                });
            }else if( item.hasClass('pixe-data-tab') || item.hasClass('pixe-data-tab-object') ){
                var tabData = {};

                // format tab data to be [{title, data, content}, {title, data, content}]
                // get tab data
                item.find('[data-tab-slug]').each(function(){
                    if( !$(this).closest('.pixe-item').is(item) ) return; // for tab inside tab case

                    var slug = $(this).attr('data-tab-slug');
                    var type = $(this).attr('data-tab-type');
                    if( !tabData[slug] ){ tabData[slug] = []; }

                    if( type == 'text' ){
                        tabData[slug].push($(this).html());
                    }else if( type == 'data' ){
                        tabData[slug].push($(this).data('value'));
                    }else if( type == 'container' ){
                        tabData[slug].push($.pixeGetEditorVal($(this), styles));
                    }
                });

                if( item.hasClass('pixe-data-tab-object') ){
                    data._tabo = tabData;

                }else{

                    // format tab data
                    var tab = [];
                    var firstKey = Object.keys(tabData)[0];
                    if( firstKey ){
                        var length = tabData[firstKey].length;
                        for(var i = 0; i < length; i++){
                            var t = {};
                            for(var s in tabData){
                                if( tabData[s][i] ){
                                    t[s] = tabData[s][i]
                                }
                            }

                            tab.push(t);
                        }
                    }
                    data._tab = tab;
                }
            }
        }

        return data;
    }

    // display confirmation box
    $.pixeConfirmationBox = function( settings ){
        
        settings = $.extend({
            title: '',
            message: '',
            icon: 'info',
            extraClass: '',
            confirmText: 'Confirm',
            cancelText: 'Cancel',
            overlay: false,
            onSuccess: function(){}
        }, settings);

        var html  = '<div class="pixe-confirmation pixe-box-sizing" style="display: none" >';
            html += '<div class="pixe-head" >';
            if( settings.icon ){
                html += $.pixeGetAdminIcon(settings.icon);
            }
            html += settings.title;
            html += '</div>'; // pixe-head
            html += '<div class="pixe-content" >';
            html += settings.message
            html += '</div>'; // pixe-content
            if( settings.confirmText || settings.cancelText ){
                html += '<div class="pixe-button-wrap" >';
                if( settings.confirmText ){
                    html += '<input class="pixe-submit" type="button" value="' + settings.confirmText + '" >';
                }
                if( settings.cancelText ){
                    html += '<input class="pixe-cancel" type="button" value="' + settings.cancelText + '" >';
                }
                html += '</div>'; // pixe-button
            }else {
                settings.extraClass += ' pixe-no-button';
            }
            html += '</div>'; // pixe-confirmation
        
        var confirmBox = $(html);
        confirmBox.appendTo($(document.body));
        confirmBox.fadeIn(150);
        
        var overlay;
        if( settings.overlay ){
            overlay = $('<div class="pixe-confimation-overlay" ></div>');
            overlay.insertBefore(confirmBox);
            overlay.fadeIn(150);
        }
        
        // close popup
        function close(){
            confirmBox.fadeOut(150, function(){ 
                $(this).remove(); 
            });
            if( overlay ){
                overlay.fadeOut(150, function(){ $(this).remove(); });
            }

            $(document).off('keydown.pixe-confirmation');
        }

        // extra class
        if( settings.extraClass ){ confirmBox.addClass(settings.extraClass); }

        // without confirmation
        if( !settings.confirmText && !settings.cancelText && !settings.customButton ){
            setTimeout(function(){
                close();
            }, 3000);

        // bind action
        }else if( !settings.customEvent ){
            confirmBox.on('click', 'input[type="button"]', function(){
                if( $(this).hasClass('pixe-submit') ){
                    settings.onSuccess(confirmBox);
                }
                close();
            });
        }

        // keyboard events
        setTimeout(function(){
            $(document).on('keydown.pixe-confirmation', function(e){
                if( e.key == 'Enter' || e.which == 13 ){
                    confirmBox.find('.pixe-submit').trigger('click');
                }else if( e.key == 'Escape' || e.which == 27 ){
                    confirmBox.find('.pixe-cancel').trigger('click');
                }
            })
        }, 50);
        
        return confirmBox;
    }

    // new name confirmation
    $.pixeConfirmationName = function(settings){
        settings = $.extend({
            title: '',
            placeholder: '',
            submitText: 'Save',
            value: ''
        }, settings);

        var html  = '<div class="pixe-confirmation pixe-confirmation-new-name pixe-box-sizing" style="display: none" >';
            html += '<div class="pixe-head" >' + settings.title + '</div>'; // pixe-head
            html += '<div class="pixe-content" >';
            html += '<div class="pixe-input" >';
            html += '<input type="text" value="' + $.pixeEscAttr(settings.value) + '" placeholder="' + $.pixeEscAttr(settings.placeholder) + '" />';
            html += '</div>'; // pixe-input
            html += '</div>'; // pixe-content
            html += '<div class="pixe-button-wrap" >';
            html += '<input class="pixe-submit" type="button" value="' + $.pixeEscAttr(settings.submitText) + '" >';
            html += '<input class="pixe-cancel" type="button" value="Cancel" >';
            html += '</div>'; // pixe-button
            html += '</div>'; // pixe-confirmation

        var confirmBox = $(html);
        confirmBox.appendTo($(document.body));
        confirmBox.fadeIn(150);

        confirmBox.on('click', '.pixe-cancel', function(){
            confirmBox.fadeOut(150, function(){
                $(this).remove();
            });
        });

        return confirmBox;
    }

    // convert string to slug
    $.pixeIsNameValid = function(str){
        return str.match(/^[a-zA-Z\d\s\-]*$/);
    }
    $.pixeToSlug = function(str, args = {}){
        var args = $.extend({
            allowEmpty: false,
            allowMultipleHyphens: false
        }, args);

        str = str.trim();
        str = str.toLowerCase();
        str = str.replace(/[^a-z0-9 _-]/g, '') // remove any non-alphanumeric characters
        str = str.replace(/\s+/g, '-') // replace spaces with hyphens

        // multiple hyphen case
        if( !args.allowMultipleHyphens ){    
            str = str.replace(/-+/g, '-'); // remove consecutive hyphens
        }

        // if empty replace it with random number
        if( str == '' && !args.allowEmpty ){
            str = 'pixe-slug-' + parseInt(Math.random() * 100000);
        }
        return str;
    }
    
    // change preset to color data for colorpicker
    $.pixeGetColorValue = function(value){
        var colorValue = value;

        if( typeof(value) == 'object' && value.type == 'preset' ){
            var preset = $.pixeColorStyle.getActivePreset();
            if( preset && preset.value && preset.value[value.name] ){
                colorValue = preset.value[value.name]
            }else{
                colorValue = '';
            }
        }else if( typeof(value) == 'object' && value.type == 'variable' ){
            if( pixeData.variablePreset && pixeData.variablePreset.color && pixeData.variablePreset.color[value.name] ){
                var variableColor = pixeData.variablePreset.color[value.name];
                colorValue = variableColor.light || variableColor.dark || '';
            }else{
                colorValue = '';
            }
        }

        return colorValue;
    }

    // return color / gradient
    $.pixeGetColor = function(color){
        if( typeof(color) == 'string' ){
            return {
                type: 'color',
                css: $.pixeRGBToHex(color)
            };
        }else if( typeof(color) == 'object' && color.type == 'preset' && color.name ){
            return {
                type: 'preset',
                css: 'var(--pixe--color--' + color.name + ')'
            };
        }else if( typeof(color) == 'object' && color.type == 'variable' && color.name ){
            return {
                type: 'variable',
                css: 'var(' + color.name + ')'
            };
        }else if( typeof(color) == 'object' && (color.type == 'gradient' || color.type == 'radial')){
            var css = '';
            if( color.type && color.type == 'radial' ){
                css += 'radial-gradient(circle';
            }else if( color.angle ){
                css += 'linear-gradient(' + color.angle + 'deg';
            }else{
                css += 'linear-gradient(90deg';
            }

            for( var percent in color ){
                if( isNaN(percent) ) continue;
                css += ', ' + color[percent] + ' ' + percent + '%';
            }
            css += ')';

            return {
                type: 'gradient',
                css: css
            };
        }else{
            return {
                type: ''
            };
        }
    }
    $.pixeGetColorCss = function(color){
        return $.pixeGetColor(color).css || '';
    }

    // get form value
    $.pixeGetVal = function(form){
        var ret = {};

        form.find('[data-slug]').each(function(){
            var value;
            if( $(this).is('input') ){
                value = $(this).val();
            }else if( $(this).hasClass('pixe-combobox') ){
                value = $(this).data('value');
            }

            if( typeof(value) == 'undefined' || value == '' ){
                return;
            }

            ret[$(this).attr('data-slug')] = value;
        });

        return ret;
    }

    // render css to style tag
    $.pixeRenderCss = function(styleTag, style, extraCss, clearCss = true){
        if( clearCss ){
            styleTag.empty();
        }

        if( style ){
            if( style.desktop ){
                styleTag.append(Object.values(style.desktop).join(" "));
            }
            if( style.tablet ){
                styleTag.append($.pixeDeviceCss(Object.values(style.tablet).join(" "), 'tablet'));
            }
            if( style.mobile ){
                styleTag.append($.pixeDeviceCss(Object.values(style.mobile).join(" "), 'mobile'));
            }
        }
        if( extraCss ){
            if( extraCss.desktop ){
                styleTag.append(extraCss.desktop);
            }
            if( extraCss.tablet ){
                styleTag.append($.pixeDeviceCss(extraCss.tablet, 'tablet'));
            }
            if( extraCss.mobile ){
                styleTag.append($.pixeDeviceCss(extraCss.mobile, 'mobile'));
            }
        }
    }

    // device
    $.pixeDeviceCss = function(css, device = 'desktop'){
        if( !css ) return '';

        if( device == 'tablet' ){
            css = '@media only screen and (max-width: ' + window.pixeTabletWidth + 'px){' + css + '}';
        }else if( device == 'mobile' ){
            css = '@media only screen and (max-width: ' + window.pixeMobileWidth + 'px){' + css + '}';
        }

        return css;
    }

    // pointer state
    $.pixePointerState = function(state, active = false){
        var html  = '<div class="pixe-pointer-state" >';
            if( state && typeof(state) == 'object' ){
                for( var s in state ){
                    var activeClass = '';
                    if( !active || active == s ){
                        activeClass = 'pixe-active';
                        active = true;
                    }
                    html += '<span class="' + activeClass + '" data-state="' + s + '" >' +  state[s] + '</span>';
                }
            }else{
                html += '<span data-state="normal" class="pixe-active" >Normal</span>';
                html += '<span data-state="hover" >Hover</span>';
                if( state == 'active' ){
                    html += '<span data-state="active" >Active</span>';
                }
            }
            
            html += '</div>';

        return html;
    } 

    // device selection
    $.pixeDeviceSelector = function(activeDevice = 'desktop', extraClass = ''){
        var html  = '<div class="pixe-device-selector ' + extraClass + '" >';
            html += '<span ' + (activeDevice == 'desktop'? 'class="pixe-active" ': '') + 'data-device="desktop" >';
            html += '<svg width="18" height="17" viewBox="0 0 18 17" fill="none"><path d="M5.75 15.25H12.0833M8.91667 12.0833V15.25M2.58333 1H15.25C16.1244 1 16.8333 1.70888 16.8333 2.58333V10.5C16.8333 11.3745 16.1244 12.0833 15.25 12.0833H2.58333C1.70888 12.0833 1 11.3745 1 10.5V2.58333C1 1.70888 1.70888 1 2.58333 1Z" stroke="var(--pixe--svg--color, white)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            html += '</span>';
            html += '<span ' + (activeDevice == 'tablet'? 'class="pixe-active" ': '') + 'data-device="tablet" >';
            html += '<svg width="12" height="15" viewBox="0 0 12 15" fill="none"><path d="M10.3125 0H1.5625C0.7 0 0 0.7 0 1.5625V13.4375C0 14.3 0.7 15 1.5625 15H10.3125C11.175 15 11.875 14.3 11.875 13.4375V1.5625C11.875 0.7 11.175 0 10.3125 0ZM5.9375 14.375C5.41875 14.375 5 13.9563 5 13.4375C5 12.9187 5.41875 12.5 5.9375 12.5C6.45625 12.5 6.875 12.9187 6.875 13.4375C6.875 13.9563 6.45625 14.375 5.9375 14.375ZM10.625 11.875H1.25V1.875H10.625V11.875Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
            html += '</span>';
            html += '<span ' + (activeDevice == 'mobile'? 'class="pixe-active" ': '') + 'data-device="mobile" >';
            html += '<svg width="10" height="15" viewBox="0 0 10 15" fill="none"><path d="M5.48958 10.8022C5.48958 11.2912 5.0932 11.6876 4.60417 11.6876C4.11513 11.6876 3.71875 11.2912 3.71875 10.8022C3.71875 10.3131 4.11513 9.91675 4.60417 9.91675C5.0932 9.91675 5.48958 10.3131 5.48958 10.8022Z" fill="var(--pixe--svg--color, #99ADBF)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M0 1.41667C0 0.634263 0.634263 0 1.41667 0H7.79166C8.57409 0 9.20833 0.634263 9.20833 1.41667V12.75C9.20833 13.5324 8.57409 14.1667 7.79166 14.1667H1.41667C0.634263 14.1667 0 13.5324 0 12.75V1.41667ZM1.41667 1.41667H7.79166V12.75H1.41667V1.41667Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
            html += '</span>';
            html += '</div>'; 

        return html;
    }

    // decide whether to display input or not
    $.pixeShowInput = function(device, pointer, settings){
        if( (device == 'tablet' || device == 'mobile') && settings['device-selector'] === false ){ return false; }
        if( (pointer == 'hover' || pointer == 'active') && settings['pointer-state'] === false ){ return false; }
        if( pointer == 'active' && settings['pointer-state'] == 'hover' ){ return false; }
        return true;
    }

    // reset value button
    $.pixeResetValue = function(resetSiblings = 0){
        var html  = '<span class="pixe-clear-value" data-tip-text="Clear Value" ';
            html += resetSiblings? 'data-reset-siblings="' + resetSiblings + '" ': '';
            html += '>';
            html += '<span class="pixe-svg-preset pixe-svg-reset" ></span>';
            html += '</span>';
        return html;
    }
    $.fn.pixeResetValue = function(){
        var container = $(this);
        var resetButton = $(this).find('.pixe-clear-value');
        var resetSiblings = resetButton.attr('data-reset-siblings');

        function setButtonClass(input){
            if( input.is('input[type="checkbox"], input[type="radio"]') ){
                if( input.prop('checked') ){
                    resetButton.addClass('pixe-active');
                }
            }else if( input.is('input, select, textarea') ){
                if( input.val() ){
                    resetButton.addClass('pixe-active');
                }
            }else{
                if( input.data('value') ){
                    resetButton.addClass('pixe-active');
                }
            }
        }

        // initial state
        container.filter('[data-slug]').each(function(){
            setButtonClass($(this));
        });
        container.find('[data-slug]').each(function(){
            setButtonClass($(this));
        });

        // on self change value
        if( container.attr('data-slug') ){
            container.on('change datachange', function(){
                resetButton.removeClass('pixe-active');
                setButtonClass($(this));
            });
        }

        // on child elements change
        container.on('change datachange', '[data-slug]', function(){
            resetButton.removeClass('pixe-active');
            setButtonClass($(this));
        });

        // on click
        resetButton.on('click', function(){
            if( !$(this).hasClass('pixe-active') ) return;
            container.filter('[data-slug]').pixeInputUpdate('', true);
            container.find('[data-slug]').pixeInputUpdate('', true);

            if( resetSiblings ){
                var siblings = container;
                for(var i = 0; i < resetSiblings; i++){
                    siblings = siblings.next();
                    siblings.filter('[data-slug]').pixeInputUpdate('', true);
                    siblings.find('[data-slug]').pixeInputUpdate('', true);
                }
            }
        });

    }
    
    // closest with style
    $.pixeHasStyle = function(item, styleName){
        if( !item.length || !item.get(0).style ) return false;
        
        if( typeof(styleName) == 'string' ){
            return item.get(0).style[styleName];
        }else{
            var hasStyle = false;
            for( var i in styleName ){
                var tempStyle = styleName[i]; 
                hasStyle = hasStyle || item.get(0).style[tempStyle];
            }

            return hasStyle;
        }
    }
    $.fn.pixeClosestWithStyle = function(selector, styleName){
        var closestElement = $(this).closest(selector);
        var hasStyle = false;
        
        while( closestElement.length && !hasStyle ){
            hasStyle = $.pixeHasStyle(closestElement, styleName);
            
            if( !hasStyle ){
                closestElement = closestElement.parent().closest(selector);
            }
        }
        
        return closestElement;
    }

    // get hover selector
    $.pixeGetHoverSelector = function(selector, item){
        if( item ){
            var hoverParent = item.closest('.pixe-hover-target');
            if( hoverParent.length ){
                selector = '[data-id="' + hoverParent.attr('data-id') + '"]:hover ' + selector.replace(':hover', '');
            }
        }

        return selector;
    }

    // format number
    $.pixeSizeFormat = function( amount = 0 ){
        if( isNaN(amount) ){
            return amount;
        }

        return amount + 'px';  
    }

    // set text style
    $.pixeGetBgImageCss = function(value){
        if( !value ) return '';

        var css = '';
        css += $.pixeGetCss('background-image', value.image);
        css += $.pixeGetCss('background-size', {
            size: value.size,
            scale: value.scale
        });
        css += $.pixeGetCss('background-position', {
            position: value.position,
            'pos-x': value['pos-x'],
            'pos-y': value['pos-y']
        });
        css += $.pixeGetCss('background-repeat', value.repeat);

        return css;
    }
    $.pixeGetTextColorCss = function(value, device = '', state = '', colorSlug = 'color'){
        if( !value ) return '';

        var css = '';
        var colorVal = value[device + colorSlug + state];
        var maskVal = value[device + 'mask' + state]

        // color & mask
        if( colorVal || maskVal ){
            
            if( maskVal && maskVal.image && maskVal.image.url ){
                css += 'background: url(\'' + maskVal.image.url + '\');';
                css += '-webkit-background-clip: text;';
                css += 'background-clip: text;';
                css += 'color: transparent;';

                if( maskVal.position ){
                    if( maskVal.position == 'custom'){
                        var pos = (maskVal['pos-x']? maskVal['pos-x']: 0) + ' ' + (maskVal['pos-y']? maskVal['pos-y']: 0);
                        css += 'background-position: ' + pos + ';';
                    }else{
                        css += 'background-position: ' + maskVal.position.replace('-', ' ') + ';';
                    }
                }
                if( maskVal.size ){
                    if( maskVal.size == 'custom' ){
                        if( maskVal.scale ){
                            css += 'background-size: ' + maskVal.scale + ';';
                        }
                    }else{
                        css += 'background-size: ' + maskVal.size + ';';
                    }
                }
                if( maskVal.repeat ){
                    css += 'background-repeat: ' + maskVal.repeat + ';';
                }
                
            }else{
                var color = $.pixeGetColor(colorVal);
                if( color.type == 'color' || color.type == 'preset' || color.type == 'variable' ){
                    css += 'color: ' + color.css + ';';
                }else{
                    css += 'background: ' + color.css + ';';
                    css += '-webkit-background-clip: text;';
                    css += 'background-clip: text;';
                    css += 'color: transparent;';
                }
            }
        }

        // shadow
        var shadowVal = value[device + 'shadow' + state];
        if( shadowVal ){
            var textShadow = (shadowVal.x? shadowVal.x: 0)  + ' ' + (shadowVal.y? shadowVal.y: 0);
            textShadow += shadowVal.blur? ' ' + shadowVal.blur: '';
            textShadow += shadowVal.color? ' ' + shadowVal.color: '';
            css += 'text-shadow: ' + textShadow + ';';
        }

        // stroke
        var strokeVal = value[device + 'stroke' + state];
        if( strokeVal && strokeVal.size ){
            var textStroke = strokeVal.size;
            textStroke += strokeVal.color? ' ' + strokeVal.color: '';
            css += '-webkit-text-stroke: ' + textStroke + ';';
        }
        
        return css;
    }
    $.pixeSetTextColor = function(item, value){

        // reset
        item.css({
            'color': '', 
            'background': '', 
            'background-position': '',
            'background-size': '',
            'background-repeat': '',
            'text-shadow': '', 
            '-webkit-text-stroke': '', 
            '-webkit-background-clip': '',
            'background-clip': '',
        });
        if( !value ) return;

        // color & mask
        if( value.color || value.mask ){
            if( value.mask && value.mask.image && value.mask.image.url ){
                item.css({
                    background: 'url(\'' + value.mask.image.url + '\')',
                    '-webkit-background-clip': 'text',
                    'background-clip': 'text',
                    'color': 'transparent'
                });

                if( value.mask.position ){
                    if( value.mask.position == 'custom'){
                        var pos = (value.mask['pos-x']? value.mask['pos-x']: 0) + ' ' + (value.mask['pos-y']? value.mask['pos-y']: 0);
                        item.css('background-position', pos);
                    }else{
                        item.css('background-position', value.mask.position.replace('-', ' '));
                    }
                }
                if( value.mask.size ){
                    if( value.mask.size == 'custom' ){
                        if( value.mask.scale ){
                            item.css('background-size', value.mask.scale);
                        }
                    }else{
                        item.css('background-size', value.mask.size);
                    }
                }
                if( value.mask.repeat ){
                    item.css('background-repeat', value.mask.repeat);
                }
                
            }else{
                var color = $.pixeGetColor(value.color);
                if( color.type == 'color' || color.type == 'preset' || color.type == 'variable' ){
                    item.css({'color': color.css});
                }else{
                    item.css({
                        background: color.css,
                        '-webkit-background-clip': 'text',
                        'background-clip': 'text',
                        'color': 'transparent'
                    });
                }
            }
        }

        // shadow
        if( value.shadow ){
            var textShadow = (value.shadow.x? value.shadow.x: 0)  + ' ' + (value.shadow.y? value.shadow.y: 0);
            textShadow += value.shadow.blur? ' ' + value.shadow.blur: '';
            textShadow += value.shadow.color? ' ' + value.shadow.color: '';
            item.css({'text-shadow': textShadow});
        }else{
            item.css({'text-shadow': ''});
        }

        // stroke
        if( value.stroke && value.stroke.size ){
            var textStroke = value.stroke.size;
            textStroke += value.stroke.color? ' ' + value.stroke.color: '';
            item.css({'-webkit-text-stroke': textStroke});
        }else{  
            item.css({'-webkit-text-stroke': ''});
        }

    }

    // color conversion
    $.pixeHSVAtoRGBA = function(hsva){
        var saturation = hsva.s / 100;
        var value = hsva.v / 100;
        var chroma = saturation * value;
        var hueBy60 = hsva.h / 60;
        var x = chroma * (1 - Math.abs(hueBy60 % 2 - 1));
        var m = value - chroma;

        chroma = chroma + m;
        x = x + m;

        var index = Math.floor(hueBy60) % 6;
        var red = [chroma, x, m, m, x, chroma][index];
        var green = [x, chroma, chroma, x, m, m][index];
        var blue = [m, m, x, chroma, chroma, x][index];

        return {
            r: Math.round(red * 255),
            g: Math.round(green * 255),
            b: Math.round(blue * 255),
            a: hsva.a 
        };
    }
    $.pixeStrToRGBA = function(str){
        var ctx = document.createElement('canvas').getContext('2d');
        var regex = /^((rgba)|rgb)[\D]+([\d.]+)[\D]+([\d.]+)[\D]+([\d.]+)[\D]*?([\d.]+|$)/i;
        var match, rgba;

        ctx.fillStyle = '#000';
        ctx.fillStyle = str;
        match = regex.exec(ctx.fillStyle);

        if( match ){
            rgba = {
                r: match[3],
                g: match[4],
                b: match[5],
                a: parseFloat(match[6]).toFixed(2)
            };
        }else{
            match = ctx.fillStyle.replace('#', '').match(/.{2}/g).map(function(h){ return parseInt(h, 16); });
            rgba = {
                r: match[0],
                g: match[1],
                b: match[2],
                a: 1 
            };
        }

        return rgba;
    }
    $.pixeRGBAToHSVA = function(rgba){
        var red = rgba.r / 255;
        var green = rgba.g / 255;
        var blue = rgba.b / 255;
        var xmax = Math.max(red, green, blue);
        var xmin = Math.min(red, green, blue);
        var chroma = xmax - xmin;
        var value = xmax;
        var hue = 0;
        var saturation = 0;

        if( chroma ){
            if( xmax === red ){ hue = (green - blue) / chroma; }
            if( xmax === green ){ hue = 2 + (blue - red) / chroma; }
            if( xmax === blue ){ hue = 4 + (red - green) / chroma; }
            if( xmax ){ saturation = chroma / xmax; }
        }

        hue = Math.floor(hue * 60);

        return {
            h: hue < 0 ? hue + 360 : hue,
            s: Math.round(saturation * 100),
            v: Math.round(value * 100),
            a: rgba.a 
        };
    }
    $.pixeRGBAToHex = function(rgba, alpha = true){
        rgba.r = parseInt(rgba.r);
        rgba.g = parseInt(rgba.g);
        rgba.b = parseInt(rgba.b);
        rgba.a = parseFloat(rgba.a);

        var R = rgba.r.toString(16);
        var G = rgba.g.toString(16);
        var B = rgba.b.toString(16);
        var A = '';
    
        if (rgba.r < 16) {
            R = '0' + R;
        }
        if (rgba.g < 16) {
            G = '0' + G;
        }
        if (rgba.b < 16) {
            B = '0' + B;
        }
        if( rgba.a < 1 && alpha ){
            var alpha = rgba.a * 255 | 0;
            A = alpha.toString(16);

            if( alpha < 16 ){
                A = '0' + A;
            }
        }
        return '#' + R + G + B + A;
    }
    $.pixeRGBToHex = function(rgb){
        const match = rgb.match(/^rgb\s*\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/);
        if(!match) return rgb; 

        return $.pixeRGBAToHex({r: match[1], g: match[2], b: match[3]}, false);
    }
    $.pixeHSVAtoHSLA = function(hsva){
        var value = hsva.v / 100;
        var lightness = value * (1 - hsva.s / 100 / 2);
        var saturation;

        if( lightness > 0 && lightness < 1 ){
            saturation = Math.round((value - lightness) / Math.min(lightness, 1 - lightness) * 100);
        }

        return {
            h: hsva.h,
            s: saturation || 0,
            l: Math.round(lightness * 100),
            a: hsva.a 
        };

    }
    $.pixeHSLToStr = function(hsla, alpha = true){
        if( hsla.a === 1 || !alpha ){
            return "hsl(" + hsla.h + ", " + hsla.s + "%, " + hsla.l + "%)";
        }else{
            return "hsla(" + hsla.h + ", " + hsla.s + "%, " + hsla.l + "%, " + hsla.a + ")";
        }
    }
    $.pixeRGBAToStr = function(rgba, alpha = true){
        if( rgba.a === 1 || !alpha ){
            return "rgb(" + rgba.r + ", " + rgba.g + ", " + rgba.b + ")";
        }else{
            return "rgba(" + rgba.r + ", " + rgba.g + ", " + rgba.b + ", " + rgba.a + ")";
        }
    }
    $.pixeContentRGBAToHex = function(str){
        return str.replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d\.]+))?\s*\)/gi, (match, r, g, b, a) => {
            const toHex = (num) => parseInt(num).toString(16).padStart(2, '0');
            const red = toHex(r);
            const green = toHex(g);
            const blue = toHex(b);

            let alpha = "";
            if (a !== undefined && a !== "") {
                alpha = Math.round(parseFloat(a) * 255).toString(16).padStart(2, '0');
            }

            return `#${red}${green}${blue}${alpha}`.toLowerCase();
        });
    };

    // get map
    $.pixeGetMap = function(settings){
        settings = $.extend({
            apikey: 'AIzaSyAeCBVOKLT3QlXFKQCDTDtOE8UaZqwY0xA',
            location: '',
            zoom: '',
            width: '600',
            height: '450'
        }, settings);
        
        // https://developers.google.com/maps/documentation/embed/embedding-map#choosing_map_modes
        var iframe = $('<iframe style="border:0" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" ></iframe>');
        iframe.attr({ width: settings.width, height: settings.height });

        var mapMode = settings['map-mode'];
        if( ['place', 'view', 'directions', 'streetview', 'search'].indexOf(mapMode) == -1 ){
            mapMode = 'place';
        }

        var src  = 'https://www.google.com/maps/embed/v1/' + mapMode + '?key=' + encodeURIComponent(settings.apikey);
        if( mapMode != 'streetview' ){
            src += parseInt(settings.zoom)? '&zoom=' + parseInt(settings.zoom): '';
        }
            
        if( mapMode == 'directions' ){
            src += settings.origin? '&origin=' + encodeURIComponent(settings.origin): '';
            src += settings.destination? '&destination=' + encodeURIComponent(settings.destination): '';
            src += (settings['map-type'] == 'satellite')? '&maptype=satellite': '';
        }else if( mapMode == 'streetview' ){
            src += settings.center? '&location=' + encodeURIComponent(settings.center): '';
            src += parseInt(settings.heading)? '&heading=' + parseInt(settings.heading): '';
            src += parseInt(settings.pitch)? '&pitch=' + parseInt(settings.pitch): '';
            src += parseInt(settings.fov)? '&fov=' + parseInt(settings.fov): '';
        }else if( mapMode == 'view'){
            src += settings.center? '&center=' + encodeURIComponent(settings.center): '';
            src += (settings['map-type'] == 'satellite')? '&maptype=satellite': '';
        }else{
            src += settings.destination? '&q=' + encodeURIComponent(settings.destination): '';
            src += (settings['map-type'] == 'satellite')? '&maptype=satellite': '';
        }

        iframe.attr('src', src);
        
        return iframe;
    }

    // get video
    $.pixeGetVideo = function(url, settings){
        settings = $.extend({
            background: 'no',
            loop: 'no',
            autoplay: 'no',
            muted: 'no',
            startTime: undefined,
            endTime: undefined,
        }, settings);

        var startTime = settings.startTime? parseInt(settings.startTime): 0;
        var endTime = settings.endTime? parseInt(settings.endTime): 0;
       
        // check if youtube
        if( url.indexOf('youtube') >= 0 || url.indexOf('youtu.be') >= 0 ){

            if( url.indexOf('youtube') >= 0 ){
                var match = url.match(/[?&]v=([^&]+)(&.+)?/);
            }else{
                var match = url.match(/youtu.be\/([^?&]+)/);
            }

            if( match && match[1] ){
                var iframe; 

                // js api
                if( startTime || endTime ){
                    var iframe = $('<div></div>');
                    iframe.attr('data-js-api', 'youtube');
                    iframe.attr('data-video-id', match[1]);
                    iframe.attr('data-end-time', endTime);
                    iframe.attr('data-start-time', startTime);
                    if( settings.background == 'yes' ){
                        iframe.attr('data-background', 1);
                    }
                    if( settings.loop == 'yes' ){
                        iframe.attr('data-loop', 1);
                    }
                    if( settings.autoplay == 'yes' ){
                        iframe.attr('data-autoplay', 1);
                    } 
                    if( settings.muted == 'yes' ){
                        iframe.attr('data-muted', 1);
                    } 

                // embed api
                }else{
                    var embedUrl = '//www.youtube.com/embed/' + match[1];
                    var embedAtts = '';
                    if( settings.background == 'yes' ){
                        embedAtts = 'autoplay=1&mute=1&controls=0&showinfo=0&rel=0&loop=1&playlist=' + match[1];
                    }else{
                        if( settings.autoplay == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'autoplay=1';
                        }
                        if( settings.loop == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'loop=1&playlist=' + match[1];
                        }
                        if( settings.muted == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'mute=1';
                        }
                    }
                    if( embedAtts.length ){
                        embedUrl += '?' + embedAtts;
                    } 
                    var iframe = $('<iframe width="560" height="315" ></iframe>');
                    iframe.attr('src', embedUrl);
                }

                var video = $('<div class="pixe-fvideo"></div>');
                video.append(iframe);
                return video;
            }else{
                return;
            }

        }else if( url.indexOf('vimeo') >= 0 ){

            // attributes
            var match = url.match(/https?:\/\/vimeo.com\/(\d+)/);
            if( match && match[1] ){
                var iframe;
                
                // js api
                if( startTime || endTime ){
                    var iframe = $('<div></div>');
                    iframe.attr('data-js-api', 'vimeo');
                    iframe.attr('data-video-id', match[1]);
                    iframe.attr('data-end-time', endTime);
                    iframe.attr('data-start-time', startTime);
                    if( settings.background == 'yes' ){
                        iframe.attr('data-background', 1);
                    }else{
                        if( settings.loop == 'yes' ){
                            iframe.attr('data-loop', 1);
                        }
                        if( settings.autoplay == 'yes' ){
                            iframe.attr('data-autoplay', 1);
                        } 
                        if( settings.muted == 'yes' ){
                            iframe.attr('data-muted', 1);
                        } 
                    }
                
                // embed api
                }else{
                    var embedUrl = '//player.vimeo.com/video/' + match[1];
                    embedUrl += '?title=0&byline=0&portrait=0';
                    if( settings.background == 'yes' ){
                        embedUrl += '&background=1';
                    }else{
                        if( settings.loop == 'yes' ){
                            embedUrl += '&loop=1';
                        }
                        if( settings.muted == 'yes' ){
                            embedUrl += '&muted=1';
                        }
                        if( settings.autoplay == 'yes' ){
                            embedUrl += '&autoplay=1';
                        }
                    }
                    iframe = $('<iframe width="560" height="315" ></iframe>');
                    iframe.attr('src', embedUrl);
                }

                var video = $('<div class="pixe-fvideo"></div>');
                video.append(iframe);
                return video;
            }else{
                return ;
            }
        }
    }
    $.pixeGetHtml5Video = function(url, settings){
        settings = $.extend({
            background: 'no',
            loop: 'no',
            autoplay: 'no',
            muted: 'no',
            startTime: undefined,
            endTime: undefined
        }, settings);

        var extension = $.pixeGetExtension(url);

        // create video 
        var video = $('<video></video>');
        var source = $('<source></source');
        source.attr('type', 'video/' + extension);
        source.attr('src', url);
        source.appendTo(video);

        // javascript attributes
        if( settings.startTime || settings.endTime ){
            video.attr('data-js-api', 'html5');

            if( settings.startTime ){
                video.attr('data-start-time', settings.startTime);
            }
            if( settings.endTime ){
                video.attr('data-end-time', settings.endTime);
            }
        }
        
        // video attributes
        if( settings.loop == 'yes' ){ 
            video.prop({ loop: true });
        }
        if( settings.background == 'yes' ){
            video.prop({
                autoplay: true,
                muted: true,
                playsInline: true
            });
        }else{
            video.prop({ controls: true });
            if( settings.muted == 'yes' ){ 
                video.prop({ muted: true });
            }
            if( settings.autoplay == 'yes' ){ 
                video.prop({ autoplay: true });
            }
        }

        return video;
    }

    // get variable name from css variable value
    $.pixeGetVariable = function(value){
        if( !value || typeof(value) != 'string' ) return false;

        var match = value.match(/^var\((--[^)]+)\)$/);
        return match? match[1]: (value.indexOf('--') == 0? value: false);
    }

    // get unit of the data
    $.pixeGetUnit = function(value){
        if( !value ) return;
        value = value.toLowerCase();

        if( $.pixeGetVariable(value) ){
            return 'variable';
        }else if( value == 'auto' || value == 'none' ){
            return value;
        }else if( value.indexOf('px') >= 0 ){
            return 'px';
        }else if( value.indexOf('%') >= 0 ){
            return '%';
        }else if( value.indexOf('rem') >= 0 ){
            return 'rem';
        }else if( value.indexOf('em') >= 0 ){
            return 'em';
        }else if( value.indexOf('vw') >= 0 ){
            return 'vw';
        }else if( value.indexOf('vh') >= 0 ){
            return 'vh';
        }else if( value.indexOf('dvh') >= 0 ){
            return 'dvh';
        }else if( value.indexOf('/') >= 0 ){
            return 'col';
        }
        return '';
    };
    $.pixeGetExtension = function(url){
        if( !url ) return '';

        return url.split(/[#?]/)[0].split('.').pop().trim();
    }
    $.pixeGetMediaType = function(url){
        if( !url ) return '';

        var extension = $.pixeGetExtension(url);
        if( extension == 'mp4' || extension == 'ogg' || extension == 'webm' ){
            return 'video';
        }
        return 'image';
    }

    // initiate pixedata variables
    $.pixeVariableInit = function(types){
        for( var i in types ){
            switch(types[i]){
                case 'editorSettings':
                    if( !pixeData.editorSettings || Array.isArray(pixeData.editorSettings) ){
                        pixeData.editorSettings = {};
                    }
                    break;
                case 'builderStatus':
                    if( !pixeData.builderStatus || Array.isArray(pixeData.builderStatus) ){
                        pixeData.builderStatus = {};
                    }
                    break;
                case 'buttonPreset':
                    if( !pixeData.buttonPreset || Array.isArray(pixeData.buttonPreset) ){
                        pixeData.buttonPreset = {};
                    }
                    break;
                case 'variablePreset':
                    if( !pixeData.variablePreset || Array.isArray(pixeData.variablePreset) ){
                        pixeData.variablePreset = {};
                    }
                    break;
                case 'typoPreset':
                    if( !pixeData.typoPreset || Array.isArray(pixeData.typoPreset) ){
                        pixeData.typoPreset = {};
                    }
                    if( !pixeData.typoPreset.googleFont || Array.isArray(pixeData.typoPreset.googleFont) ){
                        pixeData.typoPreset.googleFont = {};
                    }

                    var preset = pixeData.typoPreset;
                    if( !preset.customFont || Array.isArray(preset.customFont) ){
                        preset.customFont = {};
                    }
                    if( !preset.customFontData || Array.isArray(preset.customFontData) ){
                        preset.customFontData = {};
                    }

                    // a font added by name only has no files, older saves dropped it from customFont
                    Object.keys(preset.customFontData).forEach(function(name){
                        if( !preset.customFont[name] ) preset.customFont[name] = [];
                    });

                    // fonts saved before slug & fallback (per font, so partial data is filled in too)
                    // in memory only, pixe_custom_font_slugs() gives the front end the same slug and the next typo save stores it
                    Object.keys(preset.customFont).forEach(function(name){
                        var entry = preset.customFontData[name];
                        if( entry && entry.slug ) return;

                        preset.customFontData[name] = {
                            slug: $.pixeCustomFontSlug(name, preset.customFontData),
                            fallback: (entry && entry.fallback) || ''
                        };
                    });
                    if( !pixeData.typoPreset.preset || Array.isArray(pixeData.typoPreset.preset) ){
                        pixeData.typoPreset.preset = {};
                    }
                    if( !pixeData.typoPreset.presetOrder ){
                        pixeData.typoPreset.presetOrder = [];
                    }
                    break;
                case 'colorPreset':
                    if( !pixeData.colorPreset || Array.isArray(pixeData.colorPreset) ){
                        pixeData.colorPreset = {};
                    }
                    if( !pixeData.colorPreset['active-preset'] ){
                        pixeData.colorPreset['active-preset'] = 'default';
                    }
                    if( !pixeData.colorPreset.preset || Array.isArray(pixeData.colorPreset.preset) ){
                        pixeData.colorPreset.preset = {
                            default: { core: 1, label: 'Default Set' },
                        };
                        pixeData.colorPreset.presetOrder = ['default'];
                    }
                    break;
                case 'controlPreset':
                    if( !pixeData.controlPreset || Array.isArray(pixeData.controlPreset) ){
                        pixeData.controlPreset = {};
                    }
                    if( !pixeData.controlPreset.bullet || Array.isArray(pixeData.controlPreset.bullet) ){
                        pixeData.controlPreset.bullet = {
                            'circle': { core: 1, label: 'Circle' },
                            'small-circle': { core: 1, label: 'Small Circle' },
                            'circle-line': { core: 1, label: 'Circle Line' },
                            'cylinder': { core: 1, label: 'Cylinder' },
                            'line': { core: 1, label: 'Line' }
                        };
                        pixeData.controlPreset.bulletOrder = ['circle', 'small-circle', 'circle-line', 'cylinder', 'line'];
                    }
                    if( !pixeData.controlPreset.navigation || Array.isArray(pixeData.controlPreset.navigation) ){
                        pixeData.controlPreset.navigation = {
                            'bg-arrow': { core: 1, label: 'BG Arrow' },
                            'plain-arrow': { core: 1, label: 'Plain Arrow' }
                        };
                        pixeData.controlPreset.navigationOrder = ['bg-arrow', 'plain-arrow'];
                    }
                    if( !pixeData.controlPreset.touch || Array.isArray(pixeData.controlPreset.touch) ){
                        pixeData.controlPreset.touch = {
                            'plain-arrow': { core: 1, label: 'Plain Arrow' },
                        };
                        pixeData.controlPreset.touchOrder = ['plain-arrow'];
                    }
                    if( !pixeData.controlPreset.pagination || Array.isArray(pixeData.controlPreset.pagination) ){
                        pixeData.controlPreset.pagination = {
                            'bg-pagination': { core: 1, label: 'BG Pagination' },
                            'plain-pagination': { core: 1, label: 'Plain Pagination' },
                            'circle-pagination': { core: 1, label: 'Circle Pagination' },
                            'dotted-pagination': { core: 1, label: 'Dotted Pagination' },
                        };
                        pixeData.controlPreset.paginationOrder = ['bg-pagination', 'plain-pagination', 'circle-pagination', 'dotted-pagination'];
                    }
                    break;
            }
        }
    }

    // layout style
    $.pixeGetLayoutCss = function(layout){
        if( !layout ) return '';

        var css = '';
        var rootVal = {
            '--pixe--content--width': layout['content-width']
        };

        if( layout['page-type'] == 'boxed' ){
            var bodyBg = layout['body-background']? layout['body-background']: '#f7f7f7';
            rootVal['--pixe--body--background'] = $.pixeGetCss('background', bodyBg, false);
            rootVal['--pixe--boxed--width'] = layout['boxed-width']? layout['boxed-width']: '1280px';
            rootVal['--pixe--content--background'] = $.pixeGetCss('background', layout['boxed-background'], false);
        }else{
            rootVal['--pixe--body--background'] = $.pixeGetCss('background', layout['body-background'], false);
            rootVal['--pixe--content--background'] = $.pixeGetCss('background', layout['content-background'], false);
            rootVal['--pixe--boxed--width'] = 'initial';
        }
        css += $.pixeSetCss(':root', rootVal);
        css += $.pixeSetCss('.pixe-template-container', {
            'padding': layout['page-margin']
        });
        css += $.pixeSetCss('.pixe-template-content', {
            'overflow': layout['overflow']
        });
        if( layout['page-margin'] ){
            css += $.pixeSetCss('.pixe-fixed-footer-container', {
                'padding-left': layout['page-margin'].left,
                'padding-right': layout['page-margin'].right,
                'bottom': layout['page-margin'].bottom,
            });
        }
        return css;
    }

    // button atts
    $.pixeGetButtonCss = function(settings, device = ''){
        var color = settings.color? settings.color: {};
        var icon = settings.icon? settings.icon: {};
        var space = settings.space? settings.space: {};
        var background = settings.background? settings.background: {};
        var custom = settings.custom? settings.custom: '';
        
        // normal state
        var atts = {
            'height': space[device + 'height'],
            'padding': space[device + 'padding'],
            'margin': space[device + 'margin'],
            'background': background[device + 'color'],
            'border': background[device + 'border'],
            'shadow': background[device + 'shadow'],
            'gap': icon[device + 'gap'],
            'align-margin': settings['align'],
            'justify-content': space[device + 'alignment'],
            'custom': custom + $.pixeGetTextColorCss(settings.color, device) + $.pixeTypoStyle.getPresetCss(settings.typo, device) + $.pixeBgColorFilterCss(background, device),
        };
        if( space[device + 'width-type'] == 'full' ){
            atts['width'] = '100%';
        }else if( space[device + 'width-type'] == 'auto' ){
            atts['width'] = 'auto';
        }else if( space[device + 'width-type'] == 'min-width' && space[device + 'width'] ){
            atts['min-width'] = space[device + 'width'];
        }

        // hover state
        var hoverColor = color;
        if( color[device + 'color'] && !color[device + 'color-hover'] ){
            hoverColor = {}
            hoverColor[device + 'color-hover'] = color[device + 'color']
        }

        var hoverAtts = {
            'background': background[device + 'color-hover']? background[device + 'color-hover']: background[device + 'color'],
            'border': background[device + 'border-hover'],
            'shadow': background[device + 'shadow-hover'],
            'custom': $.pixeGetTextColorCss(color, device, '-hover')
        }

        var ret = '';
        if( settings.selector ){
            ret += $.pixeSetCss(settings.selector, atts);
        }
        if( settings.hoverSelector ){
            ret += $.pixeSetCss(settings.hoverSelector, hoverAtts);
        }

        return  ret;
    }
    $.pixeGetButtonCss2 = function(settings, device = ''){
        var button = settings.button? settings.button: {};
        var icon = button[device + 'icon-style']? button[device + 'icon-style']: {};
        var background = button[device + 'background']? button[device + 'background']: {};
        var backgroundHover = button[device + 'background-hover']? button[device + 'background-hover']: {};
        var custom = settings.custom? settings.custom: '';
        
        // normal state
        var atts = {
            'height': button[device + 'height'],
            'padding': button[device + 'padding'],
            'margin': button[device + 'margin'],
            'background': background['color'],
            'border': background['border'],
            'shadow': background['shadow'],
            'color': button[device + 'text-color'],
            'gap': icon['gap'],
            'align-margin': button[device + 'align'],
            'justify-content': button[device + 'alignment'],
            'text-align': button[device + 'text-align'],
            'custom': custom + $.pixeTypoStyle.getPresetCss(settings.typo, device),
        };
        if( button[device + 'width-type'] == 'full' ){
            atts['width'] = '100%';
        }else if( button[device + 'width-type'] == 'auto' ){
            atts['width'] = 'auto';
        }else if( button[device + 'width-type'] == 'min-width' && button[device + 'width'] ){
            atts['min-width'] = button[device + 'width'];
        }else if( settings['setWidth'] ){
            atts['width'] = button[device + 'width'];
        }

        // hover state
        var hoverAtts = {
            'color': button[device + 'text-color-hover']? button[device + 'text-color-hover']: button[device + 'text-color'],
            'background': backgroundHover['color']? backgroundHover['color']: background['color'],
            'border': backgroundHover['border'],
            'shadow': backgroundHover['shadow']
        }

        var ret = '';
        if( settings.selector ){
            ret += $.pixeSetCss(settings.selector, atts);
        }
        if( settings.hoverSelector ){
            ret += $.pixeSetCss(settings.hoverSelector, hoverAtts);
        }
        return ret;
    }

    // set button icon
    $.pixeSetButtonIcon = function(item, button, iconData){
        button.find('.pixe-icon').remove();

        if( iconData && iconData['icon'] ){
            var icon = $.pixeGetIcon(iconData['icon']);

            if( iconData.position == 'right' ){
                button.append(icon);
            }else{
                button.prepend(icon);
            }
        }

        if( item ){
            $.pixeAddIconDependency(item, [iconData['icon']]);
        }
    }

    // bg color filter
    $.pixeBgColorFilterCss = function(background, device = ''){
        if( !background ) return '';

        var ret = '';

        if( background[device + 'filter'] ){
            if( background[device + 'filter'] == 'blur' ){
                if( background[device + 'blur'] ){
                    ret += 'backdrop-filter: blur(' + background[device + 'blur'] + 'px);';
                    ret += '-webkit-backdrop-filter: blur(' + background[device + 'blur'] + 'px);';
                }
            }else if( background[device + 'filter'] == 'liquid-glass' ){
                ret += 'box-shadow: inset 1px 1px 1px 0 rgba(255, 255, 255, 0.3), inset -1px -1px 2px 0px rgba(255, 255, 255, 0.2), 0 1px 3px 0 rgba(0, 0, 0, 0.2), 0 5px 25px 0 rgba(0, 0, 0, 0.07);'
                ret += 'backdrop-filter: blur(3px);';
                ret += '-webkit-backdrop-filter: blur(3px);';
                ret += 'backdrop-filter: url(#pixe-liquid-glass-filter);';
            }else if( background[device + 'filter'] == 'none' ){
                ret += 'backdrop-filter: none';
                ret += '-webkit-backdrop-filter: none';
                ret += 'box-shadow: none';
            }
        }

        return ret;
    }

    // icon css
    $.pixeSetIconCss = function(settings, device = ''){
        var iconData = settings.icon? settings.icon: {};
        var iconSpace = iconData[device + 'spacing']? iconData[device + 'spacing']: {};
        var iconBg = iconData[device + 'bg']? iconData[device + 'bg']: {};

        var ret = '';
        if( settings.selector ){
            ret += $.pixeSetCss(settings.selector, {
                'font-size': iconData[device + 'width'],
                'color': iconData[device + 'color'],
                'transform': { y: iconData[device + 'v-offset'] },
                'padding': iconSpace['padding'],
                'margin': iconSpace['margin'],
                'background': iconBg['color'],
                'border': iconBg['border'],
                'shadow': iconBg['shadow'],
                'width': iconData[device + 'bg-width'],
                'height': iconData[device + 'bg-height'],
                'custom': settings.custom
            });

            if( !iconData[device + 'bg-width'] && !iconData[device + 'bg-height'] ){
                ret += $.pixeSetCss(settings.selector + '.pixe-type-image, ' + settings.selector + '.pixe-type-svg', {
                    'width': iconData[device + 'width'],
                    'height': settings.syncHeight && iconData[device + 'width']? iconData[device + 'width']: ''
                });
            }else{
                ret += $.pixeSetCss(settings.selector + '.pixe-type-svg svg', {
                    'width': iconData[device + 'width'],
                });
            }
            
        }
        if( settings.hoverSelector ){
            var iconHoverBg = iconData[device + 'bg-hover']? iconData[device + 'bg-hover']: {};
            ret += $.pixeSetCss(settings.hoverSelector, {
                'color': iconData[device + 'color-hover'],
                'fill': iconData[device + 'color-hover'],
                'background': iconHoverBg['color'],
                'border': iconHoverBg['border'],
                'shadow': iconHoverBg['shadow'],
            });
        }

        if( settings.activeSelector ){
            var iconActiveBg = iconData[device + 'bg-active']? iconData[device + 'bg-active']: {};
            ret += $.pixeSetCss(settings.activeSelector, {
                'color': iconData[device + 'color-active'],
                'fill': iconData[device + 'color-active'],
                'background': iconActiveBg['color'],
                'border': iconActiveBg['border'],
                'shadow': iconActiveBg['shadow'],
            });
        }
        
        return ret;
    }
    $.pixeSetInlineIconCss = function(settings, device = ''){
        settings = $.extend({
            selectorCustom: ''
        }, settings);

        var ret = '';
        var selectorStyle = {
            'text-align': settings.textAlign,
            'custom': settings.selectorCustom
        };
        var iconData = settings.icon? settings.icon: {};

        // css with icon
        if( iconData.icon ){

            // inline selector
            if( !device ){
                selectorStyle['display'] = 'flex';
                selectorStyle['align-items'] = iconData['v-align']? iconData['v-align']: 'center';
                selectorStyle['gap'] = iconData['gap']? iconData['gap']: '10px';

                if( iconData['position'] == 'right-stretch' || iconData['position'] == 'left-stretch' ){
                    selectorStyle['justify-content'] = 'space-between';
                }else{
                    selectorStyle['justify-content'] = settings.textAlign;
                }
            }else{
                selectorStyle['gap'] = iconData[device + 'gap'];

                if( iconData['position'] == 'right-stretch' || iconData['position'] == 'left-stretch' ){

                }else{
                    selectorStyle['justify-content'] = settings.textAlign;
                }
            }
            ret += $.pixeSetCss(settings.selector, selectorStyle);

            // icon selector
            var iconAtts = {
                'font-size': iconData[device + 'width'],
                'color': iconData[device + 'color'],
                'transform': { y: iconData[device + 'v-offset'] },
            };
            ret += $.pixeSetCss(settings.iconSelector, iconAtts);
            ret += $.pixeSetCss(settings.iconSelector + '.pixe-type-image, ' + settings.iconSelector + '.pixe-type-svg', {
                'width': iconData[device + 'width']
            });
            
            if( settings.iconHoverSelector ){
                ret += $.pixeSetCss(settings.iconHoverSelector, {
                    'color': iconData[device + 'color-hover'],
                    'fill': iconData[device + 'color-hover'],
                });
            }

        // inline css without icon
        }else{
            if( settings.noIconSelector ){
                ret += $.pixeSetCss(settings.noIconSelector, selectorStyle);
            }else{
                ret += $.pixeSetCss(settings.selector, selectorStyle);
            }
        }

        return ret;
    }

})(jQuery);	
