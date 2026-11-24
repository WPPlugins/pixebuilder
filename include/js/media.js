(function($){
    "use strict";

    // slider control css
    $.pixeSliderControlStyle = function(item, id, bullet, navigation, device){
        var ret = ''; 
        
        // css
        if( bullet || navigation ){
            if( bullet && bullet['enable-bullet'] == 'yes' ){
                var bulletAtts = {
                    'justify-content': bullet[device + 'bullet-alignment'],
                    'margin-left': bullet[device + 'bullet-left-margin'],
                    'margin-right': bullet[device + 'bullet-right-margin'],
                };
                // inner bullet
                if( !bullet['bullet-position'] ){
                    if( device ){
                        bulletAtts['bottom'] = bullet[device + 'bullet-bottom-margin']? bullet[device + 'bullet-bottom-margin']: '';
                    }else{
                        bulletAtts['custom'] = 'position: absolute; left: 0; right: 0;';
                        bulletAtts['bottom'] = bullet[device + 'bullet-bottom-margin']? bullet[device + 'bullet-bottom-margin']: '20px';
                    }
                    
                // outer bullet
                }else if( bullet['bullet-position'] == 'outer' ){
                    bulletAtts['margin-top'] = bullet[device + 'bullet-top-margin'];
                }
                ret += $.pixeSetCss(id + ' .pixe-bullet', bulletAtts);
            }
            
            if( navigation && navigation['enable-navigation'] == 'yes' ){
                if( !navigation['navigation-position'] || navigation['navigation-position'] == 'outer' || navigation['navigation-position'] == 'inner' ){
                    ret += $.pixeSetCss(id + ' .pixe-navigation', {'align-items': navigation[device + 'navigation-valignment']});
                    ret += $.pixeSetCss(id + ' .pixe-navigation .pixe-prev', {'margin-left': navigation[device + 'navigation-side-margin']});
                    ret += $.pixeSetCss(id + ' .pixe-navigation .pixe-next', {'margin-right': navigation[device + 'navigation-side-margin']});
                    ret += $.pixeSetCss(id + ' .pixe-navigation span', {'margin-top': navigation[device + 'navigation-vertical-offset']});
                }else if( navigation['navigation-position'] == 'top' ){
                    ret += $.pixeSetCss(id + ' .pixe-navigation', {
                        'justify-content': navigation[device + 'navigation-alignment'],
                        'gap': navigation[device + 'navigation-spaces'],
                        'max-width': navigation[device + 'navigation-max-width'],
                        'transform': {
                            'x': navigation[device + 'navigation-offset-x'],
                            'y': navigation[device + 'navigation-offset-y']
                        },
                        'custom': device? '':'position: absolute; left: 0; right: 0; top: 0; margin-left: auto; margin-right: auto;'
                    });
                }else if( navigation['navigation-position'] == 'bottom' ){
                    ret += $.pixeSetCss(id + ' .pixe-navigation', {
                        'justify-content': navigation[device + 'navigation-alignment'],
                        'gap': navigation[device + 'navigation-spaces'],
                        'max-width': navigation[device + 'navigation-max-width'],
                        'transform': {
                            'x': navigation[device + 'navigation-offset-x'],
                            'y': navigation[device + 'navigation-offset-y']
                        },
                        'custom': device? '':'position: absolute; left: 0; right: 0; bottom: 0; margin-left: auto; margin-right: auto;'
                    });
                }
            }
        }

        // add dependency
        if( !device ){
            $.pixeAddDependency(item, 'bullet', false);
            $.pixeAddDependency(item, 'navigation', false);
            if( bullet && bullet['enable-bullet'] == 'yes' && bullet['bullet-style'] ){
                $.pixeAddDependency(item, 'bullet', bullet['bullet-style']);
            }
            if( navigation && navigation['enable-navigation'] == 'yes' && navigation['navigation-style'] ){
                $.pixeAddDependency(item, 'navigation', navigation['navigation-style']);
            }
            if( navigation && navigation['enable-touch-navigation'] == 'yes' && navigation['touch-navigation-style'] ){
                $.pixeAddDependency(item, 'touch-navigation', navigation['touch-navigation-style']);
            }
        }
        
        return ret;
    }

    // image overlay
    $.pixeIsImageOverlayChanged = function(type){
        if( !type ) return true; // undo / redo restores the whole overlay object
        if( type.indexOf('enable-title') >= 0 || type.indexOf('enable-caption') >= 0 || type.indexOf('enable-description') >= 0 ||
            type.indexOf('enable-icon') >= 0 || type == 'icon-position' || type == 'image-icon' || type == 'video-icon' || type == 'link-icon' ){
            return true;
        }
        return false;
    }
    $.pixeSetImageOverlayAtts = function(item, overlay){
        var settings = item.data('settings');

        if( !overlay ){
            overlay = {};
        }
        
        if( !overlay ){
            delete settings['overlay-atts'];
        }else{
            var devices = ['', 'tablet-', 'mobile-'];
            var ret = {};

            for( var i in devices ){
                var device = devices[i];
                if( overlay[device + 'enable-title'] ){
                    ret['title'] = '1';
                }
                if( overlay[device + 'enable-caption'] ){
                    ret['caption'] = '1';
                }
                if( overlay[device + 'enable-description'] ){
                    ret['description'] = '1';
                }
                if( overlay[device + 'enable-icon'] ){
                    ret['icon'] = '1';
                }
            }

            if( Object.keys(ret).length ){
                settings['overlay-atts'] = ret;
            }else{
                delete settings['overlay-atts'];
            }
        }

        $.pixeAddIconDependency(item, [overlay['image-icon'], overlay['video-icon'], overlay['link-icon']]);
    }

    // image ratio
    $.pixeImageLayoutStyle = function(id, layout, device){
        if( !layout ) return '';

        var ret = '';
        var imgAtts = {
            'min-width': layout[device + 'min-width'],
            'width': layout[device + 'max-width']
        };
        var imgTagAtts = {};
        var linkAtts = {};

        // image alignment
        ret += $.pixeSetCss(id, {
            'justify-content': layout[device + 'alignment']
        });

        if( layout[device + 'max-width'] ){
            imgTagAtts['width'] = '100%';
        }

        // image ratio
        if( layout[device + 'image-ratio'] ){
            imgAtts['aspect-ratio'] = $.pixeGetAspectRatio(layout[device + 'image-ratio'], layout[device + 'custom-ratio']);
            
            if( !device ){
                if( !layout['max-width'] ){
                    imgAtts['width'] = '100%';
                } 
            }else if( device == 'tablet-' ){
                if( !layout['max-width'] && !layout['tablet-max-width'] ){
                    imgAtts['width'] = '100%';
                }
            }else if( device == 'mobile-' ){
                if( !layout['max-width'] && !layout['tablet-max-width'] && !layout['mobile-max-width'] ){
                    imgAtts['width'] = '100%';
                }
            }
            
            imgTagAtts['custom'] = 'position: absolute; width: 100%; height: 100%; object-fit: cover; ' + $.pixeGetCss('object-position', {
                'position': layout[device + 'position'],
                'pos-x': layout[device + 'pos-x'],
                'pos-y': layout[device + 'pos-y']
            });

            linkAtts = {'display': 'block', 'width': '100%', 'height': '100%'};
        }

        ret += $.pixeSetCss(id + ' .pixe-image', imgAtts);
        ret += $.pixeSetCss(id + ' .pixe-image img', imgTagAtts);
        ret += $.pixeSetCss(id + ' .pixe-image a', linkAtts);

        return ret;
    }

    // image position
    $.pixeSetImagePosition = function(container, value, type, target){
        if( ['image-pos-x', 'image-pos-y', 'image-position'].indexOf(type) == -1 ) return false;
        if( !target || !Number.isInteger(target.filter) || !Number.isInteger(target.index) ) return false;

        var image = container.find('[data-filter="' + target.filter + '"][data-index="' + target.index + '"] img');
        image.css('object-position', $.pixeGetCss('object-position', value[target.filter]['images'][target.index], false));

        return true;
    }

    // image overlay content
    $.pixeImageOverlayContentStyle = function(id, settings, device){
        var ret = '';
        var overlay = settings.overlay;
        var overlayAtts = settings['overlay-atts']? settings['overlay-atts']:{};

        if( overlay ){

            var delay = overlay['animation-delay']? parseFloat(overlay['animation-delay']): 0;
            var sequencedDelay = overlay['sequenced-animation']? 200: 0;

            // style
            ret += $.pixeSetCss(id + ' .pixe-image .pixe-overlay-content', {
                'align-items': overlay[device + 'align-x'],
                'text-align': overlay[device + 'align-x'],
                'justify-content': overlay[device + 'align-y'],
                'padding': overlay[device + 'padding']
            });

            if( overlayAtts['icon'] && !overlay['icon-position'] ){
                if( overlay[device + 'enable-icon'] ){
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-icon', {
                        'transition-delay': (delay? delay + 'ms': '')
                    });
                    if( sequencedDelay ){ delay += sequencedDelay; }
                }
            }
            if( overlayAtts['title'] ){
                if( overlay[device + 'enable-title'] ){
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-title', {
                        'display': 'block',
                        'margin-bottom': overlay[device + 'title-bottom-margin'],
                        'transition-delay': (delay? delay + 'ms': ''),
                        'custom': $.pixeGetTextColorCss(overlay, device, '', 'title-color')
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image:hover .pixe-title', {
                        'margin-bottom': overlay[device + 'title-bottom-margin-hover'],
                        'custom': $.pixeGetTextColorCss(overlay, device, '-hover', 'title-color')
                    });
                    if( sequencedDelay ){ delay += sequencedDelay; }
                }else{
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-title', {'display': 'none'});
                }
            }
            if( overlayAtts['caption'] ){
                if( overlay[device + 'enable-caption'] ){
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-caption', {
                        'display': 'block',
                        'margin-bottom': overlay[device + 'caption-bottom-margin'],
                        'transition-delay': (delay? delay + 'ms': ''),
                        'custom': $.pixeGetTextColorCss(overlay, device, '', 'caption-color')
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image:hover .pixe-caption', {
                        'margin-bottom': overlay['caption-bottom-margin-hover'],
                        'custom': $.pixeGetTextColorCss(overlay, device, '-hover', 'caption-color')
                    });
                    if( sequencedDelay ){ delay += sequencedDelay; }
                }else{
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-caption', {'display': 'none'});
                }
            }
            if( overlayAtts['description'] ){
                if( overlay[device + 'enable-description'] ){
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-description', {
                        'display': 'block',
                        'margin-bottom': overlay[device + 'description-bottom-margin'],
                        'transition-delay': (delay? delay + 'ms': ''),
                        'custom': $.pixeGetTextColorCss(overlay, device, '', 'description-color')
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image:hover .pixe-description', {
                        'margin-bottom': overlay[device + 'description-bottom-margin-hover'],
                        'custom': $.pixeGetTextColorCss(overlay, device, '-hover', 'description-color')
                    });
                    if( sequencedDelay ){ delay += sequencedDelay; }
                }else{
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-description', {'display': 'none'});
                }
            }
            if( overlayAtts['icon'] ){
                if( overlay[device + 'enable-icon'] ){
                    // padding is added around the icon width, not taken from it
                    var iconPadding = $.pixeGetCss('padding', overlay[device + 'icon-padding']) || $.pixeGetCss('padding', overlay[device + 'icon-padding-hover']);
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-icon', {
                        'display': 'block',
                        'color': overlay[device + 'icon-color'],
                        'fill': overlay[device + 'icon-color'],
                        'font-size': overlay[device + 'icon-width'],
                        'margin-bottom': overlay[device + 'icon-bottom-margin'],
                        'background': overlay[device + 'icon-background'],
                        'padding': overlay[device + 'icon-padding'],
                        'box-sizing': (iconPadding? 'content-box': ''),
                        'border-radius': overlay[device + 'icon-radius'],
                        'transition-delay': ((overlay['icon-position'] == 'bottom' && delay)? delay + 'ms': '')
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-icon.pixe-type-image, ' + id + ' .pixe-image .pixe-icon.pixe-type-svg', {
                        'width': overlay[device + 'icon-width'],
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image:hover .pixe-icon', {
                        'color': overlay[device + 'icon-color-hover'],
                        'fill': overlay[device + 'icon-color-hover'],
                        'font-size': overlay[device + 'icon-width-hover'],
                        'margin-bottom': overlay[device + 'icon-bottom-margin-hover'],
                        'background': overlay[device + 'icon-background-hover'],
                        'padding': overlay[device + 'icon-padding-hover'],
                        'border-radius': overlay[device + 'icon-radius-hover']
                    });
                    ret += $.pixeSetCss(id + ' .pixe-image:hover .pixe-icon.pixe-type-image, ' + id + ' .pixe-image:hover .pixe-icon.pixe-type-svg', {
                        'width': overlay[device + 'icon-width-hover'],
                    });
                    if( sequencedDelay && overlay['icon-position'] == 'bottom' ){ delay += sequencedDelay; }
                }else{
                    ret += $.pixeSetCss(id + ' .pixe-image .pixe-icon', {'custom': 'display: none;'});
                }
            }

            // animation
            if( overlay['animation'] ){
                ret += $.pixeHoverAnimationCss(overlay['animation'], {
                    selector: id + ' .pixe-image .pixe-overlay-content > *', 
                    hoverSelector: id + ' .pixe-image:hover .pixe-overlay-content > *',
                    duration: overlay['animation-duration']
                });
            }
         
        }

        return ret;
    }

    // image overlay style
    $.pixeImageOverlayStyle = function(id, style, device, selector){
        selector = $.extend({
            border: id + ' .pixe-image',
            borderHover: id + ' .pixe-image:hover'
        }, selector);

        var ret = '';

        if( style ){   

            // background
            ret += $.pixeSetCss(id + ' .pixe-image:before', {'background': style[device + 'overlay-color']});
            ret += $.pixeSetCss(id + ' .pixe-image:hover:before', {'background': style[device + 'overlay-color-hover']});

            // border & shadow
            ret += $.pixeSetCss(selector.border, {
                'border': style[device + 'border'],
                'shadow': style[device + 'shadow']
            });
            ret += $.pixeSetCss(selector.borderHover, {
                'border': style[device + 'border-hover'],
                'shadow': style[device + 'shadow-hover']
            });
            
            // filter
            ret += $.pixeSetCss(id + ' .pixe-image img', {'filter': style[device + 'filter']});
            ret += $.pixeSetCss(id + ' .pixe-image:hover img', {'filter': style[device + 'filter-hover']});
        }

        return ret;
    }
    
    // visual the image overlay typo
    $.pixeImageOverlayTypoStyle = function(container, id, overlayTypo, device){
        var ret = '';
        overlayTypo = overlayTypo? overlayTypo: {};

        // preview typo
        if( !device ){
            $.pixeTypoStyle.setPresetData(container.find('.pixe-overlay-content .pixe-title'), overlayTypo.title);
            $.pixeTypoStyle.setPresetData(container.find('.pixe-overlay-content .pixe-caption'), overlayTypo.caption);
            $.pixeTypoStyle.setPresetData(container.find('.pixe-overlay-content .pixe-description'), overlayTypo.description);
        }

        // typo custom css
        if( overlayTypo ){
            ret += $.pixeSetCss(id + ' .pixe-overlay-content .pixe-title', {'custom': $.pixeTypoStyle.getPresetCss(overlayTypo.title, device)});
            ret += $.pixeSetCss(id + ' .pixe-overlay-content .pixe-caption', {'custom': $.pixeTypoStyle.getPresetCss(overlayTypo.caption, device)});
            ret += $.pixeSetCss(id + ' .pixe-overlay-content .pixe-description', {'custom': $.pixeTypoStyle.getPresetCss(overlayTypo.description, device)});
        }

        return ret;
    }

    // individual image settings
    $.pixeEditGalleryImage = function(button, item){
        var itemHistory = new $.pixeEditHistory(item);
        var settings = item.data('settings');
        var image = button.closest('.pixe-image');
        var filter = image.data('filter');
        var index = image.data('index');
        var imageData = settings.gallery[filter]['images'][index];

        new $.pixeStyleSelector({
            obj: { '': imageData },
            slug: '',
            type: 'image-settings',
            target: button,
            targetArea: image,
            onChange: function(value, type){
                var action = 'image-' + type;
                itemHistory.onChange('gallery', action);
                image.find('img').css('object-position', $.pixeGetCss('object-position', imageData, false));
            }
        });
    }

    // filter button settings
    $.pixeGetFilterButtonSettings = function(item, callback){
        var content = $('<div class="pixe-ssettings" ></div>');
        var settings = item.data('settings');

        var html = '';
        html += $.pixeGetAdminIcon('option-filter', { class: 'pixe-action', data: 'data-action="filter" data-tip-text="Filter"' });
        html += $.pixeGetAdminIcon('option-bar', { class: 'pixe-action', data: 'data-action="bar" data-tip-text="Bar"' });
        html += $.pixeGetAdminIcon('option-spaces', { class: 'pixe-action', data: 'data-action="spaces" data-tip-text="Spacing"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="style" data-tip-text="Color"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo" data-tip-text="Typography"' });
        html += $.pixeGetAdminIcon('option-tag', { class: 'pixe-action', data: 'data-action="tag" data-tip-text="HTML Tag"' });
        html += '<div class="pixe-action" data-action="color" ><div class="pixe-color-display" ></div></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-settings" data-action="settings" ></div>';
        content.append(html);

        $.pixeSetColorDisplay(content, settings['filter-text-color']);

        content.on('click', '[data-action]', function(){
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            settings = item.data('settings');
            
            if( action == 'settings' ){
                $.pixeEditor.setEditTarget(item, ['styling', 'filter-settings']);

            }else if( action == 'tag' ){
                var inlineSlug = 'filter-tag';
                $.pixeInlinePopup({
                    target: button,
                    position: false,
                    targetAreaPos: ['bottom-center'],
                    options: 'tag',
                    values: { tag: settings[inlineSlug] },
                    onChange: function(slug, value){
                        $.pixeSetData(settings, inlineSlug, value);
                        itemHistory.onChange(inlineSlug);

                        callback(item, inlineSlug, slug);
                    }
                });
                
            }else{

                var ssType, ssSlug, ssTitle;
                if( action == 'filter' ){
                    ssType = 'filter-settings';
                    ssSlug = 'filter';
                }else if( action == 'bar' ){
                    ssType = 'filter-bar-settings';
                    ssSlug = 'filter-bar';
                }else if( action == 'spaces' ){
                    ssType = 'filter-spacing';
                    ssSlug = 'filter-spacing'
                }else if( action == 'style' ){
                    ssType = 'filter-bar-style';
                    ssSlug = 'filter-color';
                }else if( action == 'typo' ){
                    ssType = 'typography';
                    ssSlug = 'filter-typo';
                }else if( action == 'color' ){
                    ssType = 'button-text-color';
                    ssSlug = 'filter-text-color';
                }

                new $.pixeStyleSelector({
                    obj: settings,
                    slug: ssSlug,
                    title: ssTitle,
                    target: button,
                    position: false,
                    targetAreaPos: ['bottom-center'],
                    type: ssType,
                    onChange: function(value, type){
                        if( action == 'color' ){ $.pixeSetColorDisplay(content, settings['filter-text-color']); }
                        
                        itemHistory.onChange(ssSlug);
                        callback(item, ssSlug, type);
                    }
                });

            }
        });
        return content;
    }

    // featured image
    $.pixeRegisterElementRenderer('post-featured-image', pixeRenderFeaturedImage);
    function pixeRenderFeaturedImage(item, type, subtype){
        var settings = item.data('settings');
        var container = item.children('.pixe-item-content');
        var renderHtml = false; 

        // update image via ajax request
        switch(type){
            case 'item':
                renderHtml = true;

                // bind settings
                item.addClass('pixe-type-flex');
                if( !item.data('preview') ){
                    container.off().on('click', '.pixe-image', function(){
                        settings = item.data('settings');

                        new $.pixeStyleSettings({
                            target: $(this),
                            content: pixeGetFeaturedImageSettings(item)
                        });
                    });
                }
                break;

            case 'layout':
                if( subtype == 'image-size' ){
                    renderHtml = true;
                }
                break;

            case 'link':
                renderHtml = true;
                break;

        }

        // render style
        pixeSetFeaturedImageStyle(item);

        // render html
        if( renderHtml ){

            // empty container
            container.empty();

            var html = $('<div class="pixe-image" ></div>');
                html.append('<img src="' + pixeData.imgDir + 'featured-image.webp" />');
            container.append(html);

            // replace image if exists
            if( pixeData.type == 'post' && pixeData.id ){
                $.pixeItem.renderAjax(item, container, {
                    onEmpty: function(){
                        // do nothing
                    }
                });
            }
        }
    }
    function pixeGetFeaturedImageSettings(item){
        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-crop', { class: 'pixe-action', data: 'data-action="layout" data-tip-text="Image Size"' });
        html += $.pixeGetAdminIcon('option-overlay', { class: 'pixe-action', data: 'data-action="overlay" data-tip-text="Overlay"' });
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo" data-tip-text="Typography"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="color" data-tip-text="Color"' });
        html += $.pixeGetAdminIcon('option-link', { class: 'pixe-action', data: 'data-action="link" data-tip-text="Link"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action', data: 'data-tip-text="Settings"'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action', data: 'data-tip-text="Remove"'});
        content.append(html);

        // bind
        $.pixeStyleSettingsAction(item, content);
        content.on('click', '.pixe-action', function(){
            var settings = item.data('settings');
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            
            var ssType, ssSlug;
            if( action == 'layout' ){
                ssType = 'image-layout';
                ssSlug = 'layout';
            }else if( action == 'overlay' ){
                ssType = 'image-overlay';
                ssSlug = 'overlay';
            }else if( action == 'color' ){
                ssType = 'image-style';
                ssSlug = 'style';
            }else if( action == 'link' ){
                ssType = 'image-link';
                ssSlug = 'link';
            }else if( action == 'typo' ){
                ssSlug = 'overlay-typo';
                ssType = 'image-overlay-typography';
            }

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                target: button, 
                targetArea: item.children('.pixe-item-content'),
                type: ssType,
                onChange: function(value, type){
                    itemHistory.onChange(ssSlug);
                    pixeRenderFeaturedImage(item, ssSlug, type);
                }
            });
                    
        });

        return content;
    }
    function pixeSetFeaturedImageStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';

        var link = settings['link']? settings['link']: {};
        var layout = settings['layout']? settings['layout']: {};
        var overlayTypo = settings['overlay-typo']? settings['overlay-typo']: {};

        if( layout['image-ratio'] || layout['tablet-image-ratio'] || layout['mobile-image-ratio'] ){
            item.addClass('pixe-custom-ratio');
        }else{
            item.removeClass('pixe-custom-ratio');
        }

        function getCss(device = ''){
            var ret = '';

            // image layout
            ret += $.pixeImageLayoutStyle(id, settings['layout'], device);
            
            // overlay content
            ret += $.pixeImageOverlayContentStyle(id, settings, device);
            
            // overlay typo
            ret += $.pixeImageOverlayTypoStyle(item, id, overlayTypo, device);

            // style
            ret += $.pixeImageOverlayStyle(id, settings.style, device);

            return ret;
        }

        // typo dependency
        $.pixeAddTypoDependency(item, [overlayTypo.title, overlayTypo.caption, overlayTypo.description]);

        css += getCss('');
        tabletCss += getCss('tablet-');
        mobileCss += getCss('mobile-');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        $.pixeItem.renderCss(item);

        // lightbox dependency
        $.pixeAddLightboxDependency(item, link['link-to'], 'image-lb');
        $.pixeAddPopupDependency(item, link['link-to'], link['popup']);
    }

    // map
    $.pixeRegisterElementRenderer('google-map', pixeRenderGoogleMap);
    function pixeRenderGoogleMap(item, type, subtype){
        var container = item.children('.pixe-item-content');
        var settings = item.data('settings');

        function getHtml(){
            var mapData = $.extend({}, settings.map, settings.style);
            var html = $('<div class="pixe-map" ></div>');
            html.append($.pixeGetMap(mapData));
            container.empty().append(html);
        }

        switch(type){
            case 'item':
                getHtml();
                container.off().on('click', function(){
                    new $.pixeStyleSettings({
                        target: $(this),
                        content: pixeGetMapSettings(item)
                    });
                });
                break;
            
            case 'map':
                getHtml();
                break; 

            case 'style':
                if( subtype == 'height' ){
                    getHtml();
                }
                break;
        }

        var id = '[data-id="' + settings._id + '"]';
        var css = $.pixeSetCss(id + ' iframe', { filters: settings.style });

        $.pixeAddCss(item, 'item',  css);
        $.pixeItem.renderCss(item);
    }
    function pixeGetMapSettings(item){
        
        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-location', { class: 'pixe-action', data: 'data-action="map" data-tip-text="Location"' });
        html += $.pixeGetAdminIcon('option-image', { class: 'pixe-action', data: 'data-action="style" data-tip-text="Image"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action', data: 'data-tip-text="Settings"'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action', data: 'data-tip-text="Remove"'});
        content.append(html);

        // bind
        $.pixeStyleSettingsAction(item, content);
        content.on('click', '.pixe-action', function(){
            var settings = item.data('settings');
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            var ssType, ssSlug;
            var debounceRender = Pixe.debounce(function(i, j, k){
                pixeRenderGoogleMap(i, j, k);
            });

            switch(action){
                case 'map':
                    ssSlug = 'map';
                    ssType = 'google-map-settings';
                    break;
                case 'style':
                    ssSlug = 'style';
                    ssType = 'google-map-style';
                    break;
            }

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                target: button, 
                targetArea: item.children('.pixe-item-content'),
                type: ssType,
                onChange: function(value, type){
                    itemHistory.onChange(ssSlug);
                    debounceRender(item, ssSlug, type);
                }
            });
        });

        return content;
    }

    // video
    $.pixeRegisterElementRenderer('video', pixeRenderVideo);
    function pixeRenderVideo(item, type, subtype){
        var container = item.children('.pixe-item-content');
        var settings = item.data('settings');

        function getVideo(){
            var video = settings.video? settings.video: {};
            var videoAtts = {
                loop: video['loop'],
                muted: video['muted'],
                autoplay: video['autoplay'],
                startTime: video['start-time'],
                endTime: video['end-time']
            };
            var html = $('<div class="pixe-video" ></div>');

            if( !video.type ){
                if( video.url ){
                    html.append($.pixeGetVideo(video.url, videoAtts));
                }
            }else{
                if( video.upload && video.upload.url ){
                    html.append($.pixeGetHtml5Video(video.upload.url, videoAtts));
                }
            }

            if( !html.children().length ){
                html.append($.pixeGetItemPreviewArea('Please select or upload a video you want to display.', '', 'pixe-small'));
            }

            container.empty();
            
            if( html ){
                container.append(html);
                getOverlay();
            }
            
            // iframe api ( start - end time )
            Pixe.video.initMedia(html[0]);
            $.pixeAddDependency(item, 'video-js');
        }
        function getOverlay(){
            var video =  container.children('.pixe-video');
            video.children('.pixe-overlay-background').remove();
            
            var overlay = settings.overlay? settings.overlay: {};
            var image = overlay.image? overlay.image: {};
            var icon = overlay.icon? overlay.icon: {};
            var html;
            if( image.image || icon.icon ){
                html = $('<div class="pixe-overlay-background" ></div>');
                
                if( icon.icon ){
                    html.append($.pixeGetIcon(icon.icon));
                }
            }

            if( html ){
                video.append(html);
            }
        }

        switch(type){
            case 'item':
                getVideo();
                container.off().on('click', function(){
                    new $.pixeStyleSettings({
                        target: $(this),
                        content: pixeGetVideoSettings(item)
                    });
                });
                break;
            case 'video':
                getVideo();
                break;
            case 'overlay':
                getOverlay();
                break;
        }

        pixeSetVideoStyle(item);
    }
    function pixeGetVideoSettings(item){

        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-video', { class: 'pixe-action', data: 'data-action="video" data-tip-text="Video"' });
        html += $.pixeGetAdminIcon('option-image', { class: 'pixe-action', data: 'data-action="image" data-tip-text="Image"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="color" data-tip-text="Color"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action', data: 'data-tip-text="Settings"'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action', data: 'data-tip-text="Remove"'});
        content.append(html);

        // bind
        $.pixeStyleSettingsAction(item, content);
        content.on('click', '.pixe-action', function(){
            var settings = item.data('settings');
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            var debounceRender = Pixe.debounce(function(i, j, k){
                pixeRenderVideo(i, j, k);
            });
            var ssType, ssSlug;
            
            switch(action){
                case 'video':
                    ssSlug = 'video';
                    ssType = 'video-settings';
                    break;
                case 'image':
                    ssSlug = 'overlay';
                    ssType = 'video-overlay-settings';
                    break;
                case 'color':
                    ssSlug = 'background';
                    ssType = 'video-background-settings';
                    break;
            }

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                target: button, 
                targetArea: item.children('.pixe-item-content'),
                type: ssType,
                onChange: function(value, type){
                    itemHistory.onChange(ssSlug);

                    if( ssSlug == 'video' ){
                        debounceRender(item, ssSlug, type);
                    }else{
                        pixeRenderVideo(item, ssSlug, type);
                    }
                    
                }
            });
        });

        return content;
    }
    function pixeSetVideoStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';
        var background = settings.background? settings.background: {};

        function layoutCss(device = ''){
            var overlay = settings.overlay? settings.overlay: {};
            var imageOverlay = overlay[device + 'image']? overlay[device + 'image']: {};
            var iconOverlay = overlay[device + 'icon']? overlay[device + 'icon']: {};
            
            var ret = '';

            // bg style
            ret += $.pixeSetCss(id + ' .pixe-video', {
                'border': background[device + 'border'],
                'shadow': background[device + 'shadow'],
                'mask': background[device + 'mask']
            });
            ret += $.pixeSetCss(id + ' .pixe-video:hover', {
                'border': background[device + 'border-hover'],
                'shadow': background[device + 'shadow-hover'],
                'mask': background[device + 'mask-hover']
            });
            ret += $.pixeSetCss(id + ' .pixe-overlay-background', {
                'background-image': imageOverlay['image'],
                'background-position': imageOverlay,
                'background-size': imageOverlay,
                'background-repeat': imageOverlay['repeat'],
            });
            ret += $.pixeSetCss(id + ' .pixe-overlay-background .pixe-icon', {
                'width': iconOverlay['image'],
                'font-size': iconOverlay['width'],
                'color': iconOverlay['color']
            });
            ret += $.pixeSetCss(id + ' .pixe-overlay-background .pixe-icon svg', {
                'color': iconOverlay['color']
            });

            return ret;
        }

        css += layoutCss();
        tabletCss += layoutCss('tablet-');
        mobileCss += layoutCss('mobile-');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        $.pixeItem.renderCss(item);
    }

    // image
    $.pixeRegisterElementRenderer('image', pixeRenderImage);
    function pixeRenderImage(item, type, subtype){
        var container = item.children('.pixe-item-content');
        var settings = item.data('settings');
        var renderHtml = false; 

        // the settings panel sends back its own copy of the settings, which has no overlay-atts
        $.pixeSetImageOverlayAtts(item, settings['overlay']);

        switch(type){
            case 'item':
                renderHtml = true;

                item.addClass('pixe-type-flex');
                if( !item.data('preview') ){
                    container.off().on('click', '.pixe-image', function(){
                        new $.pixeStyleSettings({
                            target: $(this),
                            content: pixeGetImageSettings(item)
                        });
                    });
                }
                break;

            case 'image':
            case 'link':
                renderHtml = true;
                break;

            case 'layout':
                if( !subtype || subtype == 'image-size' ){ renderHtml = true; }
                break;
            
            case 'overlay':
                if( $.pixeIsImageOverlayChanged(subtype) ){ 
                    renderHtml = true;
                }
                break;
        }

        // render style
        pixeSetImageStyle(item);

        // render html 
        if( renderHtml ){

            // empty image
            if( !settings.image ){
                container.empty();
                container.append('<div class="pixe-image pixe-image-empty" ></div>');

            // render ajax
            }else{
                $.pixeItem.renderAjax(item, container);
            }
        }
    }
    function pixeSetImageStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';
        var link = settings['link']? settings['link']: {};
        var overlayTypo = settings['overlay-typo']? settings['overlay-typo']: {};

        function layoutCss(device = ''){
            var ret = '';

            // image spacing
            ret += $.pixeSetCss(id + ' .pixe-image', {
                'margin': settings['spacing']? settings['spacing'][device + 'margin']: ''
            });

            // image layout
            ret += $.pixeImageLayoutStyle(id, settings['layout'], device);
            
            // overlay content
            ret += $.pixeImageOverlayContentStyle(id, settings, device);
            
            // overlay typo
            ret += $.pixeImageOverlayTypoStyle(item, id, overlayTypo, device);
            
            // style
            ret += $.pixeImageOverlayStyle(id, settings.style, device);
            
            return ret;
        }

        // typo dependency
        $.pixeAddTypoDependency(item, [overlayTypo.title, overlayTypo.caption, overlayTypo.description]);

        css += layoutCss();
        tabletCss += layoutCss('tablet-');
        mobileCss += layoutCss('mobile-');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        // lightbox dependency
        $.pixeAddLightboxDependency(item, link['link-to'], 'none');
        $.pixeAddPopupDependency(item, link['link-to'], link['popup']);

        $.pixeItem.renderCss(item);
    }
    function pixeGetImageSettings(item){
        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-image', { class: 'pixe-action', data: 'data-action="image" data-tip-text="Image"' });
        html += $.pixeGetAdminIcon('option-crop', { class: 'pixe-action', data: 'data-action="layout" data-tip-text="Image Size"' });
        html += $.pixeGetAdminIcon('option-spaces', { class: 'pixe-action', data: 'data-action="spaces" data-tip-text="Spacing"' });
        html += $.pixeGetAdminIcon('option-overlay', { class: 'pixe-action', data: 'data-action="overlay" data-tip-text="Overlay"' });
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo" data-tip-text="Typography"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="color" data-tip-text="Color"' });
        html += $.pixeGetAdminIcon('option-link', { class: 'pixe-action', data: 'data-action="link" data-tip-text="Link"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action', data: 'data-tip-text="Settings"'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action', data: 'data-tip-text="Remove"'});
        content.append(html);

        // bind
        $.pixeStyleSettingsAction(item, content);
        content.on('click', '.pixe-action', function(){
            var settings = item.data('settings');
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);

            var ssType, ssSlug;
            if( action == 'image' ){
                ssType = 'image';
                ssSlug = false;
            }else if( action == 'spaces' ){
                ssType = 'margin';
                ssSlug = 'spacing';
            }else if( action == 'layout' ){
                ssType = 'single-image-layout';
                ssSlug = 'layout';
            }else if( action == 'overlay' ){
                ssType = 'image-overlay';
                ssSlug = 'overlay';
            }else if( action == 'color' ){
                ssType = 'image-style';
                ssSlug = 'style';
            }else if( action == 'link' ){
                ssType = 'image-link';
                ssSlug = 'link';
            }else if( action == 'typo' ){
                ssSlug = 'overlay-typo';
                ssType = 'image-overlay-typography';
            }

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                target: button, 
                targetArea: item.children('.pixe-item-content'),
                type: ssType,
                onChange: function(value, type){
                    if( !ssSlug ){
                        itemHistory.onChange(type);
                        pixeRenderImage(item, type);
                    }else{
                        itemHistory.onChange(ssSlug);
                        pixeRenderImage(item, ssSlug, type);
                    }
                    
                }
            });
                    
        });

        return content;
    }

    // gallery
    $.pixeRegisterElementRenderer('gallery', pixeRenderGallery);
    function pixeRenderGallery(item, type, subtype){
        var container = item.children('.pixe-item-content');
        var settings = item.data('settings');
        var renderHtml = false;

        // the settings panel sends back its own copy of the settings, which has no overlay-atts
        $.pixeSetImageOverlayAtts(item, settings['overlay']);

        switch(type){
            case 'item':
                renderHtml = true;
                if( item.data('preview') ) break; 

                container.off().on('click', function(e){
                    var target = $(e.target);
        
                    // extra settings
                    if( target.hasClass('pixe-extra-settings') ){
        
                        // filter
                        if( target.closest('.pixe-item-gallery-filter').length ){
                            var filter = target.closest('.pixe-item-gallery-filter');
                            new $.pixeStyleSettings({
                                popupPosition: 'top-center',
                                target: target,
                                content: $.pixeGetFilterButtonSettings(item, pixeRenderGallery)
                            });
        
                        // image
                        }else{
                            $.pixeEditGalleryImage(target, item);
                        }
        
                    // gallery settings
                    }else if( !target.is('[data-filter]') ){
                        var gallery = container.children('.pixe-item-gallery-images');
                        if( gallery.length ){
                            new $.pixeStyleSettings({
                                target: container,
                                targetArea: gallery,
                                content: pixeGetGallerySettings(item)
                            });
                        }
                    }
                });
                break;

            case 'gallery':
            case 'link':
            case 'filter-tag':
                renderHtml = true;
                break;

            case 'pagination':
                var notRenderGroup = ['pagination-alignment', 'pagination-top-margin'];
                if( subtype && notRenderGroup.indexOf(subtype) == -1 ){
                    renderHtml = true;
                }
                break;

            case 'layout':
                var renderGroup = ['alignment', 'image-size', 'column', 'mobile-column', 'tablet-column', 'random'];
                if( !subtype || renderGroup.indexOf(subtype) != -1 ){
                    renderHtml = true;
                }else if( ['image-height', 'tablet-image-height', 'mobile-image-height'].indexOf(subtype) != -1 ){
                    item.children('.pixe-item-content').children('.pixe-item-gallery-images').each(function(){ this.dispatchEvent(new Event('changeheight')); });
                }
                break;
  
            case 'overlay':
                if( $.pixeIsImageOverlayChanged(subtype) ){ 
                    renderHtml = true;
                }
                break;

            case 'filter': 
                if( !subtype || subtype == 'all' ){
                    renderHtml = true;
                }
                break;
        }

        // render ajax 
        if( renderHtml ){
            
            // empty gallery
            if( !settings.gallery ){
                var gallery = $('<div class="pixe-item-gallery-images pixe-grid" ></div>');
                for( var i = 0; i < 8; i++ ){
                    gallery.append('<div class="pixe-grid-item pixe-image-empty"></div>');
                }

                container.empty().append(gallery);
                pixeSetGalleryStyle(item);

            // render ajax
            }else{
                $.pixeItem.renderAjax(item, container, {
                    onUpdate: function(){
                        // filter settings
                        if( !item.data('preview') ){
                            var filter = container.children('.pixe-item-gallery-filter');
                            if( filter.length ){
                                filter.append('<div class="pixe-extra-settings" ></div>');
                            }
                        }
                        
                        // gallery style & script
                        pixeSetGalleryStyle(item);
                        pixeSetGalleryScript(item);
                    }
                });
            }
        }else{
            pixeSetGalleryStyle(item);
        }
    }
    function pixeSetGalleryScript(item){
        var settings = item.data('settings');
        
        var gallery = item.children('.pixe-item-content').children('.pixe-item-gallery-images');
        if( gallery.length ){ Pixe.initListingLayout(gallery[0], true); }

        // dependency
        $.pixeAddDependency(item, 'lightbox');
        $.pixeAddDependency(item, 'masonry', (settings.layout && settings.layout.alignment == 'masonry'));
        $.pixeAddDependency(item, 'justified', (settings.layout && settings.layout.alignment == 'justified'));

        // pagination dependency
        if( settings['pagination'] && settings['pagination']['enable-pagination'] && settings['pagination']['pagination-style'] ){
            $.pixeAddDependency(item, 'button_controls');
            $.pixeAddDependency(item, 'pagination', settings['pagination']['pagination-style']);
        }else{
            $.pixeAddDependency(item, 'button_controls', false);
            $.pixeAddDependency(item, 'pagination', false);
        }
    }
    function pixeGetGallerySettings(item){

        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-gallery', { class: 'pixe-action', data: 'data-action="gallery" data-tip-text="Gallery"' });
        html += $.pixeGetAdminIcon('option-layout', { class: 'pixe-action', data: 'data-action="layout" data-tip-text="Layout"' });
        html += $.pixeGetAdminIcon('option-controls', { class: 'pixe-action', data: 'data-action="controls" data-tip-text="Navigation &amp; Bullets"' });
        html += $.pixeGetAdminIcon('option-overlay', { class: 'pixe-action', data: 'data-action="overlay" data-tip-text="Overlay"' });
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo" data-tip-text="Typography"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="color" data-tip-text="Color"' });
        html += $.pixeGetAdminIcon('option-link', { class: 'pixe-action', data: 'data-action="link" data-tip-text="Link"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action', data: 'data-tip-text="Settings"'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action', data: 'data-tip-text="Remove"'});
        content.append(html);

        // bind
        $.pixeStyleSettingsAction(item, content);
        content.on('click', '.pixe-action', function(){
            var settings = item.data('settings');
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);

            if( action == 'gallery' ){
                new $.pixeStyleSelector({
                    obj: settings,
                    slug: 'gallery',
                    target: button, 
                    targetArea: item.children('.pixe-item-content'),
                    type: 'gallery',
                    'gallery-filter': true,
                    onChange: function(value, type, target){
                        itemHistory.onChange('gallery', type);
                        if( !$.pixeSetImagePosition(item, value, type, target) ){
                            pixeRenderGallery(item, 'gallery', type);
                        }
                    }
                });
            }else{
                var ssType, ssSlug;
                if( action == 'layout' ){
                    ssType = 'gallery-layout';
                    ssSlug = 'layout';
                }else if( action == 'controls' ){
                    ssType = 'pagination';
                    ssSlug = 'pagination';
                }else if( action == 'overlay' ){
                    ssType = 'image-overlay';
                    ssSlug = 'overlay';
                }else if( action == 'color' ){
                    ssType = 'image-style';
                    ssSlug = 'style';
                }else if( action == 'link' ){
                    ssType = 'gallery-link';
                    ssSlug = 'link';
                }else if( action == 'typo' ){
                    ssSlug = 'overlay-typo';
                    ssType = 'image-overlay-typography';
                }

                new $.pixeStyleSelector({
                    obj: settings,
                    slug: ssSlug,
                    target: button,
                    targetArea: item.children('.pixe-item-content'), 
                    type: ssType,
                    onChange: function(value, type){
                        itemHistory.onChange(ssSlug);
                        pixeRenderGallery(item, ssSlug, type);
                    }
                });
            }
        });

        return content;
    }
    function pixeSetGalleryStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';
        var gallery = item.children('.pixe-item-content').children('.pixe-item-gallery-images');
        var filter = gallery.siblings('.pixe-item-gallery-filter');
        
        var layout = settings.layout? settings.layout: {};
        var pagination = settings.pagination? settings.pagination: {};
        var overlayTypo = settings['overlay-typo']? settings['overlay-typo']: {};

        function layoutCss(device = ''){
            var ret = '';
            
            // grid
            if( !layout.alignment ){
                // column & gap
                ret += $.pixeSetCss(id, {
                    '--pixe--col': layout[device + 'column'],
                    '--pixe--gap': layout[device + 'space']
                });

                if( !device ){
                    ret += $.pixeSetCss(id + ' .pixe-image img', {'custom': 'width: 100%; height: 100%; object-fit: cover;'});
                }
                
                // ratio
                if( layout[device + 'image-ratio'] ){
                    var ratio = $.pixeGetAspectRatio(layout[device + 'image-ratio'], layout[device + 'custom-ratio']);
                    ret += $.pixeSetCss(id + ' .pixe-image', {'aspect-ratio': ratio});
                    ret += $.pixeSetCss(id + ' .pixe-image img', {'custom': 'position: absolute;'});
                }
            
            // grid raw
            }else if( layout.alignment == 'grid-raw' ){
                ret += $.pixeSetCss(id, {
                    '--pixe--col': layout[device + 'column'],
                    '--pixe--gap': layout[device + 'space']
                });
                if( !device ){
                    ret += $.pixeSetCss(id + ' .pixe-item-gallery-images', {
                        'align-items': layout['align-y']? layout['align-y']: 'flex-start'
                    });
                }
            
            // masonry
            }else if( layout.alignment == 'masonry' ){
                if( layout[device + 'column'] ){
                    gallery.attr('data-' + device + 'col', layout[device + 'column']);
                }
                ret += $.pixeSetCss(id + ' .pixe-grid', {
                    '--pixe--col': layout[device + 'column'],
                    '--pixe--gap': layout[device + 'space']
                });

            // justified
            }else if( layout.alignment == 'justified' ){
                var imageHeight = layout[device + 'image-height'];
                if( !device && !imageHeight ){
                    imageHeight = '375px';
                }

                ret += $.pixeSetCss(id, {'--pixe--gap': layout[device + 'space']});
                ret += $.pixeSetCss(id + ' .pixe-justified-row', {'height': imageHeight});
            }

            // overlay
            ret += $.pixeImageOverlayContentStyle(id, settings, device);

            // overlay typo
            ret += $.pixeImageOverlayTypoStyle(item, id, overlayTypo, device);

            // style
            ret += $.pixeImageOverlayStyle(id, settings.style, device);

            // filter style
            ret += $.pixeGetFilterButtonCss(item, filter, device);

            // pagination
            ret += $.pixeSetCss(id + ' .pixe-pagination', {
                'justify-content': pagination[device + 'pagination-alignment'],
                'margin-top': pagination[device + 'pagination-top-margin'],
            });

            return ret;
        }

        // typo dependency
        $.pixeAddTypoDependency(item, [overlayTypo.title, overlayTypo.caption, overlayTypo.description, settings['filter-typo']]);

        css += layoutCss();
        tabletCss += layoutCss('tablet-');
        mobileCss += layoutCss('mobile-');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        $.pixeItem.renderCss(item);
    }


    // scroll video
    $.pixeScrollVideoCheckCache = {};

    // read the mp4 boxes : keyframe interval, faststart, fps, duration ( never converts the file )
    $.pixeScrollVideoCheck = function(url){
        if( !url ) return Promise.resolve(undefined);
        if( $.pixeScrollVideoCheckCache[url] ) return $.pixeScrollVideoCheckCache[url];

        function getRange(start, end){
            return fetch(url, { headers: { 'Range': 'bytes=' + start + '-' + end } }).then(function(response){
                if( !response.ok ) throw new Error(response.status);
                var total = 0;
                var contentRange = response.headers.get('Content-Range');
                if( contentRange && contentRange.indexOf('/') > 0 ){
                    total = parseInt(contentRange.split('/')[1]);
                }else if( response.headers.get('Content-Length') ){
                    total = parseInt(response.headers.get('Content-Length'));
                }
                return response.arrayBuffer().then(function(buffer){
                    return { view: new DataView(buffer), offset: start, total: total };
                });
            });
        }
        function type(view, pos){
            return String.fromCharCode(view.getUint8(pos + 4), view.getUint8(pos + 5), view.getUint8(pos + 6), view.getUint8(pos + 7));
        }
        function boxSize(view, pos){
            var size = view.getUint32(pos);
            if( size == 1 ){ size = view.getUint32(pos + 8) * 4294967296 + view.getUint32(pos + 12); }
            return size;
        }
        function children(view, start, end, callback){
            var pos = start;
            while( pos + 8 <= end ){
                var size = boxSize(view, pos);
                if( size < 8 ) break;
                callback(type(view, pos), pos, Math.min(pos + size, end));
                pos += size;
            }
        }
        function parseMoov(view, start, end){
            var result;
            children(view, start + 8, end, function(name, pos, boxEnd){
                if( name != 'trak' || result ) return;

                var track = {};
                var walk = function(s, e){
                    children(view, s + 8, e, function(n, p, be){
                        switch(n){
                            case 'mdia': case 'minf': case 'stbl': walk(p, be); break;
                            case 'hdlr': track.handler = type(view, p + 12); break;
                            case 'mdhd':
                                if( view.getUint8(p + 8) == 1 ){
                                    track.timescale = view.getUint32(p + 28);
                                    track.duration = view.getUint32(p + 32) * 4294967296 + view.getUint32(p + 36);
                                }else{
                                    track.timescale = view.getUint32(p + 20);
                                    track.duration = view.getUint32(p + 24);
                                }
                                break;
                            case 'stss': track.keyframes = view.getUint32(p + 12); break;
                            case 'stsz': track.samples = view.getUint32(p + 16); break;
                        }
                    });
                };
                walk(pos, boxEnd);

                if( track.handler == 'vide' && track.timescale ){
                    var duration = track.duration / track.timescale;
                    result = {
                        duration: Math.round(duration * 1000) / 1000,
                        fps: (duration && track.samples)? Math.round(track.samples / duration * 10) / 10: 0,
                        gop: (track.samples && track.keyframes)? Math.round(track.samples / track.keyframes * 10) / 10: 1
                    };
                }
            });
            return result;
        }

        var head = 1048576;
        $.pixeScrollVideoCheckCache[url] = getRange(0, head - 1).then(function(data){
            var found, mdatFirst = false;
            children(data.view, 0, data.view.byteLength, function(name, pos, end){
                if( found ) return;
                if( name == 'mdat' && !found ){ mdatFirst = true; }
                if( name == 'moov' ){ found = { pos: pos, size: boxSize(data.view, pos) }; }
            });

            // moov inside the first chunk
            if( found && found.pos + found.size <= data.view.byteLength ){
                return $.extend(parseMoov(data.view, found.pos, found.pos + found.size) || {}, { faststart: !mdatFirst, size: data.total });
            }

            // moov after mdat ( not web optimized ) or larger than the chunk : read it from its own offset
            var pos = 0, moovPos = -1;
            var nextBox = function(){
                return getRange(pos, pos + 15).then(function(box){
                    var size = boxSize(box.view, 0);
                    var name = type(box.view, 0);
                    if( name == 'moov' ){ moovPos = pos; return size; }
                    if( size < 8 || pos + size >= box.total ) return 0;
                    pos += size;
                    return nextBox();
                });
            };
            return nextBox().then(function(size){
                if( moovPos < 0 || !size ) return { faststart: !mdatFirst, size: data.total };
                return getRange(moovPos, moovPos + size - 1).then(function(moov){
                    return $.extend(parseMoov(moov.view, 0, moov.view.byteLength) || {}, { faststart: !mdatFirst, size: data.total });
                });
            });
        }).catch(function(){
            return undefined;
        });

        return $.pixeScrollVideoCheckCache[url];
    }

    $.pixeScrollVideoUrl = function(source, prefix){
        source = source? source: {};
        var video = source[prefix + 'video'];
        if( video && video.url ) return video.url;
        return source[prefix + 'video-url']? source[prefix + 'video-url']: '';
    }

    // editor only : how a container with Scroll Motion layers ( or a Scroll background ) is shown, switch at its top right
    // - Layers ( default ) : the layers are stacked in flow with their trigger range, so each one can be clicked ( they all sit at top 0 )
    // - Live scroll : the real pinned motion plays while the editor scrolls
    // PixeBuilder Pro adds more modes ( Timeline ) : { title, order, video: a Scroll background scrubs in it, apply( wrapper, on ) }
    // and can set $.pixeScrollMotionEditorDefault
    // hasScroll = the container has a Scroll background ( null = keep the last known value )
    // Timeline is a Pro mode : shown locked here, PixeBuilder Pro replaces it with the real one
    // ( Pro scripts are enqueued after this file, on pixe_enqueue_admin_scripts )
    $.pixeScrollMotionEditorModes = {
        timeline: { title: 'Timeline', icon: 'option-clock', order: 10, locked: true },
        edit: { title: 'Layers', icon: 'option-layout', order: 20 },
        live: { title: 'Live', icon: 'play', order: 30, video: true }
    };
    $.pixeScrollMotionSettings = function(node){
        var motion = ($(node).data('settings') || {})['scroll-motion'];
        return (motion && motion.enable)? motion: null;
    };
    // every Scroll Motion node of a container, at any depth ( the container itself first ), in document order
    $.pixeScrollMotionNodes = function(wrapper){
        var nodes = [];
        if( $.pixeScrollMotionSettings(wrapper[0]) ){ nodes.push(wrapper); }
        wrapper.children('.pixe-wrapper-content').find('.pixe-column, .pixe-item').each(function(){
            if( $.pixeScrollMotionSettings(this) ){ nodes.push($(this)); }
        });
        return nodes;
    };
    // editor memory per container ( this browser only ) : mode, playhead, panel state … survive a reload, never the page data
    $.pixeScrollMotionEditorStore = function(wrapper, key, value){
        var id = (wrapper.data('settings') || {})._id;
        if( !id ) return undefined;
        var page = location.pathname + location.search.replace(/[?&](_|ver|nonce)=[^&]*/g, '');
        var all = {};
        try{ all = JSON.parse(window.localStorage.getItem('pixe-sm-editor') || '{}') || {}; }catch(e){ all = {}; }
        var slot = page + '|' + id;
        if( value === undefined ){ return all[slot]? all[slot][key]: undefined; }
        all[slot] = all[slot] || {};
        all[slot][key] = value;
        try{ window.localStorage.setItem('pixe-sm-editor', JSON.stringify(all)); }catch(e){}
        return value;
    };
    $.pixeScrollVideoEditorLayers = function(wrapper, hasScroll = null){
        if( !wrapper || !wrapper.length || !wrapper.hasClass('pixe-wrapper') ) return;
        if( hasScroll !== null ){
            wrapper.data('sv-has-scroll', !!hasScroll);
            if( !hasScroll ){ wrapper.children('.pixe-sv-bg-badge').remove(); }
        }
        hasScroll = !!wrapper.data('sv-has-scroll');

        // elements removed / moved / added ( delete, drag, undo ) : the switch and the layers follow without a settings change
        if( !wrapper.data('sm-observer') && window.MutationObserver ){
            var content = wrapper.children('.pixe-wrapper-content');
            if( content.length ){
                var timer;
                var isNode = function(node){ return node.nodeType == 1 && $(node).is('.pixe-column, .pixe-item'); };
                var observer = new MutationObserver(function(records){
                    // only elements coming / going count ( a counter rewriting its digits, inline text editing … do not )
                    var changed = records.some(function(record){
                        return Array.prototype.some.call(record.addedNodes, isNode) || Array.prototype.some.call(record.removedNodes, isNode);
                    });
                    if( !changed ) return;
                    clearTimeout(timer);
                    timer = setTimeout(function(){
                        if( wrapper[0].isConnected ){
                            $.pixeScrollVideoEditorLayers(wrapper);
                        }else{
                            observer.disconnect();
                        }
                    }, 150);
                });
                observer.observe(content[0], { childList: true, subtree: true });
                wrapper.data('sm-observer', observer);
            }
        }

        var active = hasScroll || $.pixeScrollMotionNodes(wrapper).length > 0;
        var modes = $.pixeScrollMotionEditorModes;
        var mode = wrapper.data('sm-mode');
        if( mode === undefined ){
            mode = $.pixeScrollMotionEditorStore(wrapper, 'mode');
            if( mode ){ wrapper.data('sm-mode', mode); }
        }
        if( !modes[mode] || modes[mode].locked ){
            var preferred = $.pixeScrollMotionEditorDefault;
            mode = (modes[preferred] && !modes[preferred].locked)? preferred: 'edit';
        }
        if( !active ){ mode = ''; }

        // mode switch
        var toggle = wrapper.children('.pixe-sm-mode');
        if( !active ){
            toggle.remove();
        }else if( !toggle.length ){
            toggle = $('<div class="pixe-sm-mode" ></div>').appendTo(wrapper);
            var order = Object.keys(modes).sort(function(a, b){ return (modes[a].order || 0) - (modes[b].order || 0); });
            $.each(order, function(i, slug){
                var item = $('<span></span>').attr('data-mode', slug).attr('title', modes[slug].title + (modes[slug].locked? (pixeData.proVersion? ' ( update PixeBuilder Pro )': ' ( PixeBuilder Pro )'): ''));
                if( modes[slug].icon && $.pixeGetAdminIcon ){ item.append($.pixeGetAdminIcon(modes[slug].icon)); }
                item.append($('<em></em>').text(modes[slug].title));
                if( modes[slug].locked ){
                    item.addClass('pixe-sm-locked');
                    if( $.pixeGetAdminIcon ){ item.append($('<i class="pixe-sm-lock" ></i>').html($.pixeGetAdminIcon('lock'))); }
                }
                toggle.append(item);
            });
            toggle.on('click mousedown', '[data-mode]', function(e){
                e.preventDefault();
                e.stopPropagation();
                if( e.type != 'click' ) return;
                if( $(this).hasClass('pixe-sm-locked') ){
                    // PixeBuilder Pro is there but older than the mode : update it, not buy it
                    if( pixeData.proVersion && $.pixeConfirmationBox ){
                        $.pixeConfirmationBox({
                            title: 'Update PixeBuilder Pro',
                            message: 'Timeline needs a newer PixeBuilder Pro than ' + $.pixeEscHtml(pixeData.proVersion) + '. Update it on the Plugins page, then reload the editor.',
                            confirmText: 'Go to Plugins',
                            cancelText: 'Cancel',
                            onSuccess: function(){ window.open(String(pixeData.adminUrl).replace(/admin\.php$/, 'plugins.php'), '_blank'); }
                        });
                    }else if( $.pixeProPopupNotice ){
                        $.pixeProPopupNotice('scroll-motion-timeline');
                    }
                    return;
                }
                wrapper.data('sm-mode', $(this).attr('data-mode'));
                $.pixeScrollMotionEditorStore(wrapper, 'mode', $(this).attr('data-mode'));
                $.pixeScrollVideoEditorLayers(wrapper);
            });
        }
        toggle.children().removeClass('pixe-active').filter('[data-mode="' + mode + '"]').addClass('pixe-active');
        wrapper.toggleClass('pixe-sm-live', mode == 'live');

        // Live / Timeline : the layers sit on top of each other at full size, so their empty area lets clicks through
        // to the layers under them ( their elements stay clickable ), and an invisible layer lets everything through
        var playing = (mode == 'live' || mode == 'timeline');
        wrapper.children('.pixe-wrapper-content').children('.pixe-column').each(function(){
            $(this).toggleClass('pixe-sm-pass', playing && !!$.pixeScrollMotionSettings(this));
        });
        if( mode != 'live' && mode != 'timeline' ){ wrapper.find('.pixe-sm-hidden').removeClass('pixe-sm-hidden'); }
        if( mode == 'live' ){ pixeScrollMotionLiveHidden(); }

        // Scroll background in Live ( or a Pro mode with video ) : the scrubbing video + the synced triggers of this container ( as Preview does )
        var live = hasScroll && !!mode && !!modes[mode].video;
        // ( a re-drawn background, e.g. after a Scroll option changed, lost its live copy : built again )
        var liveLost = live && !wrapper.children('.pixe-bg-style').find('.pixe-sv-live').length;
        if( hasScroll && (!!wrapper.data('sm-live-on') != live || liveLost) && !$(document.body).hasClass('pixe-preview') ){
            $.pixeScrollVideoLiveWrapper(wrapper, live);
        }
        wrapper.data('sm-live-on', live);

        // the stack goes first, so a Pro mode measures the container at its real height
        if( mode != 'edit' ){
            wrapper.removeClass('pixe-sv-editor-stack');
            wrapper.children('.pixe-wrapper-content').find('.pixe-sv-layer-wide > .pixe-column-content').removeClass('pixe-scrollbar');
            wrapper.children('.pixe-wrapper-content').find('.pixe-sv-layer, .pixe-sv-sublayer').removeClass('pixe-sv-layer pixe-sv-sublayer pixe-sv-layer-wide').removeAttr('data-sv-label');
        }
        $.each(modes, function(slug, item){
            if( item.apply ){ item.apply(wrapper, slug == mode); }
        });
        if( mode != 'edit' ) return;
        wrapper.addClass('pixe-sv-editor-stack');

        var label = function(motion){
            var range = $.pixeScrollMotionRange(wrapper, motion);
            return 'Scroll Motion · ' + range.st + '→' + range.et + '%' + (range.synced? ' · synced': '');
        };
        var refresh = function(){
            if( !wrapper.hasClass('pixe-sv-editor-stack') ) return;
            wrapper.children('.pixe-wrapper-content').children('.pixe-column, .pixe-item').each(function(){
                var column = $(this);
                var motion = $.pixeScrollMotionSettings(this);
                if( motion ){
                    column.addClass('pixe-sv-layer').attr('data-sv-label', label(motion));

                    // nested scroll motion items ( e.g. staggered cards ) : full strength, in place, clickable
                    column.find('.pixe-column, .pixe-item').each(function(){
                        var item = $(this);
                        var itemMotion = $.pixeScrollMotionSettings(this);
                        if( itemMotion ){
                            item.addClass('pixe-sv-sublayer').attr('data-sv-label', label(itemMotion));
                        }else if( item.hasClass('pixe-sv-sublayer') ){
                            item.removeClass('pixe-sv-sublayer').removeAttr('data-sv-label');
                        }
                    });

                    // a layer wider than the screen ( e.g. a horizontal reel ) scrolls sideways so every child can be reached
                    var inner = column.children('.pixe-column-content');
                    // ( the editor's own scrollbar style, .pixe-scrollbar in util.css )
                    var wide = inner.length > 0 && inner[0].scrollWidth > inner[0].clientWidth + 1;
                    column.toggleClass('pixe-sv-layer-wide', wide);
                    inner.toggleClass('pixe-scrollbar', wide);
                }else{
                    column.children('.pixe-column-content.pixe-scrollbar').removeClass('pixe-scrollbar');
                    column.removeClass('pixe-sv-layer pixe-sv-layer-wide').removeAttr('data-sv-label');
                    column.find('.pixe-sv-sublayer').removeClass('pixe-sv-sublayer').removeAttr('data-sv-label');
                }
            });
        };
        refresh();

        // columns added / edited later
        if( !wrapper.data('sv-layer-refresh') ){
            wrapper.data('sv-layer-refresh', true);
            wrapper.on('mouseenter', Pixe.debounce? Pixe.debounce(refresh, 100): refresh);
        }
    }

    // Live : layers that can't be seen at the current scroll let the clicks through ( checked on scroll, one frame at a time )
    var pixeSmLiveTick = false;
    function pixeScrollMotionLiveHidden(){
        if( pixeSmLiveTick ) return;
        pixeSmLiveTick = true;
        requestAnimationFrame(function(){
            pixeSmLiveTick = false;
            $('.pixe-wrapper.pixe-sm-live').each(function(){
                var wrapper = $(this);
                $.each($.pixeScrollMotionNodes(wrapper), function(i, node){
                    if( node.is(wrapper) ) return;
                    node.toggleClass('pixe-sm-hidden', parseFloat(getComputedStyle(node[0]).opacity) < 0.05);
                });
            });
        });
    }
    $(window).on('scroll', function(){
        if( document.querySelector('.pixe-sm-live') ){
            pixeScrollMotionLiveHidden();
            setTimeout(pixeScrollMotionLiveHidden, 400);
        }
    });

    // a container taller than the screen ( a Live scroll scene ) : its mode switch follows the screen down the container,
    // so it can be reached anywhere in it
    var pixeSmSwitchTick = false;
    function pixeScrollMotionSwitchPlace(){
        if( pixeSmSwitchTick ) return;
        pixeSmSwitchTick = true;
        requestAnimationFrame(function(){
            pixeSmSwitchTick = false;
            $('.pixe-wrapper > .pixe-sm-mode').each(function(){
                var rect = this.parentNode.getBoundingClientRect();
                // ( 6px = its place at the top, kept 46px above the container's bottom )
                var shift = (rect.top < 0)? Math.min(-rect.top, Math.max(rect.height - 46 - 6 - this.offsetHeight, 0)): 0;
                this.style.top = shift? (6 + Math.round(shift)) + 'px': '';
            });
        });
    }
    $(window).on('scroll resize', pixeScrollMotionSwitchPlace);

    // trigger range of a layer ( synced to the Scroll background timeline when it is )
    $.pixeScrollMotionRange = function(wrapper, motion){
        var settings = wrapper.data('settings') || {};
        var bg = settings['bg-media'] && settings['bg-media'].desktop;
        var synced = (bg && bg.type == 'scroll' && $.pixeScrollVideoSyncTriggers)? $.pixeScrollVideoSyncTriggers(motion, bg): null;
        var num = function(v, fallback){ v = parseFloat(v); return isNaN(v)? fallback: v; };
        var range = synced? $.extend({}, synced): { st: num(motion.st, 0), et: num(motion.et, 100) };
        if( !synced && motion.pe ){ range.pt = num(motion.pt, (range.st + range.et) / 2); }
        range.synced = !!synced;
        return range;
    };

    // wrapper background > Scroll ( bg-media.desktop.type == 'scroll' ) -------------------------

    $.pixeGetBackgroundScroll = function(className, bg, wrapper, updateMedia){
        var url = $.pixeScrollVideoUrl(bg, '');
        if( !url || updateMedia === false ) return;

        var element = $('<div class="pixe-bg pixe-bg-scroll" ></div>').addClass(className);
        var sv = $('<div class="pixe-scroll-video" data-placement="media" ></div>').appendTo(element);
        var track = $('<div class="pixe-sv-track" ></div>').appendTo(sv);
        var stage = $('<div class="pixe-sv-stage" ></div>').appendTo(track);
        stage.attr('data-sv', wrapper.data('settings')._id);
        if( bg.poster && bg.poster.url ){
            stage.append($('<img class="pixe-sv-poster" alt="" >').attr('src', bg.poster.url));
        }else{
            stage.append($('<video class="pixe-sv-poster" muted playsinline preload="metadata" ></video>').attr('src', url + '#t=0.1'));
        }
        stage.append('<div class="pixe-sv-overlay" ></div>');

        // file checks : duration ( scene height ) + fps ( badge ) + warnings
        var settings = wrapper.data('settings');
        var devices = { desktop: '', tablet: 'tablet-', mobile: 'mobile-' };
        var results = {}, requests = [];
        $.each(devices, function(device, prefix){
            var deviceUrl = $.pixeScrollVideoUrl(bg, prefix);
            if( !deviceUrl ) return;
            requests.push($.pixeScrollVideoCheck(deviceUrl).then(function(result){ results[device] = result; }));
        });
        Promise.all(requests).then(function(){
            var media = settings['bg-media'] && settings['bg-media'].desktop;
            if( !media || media.type != 'scroll' ) return;
            var changed = false;
            if( results.desktop && results.desktop.duration && media.duration != results.desktop.duration ){ media.duration = results.desktop.duration; changed = true; }
            if( results.desktop && results.desktop.fps && media.fps != results.desktop.fps ){ media.fps = results.desktop.fps; changed = true; }
            // the current file's length can't be read : drop the length of the previous file ( the badge / panel warn )
            // a library clip keeps the length from the manifest ( the CDN file can't be read across hosts without CORS )
            var libraryClip = media.library && media.library.src && media.library.src == $.pixeScrollVideoUrl(media, '');
            if( (!results.desktop || !results.desktop.duration) && (media.duration || media.fps) && !libraryClip ){
                delete media.duration;
                delete media.fps;
                changed = true;
            }
            pixeScrollVideoBgBadge(stage, media, results);
            if( changed ){
                $.pixeSetBackgroundMedia(wrapper, '', 'pos-x');
                $.pixeWrapper.renderCss(wrapper);
            }
        });

        return element;
    }

    // the same per-device poster as the front end
    function pixeScrollVideoLivePoster(bg){
        var url = function(image){ return (image && image.url)? image.url: ''; };
        var desktop = url(bg.poster), tablet = url(bg['tablet-poster']), mobile = url(bg['mobile-poster']);
        if( !desktop && !tablet && !mobile ) return null;
        var picture = $('<picture class="pixe-sv-poster" ></picture>');
        if( mobile ){ picture.append($('<source>').attr('media', '(max-width: ' + (window.pixeMobileWidth || 767) + 'px)').attr('srcset', mobile)); }
        if( tablet ){ picture.append($('<source>').attr('media', '(max-width: ' + (window.pixeTabletWidth || 999) + 'px)').attr('srcset', tablet)); }
        picture.append($('<img alt="" >').attr('src', desktop || tablet || mobile));
        return picture;
    }
    // editor Preview ( builder eye button, body.pixe-preview ) : run the real front end behaviour of every Scroll background
    // - a live copy of the stage ( same markup / config as the front end ) scrubs with the scroll, the edit copy is hidden
    // - synced Scroll Motion items get their resolved triggers as data-scroll-motion ( the runtime reads it before the settings )
    // nothing is written to the settings, Preview off removes it all
    // a container in a mode that plays the video ( Live, or a Pro mode such as Timeline ) keeps it when Preview goes off
    function pixeScrollVideoLivePreview(on){
        var modes = $.pixeScrollMotionEditorModes || {};
        $('.pixe-wrapper').each(function(){
            var wrapper = $(this);
            var mode = wrapper.data('sm-mode');
            var live = on || mode == 'live' || !!(mode && modes[mode] && modes[mode].video && !modes[mode].locked);
            $.pixeScrollVideoLiveWrapper(wrapper, live);
            wrapper.data('sm-live-on', live);
        });
    }
    $.pixeScrollVideoLiveWrapper = function(wrapper, on){
        var settings = wrapper.data('settings') || {};
        var bg = settings['bg-media'] && settings['bg-media'].desktop;
        if( !bg || bg.type != 'scroll' ) return;

        var holder = wrapper.children('.pixe-bg-style');
        holder.find('.pixe-sv-live').remove();
        var original = holder.find('.pixe-bg-scroll');
        original.show();

        if( on && original.length ){
            var config = $.extend($.pixeScrollVideoConfig(bg), { preload: 'eager' });
            if( config.src.desktop ){
                var live = $('<div class="pixe-bg pixe-bg-scroll pixe-sv-live" ></div>').attr('class', original.first().attr('class')).addClass('pixe-sv-live');
                var sv = $('<div class="pixe-scroll-video" data-placement="media" ></div>').attr('data-scroll-video', JSON.stringify(config)).appendTo(live);
                var stage = $('<div class="pixe-sv-stage" ></div>').attr('data-sv', settings._id).appendTo($('<div class="pixe-sv-track" ></div>').appendTo(sv));
                var poster = pixeScrollVideoLivePoster(bg);
                if( poster ){ stage.append(poster); }else{ original.find('.pixe-sv-poster').first().clone().appendTo(stage); }
                stage.append('<video class="pixe-sv-video" muted playsinline preload="none" disablepictureinpicture disableremoteplayback aria-hidden="true" ></video>');
                stage.append('<div class="pixe-sv-overlay" ></div>');
                original.first().before(live);
                original.hide();
                Pixe.initScrollVideo(sv[0]);
            }
        }

        // synced Scroll Motion items of this container
        wrapper.find('.pixe-column, .pixe-item').each(function(){
            var node = $(this);
            var data = node.data('settings') || {};
            var motion = data['scroll-motion'];
            if( !motion || !motion.enable || !motion.sync ) return;
            if( !node.parent().closest('.pixe-wrapper').is(wrapper) ) return;

            if( on ){
                var triggers = $.pixeScrollVideoSyncTriggers(motion, bg);
                if( !triggers ) return;
                var attr = { d: $.extend({}, motion), t: data['tablet-scroll-motion'], m: data['mobile-scroll-motion'] };
                $.each(['d', 't', 'm'], function(i, device){
                    if( !attr[device] ) return;
                    attr[device] = $.extend({}, attr[device]);
                    $.each(triggers, function(key, value){ attr[device][key] = String(value); });
                });
                if( ['text-box', 'title'].indexOf(data._element) >= 0 ){ attr.type = 'text'; }
                node.attr('data-scroll-motion', JSON.stringify(attr));
            }else{
                node.removeAttr('data-scroll-motion');
            }
            if( this.pixeScrollMotion && Pixe.ScrollMotion ){
                new Pixe.ScrollMotion(this, this.pixeScrollMotion.editor);
            }
        });
    }
    if( $.pixeEditor && $.pixeEditor.addPreviewCallback ){ $.pixeEditor.addPreviewCallback(pixeScrollVideoLivePreview); }

    // scene height = 100vh + timeline length ( always wins over the wrapper's own height option )
    $.pixeGetBackgroundScrollCss = function(id, bg, device = ''){
        var ret = '';
        var overlay = id + ' > .pixe-bg-style .pixe-sv-overlay';

        var lengths = $.pixeScrollVideoLengths(bg, bg.duration);

        // tablet / mobile : overlay + scene length ( % of the desktop scroll length, the timeline keeps its proportions )
        if( device ){
            ret += $.pixeSetCss(overlay, { 'background': bg[device + 'overlay-color'] });
            var scale = parseFloat(bg[device + 'length']);
            if( lengths.pin && scale > 0 ){
                ret += 'html ' + id + '.pixe-wrapper{ min-height: ' + Math.round(100 + lengths.total * scale) + 'vh; }';
            }
            return ret;
        }
        ret += $.pixeSetCss(overlay, { 'background': bg['overlay-color'] });
        if( lengths.pin ){
            ret += 'html ' + id + '.pixe-wrapper{ min-height: ' + lengths.pin + 'vh; height: auto; }';
        }
        if( bg['pos-x'] || bg['pos-y'] ){
            ret += $.pixeSetCss(id + ' > .pixe-bg-style .pixe-sv-stage .pixe-sv-video, ' + id + ' > .pixe-bg-style .pixe-sv-stage .pixe-sv-poster', {
                'object-position': (bg['pos-x']? bg['pos-x']: '50%') + ' ' + (bg['pos-y']? bg['pos-y']: '50%')
            });
        }
        return ret;
    }

    // a device that overrides the Scroll background : back to the wrapper's own min height ( or none )
    $.pixeGetBackgroundScrollResetCss = function(id, settings, device){
        var own = '0px';
        if( (settings[device + 'height'] || settings['height']) == 'min-height' ){
            own = settings[device + 'min-height'] || settings['min-height'] || '0px';
        }
        return 'html ' + id + '.pixe-wrapper{ min-height: ' + own + '; }';
    }

    function pixeScrollVideoBgBadge(stage, bg, check){
        var speed = Pixe.scrollVideoSpeed(bg.speed, bg['speed-custom']);
        var lengths = $.pixeScrollVideoLengths(bg, bg.duration);
        var fps = parseFloat(bg.fps) || 0;
        // frames per screen of scrolling : the slowest play row decides ( more screens per second = fewer frames per screen )
        var slowest = speed;
        $.each(bg.timeline || [], function(i, row){
            if( row.type != 'hold' && row.speed ){ slowest = Math.max(slowest, Pixe.scrollVideoSpeed(row.speed, bg['speed-custom'])); }
        });
        var perScreen = fps? Math.round(fps / slowest): 0;
        var perScreenMax = fps? Math.round(fps / speed): 0;
        var html = 'Scroll background';
        if( bg.duration ){ html += ' · ' + parseFloat(bg.duration).toFixed(1) + ' s'; }
        html += ' · ' + ({ slow: 'Slow', fast: 'Fast', custom: 'Custom' }[bg.speed] || 'Normal');
        if( lengths.pin ){ html += ' · height ' + lengths.pin.toLocaleString() + 'vh'; }
        if( perScreen ){
            html += ' · ' + (perScreenMax > perScreen? perScreen + '–' + perScreenMax: perScreen) + ' frames/screen';
            if( perScreen < 40 ){ html += ' <span class="pixe-sv-warn" >' + $.pixeGetAdminIcon('warning', { 'class': 'pixe-sv-warn-icon' }) + ' may look choppy</span>'; }
        }
        var warnings = [];
        var names = { desktop: 'Desktop', tablet: 'Tablet', mobile: 'Mobile' };
        $.each(check || {}, function(device, result){
            if( !result ) return;
            if( result.gop > 6 ){ warnings.push(names[device] + ': keyframe every ~' + Math.round(result.gop) + ' frames, re-export with a keyframe every 6 frames or it will stutter'); }
            if( result.faststart === false ){ warnings.push(names[device] + ': not web optimized (export with faststart)'); }
            if( device != 'desktop' && check.desktop && check.desktop.duration && result.duration && Math.abs(result.duration - check.desktop.duration) > 0.1 ){
                warnings.push(names[device] + ': ' + result.duration.toFixed(2) + ' s, desktop is ' + check.desktop.duration.toFixed(2) + ' s');
            }
        });
        if( !bg.duration ){ warnings.push('Can\'t read the video length ( a URL on another host needs CORS, or upload the file ) - the scene height can\'t be set'); }
        if( warnings.length ){ html += '<br><span class="pixe-sv-warn" >' + $.pixeGetAdminIcon('warning', { 'class': 'pixe-sv-warn-icon' }) + ' ' + warnings.join('<br>' + $.pixeGetAdminIcon('warning', { 'class': 'pixe-sv-warn-icon' }) + ' ') + '</span>'; }
        // the badge sits at the top of the wrapper ( a strip is kept free for it in edit mode ), not in the sticky stage
        // where every layer label would scroll under it
        var host = stage.closest('.pixe-wrapper');
        if( !host.length ){ host = stage; }
        stage.children('.pixe-sv-badge').remove();
        host.children('.pixe-sv-bg-badge').remove();
        host.append($('<div class="pixe-sv-badge pixe-sv-bg-badge" ></div>').html(html));
    }

})(jQuery);	
