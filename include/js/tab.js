(function($){
    "use strict";

    // table
    $.pixeRegisterElementData('table', 'tab');
    $.pixeRegisterElementRenderer('table', pixeTableRenderer);
    function pixeTableRenderer(item, type){
        var settings = item.data('settings');
        var container = item.children('.pixe-item-content');

        function getHtml(){
            var row = 3;
            var col = 3;

            var html = $('<table></table>');
            for( var i = 0; i < row; i++ ){
                var tr = $('<tr></tr>');
                html.append(tr);

                for( var j = 0; j < col; j++ ){
                    var td = $('<td contenteditable="true"></td>');
                    tr.append(td);
                    td.append('test');
                }
            }

            return html;
        }

        container.empty().append(getHtml());

    }

    // accordion
    $.pixeRegisterElementData('accordion', 'tab');
    $.pixeRegisterElementRenderer('accordion', pixeAccordionRenderer);
    function pixeAccordionRenderer(item, type){
        var settings = item.data('settings');
        var container = item.children('.pixe-item-content');

        function getItemSettings(){
            var html  = '<div class="pixe-tab-controls" >';
                html += '<div class="pixe-tab-new pixe-svg-preset pixe-svg-tab-new" ></div>';
                html += '<div class="pixe-tab-settings pixe-svg-preset pixe-svg-tab-settings" ></div>';
                html += '</div>';
            return html;
        }

        switch(type){
            case 'item':
                container.attr('data-accordion', settings._id);
                container.off().empty();
                
                // init tab data if empty
                var tabData;
                if( settings._tab ){
                    tabData = settings._tab;
                }else{
                    tabData = [
                        {title: 'Title 1', content: []},
                        {title: 'Title 2', content: []},
                        {title: 'Title 3', content: []},
                    ];
                }

                // html
                for( var i in tabData ){
                    container.append(getAccordion(settings, tabData[i], (i == 0)));
                }

                // item settings
                if( settings['tab-action'] == 'toggle-click' || settings['tab-action'] == 'toggle-hover' ){
                    container.attr('data-action', 'toggle-click');
                }else{
                    container.removeAttr('data-action');
                }

                container.append(getItemSettings());
                container.pixeItemAccordion(true);

                // add new
                container.on('click', '.pixe-tab-new', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item

                    // create history
                    var action = createAccordionHistory(item, '_tab', 'Add New Tab');

                    // add element
                    var controls = $(this).closest('.pixe-tab-controls');
                    var index = settings._tab.length + 1;
                    var accordion = getAccordion(settings, {title: 'Title ' + index, content: []});
                    accordion.insertBefore(controls);

                    // update history
                    setAccordionHistory(item, action);
                    
                    // update style to add icon
                    pixeSetAccordionStyle(item);
                });

                // settings 
                container.on('click', '.pixe-tab-settings', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item

                    new $.pixeStyleSettings({
                        target: $(this),
                        content: pixeGetAccordionSettings(item)
                    });
                });

                // tab edit
                container.on('click', '.pixe-tab-data', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item
                    
                    new $.pixeStyleSettings({
                        target: $(this),
                        content: pixeGetAccordionEdit(item, $(this)),
                        popupPosition: 'top-center'
                    });
                });
                break;

            case 'tab-action':
                if( settings['tab-action'] == 'toggle-click' || settings['tab-action'] == 'toggle-hover' ){
                    container.attr('data-action', 'toggle-click');
                }else{
                    container.removeAttr('data-action');
                }
                break;

            case 'title-tag':
                var title = container.children('.pixe-accordion').children('.pixe-accordion-title').children('.pixe-text');
                var tag = settings['title-tag']? settings['title-tag']: 'div';

                title.each(function(){
                    var value = $(this).html();
                    var input = $.pixeInlineTab.getInput('text', 'title', value, tag, 'pixe-text');
                    $(this).replaceWith(input);
                });
                break;
            
            case '_tab':
                var tabControls = container.children('.pixe-tab-controls');
                var tabData = settings._tab;

                removeAccordion(container.children('.pixe-accordion'));
                for( var i in tabData ){
                    getAccordion(settings, tabData[i], (i == 0), false).insertBefore(tabControls);
                }
                break;

            case '_tabContent':
                var tabContent = settings._tabContent;
                container.children('.pixe-accordion').each(function(i){
                    var content = $(this).children('.pixe-accordion-content');
                    content.children().detach();
                    content.append(tabContent.eq(i));
                });
                break;
        }

        pixeSetAccordionStyle(item);
    }

    // add content style to item settings
    $.pixeRegisterElementFilter('accordion', function(item){
        var toolbar = item.children('.pixe-item-toolbar');
        var maximizeButton = toolbar.find('.pixe-maximize');
        var html  = '<div class="pixe-action pixe-content-spaces pixe-svg-preset pixe-svg-wrapper-spaces" ></div>';
            html += '<div class="pixe-action pixe-content-bg-media pixe-svg-preset pixe-svg-wrapper-image" ></div>';
            html += '<div class="pixe-action pixe-content-bg-style pixe-svg-preset pixe-svg-wrapper-color" ></div>';

        var customButton = $(html);
        customButton.insertAfter(maximizeButton);
        maximizeButton.remove();

        // event
        customButton.on('click', function(){
            var button = $(this);
            var settings = item.data('settings');
            item.addClass('pixe-focus-toolbar');

            var ssSlug, ssType;
            if( button.hasClass('pixe-content-bg-media') ){
                ssSlug = 'content-bg-image';
                ssType = 'css-bg-image-hover';
            }else if( button.hasClass('pixe-content-bg-style') ){
                ssSlug = 'content-bg-style';
                ssType = 'bg-style';
            }else if( button.hasClass('pixe-content-spaces') ){
                ssSlug = 'content-spacing';
                ssType = 'spacing';
            }
            
            var styleHistory = new $.pixeEditHistory(item);

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                type: ssType,
                target: button,
                onChange: function(value){
                    pixeSetAccordionStyle(item);

                    // add to history
                    styleHistory.onChange(ssSlug);
                },
                onClose: function(){
                    item.removeClass('pixe-focus');
                    item.removeClass('pixe-focus-toolbar');
                }
            });
            
        });
    });

    // settings for each tab header area
    function pixeGetAccordionEdit(item, tabButton){

        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += '<div class="pixe-move-wrap" >';
        html += '<div class="pixe-move pixe-svg-preset pixe-svg-left pixe-svg-hover" data-action="left" ></div>';
        html += '<div class="pixe-sub-divider" ></div>';
        html += '<div class="pixe-move pixe-svg-preset pixe-svg-right pixe-svg-hover" data-action="right" ></div>';
        html += '</div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-tune" data-action="toggle" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-image" data-action="bg" ></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-copy" data-action="copy" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-trash" data-action="remove" ></div>';
        content.append(html);

        // button
        content.on('click', '.pixe-move', function(){
            var direction = $(this).attr('data-action');

            // create history
            var action = createAccordionHistory(item, '_tab', 'Move Tab');
                
            // move element
            var accordion = tabButton.closest('.pixe-accordion');
            if( direction == 'left' ){ 
                if( accordion.prev('.pixe-accordion').length ){
                    accordion.insertBefore(accordion.prev());
                }else{
                    return;
                }
            }else if( direction == 'right' ){
                if( accordion.next('.pixe-accordion').length ){
                    accordion.insertAfter(accordion.next());
                }else{
                    return;
                }
            }

            // update history
            setAccordionHistory(item, action);

            // render style
            pixeSetAccordionStyle(item);

        });
        content.on('click', '.pixe-action', function(){
            var button = $(this);
            var buttonAction = $(this).attr('data-action');
            
            if( buttonAction == 'copy' ){ 

                // create history
                var action = createAccordionHistory(item, '_tab', 'Copy Tab');

                // copy process
                var accordion = tabButton.closest('.pixe-accordion');
                var index = accordion.index();
                var content = accordion.children('.pixe-accordion-content').children('.pixe-tab-container');
                var settings = item.data('settings');

                var tabSettings = $.pixeClone(settings._tab[index]);
                tabSettings.content = $.pixeClone($.pixeGetEditorVal(content));

                var newContent = getAccordion(settings, tabSettings);
                newContent.insertAfter(accordion);

                // update history
                setAccordionHistory(item, action);

                // render style
                pixeSetAccordionStyle(item);

            }else if( buttonAction == 'remove' ){
                
                // create history
                var action = createAccordionHistory(item, '_tab', 'Remove Tab');
                
                // remove element
                removeAccordion(tabButton.closest('.pixe-accordion'));

                // update history
                setAccordionHistory(item, action);

                // render style
                pixeSetAccordionStyle(item);

                // close popup
                $(this).closest('.pixe-popup').data('pixe-popup').close();
            }else{

                var ssType, ssSlug, ssLabel;

                switch(buttonAction){
                    case 'bg':
                        ssSlug = 'bg';
                        ssType = 'css-bg-image-active';
                        ssLabel = 'Accordion BG';
                        break;
                    case 'toggle':
                        ssSlug = 'toggle';
                        ssType = 'accordion-toggle';
                        ssLabel = 'Toggle State';
                        break;
                }
                
                var data = tabButton.data('value');

                // create object for history
                $.pixeInlineTab.getVal(tabButton);

                new $.pixeStyleSelector({
                    obj: data,
                    slug: ssSlug,
                    type: ssType,
                    target: button,
                    onChange: function(value){
                        if( !data ){
                            var obj  = {};
                            obj[ssSlug] = value;
                            tabButton.data('value', obj); 
                        }
                        
                        // update to history
                        $.pixeInlineTab.setVal(tabButton, ssLabel);

                        // render
                        pixeSetAccordionStyle(item);
                    }
                });
            }
            
        });

        return content;
    }

    // popup settings bar
    function pixeGetAccordionSettings(item){ 

        var settings = item.data('settings');

        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeCombobox({
            slug: 'tab-action',
            width: 150,
            value: settings['tab-action'],
            options: $.pixeComboboxOption.object({
                'label': '*Action*',
                '': 'Accordion on Click',
                'hover': 'Accordion on Hover',
                'toggle-click': 'Toggle on Click',
                'toggle-hover': 'Toggle on Hover'
            })
        });
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-spaces" data-action="spaces" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-color" data-action="bg-style" ></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-icon" data-action="icon" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-typo" data-action="typo" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-tag" data-action="tag" ></div>';
        html += '<div class="pixe-action" data-action="color" ><span class="pixe-color-display" ></span></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-settings pixe-svg-preset pixe-svg-settings" ></div>';
        html += '<div class="pixe-remove pixe-svg-preset pixe-svg-trash" ></div>'; 
        content.append(html);

        $.pixeSetColorDisplay(content, settings['title-text-color']);

        // bind
        content.pixeCombobox();
        $.pixeStyleSettingsAction(item, content);

        // click action
        content.on('click', '[data-action]', function(){
            var button = $(this);
            var buttonAction = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            settings = item.data('settings');
            
            switch(buttonAction){
                case 'tag':
                    var inlineSlug = 'title-tag';
                    $.pixeInlinePopup({
                        target: button,
                        options: 'tag',
                        values: { tag: settings[inlineSlug] },
                        onChange: function(slug, value){
                            $.pixeSetData(settings, inlineSlug, value);
                            itemHistory.onChange(inlineSlug);
                            pixeAccordionRenderer(item, inlineSlug);
                        }
                    });
                    break;
                case 'spaces':
                case 'bg-style':
                case 'color':
                case 'typo':
                case 'icon':
                    var ssSlug, ssType;
                    if( buttonAction == 'icon' ){
                        ssSlug = 'icon';
                        ssType = 'accordion-icon';
                    }else if( buttonAction == 'bg-style' ){
                        ssSlug = 'title-background-style';
                        ssType = 'button-background';
                    }else if( buttonAction == 'color' ){
                        ssSlug = 'title-text-color';
                        ssType = 'button-text';
                    }else if( buttonAction == 'typo' ){
                        ssSlug = 'title-typo';
                        ssType = 'typography';
                    }else if( buttonAction == 'spaces' ){
                        ssSlug = 'title-spacing';
                        ssType = 'spacing'
                    }
                
                    new $.pixeStyleSelector({
                        obj: settings,
                        slug: ssSlug,
                        type: ssType,
                        target: button,
                        targetArea: item.children('.pixe-item-content'),
                        onChange: function(value){
                            if( buttonAction == 'color' ){ $.pixeSetColorDisplay(content, settings['title-text-color']); }
                            
                            pixeSetAccordionStyle(item);
                            itemHistory.onChange(ssSlug);
                        }
                    });
                    break;
            }
        });
        content.on('change', '.pixe-combobox', function(){
            var slug = $(this).data('slug');
            var value = $(this).data('value');

            // create history action
            var action = $.pixeHistory.createAction(item, 'edit', slug);
            $.pixeHistory.setActionStep(action, item, slug, settings[slug], true);

            // set data
            $.pixeSetData(settings, slug, value);

            // add history action
            $.pixeHistory.setActionStep(action, item, slug, settings[slug]);
            $.pixeHistory.addAction(action);

            // upate panel
            $.pixeEditor.updateSettingsPanel(item, slug, value);

            pixeAccordionRenderer(item, slug);
        });

        return content;
    }

    // accordion history
    function createAccordionHistory(item, subtype, label){
        var tabContent = item.children('.pixe-item-content').children('.pixe-accordion').children('.pixe-accordion-content');
        var action = $.pixeHistory.createAction(item, 'edit', subtype, label);
        $.pixeInlineTab.updateTabData(item);
        $.pixeHistory.setActionStep(action, item, '_tab', item.data('settings')._tab, true);
        $.pixeHistory.setActionStep(action, item, '_tabContent', tabContent.children(), true, false);
        return action;
    }
    function setAccordionHistory(item, action){
        var tabContent = item.children('.pixe-item-content').children('.pixe-accordion').children('.pixe-accordion-content');
        $.pixeInlineTab.updateTabData(item);
        $.pixeHistory.setActionStep(action, item, '_tab', item.data('settings')._tab);
        $.pixeHistory.setActionStep(action, item, '_tabContent', tabContent.children(), false, false);
        $.pixeHistory.addAction(action);
    }

    // accordion renderer
    function removeAccordion(accordion){
        accordion.children('.pixe-accordion-content').children().detach();
        accordion.remove();
    }
    function getAccordion(settings, data, active = false, renderContent = true){
        var ret = $('<div class="pixe-accordion" ></div>');
        active && ret.addClass('pixe-active');
        ret.append(getAccordionTitle(settings, data.title, data.data));
        ret.append(getAccordionContent(data.content, renderContent));
        return ret;
    }
    function getAccordionTitle(settings, value, data){
        var ret = $('<div class="pixe-accordion-title" ></div>');
        var tag = settings['title-tag']? settings['title-tag']: 'div';
        ret.append($.pixeInlineTab.getInput('text', 'title', value, tag, 'pixe-text'));
        ret.append($.pixeInlineTab.getInput('data', 'data', data));
        return ret;
    }
    function getAccordionContent(value, renderContent){
        var ret = $('<div class="pixe-accordion-content" ></div>');
        if( renderContent ){
            ret.append($.pixeInlineTab.getInput('container', 'content', value));
        }
        return ret;
    }

    // accordion style
    function pixeSetAccordionStyle(item){
        var settings = item.data('settings');
        var id = '[data-accordion="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';
        var tab = settings._tab;
        var container = item.children('.pixe-item-content');

        // title typo
        var tabTitle = container.children('.pixe-accordion').children('.pixe-accordion-title');
        $.pixeTypoStyle.setPresetData(tabTitle, settings['title-typo']);
        $.pixeAddTypoDependency(item, [settings['title-typo']]);

        // icon
        tabTitle.find('.pixe-plus, .pixe-minus').remove();
        var iconData = settings.icon? settings.icon: {};
        if( !iconData.plus ){
            tabTitle.prepend($.pixeGetIconPreset('acc-plus', {'class': 'pixe-plus'}));
        }else if( iconData.plus != 'none' ){
            tabTitle.prepend($.pixeGetIcon(iconData.plus, {'class': 'pixe-plus'}));
        }
        if( !iconData.minus ){
            tabTitle.prepend($.pixeGetIconPreset('acc-minus', {'class': 'pixe-minus'}));
        }else if( iconData.minus != 'none' ){
            tabTitle.prepend($.pixeGetIcon(iconData.minus, {'class': 'pixe-minus'}));
        }
        $.pixeAddIconDependency(item, [iconData.plus, iconData.minus]);
        
        // device
        function getCss(device = '', state = ''){
            var ret = '';

            if( state == '' ){
                // icon
                ret += $.pixeSetCss(id + ' > .pixe-accordion > .pixe-accordion-title .pixe-icon', {
                    'color': iconData[device + 'color'],
                    'fill': iconData[device + 'color'],
                    'font-size': iconData['icon-width'],
                    'transform': { y: iconData['v-offset'] },
                    'order': !device && iconData['position']? '2': ''
                });
                ret += $.pixeSetCss(id + ' > .pixe-accordion > .pixe-accordion-title .pixe-icon.pixe-type-image, ' + id + ' .pixe-accordion-title .pixe-icon.pixe-type-svg' , {
                    'width': iconData['icon-width']
                });

                // title spacing
                ret += $.pixeSetCss(id + ' > .pixe-accordion > .pixe-accordion-title', {
                    'gap': iconData['space'],
                    'padding': settings['title-spacing']? settings['title-spacing'][device + 'padding']: '',
                    'margin': settings['title-spacing']? settings['title-spacing'][device + 'margin']: '',
                    'justify-content': !device && iconData['align']? iconData['align']: ''
                });
                ret += $.pixeSetCss(id + ' > .pixe-accordion > .pixe-accordion-title .pixe-text', {'custom': $.pixeTypoStyle.getPresetCss(settings['title-typo'], device)});
        
                // content spacing
                ret += $.pixeSetCss(id + ' > .pixe-accordion', {
                    'padding': settings['content-spacing']? settings['content-spacing'][device + 'padding']: '',
                    'margin': settings['content-spacing']? settings['content-spacing'][device + 'margin']: '',
                });

                
            }else if( state == '-hover' ){
                ret += $.pixeSetCss(id + ' > .pixe-accordion > .pixe-accordion-title:hover .pixe-icon', {
                    'color': iconData[device + 'color' + state],
                    'fill': iconData[device + 'color' + state]
                });
            }else if( state == '-active' ){
                ret += $.pixeSetCss(id + ' > .pixe-accordion.pixe-active > .pixe-accordion-title .pixe-icon', {
                    'color': iconData[device + 'color' + state],
                    'fill': iconData[device + 'color' + state]
                });
            }

            // title background
            if( settings['title-background-style'] ){
                var bgSelector = '';
                if( !state ){
                    bgSelector = id + '  > .pixe-accordion > .pixe-accordion-title';
                }else if( state == '-hover' ){
                    bgSelector = id + ' > .pixe-accordion > .pixe-accordion-title:hover';
                }else if( state == '-active' ){
                    bgSelector = id + ' > .pixe-accordion.pixe-active > .pixe-accordion-title';
                }

                ret += $.pixeSetCss(bgSelector, {
                    background: settings['title-background-style'][device + 'color' + state],
                    border: settings['title-background-style'][device + 'border' + state],
                    shadow: settings['title-background-style'][device + 'shadow' + state],
                    mask: settings['title-background-style'][device + 'mask' + state]
                })
            }
            
            // title text color
            var textColor = settings['title-text-color'];
            if( textColor ){
                var textSelector = '';
                if( !state ){
                    textSelector = id + '  > .pixe-accordion > .pixe-accordion-title .pixe-text';
                }else if( state == '-hover' ){
                    textSelector = id + '  > .pixe-accordion > .pixe-accordion-title:hover .pixe-text';
                }else if( state == '-active' ){
                    textSelector = id + '  > .pixe-accordion.pixe-active > .pixe-accordion-title .pixe-text';
                }
                ret += $.pixeSetCss(textSelector, {'custom': $.pixeGetTextColorCss(textColor, device, state)});
            }

            // content background
            if( settings['content-bg-style'] || settings['content-bg-image'] ){
                var contentStyle = settings['content-bg-style']? settings['content-bg-style']: {};
                var contentBg = settings['content-bg-image']? settings['content-bg-image']: {};
                var bgSelector = '';
                if( !state ){
                    bgSelector = id + ' > .pixe-accordion';
                }else if( state == '-hover' ){
                    bgSelector = id + ' > .pixe-accordion:hover';
                }

                ret += $.pixeSetCss(bgSelector, {
                    background: contentStyle[device + 'color' + state],
                    border: contentStyle[device + 'border' + state],
                    shadow: contentStyle[device + 'shadow' + state],
                    mask: contentStyle[device + 'mask' + state],
                    'background-image': contentBg[device + 'image' + state],
                    'background-position': {
                        'position': contentBg[device + 'position' + state],
                        'pos-x': contentBg[device + 'pos-x' + state],
                        'pos-y': contentBg[device + 'pos-y' + state]
                    },
                    'background-size': {
                        'size': contentBg[device + 'size' + state],
                        'scale': contentBg[device + 'scale' + state]
                    },
                    'background-repeat': contentBg[device + 'repeat' + state]
                });
            }
            
            // tab specific css
            for( var i in tab ){
                if( tab[i].data ){
                    var tabId = id + ' > .pixe-accordion:nth-child(' + (parseInt(i) + 1) + ') .pixe-accordion-title';
                    var bgData = tab[i].data.bg? tab[i].data.bg: {};

                    if( state == '-hover' ){
                        tabId += ':hover';
                    }else if( state == '-active' ){
                        tabId += '.pixe-active';
                    }

                    ret += $.pixeSetCss(tabId, {
                        'background-image': bgData[device + 'image' + state],
                        'background-position': {
                            'position': bgData[device + 'position' + state],
                            'pos-x': bgData[device + 'pos-x' + state],
                            'pos-y': bgData[device + 'pos-y' + state]
                        },
                        'background-size': {
                            'size': bgData[device + 'size' + state],
                            'scale': bgData[device + 'scale' + state]
                        },
                        'background-repeat': bgData[device + 'repeat' + state]
                    });
                }
            }

            return ret;
        }

        css += getCss() + getCss('', '-hover') + getCss('', '-active');
        tabletCss += getCss('tablet-') + getCss('tablet-', '-hover') + getCss('tablet-', '-active');
        mobileCss += getCss('mobile-') + getCss('mobile-', '-hover') + getCss('mobile-', '-active');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        $.pixeItem.renderCss(item);
    }

    // tab
    $.pixeRegisterElementData('tab', 'tab');
    $.pixeRegisterElementRenderer('tab', pixeTabRenderer);
    function pixeTabRenderer(item, type){
        var settings = item.data('settings');
        var container = item.children('.pixe-item-content');
         
        function getTitleSettings(){
            var html  = '<div class="pixe-tab-new pixe-svg-preset pixe-svg-tab-new" ></div>';
                html += '<div class="pixe-tab-settings pixe-svg-preset pixe-svg-tab-settings" ></div>';
            return html;
        }

        // render
        switch(type){
            case 'item':
                container.off().empty();
                
                // init tab data if empty
                var tabData;
                if( settings._tab ){
                    tabData = settings._tab;
                }else{
                    tabData = [
                        {title: 'Title 1', content: []},
                        {title: 'Title 2', content: []},
                    ];
                }
                
                // html
                var tabTitle = $('<div class="pixe-item-tab-title pixe-tab-title" ></div>');
                var tabContent = $('<div class="pixe-item-tab-content pixe-tab-content" ></div>');
                for( var i in tabData ){
                    var active = (i == 0);
                    tabTitle.append(getTabTitle(settings, i, tabData[i].title, tabData[i].data, active));
                    tabContent.append(getTabContent(i, tabData[i].content, active));
                }
                tabTitle.append(getTitleSettings());
                container.append(tabTitle);
                container.append(tabContent);
                container.pixeItemTab();

                // add new
                tabTitle.on('click', '.pixe-tab-new', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item
                    
                    // create history
                    var action = createTabHistory(item, '_tab', 'Add New Tab');

                    // add element
                    var button = $(this);
                    var index = tabTitle.children('[data-tab]').length;
                    var newTitle = getTabTitle(settings, index, 'Tab Title');
                    var newContent = getTabContent(index, []);
                    newTitle.insertBefore(button);
                    newContent.appendTo(tabContent);

                    // update history
                    setTabHistory(item, action);
                });

                // settings 
                tabTitle.on('click', '.pixe-tab-settings', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item

                    new $.pixeStyleSettings({
                        target: $(this),
                        popupPosition: 'top-center',
                        content: pixeGetTabSettings(item)
                    });
                });

                // tab edit
                tabTitle.on('click', '.pixe-tab-data', function(){
                    if( !$(this).closest('.pixe-item-content').is(container) ) return; // prevent nested item

                    new $.pixeStyleSettings({
                        target: $(this),
                        content: pixeGetTabEdit(item, $(this)),
                        popupPosition: 'top-center'
                    });
                });
                break;

            case '_tab':
            case 'title-tag':
                var tabData = settings._tab;
                var tabTitle = container.children('.pixe-tab-title');
                var activeIndex = tabTitle.children('.pixe-active').index();
                tabTitle.empty();
                for( var i in tabData ){
                    tabTitle.append(getTabTitle(settings, i, tabData[i].title, tabData[i].data, i == activeIndex));
                }
                tabTitle.append(getTitleSettings());
                break; 

            // add update tab content
            case '_tabContent':
                var tabTitle = container.children('.pixe-tab-title');
                var tabContent = container.children('.pixe-tab-content');
                tabContent.children().detach();
                tabContent.append(settings._tabContent);

                // reset active tab
                pixeResetTabState(tabTitle, tabContent);
                break;
        }

        pixeSetTabStyle(item);
    }

    // add content style to item settings
    $.pixeRegisterElementFilter('tab', function(item){
        var toolbar = item.children('.pixe-item-toolbar');
        var maximizeButton = toolbar.find('.pixe-maximize');
        var html  = '<div class="pixe-action pixe-content-spaces pixe-svg-preset pixe-svg-wrapper-spaces" ></div>';
            html += '<div class="pixe-action pixe-content-bg-media pixe-svg-preset pixe-svg-wrapper-image" ></div>';
            html += '<div class="pixe-action pixe-content-bg-style pixe-svg-preset pixe-svg-wrapper-color" ></div>';

        var customButton = $(html);
        customButton.insertAfter(maximizeButton);
        maximizeButton.remove();

        // event
        customButton.on('click', function(){
            var button = $(this);
            var settings = item.data('settings');
            item.addClass('pixe-focus-toolbar');

            var ssSlug, ssType;
            if( $(this).hasClass('pixe-content-bg-media') ){
                ssSlug = 'content-bg-image';
                ssType = 'css-bg-image-hover';
            }else if( $(this).hasClass('pixe-content-bg-style') ){
                ssSlug = 'content-bg-style';
                ssType = 'bg-style';
            }else if( $(this).hasClass('pixe-content-spaces') ){
                ssSlug = 'content-spacing';
                ssType = 'spacing';
            }
            
            var styleHistory = new $.pixeEditHistory(item);

            new $.pixeStyleSelector({
                obj: settings,
                slug: ssSlug,
                type: ssType,
                target: button,
                onChange: function(value){
                    pixeSetTabStyle(item);

                    // add to history
                    styleHistory.onChange(ssSlug);
                },
                onClose: function(){
                    item.removeClass('pixe-focus');
                    item.removeClass('pixe-focus-toolbar');
                }
            });
            
        });
    });

    // settings for each tab header area
    function pixeGetTabEdit(item, tabButton){

        // create element
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += '<div class="pixe-move pixe-svg-preset pixe-svg-left pixe-svg-hover" data-action="left" ></div>';
        html += '<div class="pixe-sub-divider" ></div>';
        html += '<div class="pixe-move pixe-svg-preset pixe-svg-right pixe-svg-hover" data-action="right" ></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-icon" data-action="icon" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-image" data-action="bg" ></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-copy" data-action="copy" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-trash" data-action="remove" ></div>';
        content.append(html);

        // button
        content.on('click', '.pixe-move', function(){
            var direction = $(this).attr('data-action');

            var tabTitle = tabButton.closest('.pixe-tab-title');
            var tabContent = tabTitle.siblings('.pixe-tab-content');

            var currentTitle = tabButton.closest('[data-tab]');
            var currentIndex = currentTitle.attr('data-tab');
            var currentContent = tabContent.children('[data-tab="' + currentIndex + '"]');

            // create history
            var action = createTabHistory(item, '_tab', 'Move Tab');
            
            // move element
            if( direction == 'left' ){
                if( currentTitle.prev('[data-tab]').length ){
                    currentTitle.insertBefore(currentTitle.prev());
                    currentContent.insertBefore(currentContent.prev());
                }else{
                    return;
                }
            }else if( direction == 'right' ){
                if( currentTitle.next('[data-tab]').length ){ 
                    currentTitle.insertAfter(currentTitle.next());
                    currentContent.insertAfter(currentContent.next());
                }else{
                    return;
                }
            }

            // reset active tab & update tab id
            pixeResetTabState(tabTitle, tabContent); 

            // update history
            setTabHistory(item, action);

            // render style
            pixeSetTabStyle(item);
        });
        content.on('click', '.pixe-action', function(){
            var button = $(this);
            var buttonAction = $(this).attr('data-action');
            var data = tabButton.data('value');

            if( buttonAction == 'bg' ){
                
                // create object for history
                $.pixeInlineTab.getVal(tabButton);

                new $.pixeStyleSelector({
                    obj: data,
                    slug: 'bg',
                    type: 'css-bg-image-active',
                    target: button,
                    targetArea: tabButton,
                    onChange: function(value){
                        if( !data ){ tabButton.data('value', { 'bg': value }); }
                        
                        // update to history
                        $.pixeInlineTab.setVal(tabButton, 'Tab Background');

                        // render
                        pixeSetTabStyle(item);
                    }
                });
            }else if( buttonAction == 'icon' ){

                // create object for history
                $.pixeInlineTab.getVal(tabButton);

                new $.pixeStyleSelector({
                    obj: data,
                    slug: 'icon',
                    type: 'button-icon',
                    target: button,
                    targetArea: tabButton,
                    onChange: function(value){
                        if( !data ){ tabButton.data('value', { 'icon': value }); }
                        
                        // update to history
                        $.pixeInlineTab.setVal(tabButton, 'Tab Icon');

                        // render
                        pixeSetTabStyle(item);
                    }
                });
            }else if( buttonAction == 'copy' ){

                // create history
                var action = createTabHistory(item, '_tab', 'Copy Tab');

                // copy process
                var title = tabButton.closest('[data-tab]');
                var index = parseInt(title.attr('data-tab'));
                var tabTitle = title.closest('.pixe-tab-title');
                var tabContent = tabTitle.siblings('.pixe-tab-content');
                var content = tabContent.children('[data-tab="' + index + '"]')
                var settings = item.data('settings');

                var titleSettings = settings._tab[index];
                var newTitle = getTabTitle(settings, 99, titleSettings.title, titleSettings.data);
                newTitle.insertAfter(title);

                var contentSettings = $.pixeClone($.pixeGetEditorVal(content));
                $.pixeEditor.setUniqueIdData(contentSettings);

                var newContent = getTabContent(99, contentSettings);
                newContent.insertAfter(content);

                // reset active tab & update tab id
                pixeResetTabState(tabTitle, tabContent);  

                // update history
                setTabHistory(item, action);

                // render style
                pixeSetTabStyle(item);

            }else if( buttonAction == 'remove' ){

                var tabTitle = tabButton.closest('.pixe-tab-title');
                var tabContent = tabTitle.siblings('.pixe-tab-content');

                // create history
                var action = createTabHistory(item, '_tab', 'Remove Tab');
                
                // remove element
                var selectedTitle = tabButton.closest('[data-tab]');
                var selectedContent = tabContent.children('[data-tab="' + selectedTitle.attr('data-tab') + '"]');
                selectedTitle.remove();
                selectedContent.detach();

                // reset active tab & update tab id
                pixeResetTabState(tabTitle, tabContent); 

                // update history
                setTabHistory(item, action);

                // render style
                pixeSetTabStyle(item);

                // close popup
                $(this).closest('.pixe-popup').data('pixe-popup').close();
            }
            
        });

        return content;
    }

    // popup settings bar
    function pixeGetTabSettings(item){
        var settings = item.data('settings');

        // create element
        var content = $('<div class="pixe-ssettings pixe-tab-ssettings" ></div>');
        var html = '';
        html += $.pixeCombobox({
            slug: 'tab-action',
            width: 70,
            value: settings['tab-action'],
            options: $.pixeComboboxOption.object({
                'label': '*Tab Action*',
                '': 'Click',
                'hover': 'Hover'
            })
        });
        html += '<div class="pixe-action" data-action="horizontal" ><svg width="14" height="16" viewBox="0 0 14 16" fill="none" ><path d="M4.5 8.83337C4.26389 8.83337 4.06597 8.75351 3.90625 8.59379C3.74653 8.43407 3.66667 8.23615 3.66667 8.00004V2.85421L2.10417 4.41671C1.95139 4.56949 1.76042 4.64587 1.53125 4.64587C1.30208 4.64587 1.10417 4.56949 0.9375 4.41671C0.770833 4.25004 0.6875 4.05212 0.6875 3.82296C0.6875 3.59379 0.770833 3.39587 0.9375 3.22921L3.91667 0.250041C4 0.166707 4.09028 0.10768 4.1875 0.0729574C4.28472 0.0382351 4.38889 0.020874 4.5 0.020874C4.61111 0.020874 4.71528 0.0382351 4.8125 0.0729574C4.90972 0.10768 5 0.166707 5.08333 0.250041L8.08333 3.25004C8.25 3.41671 8.32986 3.61115 8.32292 3.83337C8.31597 4.0556 8.22917 4.25004 8.0625 4.41671C7.89583 4.56949 7.70139 4.64935 7.47917 4.65629C7.25694 4.66324 7.0625 4.58337 6.89583 4.41671L5.33333 2.85421V8.00004C5.33333 8.23615 5.25347 8.43407 5.09375 8.59379C4.93403 8.75351 4.73611 8.83337 4.5 8.83337ZM9.5 15.9792C9.38889 15.9792 9.28472 15.9618 9.1875 15.9271C9.09028 15.8924 9 15.8334 8.91667 15.75L5.91667 12.75C5.75 12.5834 5.67014 12.3889 5.67708 12.1667C5.68403 11.9445 5.77083 11.75 5.9375 11.5834C6.10417 11.4306 6.29861 11.3507 6.52083 11.3438C6.74305 11.3368 6.9375 11.4167 7.10417 11.5834L8.66667 13.1459V8.00004C8.66667 7.76393 8.74653 7.56601 8.90625 7.40629C9.06597 7.24657 9.26389 7.16671 9.5 7.16671C9.73611 7.16671 9.93403 7.24657 10.0937 7.40629C10.2535 7.56601 10.3333 7.76393 10.3333 8.00004V13.1459L11.8958 11.5834C12.0486 11.4306 12.2396 11.3542 12.4687 11.3542C12.6979 11.3542 12.8958 11.4306 13.0625 11.5834C13.2292 11.75 13.3125 11.948 13.3125 12.1771C13.3125 12.4063 13.2292 12.6042 13.0625 12.7709L10.0833 15.75C10 15.8334 9.90972 15.8924 9.8125 15.9271C9.71528 15.9618 9.61111 15.9792 9.5 15.9792Z" fill="#383C49"/></svg></div>';
        html += '<div class="pixe-action" data-action="vertical" ><svg width="16" height="14" viewBox="0 0 16 14" fill="none" ><path d="M2.85433 10.3333L4.41683 11.8958C4.56961 12.0486 4.646 12.2396 4.646 12.4687C4.646 12.6979 4.56961 12.8958 4.41683 13.0625C4.25016 13.2292 4.05225 13.3125 3.82308 13.3125C3.59391 13.3125 3.396 13.2292 3.22933 13.0625L0.250163 10.0833C0.166829 10 0.107802 9.90972 0.0730794 9.8125C0.0383572 9.71528 0.0209961 9.61111 0.0209961 9.5C0.0209961 9.38889 0.0383572 9.28472 0.0730794 9.1875C0.107802 9.09028 0.166829 9 0.250163 8.91667L3.25016 5.91667C3.41683 5.75 3.61127 5.67014 3.8335 5.67708C4.05572 5.68403 4.25016 5.77083 4.41683 5.9375C4.56961 6.10417 4.64947 6.29861 4.65641 6.52083C4.66336 6.74305 4.5835 6.9375 4.41683 7.10417L2.85433 8.66667H8.00016C8.23627 8.66667 8.43419 8.74653 8.59391 8.90625C8.75364 9.06597 8.8335 9.26389 8.8335 9.5C8.8335 9.73611 8.75364 9.93403 8.59391 10.0937C8.43419 10.2535 8.23627 10.3333 8.00016 10.3333H2.85433ZM13.146 5.33333H8.00016C7.76405 5.33333 7.56614 5.25347 7.40641 5.09375C7.24669 4.93403 7.16683 4.73611 7.16683 4.5C7.16683 4.26389 7.24669 4.06597 7.40641 3.90625C7.56614 3.74653 7.76405 3.66667 8.00016 3.66667H13.146L11.5835 2.10417C11.4307 1.95139 11.3543 1.76042 11.3543 1.53125C11.3543 1.30208 11.4307 1.10417 11.5835 0.9375C11.7502 0.770833 11.9481 0.6875 12.1772 0.6875C12.4064 0.6875 12.6043 0.770833 12.771 0.9375L15.7502 3.91667C15.8335 4 15.8925 4.09028 15.9272 4.1875C15.962 4.28472 15.9793 4.38889 15.9793 4.5C15.9793 4.61111 15.962 4.71528 15.9272 4.8125C15.8925 4.90972 15.8335 5 15.7502 5.08333L12.7502 8.08333C12.5835 8.25 12.3891 8.32986 12.1668 8.32292C11.9446 8.31597 11.7502 8.22917 11.5835 8.0625C11.4307 7.89583 11.3509 7.70139 11.3439 7.47917C11.337 7.25694 11.4168 7.0625 11.5835 6.89583L13.146 5.33333Z" fill="#383C49"/></svg></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-spaces" data-action="spaces" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-color" data-action="bg-style" ></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-typo" data-action="typo" ></div>';
        html += '<div class="pixe-action pixe-svg-preset pixe-svg-tag" data-action="tag" ></div>';
        html += '<div class="pixe-action" data-action="color" ><span class="pixe-color-display" ></span></div>';
        html += '<div class="pixe-divider" ></div>';
        html += '<div class="pixe-settings pixe-svg-preset pixe-svg-settings" ></div>';
        html += '<div class="pixe-remove pixe-svg-preset pixe-svg-trash" ></div>'; 
        content.append(html);

        // init value
        if( settings['tab-alignment'] == 'vertical' ){
            content.addClass('pixe-style-vertical');
        }else{
            content.addClass('pixe-style-horizontal');
        }

        $.pixeSetColorDisplay(content, settings['title-text-color']);

        // bind
        content.pixeCombobox();
        $.pixeStyleSettingsAction(item, content);

        // click action
        content.on('click', '[data-action]', function(){
            var button = $(this);
            var buttonAction = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);
            settings = item.data('settings');
            
            switch(buttonAction){
                case 'vertical':
                case 'horizontal':
                    var slug = 'tab-alignment';
                    var value = '';

                    // set data
                    if( buttonAction == 'vertical' ){
                        value = 'vertical';
                        content.addClass('pixe-style-vertical').removeClass('pixe-style-horizontal');
                    }else if( buttonAction == 'horizontal' ){
                        value = '';
                        content.addClass('pixe-style-horizontal').removeClass('pixe-style-vertical');
                    }
                    $.pixeSetData(settings, slug, value);
                    itemHistory.onChange(slug);
                    pixeSetTabStyle(item);
                    break;

                case 'tag':
                    var inlineSlug = 'title-tag';
                    $.pixeInlinePopup({
                        target: button,
                        options: 'tag',
                        values: { tag: settings[inlineSlug] },
                        onChange: function(slug, value){
                            $.pixeSetData(settings, inlineSlug, value);
                            itemHistory.onChange(inlineSlug);
                            pixeTabRenderer(item, inlineSlug);
                        }
                    });
                    break;
                case 'spaces':
                case 'bg-style':
                case 'color':
                case 'typo':
                    var ssSlug, ssType;
                    if( buttonAction == 'bg-style' ){
                        ssSlug = 'title-background-style';
                        ssType = 'button-background';
                    }else if( buttonAction == 'color' ){
                        ssSlug = 'title-text-color';
                        ssType = 'button-text';
                    }else if( buttonAction == 'typo' ){
                        ssSlug = 'title-typo';
                        ssType = 'typography';
                    }else if( buttonAction == 'spaces' ){
                        ssSlug = 'title-spacing';
                        ssType = 'spacing'
                    }
                
                    new $.pixeStyleSelector({
                        obj: settings,
                        slug: ssSlug,
                        type: ssType,
                        target: button,
                        targetArea: item.children('.pixe-item-content'),
                        onChange: function(value){
                            if( buttonAction == 'color' ){ $.pixeSetColorDisplay(content, settings['title-text-color']); }
                            
                            pixeSetTabStyle(item);
                            itemHistory.onChange(ssSlug);
                        }
                    });
                    break;
            }
        });
        content.on('change', '.pixe-combobox', function(){
            var slug = $(this).data('slug');
            var value = $(this).data('value');

            // create history action
            var action = $.pixeHistory.createAction(item, 'edit', slug);
            $.pixeHistory.setActionStep(action, item, slug, settings[slug], true);

            // set data
            $.pixeSetData(settings, slug, value);

            // add history action
            $.pixeHistory.setActionStep(action, item, slug, settings[slug]);
            $.pixeHistory.addAction(action);

            // upate panel
            $.pixeEditor.updateSettingsPanel(item, slug, value);
        });

        return content;
    }

    // tab history
    function createTabHistory(item, subtype, label){
        var tabContent = item.children('.pixe-item-content').children('.pixe-item-tab-content');
        var action = $.pixeHistory.createAction(item, 'edit', subtype, label);
        $.pixeInlineTab.updateTabData(item);
        $.pixeHistory.setActionStep(action, item, '_tab', item.data('settings')._tab, true);
        $.pixeHistory.setActionStep(action, item, '_tabContent', tabContent.children(), true, false);
        return action;
    }
    function setTabHistory(item, action){
        var tabContent = item.children('.pixe-item-content').children('.pixe-item-tab-content');  
        $.pixeInlineTab.updateTabData(item);
        $.pixeHistory.setActionStep(action, item, '_tab', item.data('settings')._tab);
        $.pixeHistory.setActionStep(action, item, '_tabContent', tabContent.children(), false, false);
        $.pixeHistory.addAction(action);
    }

    // tab renderer
    function getTabTitle(settings, index, value, data, active = false){
        var ret = $('<div></div>');
        ret.attr('data-tab', index);
        if( active ) ret.addClass('pixe-active');

        var tag = settings['title-tag']? settings['title-tag']: 'div';
        ret.append($.pixeInlineTab.getInput('text', 'title', value, tag, 'pixe-text'));
        ret.append($.pixeInlineTab.getInput('data', 'data', data));
        return ret;
    }
    function getTabContent(index, value, active = false){
        var content = $.pixeInlineTab.getInput('container', 'content', value);
        content.attr('data-tab', index);
        active && content.addClass('pixe-active');
        return content;
    }

    // reset tab id & active tab
    function pixeResetTabState(tabTitle, tabContent){
        var tIndex = 0;
        tabTitle.children('[data-tab]').each(function(){
            if( tIndex == 0 ){
                $(this).addClass('pixe-active').siblings().removeClass('pixe-active');
            }

            $(this).attr('data-tab', tIndex);
            tIndex++;
        });

        var cIndex = 0;
        tabContent.children('[data-tab]').each(function(){
            if( cIndex == 0 ){
                $(this).addClass('pixe-active').css({display: 'block', opacity: 1}).siblings().removeClass('pixe-active').css({display: 'none'});
            }

            $(this).attr('data-tab', cIndex);
            cIndex++;
        });
    }

    // set tab style
    function pixeSetTabStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var css = '', tabletCss = '', mobileCss = '';
        var tab = settings._tab;

        // alignment
        if( settings['tab-alignment'] == 'vertical' ){
            item.addClass('pixe-style-vertical');
        }else{
            item.removeClass('pixe-style-vertical');
        }

        // title typo
        var tabTitle = item.children('.pixe-item-content').children('.pixe-tab-title');
        $.pixeTypoStyle.setPresetData(tabTitle, settings['title-typo']);
        $.pixeAddTypoDependency(item, [settings['title-typo']]);

        // icon
        var iconDeps = [];
        for( var i in tab ){
            var tabTarget = tabTitle.find('[data-tab="' + i + '"]');
            tabTarget.find('.pixe-icon').remove();

            if( tab[i].data && tab[i].data.icon && tab[i].data.icon.icon ){
                tabTarget.prepend($.pixeGetIcon(tab[i].data.icon.icon));
                iconDeps.push(tab[i].data.icon.icon);
            }
        }
        $.pixeAddIconDependency(item, iconDeps);
        
        // device typo
        function getCss(device = '', state = ''){
            var ret = '';

            if( state == '' ){
                // title spacing
                ret += $.pixeSetCss(id + ' .pixe-item-tab-title [data-tab]', {
                    'padding': settings['title-spacing']? settings['title-spacing'][device + 'padding']: '',
                    'margin': settings['title-spacing']? settings['title-spacing'][device + 'margin']: ''
                });
                ret += $.pixeSetCss(id + ' .pixe-item-tab-title .pixe-text', {'custom': $.pixeTypoStyle.getPresetCss(settings['title-typo'], device)});

                // content spacing
                ret += $.pixeSetCss(id + ' .pixe-item-tab-content', {
                    'padding': settings['content-spacing']? settings['content-spacing'][device + 'padding']: '',
                    'margin': settings['content-spacing']? settings['content-spacing'][device + 'margin']: '',
                });
            }

            // title background
            var titleBg = settings['title-background-style'];
            if( titleBg ){
                var bgSelector = '';

                if( !state ){
                    bgSelector = id + ' .pixe-item-tab-title [data-tab]';
                }else if( state == '-hover' ){
                    bgSelector = id + ' .pixe-item-tab-title [data-tab]:hover';
                }else if( state == '-active' ){
                    bgSelector = id + ' .pixe-item-tab-title [data-tab].pixe-active';
                }

                ret += $.pixeSetCss(bgSelector, {
                    background: titleBg[device + 'color' + state],
                    border: titleBg[device + 'border' + state],
                    shadow: titleBg[device + 'shadow' + state],
                    mask: titleBg[device + 'mask' + state]
                });
            }
            if( !device && !state ){
                if( titleBg && titleBg['mask'] && (titleBg['mask'].shape && titleBg['mask'].shape != 'none') ){
                    item.data('extra-style', {
                        desktop: id + ' .pixe-tab-data{ left: 50%; margin-left: -4px; right: auto; }' + 
                                 id + ' .pixe-tab-data:hover, ' + id + ' .pixe-tab-data.pixe-active{ margin-left: -7px; }'
                    })
                }else{
                    item.removeData('extra-style');
                }
            }
            
            // title text color
            var textColor = settings['title-text-color'];
            if( textColor ){
                var textSelector = '';
                if( !state ){
                    textSelector = id + ' .pixe-item-tab-title .pixe-text';
                }else if( state == '-hover' ){
                    textSelector = id + ' .pixe-item-tab-title [data-tab]:hover .pixe-text';
                }else if( state == '-active' ){
                    textSelector = id + ' .pixe-item-tab-title [data-tab].pixe-active .pixe-text';
                }
                ret += $.pixeSetCss(textSelector, {'custom': $.pixeGetTextColorCss(textColor, device, state)});
            }

            // content background
            if( settings['content-bg-style'] || settings['content-bg-image'] ){
                var contentStyle = settings['content-bg-style']? settings['content-bg-style']: {};
                var contentBg = settings['content-bg-image']? settings['content-bg-image']: {};
                var bgSelector = '';
                if( !state ){
                    bgSelector = id + ' .pixe-item-tab-content';
                }else if( state == '-hover' ){
                    bgSelector = id + ' .pixe-item-tab-content:hover';
                }

                ret += $.pixeSetCss(bgSelector, {
                    background: contentStyle[device + 'color' + state],
                    border: contentStyle[device + 'border' + state],
                    shadow: contentStyle[device + 'shadow' + state],
                    mask: contentStyle[device + 'mask' + state],
                    'background-image': contentBg[device + 'image' + state],
                    'background-position': {
                        'position': contentBg[device + 'position' + state],
                        'pos-x': contentBg[device + 'pos-x' + state],
                        'pos-y': contentBg[device + 'pos-y' + state]
                    },
                    'background-size': {
                        'size': contentBg[device + 'size' + state],
                        'scale': contentBg[device + 'scale' + state]
                    },
                    'background-repeat': contentBg[device + 'repeat' + state]
                });
            }

            // tab specific css
            for( var i in tab ){
                if( tab[i].data ){
                    var tabId = id + ' .pixe-item-tab-title [data-tab="' + i + '"]';
                    var bgData = tab[i].data.bg? tab[i].data.bg: {};
                    var iconData = tab[i].data.icon? tab[i].data.icon: {};

                    if( state == '-hover' ){
                        tabId += ':hover';
                    }else if( state == '-active' ){
                        tabId += '.pixe-active';
                    }

                    ret += $.pixeSetCss(tabId, {
                        'gap': iconData[device + 'space' + state],
                        'background-image': bgData[device + 'image' + state],
                        'background-position': {
                            'position': bgData[device + 'position' + state],
                            'pos-x': bgData[device + 'pos-x' + state],
                            'pos-y': bgData[device + 'pos-y' + state]
                        },
                        'background-size': {
                            'size': bgData[device + 'size' + state],
                            'scale': bgData[device + 'scale' + state]
                        },
                        'background-repeat': bgData[device + 'repeat' + state]
                    });
                    ret += $.pixeSetCss(tabId + ' .pixe-icon', {
                        'font-size': iconData[device + 'width' + state],
                        'width': iconData[device + 'width' + state],
                        'color': iconData[device + 'color' + state],
                        'fill': iconData[device + 'color' + state],
                        'transform': { y: iconData[device + 'v-offset' + state] },
                        'order': (iconData[device + 'position' + state] == 'right')? 2: undefined
                    });
                }
            }

            return ret;
        }

        css += getCss() + getCss('', '-hover') + getCss('', '-active');
        tabletCss += getCss('tablet-') + getCss('tablet-', '-hover') + getCss('tablet-', '-active');
        mobileCss += getCss('mobile-') + getCss('mobile-', '-hover') + getCss('mobile-', '-active');

        $.pixeAddCss(item, 'item',  css);
        $.pixeAddCss(item, 'item',  tabletCss, 'tablet');
        $.pixeAddCss(item, 'item',  mobileCss, 'mobile');

        $.pixeItem.renderCss(item);
    }

})(jQuery);	