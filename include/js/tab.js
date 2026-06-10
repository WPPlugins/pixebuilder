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
        html += $.pixeGetAdminIcon('option-left', { class: 'pixe-move pixe-svg-hover', data: 'data-action="left"' });
        html += '<div class="pixe-sub-divider" ></div>';
        html += $.pixeGetAdminIcon('option-right', { class: 'pixe-move pixe-svg-hover', data: 'data-action="right"' });
        html += '</div>';
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-tune', { class: 'pixe-action', data: 'data-action="toggle"' });
        html += $.pixeGetAdminIcon('option-image', { class: 'pixe-action', data: 'data-action="bg"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('copy', { class: 'pixe-action', data: 'data-action="copy"' });
        html += $.pixeGetAdminIcon('remove', { class: 'pixe-remove pixe-item-action', data: 'data-action="remove"' });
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
        content.on('click', '.pixe-action, .pixe-remove', function(){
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
        html += $.pixeGetAdminIcon('option-spaces', { class: 'pixe-action', data: 'data-action="spaces"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="bg-style"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-icon', { class: 'pixe-action', data: 'data-action="icon"' });
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo"' });
        html += $.pixeGetAdminIcon('option-tag', { class: 'pixe-action', data: 'data-action="tag"' });
        html += '<div class="pixe-action" data-action="color" ><span class="pixe-color-display" ></span></div>';
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action'});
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
        html += $.pixeGetAdminIcon('option-left', { class: 'pixe-move pixe-svg-hover', data: 'data-action="left"' });
        html += '<div class="pixe-sub-divider" ></div>';
        html += $.pixeGetAdminIcon('option-right', { class: 'pixe-move pixe-svg-hover', data: 'data-action="right"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-icon', { class: 'pixe-action', data: 'data-action="icon"' });
        html += $.pixeGetAdminIcon('option-image', { class: 'pixe-action', data: 'data-action="bg"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('copy', { class: 'pixe-action', data: 'data-action="copy"' });
        html += $.pixeGetAdminIcon('remove', { class: 'pixe-remove pixe-item-action', data: 'data-action="remove"' });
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
        content.on('click', '.pixe-action, .pixe-remove', function(){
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
        html += $.pixeGetAdminIcon('option-vertical', {class: 'pixe-action', data: 'data-action="horizontal"'});
        html += $.pixeGetAdminIcon('option-horizontal', {class: 'pixe-action', data: 'data-action="vertical"'});
        html += $.pixeGetAdminIcon('option-spaces', { class: 'pixe-action', data: 'data-action="spaces"' });
        html += $.pixeGetAdminIcon('option-color', { class: 'pixe-action', data: 'data-action="bg-style"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo"' });
        html += $.pixeGetAdminIcon('option-tag', { class: 'pixe-action', data: 'data-action="tag"' });
        html += '<div class="pixe-action" data-action="color" ><span class="pixe-color-display" ></span></div>';
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('settings', {class: 'pixe-settings pixe-item-action'});
        html += $.pixeGetAdminIcon('remove', {class: 'pixe-remove pixe-item-action'});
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