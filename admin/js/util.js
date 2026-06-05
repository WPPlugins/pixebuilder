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
        delete: {shift: true, key: 'backspace' },
        save: {ctrl: true, key: 's' }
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

    // util function
    $.pixeDebounce=function(t,u=800,i=!1){return u?function(){var n=this,e=arguments;o?clearTimeout(o):i&&t.apply(n,e),o=setTimeout(function(){i||t.apply(n,e),o=null},u)}:t;var o};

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
            if( $.pixeProActive ){
                text = pixei18n.upgrade.renewNow;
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
            button += $.pixeProUpgradeButton('', '?source' + type);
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
                html += '<div class="pixe-admin-icon pixe-icon pixe-type-svg">';
                html += '<svg width="28" height="31" viewBox="0 0 28 31" fill="none" ><path d="M2.4215 18.0037C2.15341 18.0046 1.89058 17.9294 1.66352 17.7869C1.43646 17.6444 1.2545 17.4404 1.13878 17.1985C1.02306 16.9567 0.97833 16.687 1.00979 16.4208C1.04125 16.1546 1.1476 15.9027 1.3165 15.6945L15.3415 1.24452C15.4467 1.12309 15.5901 1.04103 15.7481 1.01181C15.906 0.982594 16.0693 1.00796 16.2109 1.08374C16.3526 1.15952 16.4643 1.28121 16.5277 1.42884C16.5911 1.57647 16.6024 1.74127 16.5598 1.89619L13.8398 10.4245C13.7596 10.6392 13.7327 10.8701 13.7613 11.0974C13.79 11.3248 13.8733 11.5418 14.0043 11.7299C14.1352 11.9179 14.3098 12.0714 14.5131 12.1772C14.7164 12.2829 14.9423 12.3378 15.1715 12.337H25.0882C25.3562 12.3361 25.6191 12.4113 25.8461 12.5538C26.0732 12.6963 26.2552 12.9004 26.3709 13.1422C26.4866 13.384 26.5313 13.6537 26.4999 13.9199C26.4684 14.1862 26.3621 14.438 26.1932 14.6462L12.1682 29.0962C12.063 29.2176 11.9196 29.2997 11.7616 29.3289C11.6036 29.3581 11.4404 29.3328 11.2987 29.257C11.157 29.1812 11.0453 29.0595 10.9819 28.9119C10.9185 28.7642 10.9072 28.5994 10.9498 28.4445L13.6698 19.9162C13.75 19.7015 13.777 19.4706 13.7483 19.2433C13.7197 19.0159 13.6363 18.7989 13.5054 18.6108C13.3744 18.4228 13.1998 18.2693 12.9965 18.1635C12.7932 18.0578 12.5673 18.0029 12.3382 18.0037H2.4215Z" stroke="#0487FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                html += '</div>';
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


    // add test icon to the bottom just for preview
    $.pixeTestIcon = function(){
        var html = '<div style = "display: flex; width: 50%; margin: 0px auto; gap: 10px; flex-wrap: wrap;" >';
            html += '<div class="pixe-svg-preset pixe-svg-menu"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-align-left"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-align-center"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-align-right"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-settings"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-spaces"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-bar"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-separator"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-indicator"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-tag"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-tax"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-typo"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-link"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-color"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-image"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-icon"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-border"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-gallery"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-bullet"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-controls"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-controls-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-layout"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-layout2"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-overlay"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-edit"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-edit-s-black"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-edit-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-trash"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-trash-grey"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-trash-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-copy"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-copy-s"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-copy-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-check"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-check-w"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-x"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-sx"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-add"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-plus-blue"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-plus-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-tab-new"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-tab-settings"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-info"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-info2"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-comment"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-button"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-input"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-avatar"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-keyboard"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-code"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-counter"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-divider"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-extra-text"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-progress"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-heading"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-video"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-location"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-clock"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-support"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-left"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-right"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-button"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-share"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-list"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-insert"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-expand"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-expand-black"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-heart"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-heart.pixe-active"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-crop"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-price"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-filter"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-refresh"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-sort"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-download"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-download-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-select-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-reset"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-form"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-form2"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-star"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-file"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-scrolling"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-tune"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-star-white"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-cart"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-cart-plus"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-table"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-check-list"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-review"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-speaker"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-footer"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-crown"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-nav"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-badge"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-page"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-zoom"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-option"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-search"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-preview"></div>'; 
            html += '<div class="pixe-svg-preset pixe-svg-close"></div>'; 
        html += '</div>';

        $(document.body).append(html);
    }

    // preview text
    $.pixePreviewText = function(text, title){
        var html  = '<div class="pixe-preview-text" >';
            html += $.pixeGetAdminIcon('info-16');
            if( title ){
                html += '<div class="pixe-preview-title" >' + title + '</div>';
            }
            html += '<div class="pixe-text" >' + text + '</div>';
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
                        $.pixeConfirmationBox({
                            title: data.head,
                            message: data.message,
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
            var tipText = $('<div class="pixe-tip-text" ></div>');
            tipText.append($(this).attr('data-tip-text'));
            tipText.appendTo(document.body);

            var pos = {
                left: $(this).offset().left + ($(this).outerWidth() / 2),
                top: $(this).offset().top
            }
            tipText.css(pos).fadeIn(150);

            $(this).on('mouseleave', function(e){
                tipText.remove();
                $(this).off(e);
            });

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
    $.pixeAddDependency = function(item, type, value = true){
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
                }else{
                    familyDep = $.pixeUnion(familyDep, $.pixeTypoStyle.getPresetFamily(typos[i]));
                }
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
            title.append('<div class="pixe-close" ><svg width="14" height="14" viewBox="0 0 14 14" fill="none" ><path d="M11.7154 1.10739C12.0408 0.781957 12.5685 0.781948 12.8939 1.10739C13.2193 1.43282 13.2193 1.96046 12.8939 2.2859L8.17984 6.99999L12.8939 11.714C13.2193 12.0394 13.2193 12.5671 12.8939 12.8925C12.5685 13.2179 12.0408 13.2179 11.7154 12.8925L7.00134 8.17849L2.28734 12.8925C2.28225 12.8976 2.27712 12.9026 2.27194 12.9075C1.94546 13.2178 1.42918 13.2128 1.10883 12.8925C0.864752 12.6484 0.803727 12.2906 0.925769 11.9897C0.966444 11.8893 1.02747 11.7953 1.10883 11.714L5.82284 6.99999L1.10883 2.28594C0.783386 1.96051 0.783386 1.43286 1.10883 1.10743C1.43426 0.78199 1.9619 0.78199 2.28734 1.10743L7.00134 5.82141L11.7154 1.10739Z" fill="#383C49"/></svg></div>');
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
        if( !settings.position ){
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
            }
        }

        // if all invalid get back to bottom pos
        if( invalidPos ){
            getPosition(settings.target, 'bottom-center');
            if( popupBox.hasClass('pixe-style-settings-popup') ){
                fixOverflowPopup(true);
            }else{
                fixOverflowPopup();
            }
        }

        // set position
        popupBox.addClass('pixe-pos-' + typePos);
        popupBox.css({top: topPos, left: leftPos});
        settings.position = typePos;

        // popup pointer
        if( settings.targetPointer ){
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
            case 'upgrade':
                icon = '<svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.95327 9.6608C5.89379 9.43023 5.77361 9.21981 5.60523 9.05144C5.43686 8.88306 5.22644 8.76288 4.99587 8.7034L0.908425 7.64939C0.838689 7.6296 0.777313 7.5876 0.733609 7.52976C0.689906 7.47193 0.66626 7.40142 0.66626 7.32893C0.66626 7.25644 0.689906 7.18592 0.733609 7.12809C0.777313 7.07025 0.838689 7.02825 0.908425 7.00846L4.99587 5.95379C5.22636 5.89436 5.43672 5.77428 5.60509 5.60603C5.77346 5.43778 5.89368 5.2275 5.95327 4.99705L7.00728 0.909607C7.02687 0.839596 7.06883 0.777917 7.12675 0.73398C7.18467 0.690043 7.25538 0.66626 7.32808 0.66626C7.40078 0.66626 7.47148 0.690043 7.5294 0.73398C7.58733 0.777917 7.62928 0.839596 7.64888 0.909607L8.70222 4.99705C8.7617 5.22762 8.88188 5.43804 9.05025 5.60642C9.21863 5.77479 9.42905 5.89497 9.65962 5.95445L13.7471 7.00779C13.8174 7.02718 13.8793 7.06909 13.9235 7.1271C13.9677 7.18511 13.9916 7.25601 13.9916 7.32893C13.9916 7.40184 13.9677 7.47274 13.9235 7.53075C13.8793 7.58876 13.8174 7.63067 13.7471 7.65006L9.65962 8.7034C9.42905 8.76288 9.21863 8.88306 9.05025 9.05144C8.88188 9.21981 8.7617 9.43023 8.70222 9.6608L7.64821 13.7482C7.62862 13.8183 7.58666 13.8799 7.52874 13.9239C7.47082 13.9678 7.40011 13.9916 7.32741 13.9916C7.25471 13.9916 7.18401 13.9678 7.12608 13.9239C7.06816 13.8799 7.0262 13.8183 7.00661 13.7482L5.95327 9.6608Z" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6565 1.33325V3.99897" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.9902 2.66528H11.3245" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.99634 10.6604V11.9933" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.66318 11.3264H1.33032" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
            case 'option':
                icon = '<svg width="14" height="16" viewBox="0 0 14 16" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M9.75 7.56766C9.75 9.22448 8.40682 10.5677 6.75 10.5677C5.09314 10.5677 3.75 9.22448 3.75 7.56766C3.75 5.91077 5.09314 4.56763 6.75 4.56763C8.40682 4.56763 9.75 5.91077 9.75 7.56766ZM8.25 7.56766C8.25 8.39603 7.57845 9.06766 6.75 9.06766C5.92155 9.06766 5.25 8.39603 5.25 7.56766C5.25 6.73921 5.92155 6.06763 6.75 6.06763C7.57845 6.06763 8.25 6.73921 8.25 7.56766Z" fill="var(--pixe--svg--color, #99ADBF)"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.50045 0.201201C7.03612 -0.0670669 6.46388 -0.0670669 5.99955 0.201201L0.749587 3.23454C0.28572 3.50255 0 3.9976 0 4.53334V10.6019C0 11.1377 0.285712 11.6327 0.74958 11.9007L5.99955 14.9341C6.46388 15.2024 7.03612 15.2024 7.50045 14.9341L12.7505 11.9007C13.2143 11.6327 13.5 11.1377 13.5 10.6019V4.53334C13.5 3.9976 13.2143 3.50255 12.7505 3.23454L7.50045 0.201201ZM12 4.53334L6.75 1.5L1.5 4.53334V10.6019L6.75 13.6352L12 10.6019V4.53334Z" fill="var(--pixe--svg--color, #99ADBF)"/></svg>';
                break;
            case 'check':
                icon = '<svg width="14" height="10" viewBox="0 0 14 10" fill="none"><path d="M12.9528 1.21072C13.2303 0.93494 13.2316 0.486451 12.9559 0.20899C12.68 -0.0684714 12.2316 -0.0698312 11.9541 0.205944L4.43957 7.675L1.20756 4.46413C0.930024 4.18844 0.481536 4.18993 0.205824 4.46746C-0.0698874 4.74498 -0.0684141 5.19343 0.209111 5.46918L3.94048 9.1761C4.21676 9.45058 4.66282 9.45051 4.93904 9.17596L12.9528 1.21072Z" fill="var(--pixe--svg--color, white)"/></svg>';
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
        }

        return '<span class="' + extraClass + '" ' + data + ' >' + icon + '</span>';
    }
    $.pixeEmptyNotice = function(type){
        var icon, caption, title, description;

        switch(type){
            case 'google-font':
                icon = '<svg width="37" height="37" viewBox="0 0 37 37" fill="none" ><path d="M14.8918 24.1669C14.743 23.5901 14.4424 23.0638 14.0212 22.6426C13.6 22.2214 13.0736 21.9207 12.4968 21.7719L2.27181 19.1353C2.09736 19.0857 1.94382 18.9807 1.83449 18.836C1.72517 18.6913 1.66602 18.5149 1.66602 18.3336C1.66602 18.1522 1.72517 17.9759 1.83449 17.8312C1.94382 17.6865 2.09736 17.5814 2.27181 17.5319L12.4968 14.8936C13.0734 14.7449 13.5996 14.4445 14.0208 14.0236C14.442 13.6028 14.7427 13.0767 14.8918 12.5003L17.5285 2.27525C17.5775 2.10012 17.6824 1.94582 17.8273 1.83591C17.9722 1.726 18.1491 1.6665 18.331 1.6665C18.5128 1.6665 18.6897 1.726 18.8346 1.83591C18.9795 1.94582 19.0845 2.10012 19.1335 2.27525L21.7685 12.5003C21.9173 13.077 22.2179 13.6034 22.6391 14.0246C23.0603 14.4458 23.5867 14.7465 24.1635 14.8953L34.3885 17.5302C34.5643 17.5788 34.7194 17.6836 34.8299 17.8287C34.9404 17.9738 35.0002 18.1512 35.0002 18.3336C35.0002 18.516 34.9404 18.6933 34.8299 18.8385C34.7194 18.9836 34.5643 19.0884 34.3885 19.1369L24.1635 21.7719C23.5867 21.9207 23.0603 22.2214 22.6391 22.6426C22.2179 23.0638 21.9173 23.5901 21.7685 24.1669L19.1318 34.3919C19.0828 34.5671 18.9778 34.7213 18.8329 34.8313C18.688 34.9412 18.5112 35.0007 18.3293 35.0007C18.1474 35.0007 17.9706 34.9412 17.8257 34.8313C17.6808 34.7213 17.5758 34.5671 17.5268 34.3919L14.8918 24.1669Z" stroke="#0487FF" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'Find a Typeface';
                title = 'Search Google Fonts';
                description = 'Use the search panel below to browse font families and add them to this project.';
                break;
            case 'custom-font':
                icon = '<svg width="37" height="34" viewBox="0 0 37 34" fill="none" ><path d="M18.3281 18.3286V31.6619" stroke="#0487FF" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.99503 21.4937C3.75677 20.2286 2.82264 18.6982 2.26342 17.0186C1.7042 15.339 1.53454 13.5541 1.7673 11.7992C2.00006 10.0443 2.62912 8.3654 3.60686 6.88962C4.58459 5.41384 5.88534 4.17992 7.41059 3.28131C8.93583 2.38271 10.6456 1.84298 12.4103 1.70302C14.175 1.56307 15.9485 1.82654 17.5963 2.47349C19.2441 3.12045 20.7231 4.13391 21.9213 5.43712C23.1194 6.74033 24.0052 8.29911 24.5117 9.99539H27.495C29.1042 9.99521 30.6708 10.5126 31.9633 11.4711C33.2559 12.4297 34.2059 13.7785 34.673 15.3184C35.1401 16.8583 35.0995 18.5076 34.5572 20.0227C34.015 21.5378 32.9998 22.8383 31.6617 23.7321" stroke="#0487FF" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.6621 24.9953L18.3288 18.3286L24.9954 24.9953" stroke="#0487FF" stroke-width="3.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'start your font library';
                title = 'Add your first custom font';
                description = 'Upload a font file or create a named font entry so it appears in your design controls.';
                break;
            case 'favourite-block':
                icon = '<svg width="33" height="34" viewBox="0 0 33 34" fill="none" ><path d="M14.25 5.96004C14.8541 6.36301 15.4043 6.84554 15.8865 7.39533C15.9651 7.48169 16.0601 7.55053 16.1656 7.5976C16.2711 7.64467 16.385 7.66895 16.5 7.66895C16.615 7.66895 16.7289 7.64467 16.8344 7.5976C16.9399 7.55053 17.0349 7.48169 17.1135 7.39533C18.2257 6.11097 19.692 5.20519 21.3175 4.79855C22.9429 4.39191 24.6502 4.5037 26.2123 5.11904C27.7744 5.73437 29.1171 6.82407 30.0617 8.2431C31.0063 9.66212 31.508 11.3432 31.5 13.0625C31.5 15.9485 29.997 18.2363 28.2195 20.239M23.9505 24.5741L18.762 29.7325C18.4825 30.0625 18.1379 30.3275 17.7511 30.51C17.3642 30.6925 16.9441 30.7883 16.5184 30.7911C16.0928 30.7939 15.6715 30.7035 15.2824 30.5261C14.8934 30.3486 14.5455 30.0881 14.262 29.7618L6 21.5417C3.75 19.2292 1.5 16.6083 1.5 13.0625C1.50011 11.5751 1.8809 10.1139 2.60414 8.82559C3.32739 7.53726 4.36765 6.46713 5.6205 5.72262M1.5 1.5L31.5 32.3333" stroke="#0487FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                caption = 'Favourites';
                title = pixei18n.template.emptyFavouriteBlocksTitle;
                description = 'Hover over any block and click the heart icon to save it here. Or browse your saved items across Blocks, Websites, and Pages.';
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
        if( !pixeData.adminIconPreset[type] ) return; 
        
        var extraClass = 'pixe-icon pixe-type-svg';
        extraClass += (atts && atts['class'])? ' ' + atts['class']: '';

        return '<span class="' + extraClass + '" >' + pixeData.adminIconPreset[type] + '</span>';
    }
    $.pixeGetIcon = function(icon, atts){
        var ret = '';
        var extraClass  = (atts && atts['icon-class'])? atts['icon-class']: 'pixe-icon';
            extraClass += (atts && atts['class'])? ' ' + atts['class']: '';
        
        if( typeof(icon) == 'object' && icon.value ){
            if( icon.type == 'font-awesome' ){
                extraClass += ' pixe-type-font';
                ret += '<i class="' + icon.value +'" ></i>';
            }else if( icon.type == 'material-symbols' ){
                extraClass += ' pixe-type-font';
                ret += '<i class="material-symbols-outlined" >' + icon.value + '</i>';
            }else if( icon.value.type == 'svg' ){
                extraClass += ' pixe-type-svg';
                ret += icon.value.svg;
            }else{
                extraClass += ' pixe-type-image';
                if( icon.value.url ){
                    ret += '<img src="' + icon.value.url + '" />';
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
                if( data.spread ){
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
        var iframe = $('<iframe width="' + settings.width + '" height="' + settings.height + '" style="border:0" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" ></iframe>');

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
                var match = preg_match(/youtu.be\/([^?&]+)/);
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
                            embedAtts += (embedAtts? '&': '') + 'loop=1';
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
                        if( settings.autoplay == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'autoplay=1';
                        }
                        if( settings.loop == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'loop=1';
                        }
                        if( settings.muted == 'yes' ){
                            embedAtts += (embedAtts? '&': '') + 'muted=1';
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
                    if( !pixeData.typoPreset.customFont || Array.isArray(pixeData.typoPreset.customFont) ){
                        pixeData.typoPreset.customFont = {};
                    }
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
            'gap': icon[device + 'gap'],
            'align-margin': button['align'],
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
                'fill': iconData[device + 'color'],
                'transform': { y: iconData[device + 'v-offset'] },
                'padding': iconSpace['padding'],
                'margin': iconSpace['margin'],
                'background': iconBg['color'],
                'border': iconBg['border'],
                'shadow': iconBg['shadow'],
                'custom': settings.custom
            });
            ret += $.pixeSetCss(settings.selector + '.pixe-type-image, ' + settings.selector + '.pixe-type-svg', {
                'width': iconData[device + 'width']
            });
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
                'fill': iconData[device + 'color'],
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
