(function($){
    "use strict";
    const { __, _x, sprintf } = wp.i18n;

    // Contact form editor for the free plugin. PixeBuilder Pro loads its own contact.js after this
    // file and replaces these registrations; the saved settings have the same shape.
    function pixeContactFormProLocked(){
        return (typeof(pixePP) === 'undefined' || !pixePP.active);
    }

    $.pixeRegisterElementRenderer('contact-form', pixeContactFormRenderer);
    function pixeContactFormRenderer(item, type, subtype){
        var settings = item.data('settings');
        var container = item.children('.pixe-item-content');

        function getForm(){
            var form = $('<form class="pixe-contact-form" ></form>');
            container.empty().append(form);
            if( settings.inputs ){
                for(var i in settings.inputs){
                    form.append(pixeGetContactFormInput(item, settings.inputs[i], i));
                }
            }
            pixeSetContactFormButton(item);
            pixeSetContactFormPreviewState(item, (settings.preview || {}).state || 'default');

            container.append(pixeGetContactFormControls());
        }

        switch(type){
            case 'item':
                getForm();

                // bind events
                container.off().on('click', function(e){
                    var target = $(e.target);
                    if( target.is('input[type="checkbox"], input[type="radio"]') ) return;

                    if( target.hasClass('pixe-extra-settings') ){
                        var input = target.closest('.pixe-contact-input');
                        new $.pixeStyleSettings({
                            popupPosition: 'top-center',
                            item: item,
                            target: target,
                            allowMobile: true,
                            content: pixeContactFormInputSettings(item, input)
                        });
                    }else if( target.hasClass('pixe-tab-new') ){
                        var itemHistory = new $.pixeEditHistory(item);
                        var submitButton = container.find('.pixe-submit-wrap');
                        var newInput = pixeGetContactFormInput(item, { label: 'New Input' }, 99);
                        newInput.insertBefore(submitButton);
                        pixeReindexContactFormInput(item);

                        // add to history
                        pixeUpdateContactFormInputs(item);
                        itemHistory.onChange('inputs', 'New Input');

                        // update style
                        pixeSetContactFormStyle(item);
                    }else if( target.hasClass('pixe-tab-settings') ){
                        new $.pixeStyleSettings({
                            target: target,
                            content: pixeContactFormSettings(item)
                        });

                    }
                });
                break;
            
            case 'inputs':
                getForm();
                break;

            case 'input-style':
                if( subtype == 'show-label' ){
                    getForm();
                }
                break;

            case 'button-style':
                if( ['button-preset', 'text', 'title', 'icon'].indexOf(subtype) >= 0 ){
                    pixeSetContactFormButton(item);
                }
                break;
        }

        pixeSetContactFormStyle(item);

        settings.location = {
            id: pixeData.id,
            type: pixeData.type,
            part: pixeData.part
        };

        // dependency
        $.pixeAddDependency(item, 'select-box');
    }
    function pixeSetContactFormButton(item){
        var settings = item.data('settings');
        var buttonStyle = settings['button-style']? settings['button-style']: {};
        var form = item.find('form');

        // add button
        var buttonText = 'Submit';
        if( buttonStyle ){
            if( buttonStyle['text'] == 'none' ){
                buttonText = '';
            }else if( buttonStyle['text'] == 'custom' && buttonStyle['title'] ){
                buttonText = buttonStyle['title'];
            }
        }

        var button = form.find('button');
        if( !button.length ){
            form.append('<div class="pixe-submit-wrap" ><button class="pixe-button" type="submit"></button></div>');
            button = form.find('button');
            button.append(buttonText);
        }else{
            button.empty().append(buttonText);
        }

        if( buttonStyle['button-preset'] ){
            button.attr('data-button-preset', buttonStyle['button-preset']);
        }else{
            button.removeAttr('data-button-preset');
        }
        
        // add icon        
        var iconData = buttonStyle['icon']? buttonStyle['icon']: {};
        if( !iconData.icon ){
            var preset = $.pixeButtonPreset.get(buttonStyle['button-preset']);
            if( preset ){
                iconData = preset.icon || {};
            }
        }

        $.pixeSetButtonIcon(item, button, iconData);
    }

    function pixeContactFormSettings(item){
        var content = $('<div class="pixe-ssettings" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-option', { class: 'pixe-action', data: 'data-action="preview" data-tip-text="Preview"' });
        html += $.pixeGetAdminIcon('option-form', { class: 'pixe-action', data: 'data-action="form" data-tip-text="Form"' });
        html += $.pixeGetAdminIcon('option-input', { class: 'pixe-action', data: 'data-action="input" data-tip-text="Input"' });
        html += $.pixeGetAdminIcon('option-button', { class: 'pixe-action', data: 'data-action="button" data-tip-text="Button"' });
        html += $.pixeGetAdminIcon('option-spaces', { class: 'pixe-action', data: 'data-action="spaces" data-tip-text="Spacing"' });
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('option-typo', { class: 'pixe-action', data: 'data-action="typo" data-tip-text="Typography"' });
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
            
            if( action == 'form' ){
                var popup = $(this).closest('.pixe-popup');
                popup.addClass('pixe-persist');

                $.pixeContactFormSettings.init({
                    item: item,
                    onClose: function(){
                        popup.removeClass('pixe-persist');
                    }
                });

            }else{
                var ssType, ssSlug, ssTitle;
                switch( action ){
                    case 'preview':
                        ssSlug = 'preview';
                        ssType = 'contact-form-preview';
                        break;
                    case 'input':
                        ssSlug = 'input-style';
                        ssType = 'contact-form-field-style';
                        break;
                    case 'button':
                        ssSlug = 'button-style';
                        ssType = 'contact-form-button-style';
                        break;
                    case 'typo':
                        ssSlug = 'typo';
                        ssType = 'contact-form-typo';
                        break;
                    case 'spaces':
                        ssSlug = 'spaces';
                        ssType = 'contact-form-spaces';
                        break;
                }

                new $.pixeStyleSelector({
                    obj: settings,
                    slug: ssSlug,
                    target: button, 
                    targetArea: item.children('.pixe-item-content'),
                    type: ssType,
                    title: ssTitle,
                    onChange: function(value, type){
                        itemHistory.onChange(ssSlug);
                        if( ssSlug == 'preview' ){
                            pixeSetContactFormPreviewState(item, value.state || 'default');
                        }else{
                            pixeContactFormRenderer(item, ssSlug, type);
                        }
                    }
                });
            }
        });

        return content;
    }

    function pixeSetContactFormPreviewState(item, state){
        var form = item.find('.pixe-contact-form');
        var messages = window.pixeContactMessage || {};
        var customMessages = item.data('settings').message || {};

        form.find('.pixe-contact-input').removeClass('pixe-error');
        form.find('.pixe-error-message, .pixe-success-message').remove();
        if( state == 'success' ){
            $('<div class="pixe-success-message"></div>')
                .text(customMessages.success || messages.success || 'Success! Your message was sent. We\'ll be in touch soon.')
                .appendTo(form);
        }else if( state == 'error' ){
            $('<div class="pixe-error-message"></div>')
                .text(customMessages.error || messages.error || 'Unable to send your message due to a server issue. Please try again later.')
                .appendTo(form);
        }else if( state == 'required' ){
            form.find('.pixe-contact-input').filter(function(){
                return ($(this).data('input') || {}).required == 'yes';
            }).each(function(){
                $(this).addClass('pixe-error').append(
                    $('<div class="pixe-error-message"></div>').text(customMessages.blank || messages.blank || 'This field cannot be left blank.')
                );
            });
        }

        $.pixeTypoStyle.setPresetData(form.find('.pixe-success-message, .pixe-error-message'), (item.data('settings').typo || {}).message);
    }

    function pixeContactFormInputSettings(item, input){
        var content = $('<div class="pixe-ssettings pixe-ssettings-contact-form-input" ></div>');
        var html = '';
        html += $.pixeGetAdminIcon('option-input', { class: 'pixe-action', data: 'data-action="input" data-tip-text="Input"' });
        html += $.pixeGetAdminIcon('copy', { class: 'pixe-action', data: 'data-action="copy" data-tip-text="Duplicate"' });
        html += '<div class="pixe-action-position" >';
        html += $.pixeGetAdminIcon('option-left', { class: 'pixe-move pixe-svg-hover', data: 'data-action="left"' });
        html += '<div class="pixe-sub-divider" ></div>';
        html += $.pixeGetAdminIcon('option-right', { class: 'pixe-move pixe-svg-hover', data: 'data-action="right"' });
        html += '</div>';
        html += '<div class="pixe-divider" ></div>';
        html += $.pixeGetAdminIcon('remove', { class: 'pixe-remove pixe-item-action', data: 'data-action="remove" data-tip-text="Remove"' });
        content.append(html);

        // bind
        content.on('click', '.pixe-action, .pixe-move, .pixe-remove', function(){
            var button = $(this);
            var action = $(this).attr('data-action');
            var itemHistory = new $.pixeEditHistory(item);

            function update(displayText, reIndex = true){
                // reindex id
                if( reIndex ){
                    pixeReindexContactFormInput(item);
                }
                
                // add to history
                pixeUpdateContactFormInputs(item);
                itemHistory.onChange('inputs', displayText);

                // update style
                pixeSetContactFormStyle(item);
            }

            switch( action ){
                case 'left':
                    var prev = input.prev('.pixe-contact-input');
                    if( prev.length ){
                        input.insertBefore(prev);
                    }
                    update('Move Input');
                    break;
                case 'right':
                    var next = input.next('.pixe-contact-input');
                    if( next.length ){
                        input.insertAfter(next);
                    }
                    update('Move Input');
                    break;
                case 'copy':
                    var newInput = pixeGetContactFormInput(item, input.data('input'), 99);
                    newInput.insertAfter(input);
                    update('Copy Input');
                    break;
                case 'remove':
                    input.remove();
                    $(this).closest('.pixe-popup').trigger('closepopup')
                    update('Remove Input');
                    break;
                case 'input':
                    var inputVal = input.data('input');

                    var ssObject = new $.pixeStyleSelector({
                        obj: inputVal,
                        slug: false,
                        target: button, 
                        type: 'contact-form-input',
                        onChange: function(value, type){
                            var newInput = pixeGetContactFormInput(item, inputVal, input.attr('data-index'), false);
                            input.replaceWith(newInput);
                            input = newInput;
                            update('Edit Input', false);
                        }
                    });
                    if( ssObject.popupContent ){
                        ssObject.popupContent.pixeCopyClipboard();
                        ssObject.popupContent.on('change', 'input[data-slug="name"]', function(){
                            var value = $(this).val();
                            var slug = $.pixeToSlug(value, { allowEmpty: true });
                            
                            if( slug && value != slug ){
                                $(this).val(slug).trigger('change');
                            }else if( !slug ){ 
                                $(this).val(pixeContactFormGetRndId()).trigger('change');
                            }
                        });
                    }
                    break;
            }
        });

        return content;
    }

    // contact form input
    function pixeContactFormGetRndId(){
        return 'input' + Math.floor(Math.random() * 999) ;
    }
    function pixeUpdateContactFormInputs(item){
        var settings = item.data('settings');
        var inputs = [];
        var form = item.children('.pixe-item-content').children('.pixe-contact-form');

        form.children('.pixe-contact-input').each(function(){
            var input = $(this).data('input');
            if( !input.name ){
                input.name = pixeContactFormGetRndId();
            }

            inputs.push($.pixeClone(input));
        });

        settings.inputs = inputs;
    }
    function pixeGetContactFormControls(){
        var html  = '<div class="pixe-tab-controls" >';
            html += '<div class="pixe-tab-new pixe-svg-preset pixe-svg-tab-new" ></div>';
            html += '<div class="pixe-tab-settings pixe-svg-preset pixe-svg-tab-settings" ></div>';
            html += '</div>';
        return html;
    }
    function pixeReindexContactFormInput(item){
        var form = item.children('.pixe-item-content').children('.pixe-contact-form');
        form.children('.pixe-contact-input').each(function(i){
            $(this).attr('data-index', i);
        });
    }
    function pixeGetContactFormInput(item, input, index, cloneData = true){
        if( !input ) return '';

        var settings = item.data('settings');
        var displayLabel = !settings['input-style'] || !settings['input-style']['show-label'];
        var html = '';
        var extraClass = '';

        switch(input.type){
            case 'textarea':
                html = '<textarea ';
                if( input.placeholder ){
                    html += 'placeholder="' + $.pixeEscAttr(input.placeholder) + (input.asterisk && !displayLabel? ' *': '') + '" ';
                }
                html += '></textarea>';
                break;
            case 'select':
            case 'select-multiple':
                html  = '<select ';
                html += (input.type == 'select-multiple')? 'multiple ': '';
                html += '>';

                if( input.type == 'select' && input.placeholder ){
                    html += '<option value="" >' + $.pixeEscHtml(input.placeholder) + '</option>';
                }
                if( input.options ){
                    var lines = input.options.split(/\r\n|\r|\n/);
                    for( var i in lines ){
                        var text = lines[i].trim();
                        if( !text ) continue; 

                        html += '<option>' + pixe_esc_html(text) + '</option>';
                    }
                }
                html += '</select>';
                break;
            case 'acceptance':
                displayLabel = false;
                html  = '<label class="pixe-input-choice" >';
                html += '<input type="checkbox" >';
                html += input.label? input.label: '';
                html += '</label>';
                break;
            case 'date':
            case 'time':
                html  = '<input type="' + input.type + '" ></input>';
                break;
            case 'hidden':
                displayLabel = false;
                html  = '<div class="pixe-hidden-input-preview" >Hidden</div>';
                break;
            case 'checkbox':
            case 'radio':
                var lines;
                if( input.options ){
                    lines = input.options.split(/\r\n|\r|\n/);
                }else{
                    lines = ['Option 1', 'Option 2'];
                }

                if( input['checkbox-style'] == 'pill' ){
                    extraClass += ' pixe-style-pill';
                }

                var radioName = (input.type == 'radio')? 'pixe-radio-' + Math.random().toString(36).substr(2, 9): '';

                html += '<div class="pixe-contact-input-group" >';
                for( var i in lines ){
                    var text = lines[i].trim();
                    if( !text ) continue; 

                    html += '<label class="pixe-input-choice" >';
                    html += '<input type="' + $.pixeEscAttr(input.type) + '"' + (radioName? ' name="' + $.pixeEscAttr(radioName) + '"': '') + ' />';
                    html += '<span>' + pixe_esc_html(text) + '</span>';
                    html += '</label>';
                }
                html += '</div>';
                break;
            case 'files':
                html += '<input type="file" multiple />';
                break;

            // text email number tel
            default: 
                var inputType = ['text', 'email', 'number', 'tel', 'url', 'password', 'file'].indexOf(input.type) !== -1? input.type: 'text';
                html  = '<input type="' + $.pixeEscAttr(inputType) + '" ';
                if( input.placeholder ){
                    html += 'placeholder="' + $.pixeEscAttr(input.placeholder) + (input.asterisk && !displayLabel? ' *': '') + '" ';
                }
                html += ' />';
                break;
        }
        
        var ret = '';
        if( html ){
            ret = $('<div class="pixe-contact-input" ></div>');
            ret.attr('data-index', index);
            if( cloneData ){
                ret.data('input', $.pixeClone(input));
            }else{
                ret.data('input', input);
            }
            ret.attr('data-type', input.type);
            ret.addClass(extraClass);

            // html
            var asterisk = input.asterisk? '<span class="pixe-asterisk">*</span>': '';
            if( input.label && displayLabel ){ ret.append('<label>' + input.label + asterisk + '</label>'); } // label
            ret.append(html);
            ret.find('select').each(function(){ Pixe.initSelectBox(this); });

            ret.append('<div class="pixe-extra-settings" ></div>');
        }

        return ret;
    }

    // contact form style
    function pixeSetContactFormStyle(item){
        var settings = item.data('settings');
        var id = '[data-id="' + settings._id + '"]';
        var textInput = id + ' .pixe-contact-input input[type="text"], ' +
                      id + ' .pixe-contact-input input[type="email"], ' +
                      id + ' .pixe-contact-input input[type="tel"], ' +
                      id + ' .pixe-contact-input input[type="number"], ' +
                      id + ' .pixe-contact-input input[type="date"], ' +
                      id + ' .pixe-contact-input input[type="time"], ' +
                      id + ' .pixe-contact-input input[type="url"], ' +
                      id + ' .pixe-contact-input input[type="password"]';
        var textInputHover = id + ' .pixe-contact-input input[type="text"]:hover, ' +
                      id + ' .pixe-contact-input input[type="email"]:hover, ' +
                      id + ' .pixe-contact-input input[type="tel"]:hover, ' +
                      id + ' .pixe-contact-input input[type="number"]:hover, ' +
                      id + ' .pixe-contact-input input[type="date"]:hover, ' +
                      id + ' .pixe-contact-input input[type="time"]:hover, ' +
                      id + ' .pixe-contact-input input[type="url"]:hover, ' +
                      id + ' .pixe-contact-input input[type="password"]:hover';
        var textInputActive = id + ' .pixe-contact-input input[type="text"]:focus, ' +
                      id + ' .pixe-contact-input input[type="email"]:focus, ' +
                      id + ' .pixe-contact-input input[type="tel"]:focus, ' +
                      id + ' .pixe-contact-input input[type="number"]:focus, ' +
                      id + ' .pixe-contact-input input[type="date"]:focus, ' +
                      id + ' .pixe-contact-input input[type="time"]:focus, ' +
                      id + ' .pixe-contact-input input[type="url"]:focus, ' +
                      id + ' .pixe-contact-input input[type="password"]:focus';

        var inputs = settings.inputs? settings.inputs: [];
        var buttonStyle = settings['button-style']? settings['button-style']: {};
        var inputStyle = settings['input-style']? settings['input-style']: {};
        var spaces = settings.spaces? settings.spaces: {};
        var typo = settings.typo? settings.typo: {};
        
        function getCss(device = ''){
            
            var inputBg = inputStyle[device + 'background']? inputStyle[device + 'background']: {};
            var inputBgHover = inputStyle[device + 'background-hover']? inputStyle[device + 'background-hover']: {};
            var inputBgActive = inputStyle[device + 'background-active']? inputStyle[device + 'background-active']: {};

            var ret = '';

            ret += $.pixeSetCss(id + ' .pixe-contact-form', {
                'margin-right': spaces[device + 'col-gap']? '-' + spaces[device + 'col-gap']: '',
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-form label', {
                'color': inputStyle[device + 'label'],
                'margin-bottom': spaces[device + 'label-gap'],
                'custom': $.pixeTypoStyle.getPresetCss(typo['label'], device)
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-form .pixe-contact-input', {
                'padding-right': spaces[device + 'col-gap'],
                'margin-bottom': spaces[device + 'row-gap'],
            });

            // input
            ret += $.pixeSetCss(textInput, {
                'color': inputStyle[device + 'input'],
                'padding': inputStyle[device + 'input-padding'],
                'height': inputStyle[device + 'input-height'],
                'background-color': inputBg['color'],
                'border': inputBg['border'],
                'shadow': inputBg['shadow'],
                'custom': $.pixeTypoStyle.getPresetCss(typo['input'], device)
            });
            ret += $.pixeSetCss(textInputHover, {
                'color': inputStyle[device + 'input-hover'],
                'background-color': inputBgHover['color'],
                'border': inputBgHover['border'],
                'shadow': inputBgHover['shadow'],
            });
            ret += $.pixeSetCss(textInputActive, {
                'color': inputStyle[device + 'input-active'],
                'background-color': inputBgActive['color'],
                'border': inputBgActive['border'],
                'shadow': inputBgActive['shadow'],
            });

            // select
            ret += $.pixeSetCss(id + ' .pixe-contact-input select', {
                'color': inputStyle[device + 'input'],
                'padding': inputStyle[device + 'select-padding'],
                'height': inputStyle[device + 'input-height'],
                'background-color': inputBg['color'],
                'border': inputBg['border'],
                'shadow': inputBg['shadow'],
                'custom': $.pixeTypoStyle.getPresetCss(typo['input'], device)
            });
            ret += $.pixeSetCss(id + ' .pixe-select-box .pixe-icon', {
                right: inputStyle[device + 'select-icon-offset'],
                fill: inputStyle[device + 'select-icon-color']
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input select[multiple]', {
                'height': inputStyle[device + 'select-multi-height']
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input select[multiple] option', {
                'padding-right': inputStyle[device + 'input-padding']? inputStyle[device + 'input-padding']['right']: '',
                'padding-left': inputStyle[device + 'input-padding']? inputStyle[device + 'input-padding']['left']: ''
            });

            // textarea
            ret += $.pixeSetCss(id + ' .pixe-contact-input textarea', {
                'color': inputStyle[device + 'input'],
                'padding': inputStyle[device + 'input-padding'],
                'height': inputStyle[device + 'textarea-height'],
                'background-color': inputBg['color'],
                'border': inputBg['border'],
                'shadow': inputBg['shadow'],
                'custom': $.pixeTypoStyle.getPresetCss(typo['input'], device)
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input textarea:hover', {
                'color': inputStyle[device + 'input-hover'],
                'background-color': inputBgHover['color'],
                'border': inputBgHover['border'],
                'shadow': inputBgHover['shadow'],
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input textarea:focus', {
                'color': inputStyle[device + 'input-active'],
                'background-color': inputBgActive['color'],
                'border': inputBgActive['border'],
                'shadow': inputBgActive['shadow'],
            });

            // choice
            ret += $.pixeSetCss(id + ' label.pixe-input-choice', {
                'color': inputStyle[device + 'choice'],
                'margin-bottom': spaces[device + 'choice-gap'],
                'custom': $.pixeTypoStyle.getPresetCss(typo['choice'], device)
            });
            ret += $.pixeSetCss(id + ' label.pixe-input-choice input', {
                'margin-right': spaces[device + 'choice-text-gap'],
            });

            // pill
            var pillBg = inputStyle[device + 'pill-bg']? inputStyle[device + 'pill-bg']: {};
            var pillBgHover = inputStyle[device + 'pill-bg-hover']? inputStyle[device + 'pill-bg-hover']: {};
            var pillBgActive = inputStyle[device + 'pill-bg-active']? inputStyle[device + 'pill-bg-active']: {};

            var pillWidth = '';
            if( !device && inputStyle['pill-layout'] ){
                pillWidth = '100%';
            }

            ret += $.pixeSetCss(id + ' .pixe-contact-input.pixe-style-pill .pixe-contact-input-group', {
                'gap': inputStyle[device + 'pill-gap'],
                'justify-content': inputStyle[device + 'pill-align']
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input.pixe-style-pill .pixe-contact-input-group label', {
                'width': pillWidth,
                'custom': $.pixeTypoStyle.getPresetCss(typo['pill'], device)
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input.pixe-style-pill span', {
                'padding': inputStyle[device + 'pill-padding'],
                'color': inputStyle[device + 'pill-color'],
                'background-color': pillBg['color'],
                'border': pillBg['border'],
                'shadow': pillBg['shadow'],
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input.pixe-style-pill span:hover', {
                'color': inputStyle[device + 'pill-color-hover'],
                'background-color': pillBgHover['color'],
                'border': pillBgHover['border'],
                'shadow': pillBgHover['shadow'],
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input.pixe-style-pill input:checked + span', {
                'color': inputStyle[device + 'pill-color-active'],
                'background-color': pillBgActive['color'],
                'border': pillBgActive['border'],
                'shadow': pillBgActive['shadow'],
            });

            // placeholder
            ret += $.pixeSetCss(id + ' .pixe-contact-input input, ' + 
                                id + ' .pixe-contact-input textarea', { 
                '--pixe--color--placeholder': $.pixeGetColorCss(inputStyle[device + 'placeholder'])
            });
            ret += $.pixeSetCss(id + ' .pixe-contact-input select.pixe-empty', { 
                'color': $.pixeGetColorCss(inputStyle[device + 'placeholder'])
            });

            // color
            ret += $.pixeSetCss(id + ' .pixe-contact-input .pixe-asterisk', {
                'color': inputStyle[device + 'asterisk'],
            });
            ret += $.pixeSetCss('.pixe-item-contact-form' + id + ' .pixe-error-message', {
                'margin-top': spaces[device + 'message-gap'],
                'color': inputStyle[device + 'error'],
            });
            ret += $.pixeSetCss('.pixe-item-contact-form' + id + ' .pixe-success-message', {
                'margin-top': spaces[device + 'message-gap'],
                'color': inputStyle[device + 'success'],
            });

            // button
            ret += $.pixeSetCss(id + ' .pixe-submit-wrap', {
                'padding-right': spaces[device + 'col-gap'],
                'width': buttonStyle[device + 'column-width']
            });
            ret += $.pixeGetButtonCss2({
                selector: id + ' .pixe-submit-wrap button',
                hoverSelector: id + ' .pixe-submit-wrap button:hover',
                button: buttonStyle,
                typo: typo.button
            }, device);

            // button icon
            var iconStyle = buttonStyle[device + 'icon-style']? buttonStyle[device + 'icon-style']: {};
            var iconStyleHover = buttonStyle[device + 'icon-style-hover']? buttonStyle[device + 'icon-style-hover']: {};
            ret += $.pixeSetIconCss({
                selector: id + ' .pixe-submit-wrap .pixe-icon',
                icon: {
                    width: iconStyle['width'],
                    color: iconStyle['color'],
                    spacing: iconStyle,
                    bg: iconStyle['bg'],
                    'v-offset': iconStyle['v-offset']
                }
            });
            ret += $.pixeSetIconCss({
                selector: id + ' .pixe-submit-wrap:hover .pixe-icon',
                icon: {
                    width: iconStyleHover['width'],
                    color: iconStyleHover['color'],
                    spacing: iconStyleHover,
                    bg: iconStyleHover['bg'],
                    'v-offset': iconStyleHover['v-offset']
                }
            });

            // message
            ret += $.pixeSetCss(id + ' .pixe-success-message, ' +  id + ' .pixe-error-message', {
                'custom': $.pixeTypoStyle.getPresetCss(typo.message, device)
            });

            // input width
            for( var i in inputs ){
                var input = inputs[i];
                if( input.type == 'hidden' ) continue;

                var inputId = id + ' .pixe-contact-input[data-index="' + i + '"]';
                ret += $.pixeSetCss(inputId, { 
                    width: input[device + 'width'],
                    order: input[device + 'order']
                });
            }

            // button position : inset / inset-stack
            // the input field style paints the whole form ( pill ), the input itself turns transparent
            // button position : inset / inset-stack
            // needs exactly one text-like field, other fields ( checkbox, radio, select, textarea ) flow below the pill
            // the form becomes a 2 column grid, the pill is painted by form::before with the input field style
            var textTypes = ['text', 'email', 'tel', 'number', 'url', 'password'];
            var textCount = 0;
            for( var j in inputs ){
                if( textTypes.indexOf(inputs[j].type? inputs[j].type: 'text') >= 0 ) textCount++;
            }

            var layout = buttonStyle[device + 'layout'];
            if( textCount == 1 && (layout == 'inset' || layout == 'inset-stack') ){
                var offset = buttonStyle[device + 'button-offset'] || buttonStyle['tablet-button-offset'] && device == 'mobile-' && buttonStyle['tablet-button-offset'] || buttonStyle['button-offset'] || '6px';
                var rowGap = spaces[device + 'row-gap']? spaces[device + 'row-gap']: (spaces['row-gap']? spaces['row-gap']: '15px');
                var colGap = spaces[device + 'col-gap']? spaces[device + 'col-gap']: (spaces['col-gap']? spaces['col-gap']: '12px');
                var textField = textTypes.map(function(type){
                    return id + ' .pixe-contact-form > .pixe-contact-input[data-type="' + type + '"]';
                }).join(', ');

                ret += $.pixeSetCss(id + ' .pixe-contact-form', {
                    'display': 'grid',
                    'grid-template-columns': 'minmax(0px, 1fr) auto',
                    'column-gap': '0px',
                    'row-gap': rowGap,
                    'align-items': 'center',
                    'margin-right': '0px'
                });
                ret += $.pixeSetCss(id + ' .pixe-contact-form > *', {
                    'grid-column': '1 / -1',
                    'min-width': '0px'
                });
                ret += $.pixeSetCss(id + ' .pixe-contact-form > .pixe-contact-input[data-index]', {
                    'width': 'auto',
                    'padding-right': '0px',
                    'margin-bottom': '0px'
                });

                // pill
                ret += $.pixeSetCss(id + ' .pixe-contact-form::before', {
                    'content': '""',
                    'grid-column': '1 / -1',
                    'grid-row': (layout == 'inset'? '1': '1 / 3'),
                    'align-self': 'stretch',
                    'background-color': inputBg['color']? inputBg['color']: (device? '': '#f1f1f1'),
                    'border': inputBg['border'],
                    'shadow': inputBg['shadow']
                });
                ret += $.pixeSetCss(id + ' .pixe-contact-form:hover::before', {
                    'background-color': inputBgHover['color'],
                    'border': inputBgHover['border'],
                    'shadow': inputBgHover['shadow']
                });
                ret += $.pixeSetCss(id + ' .pixe-contact-form:focus-within::before', {
                    'background-color': inputBgActive['color'],
                    'border': inputBgActive['border'],
                    'shadow': inputBgActive['shadow']
                });

                // the text field label would push the button off center, keep it for screen readers only
                ret += $.pixeSetCss(textField.split(', ').map(function(sel){ return sel + ' > label'; }).join(', '), {
                    'position': 'absolute',
                    'width': '1px',
                    'height': '1px',
                    'margin': '-1px',
                    'padding': '0px',
                    'overflow': 'hidden',
                    'clip': 'rect(0, 0, 0, 0)',
                    'white-space': 'nowrap',
                    'border-width': '0px'
                });

                var boxInput = [textInput, textInputHover, textInputActive].join(', ').split(id + ' .pixe-contact-input ').join(id + ' .pixe-contact-form .pixe-contact-input ');
                ret += $.pixeSetCss(boxInput, {
                    'background-color': 'rgba(0, 0, 0, 0)',
                    'border-width': '0px',
                    'border-radius': '0px',
                    'box-shadow': 'none'
                });

                if( layout == 'inset' ){
                    // column gap ( input spacing ) = space between text and button
                    ret += $.pixeSetCss(textField, {
                        'grid-row': '1',
                        'grid-column': '1',
                        'padding-right': colGap,
                        'z-index': '1'
                    });
                    ret += $.pixeSetCss(id + ' .pixe-contact-form > .pixe-submit-wrap', {
                        'grid-row': '1',
                        'grid-column': '2',
                        'width': 'auto',
                        'padding': { top: offset, right: offset, bottom: offset, left: '0px' },
                        'z-index': '1'
                    });
                }else{
                    // row gap ( input spacing ) = space between input and button
                    ret += $.pixeSetCss(textField, {
                        'grid-row': '1',
                        'grid-column': '1 / -1',
                        'padding': { top: offset, right: offset, bottom: '0px', left: offset },
                        'z-index': '1'
                    });
                    ret += $.pixeSetCss(id + ' .pixe-contact-form > .pixe-submit-wrap', {
                        'grid-row': '2',
                        'grid-column': '1 / -1',
                        'width': 'auto',
                        'padding': { top: '0px', right: offset, bottom: offset, left: offset },
                        'z-index': '1'
                    });
                    ret += $.pixeSetCss(id + ' .pixe-contact-form > .pixe-submit-wrap button', {
                        'width': '100%'
                    });
                }
            }

            return ret;
        }

        // item css
        $.pixeAddCss(item, 'item',  getCss(''));
        $.pixeAddCss(item, 'item',  getCss('tablet-'), 'tablet');
        $.pixeAddCss(item, 'item',  getCss('mobile-'), 'mobile');

        // typo
        $.pixeTypoStyle.setPresetData(item.find('button'), typo['button']);
        $.pixeTypoStyle.setPresetData(item.find('.pixe-success-message, .pixe-error-message'), typo['message']);
        $.pixeTypoStyle.setPresetData(item.find('form'), typo['input']);
        
        var labels = item.find('.pixe-contact-form label');
        $.pixeTypoStyle.setPresetData(labels.not('.pixe-input-choice'), typo['label']);
        
        var pills = item.find('.pixe-contact-input.pixe-style-pill .pixe-input-choice');
        $.pixeTypoStyle.setPresetData(pills, typo['pill']); 
        $.pixeTypoStyle.setPresetData(labels.filter('.pixe-input-choice').not(pills), typo['choice']);

        $.pixeAddTypoDependency(item, [typo['label'], typo['input'], typo['choice'], typo['message'], typo['button'], typo['pill']]);
        $.pixeAddButtonDependency(item, [buttonStyle['button-preset']]);

        $.pixeItem.renderCss(item);
    }

    $.pixeContactFormSettings = {
        
        init: function(settings){

            settings = $.extend({
                item: undefined,
                onClose: undefined
            }, settings);

            var t = this;
            var container = $('<div class="pixe-contact-form-settings pixe-box-sizing" ></div>');
            var tab = $('<div class="pixe-settings-tab" ></div>');
            tab.appendTo(container);

            t.settings = settings;
            t.itemSettings = settings.item.data('settings');
            t.itemHistory = new $.pixeEditHistory(settings.item);

            // init header area
            t.tabHead = $('<div class="pixe-settings-tab-head" ></div>');
            t.tabHead.append('<span data-tab="email" >Email Settings</span>');
            t.tabHead.append('<span data-tab="apps" >Apps' + (pixeContactFormProLocked()? $.pixeProBadge(): '') + '</span>');
            t.tabHead.append('<span data-tab="recaptcha" >reCAPTCHA' + (pixeContactFormProLocked()? $.pixeProBadge(): '') + '</span>');
            t.tabHead.append('<span data-tab="message" >Messages</span>');
            t.tabHead.append($.pixeGetAdminIcon('cancel', { class: 'pixe-close' }));
            tab.append(t.tabHead);

            // init content area
            t.tabContent = $('<div class="pixe-settings-tab-content" ></div>');
            t.changeTab('email');
            tab.append(t.tabContent);

            // get content
            t.tabHead.on('click', '[data-tab]', function(){
                t.changeTab($(this).attr('data-tab'));
            });
            
            // popup
            var lb = new $.pixeLightboxPopup({
                class: 'pixe-lb-contact-form-settings',
                content: container,
                onClose: settings.onClose
            });
            t.tabHead.on('click', '.pixe-close', function(){
                lb.close();
            });

        },

        changeTab: function(activeTab){
            var t = this;
            var tab = t.tabHead.find('[data-tab="' + activeTab + '"]');

            if( tab.hasClass('pixe-active') ) return;
            tab.addClass('pixe-active').siblings().removeClass('pixe-active');

            t.tabContent.empty();
            t.tabContent.removeClass('pixe-with-tab');

            switch(activeTab){
                case 'email':
                    t.getEmailTab();
                    break;
                case 'apps':
                    t.getAppsTab();
                    break;
                case 'recaptcha':
                    t.getRecaptchaTab();
                    break;
                case 'message':
                    t.getMessageTab();
                    break;
            }
        },

        getEmailTab: function(){
            var t = this;
            var slug = 'email-settings';

            var ss = new $.pixeStyleSelector({
                obj: t.itemSettings,
                slug: slug,
                display: 'html',
                onChange: function(value, type){
                    t.itemHistory.onChange(slug);
                }
            });
            ss.getContent(t.tabContent, 'contact-form-settings-email');

            t.tabContent.find('.pixe-shortcode-list-text').on('click', function(){
                var inputs = t.itemSettings.inputs? t.itemSettings.inputs: {};
                t.shortcodeListPopup($(this), inputs);
            });
        },

        shortcodeListPopup: function(button, inputs){
            
            // meta data
            var metaData = {
                'date': 'Date',
                'time': 'Time',
                'page-url': 'Page URL',
                'user-agent': 'User Agent',
                'remote-ip': 'Remote IP'
            };
            
            var content  = '<div class="pixe-settings-tab" >';
            content += '<div class="pixe-settings-tab-head" >';
            content += 'Shortcode List';
            content += $.pixeGetAdminIcon('cancel', { class: 'pixe-close' });
            content += '</div>';
            content += '<div class="pixe-settings-tab-content" >';
            if( inputs ){
                for( var i in inputs ){
                    var input = inputs[i];
                    if( input.type == 'file' || input.type == 'files' || input.type == 'acceptance' ) continue;

                    content += '<div class="pixe-shortcode-list" >';
                    content += '<div class="pixe-head" >' + input['label'] + '</div>';
                    content += '<div class="pixe-tail" >';
                    content += '<span class="pixe-clipboard" >[' + input['name'] + ']</span>';
                    content += $.pixeGetAdminIcon('copy', { class: 'pixe-copy-clipboard' });
                    content += '</div>'; // pixe-tail
                    content += '</div>'; // pixe-shortcode-list
                }
            }

            content += '<div class="pixe-shortcode-list-head" >Meta Data</div>';
            for( var i in metaData ){
                content += '<div class="pixe-shortcode-list" >';
                content += '<div class="pixe-head" >' + metaData[i] + '</div>';
                content += '<div class="pixe-tail" >';
                content += '<span class="pixe-clipboard" >[' + i + ']</span>';
                content += $.pixeGetAdminIcon('copy', { class: 'pixe-copy-clipboard' });
                content += '</div>'; // pixe-tail
                content += '</div>'; // pixe-shortcode-list
            }

            content += '</div>'; // settings tab content
            content += '</div>';

            var popup = new $.pixePopup({
                content: content,
                target: button,
                position: 'right',
                style: 'pixe-popup-shortcode-list'
            });

            if( popup.popupBox ){
                popup.popupBox.pixeCopyClipboard();
                popup.popupBox.on('click', '.pixe-close', function(){
                    popup.close();
                });
            }
        },

        // Pro tab: the Pro notice, then the options dimmed under it (a throwaway object, nothing is saved)
        getRecaptchaTab: function(){
            var t = this;
            var slug = 'recaptcha';
            var ss = new $.pixeStyleSelector({
                obj: { 'recaptcha': $.pixeClone(t.itemSettings['recaptcha'] || {}) },
                slug: slug,
                display: 'html',
                onChange: function(value, type){
                    t.itemHistory.onChange(slug);
                }
            });
            ss.getContent($.pixeProSectionFilter(t.tabContent), 'contact-form-settings-recaptcha');
        },

        getMessageTab: function(){
            var t = this;
            var slug = 'message';
            var ss = new $.pixeStyleSelector({
                obj: t.itemSettings,
                slug: slug,
                display: 'html',
                onChange: function(value, type){
                    t.itemHistory.onChange(slug);
                }
            });
            ss.getContent(t.tabContent, 'contact-form-settings-message');
        },

        getAppsTab: function(){
            var t = this;
            var obj = {
                'mailchimp': $.pixeClone(t.itemSettings['mailchimp'] || {}),
                'active-campaign': $.pixeClone(t.itemSettings['active-campaign'] || {})
            };
            var content = $.pixeProSectionFilter(t.tabContent);
            var options = {
                'mailchimp': {
                    'enable': { 'title': 'Enable Mailchimp', 'type': 'checkbox', 'default': 'no', 'width': '1-1' },
                    'api': { 'title': 'Select API Key', 'type': 'combobox', 'options': { '': 'Select...' }, 'with-default': false, 'width': '1-1' }
                },
                'active-campaign': {
                    'enable': { 'title': 'Enable Active Campaign', 'type': 'checkbox', 'default': 'no', 'width': '1-1' }
                }
            };
            for( var app in options ){
                for( var slug in options[app] ){
                    $.pixeGetInput(slug, obj[app][slug], options[app][slug], content);
                }
            }
        },
    }

})(jQuery);
