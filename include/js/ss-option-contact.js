(function($){
    "use strict";

    // contact form (free). Pro options are shown locked. With a Pro license PixeBuilder Pro dequeues this
    // file (handle pixe-ss-option-contact-js) and loads its own option sets instead.
    $.pixeContactFormFree = true;
    function pixeContactFormProLocked(){
        return (typeof(pixePP) === 'undefined' || !pixePP.active);
    }
    // Pro option: PRO badge on the label, dimmed and not clickable (same as other Pro options)
    function pixeContactFormProOption(option){
        if( pixeContactFormProLocked() ){
            option.title = option.title + $.pixeProBadge();
            option.class = ((option.class || '') + ' pixe-pro-content-restrict').trim();
        }
        return option;
    }
    $.pixeStyleSelectorOption['contact-form-preview'] = {
        'title': 'Preview Settings',
        'tip-text': 'Preview different front-end scenarios in the backend',
        'options': {
            'state': {
                'title': 'State',
                'type': 'combobox',
                'options': {
                    'default': 'Default',
                    'success': 'Success',
                    'error': 'Error',
                    'required': 'Required Field'
                },
                'default': 'default',
                'with-default': false,
                'width': '1-1'
            }
        }
    }

    $.pixeStyleSelectorOption['contact-form-settings-message'] = function(){
        return {
            'options': {
                'success': {
                    'title': 'Success Message',
                    'type': 'text',
                    'width': '1-1',
                    'placeholder': pixeContactMessage['success']
                },
                'wrong': {
                    'title': 'Wrong Format Warning',
                    'type': 'text',
                    'width': '1-1',
                    'placeholder': pixeContactMessage['wrong']
                },
                'blank': {
                    'title': 'Black Field When Required',
                    'type': 'text',
                    'width': '1-1',
                    'placeholder': pixeContactMessage['blank']
                },
                'acceptance': {
                    'title': 'Acceptance Required',
                    'type': 'text',
                    'width': '1-1',
                    'placeholder': pixeContactMessage['acceptance']
                },
                'error': {
                    'title': 'Server Error Message',
                    'type': 'text',
                    'width': '1-1',
                    'placeholder': pixeContactMessage['error']
                },
            }
        };
    }
    $.pixeStyleSelectorOption['contact-form-settings-recaptcha'] = function(){
        return {
            'options': {
                'enable': {
                    'title': 'Turn reCAPTCHA On',
                    'type': 'checkbox',
                    'default': 'no',
                    'width': '1-1'
                },
            }
        };
    }
    $.pixeStyleSelectorOption['contact-form-settings-email'] = function(){
        var pro = pixeContactFormProOption;
        return {
            'options': {
                'subject': {
                    'title': 'Subject',
                    'type': 'text',
                    'width': '1-1'
                },
                'email-to': {
                    'title': 'Email To',
                    'type': 'text',
                    'width': '1-2',
                    'placeholder': 'Site admin email'
                },
                'reply-to': {
                    'title': 'Reply To',
                    'type': 'text',
                    'width': '1-2'
                },
                'enable-custom-message': pro({
                    'title': 'Custom Message',
                    'type': 'checkbox',
                    'default': 'no',
                    'width': '1-1'
                }),
                'message': pro({
                    'title': 'Message (Use shortcodes for fields. See the <a class="pixe-shortcode-list-text" href="#">shortcode list</a>.)',
                    'type': 'textarea',
                    'width': '1-1',
                    'condition': { 'enable-custom-message': 'yes' }
                }),
                'from-email': pro({
                    'title': 'From Email',
                    'type': 'text',
                    'width': '1-2'
                }),
                'from-name': pro({
                    'title': 'From Name',
                    'type': 'text',
                    'width': '1-2'
                }),
                'cc': pro({
                    'title': 'Cc',
                    'type': 'text',
                    'width': '1-2'
                }),
                'bcc': pro({
                    'title': 'Bcc',
                    'type': 'text',
                    'width': '1-2'
                }),
                'type': pro({
                    'title': 'Type',
                    'type': 'combobox',
                    'options': {
                        '': 'Plain Text',
                        'html': 'HTML'
                    },
                    'with-default': false,
                    'width': '1-1',
                }),
            }
        };
    }
    $.pixeStyleSelectorOption['contact-form-button-style'] = {
        'title': 'Button Style',
        'pointer-state': true,
        'device-selector': true,
        'data-callback': 'input-button-style2-p',
        'options': {
            'button-preset': {
                'title': 'Button Preset',
                'type': 'button-preset-combobox',
                'width': '1-1',
                'device-selector': false,
                'pointer-state': false
            },
            'text': {
                'title': 'Button Text',
                'type': 'combobox',
                'options': {
                    'none': 'None',
                    'custom': 'Custom'
                },
                'width': '1-1',
                'device-selector': false,
                'pointer-state': false
            },
            'title': {
                'title': 'Submit Text',
                'type': 'text',
                'width': '1-1',
                'condition': { 'text': 'custom' },
                'device-selector': false,
                'pointer-state': false
            },
            'aria-label': {
                'title': 'Aria Label',
                'type': 'text',
                'tip-text': 'Use this to provide an accessible name for buttons or links without visible text',
                'width': '1-1',
                'device-selector': false,
                'pointer-state': false
            },
            'icon': {
                'title': 'Image / Icon',
                'type': 'ssdisplay',
                'ss-type': 'link-icon-button-ns',
                'ss-icon': 'pixe-svg-icon',
                'width': '1-2',
                'pointer-state': false,
                'device-selector': false
            },
            'icon-style': {
                'title': 'Icon Style',
                'type': 'ssdisplay',
                'ss-type': 'link-icon-button-s',
                'ss-icon': 'pixe-svg-icon',
                'width': '1-2',
                'pointer-state': false,
            },
            'align': {
                'title': 'Alignment',
                'type': 'radioicon',
                'tip-text': 'Only applies when Button Position is Default.',
                'options': 'alignment',
                'width': '1-2',
                'pointer-state': false
            },
            'layout': {
                'title': 'Button Position',
                'type': 'combobox',
                'options': {
                    '': 'Default',
                    'inset': 'Inset (same row)',
                    'inset-stack': 'Inset (stacked)'
                },
                'tip-text': 'Inset needs exactly one text field (text, email, tel, number, url, password). Checkbox, radio, select and textarea fields show below the pill. With more text fields the form keeps the default layout.',
                'width': '1-2',
                'pointer-state': false,
                'with-default': false
            },
            'button-offset': {
                'title': 'Button Offset',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2',
                'condition': { 'layout': ['inset', 'inset-stack'] },
                'pointer-state': false
            },
            'column-width': {
                'title': 'Container Width',
                'tip-text': 'Only applies when Button Position is Default.',
                'type': 'range-input',
                'range': 'column',
                'width': '1-2',
                'filter': 'item-width',
                'pointer-state': false
            },
            'width-type': {
                'title': 'Button Width',
                'tip-text': 'Inset (stacked) always uses full width.',
                'type': 'combobox',
                'options': {
                    'full': 'Full Width',
                    'min-width': 'Min Width',
                    'auto': 'Auto'
                },
                'width': '1-2',
                'device-selector': false,
                'pointer-state': false
            },
            'width': {
                'title': 'Min Width',
                'type': 'range-input',
                'range': 'button-width',
                'width': '1-2',
                'condition': { 'width-type': 'min-width' },
                'device-selector': false,
                'pointer-state': false
            },
            'height': {
                'title': 'Button Height',
                'type': 'range-input',
                'range': 'input-height',
                'width': '1-2',
                'device-selector': false,
                'pointer-state': false
            },
            'alignment': {
                'title': 'Text Alignment',
                'type': 'combobox',
                'options': { 
                    'flex-start': 'Flex Start',
                    'flex-end': 'Flex End',
                    'center': 'Center',
                    'space-between': 'Space Between',
                },
                'width': '1-2',
                'condition': { 'width-type': ['min-width', 'full'] }
            },
            'padding': {
                'title': 'Padding',
                'type': 'padding',
                'pointer-state': false
            },
            'margin': {
                'title': 'Margin',
                'type': 'margin',
                'pointer-state': false
            },
            'background': {
                'title': 'Button Style',
                'type': 'ssdisplay',
                'ss-title': 'Button Style',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'text-color': {
                'title': 'Text Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2'
            },
        }
    }
    $.pixeStyleSelectorOption['contact-form-field-style'] = {
        'title': 'Field Style',
        'type': 'tab',
        'options': ['contact-form-input-style', 'contact-form-pill-style']
    }
    $.pixeStyleSelectorOption['contact-form-pill-style'] = {
        'title': 'Pill Style',
        'device-selector': true,
        'pointer-state': 'active',
        'options': {
            'pill-color': {
                'title': 'Text Color',
                'type': 'colordisplay',
                'gradient': false,
                'width': '1-2'
            },
            'pill-bg': {
                'title': 'Background Style',
                'type': 'ssdisplay',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-2'
            },
            'pill-padding': {
                'title': 'Padding',
                'type': 'padding',
                'pointer-state': false
            },
            'pill-layout': {
                'title': 'Layout',
                'type': 'combobox',
                'options': {
                    '': 'Inline',
                    'stack': 'Stack'
                },
                'width': '1-2',
                'device-selector': false,
                'pointer-state': false,
                'with-default': false
            },
            'pill-gap': {
                'title': 'Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2',
                'pointer-state': false
            },
            'pill-align': {
                'title': 'Alignment',
                'type': 'radioicon',
                'options': 'alignment',
                'width': '1-1',
                'pointer-state': false
            },
        }
    }
    $.pixeStyleSelectorOption['contact-form-input-style'] = {
        'title': 'Input Style',
        'device-selector': true,
        'pointer-state': 'active',
        'options': {
            'show-label': {
                'title': 'Show Label',
                'type': 'checkbox',
                'default': 'yes',
                'width': '1-1',
                'device-selector': false,
                'pointer-state': false
            },
            'input-padding': {
                'title': 'Input Padding',
                'type': 'padding',
                'pointer-state': false
            },
            'select-padding': {
                'title': 'Select Padding',
                'type': 'padding',
                'pointer-state': false
            },
            'select-icon-offset': {
                'title': 'Select Icon Offset',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2',
                'pointer-state': false
            },
            'select-icon-color': {
                'title': 'Select Icon Color',
                'type': 'colordisplay',
                'width': '1-2',
                'gradient': false
            },
            'input-height': {
                'title': 'Input Height',
                'type': 'range-input',
                'suffix': 'px',
                'min': 0,
                'max': 90,
                'width': '1-2',
                'pointer-state': false
            },
            'textarea-height': {
                'title': 'Textarea Height',
                'type': 'range-input',
                'suffix': 'px',
                'min': 50,
                'max': 300,
                'width': '1-2',
                'pointer-state': false
            },
            'select-multi-height': {
                'title': 'Select Multi Height',
                'type': 'range-input',
                'suffix': 'px',
                'min': 50,
                'max': 300,
                'width': '1-1'
            },
            'background': {
                'title': 'Input Field Style',
                'type': 'ssdisplay',
                'ss-title': 'Input Field Style',
                'ss-type': 'inline-bg-style',
                'ss-icon': 'pixe-svg-color',
                'width': '1-1'
            },
            'label': {
                'title': 'Label Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
            'input': {
                'title': 'Input Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2'
            },
            'placeholder': {
                'title': 'Placeholder Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
            'choice': {
                'title': 'Choice Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
            'success': {
                'title': 'Success Message',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
            'error': {
                'title': 'Error Message',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
            'asterisk': {
                'title': 'Asterisk Color',
                'type': 'colordisplay',
                'color-type': 'plain-color',
                'width': '1-2',
                'pointer-state': false
            },
        }
    }
    $.pixeStyleSelectorOption['contact-form-typo'] = {
        'title': 'Typo Settings',
        'options': {
            'label': {
                'title': 'Label',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
            'input': {
                'title': 'Input',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
            'choice': {
                'title': 'Choice',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
            'pill': {
                'title': 'Pill',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
            'message': {
                'title': 'Message',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
            'button': {
                'title': 'Button',
                'type': 'ssdisplay',
                'ss-type': 'typography',
                'ss-icon': 'pixe-svg-typo',
                'width': '1-2'
            },
        }
    }
    $.pixeStyleSelectorOption['contact-form-spaces'] = {
        'title': 'Input Spacing',
        'options': {
            'label-gap': {
                'title': 'Label Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-1'
            },
            'row-gap': {
                'title': 'Row Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'col-gap': {
                'title': 'Column Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'choice-text-gap': {
                'title': 'Choice Text Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'choice-gap': {
                'title': 'Choices Gap',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
            'message-gap': {
                'title': 'Message Spacing',
                'type': 'range-input',
                'range': 'gap',
                'width': '1-2'
            },
        }
    }
    // Pro field types stay in the list, dimmed with a PRO badge; picking one opens the upgrade popup.
    var pixeContactFormProTypes = ['date', 'time', 'password', 'hidden', 'file', 'files'];
    $.pixeStyleSelectorOption['contact-form-input'] = function(){
        var locked = pixeContactFormProLocked();
        var types = {
            '': 'Text',
            'email': 'Email',
            'number': 'Number',
            'tel': 'Tel',
            'textarea': 'Textarea',
            'select': 'Select',
            'select-multiple': 'Select Multiple',
            'checkbox': 'Checkbox',
            'radio': 'Radio Button',
            'acceptance': 'Acceptance',
            'date': 'Date',
            'time': 'Time',
            'password': 'Password',
            'hidden': 'Hidden',
            'file': 'Upload',
            'files': 'Upload Multiple',
        };
        if( locked ){
            pixeContactFormProTypes.forEach(function(type){
                types[type] = '<span class="pixe-contact-form-pro-type" >' + types[type] + $.pixeProBadge() + '</span>';
            });
        }

        return {
        'title': 'Field Settings',
        'device-selector': true,
        'options': {
            'type': {
                'title': 'Type',
                'type': 'combobox',
                'options': types,
                'width': '1-2',
                'with-default': false,
                'device-selector': false,
                'popup-class': 'pixe-contact-form-type-popup',
                'defaultFilter': true,
                'contentFilter': function(content, combobox, popup){
                    if( !locked ) return;
                    content.on('click', '.pixe-option', function(e){
                        if( pixeContactFormProTypes.indexOf(String($(this).data('value'))) < 0 ) return;

                        e.stopImmediatePropagation();
                        popup.close();
                        $.pixeProPopupNotice('contact-form');
                    });
                }
            },
            'checkbox-style': pixeContactFormProOption({
                'title': 'Display Style',
                'type': 'combobox',
                'options': {
                    'pill': 'Pill'
                },
                'condition': { 'type': ['checkbox', 'radio'] },
                'width': '1-2'
            }),
            'width': {
                'title': 'Width',
                'type': 'range-input',
                'range': 'column',
                'width': '1-2',
                'filter': 'item-width',
            },
            'name': {
                'title': 'Name',
                'type': 'text',
                'width': '1-1',
                'condition': { 'callback': 'pixe-callback' },
                'callback': function(input, type){
                    var inputField = input.find('input'); 
                    var clipboard = input.find('.pixe-clipboard');
                    clipboard.html('['  + $.pixeToSlug(inputField.val()) + ']');
                    return true;
                },
                'device-selector': false,
                'description-top': 'Only lowercase English letters and hyphens are allowed. <br>',
                'description-bottom': 'Shortcode: <span class="pixe-clipboard" >[]</span><div class="pixe-svg-preset pixe-svg-copy-s pixe-copy-clipboard" ></div>' 

            },
            'label': {
                'title': 'Label',
                'type': 'textarea',
                'width': '1-1',
                'device-selector': false,
                'condition': { 'type': '!hidden' }
            },
            'value': {
                'title': 'Value',
                'type': 'text',
                'width': '1-1',
                'device-selector': false,
                'condition': { 'type': ['hidden', 'acceptance'] }
            },
            'placeholder': {
                'title': 'Placeholder',
                'type': 'text',
                'width': '1-1',
                'device-selector': false,
                'condition': { 'type': ['', 'email', 'number', 'tel', 'textarea', 'select', 'password'] }
            },
            'options':{
                'title': 'Options (Separated by Line Breaks)',
                'type': 'textarea',
                'width': '1-1',
                'device-selector': false,
                'condition': { 'type': ['select', 'select-multiple', 'checkbox', 'radio'] }
            },
            'required': {
                'title': 'Required',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-2',
                'device-selector': false,
                'condition': { 'type': ['', 'email', 'number', 'tel', 'textarea', 'select', 'select-multiple', 'checkbox', 'radio', 'date', 'time', 'password', 'file', 'files', 'acceptance'] }
            },
            'asterisk': {
                'title': 'Show Asterisk',
                'type': 'checkbox',
                'default': 'no',
                'width': '1-2',
                'device-selector': false,
                'condition': { 'type': ['', 'email', 'number', 'tel', 'textarea', 'select', 'select-multiple', 'checkbox', 'radio', 'date', 'time', 'password', 'file', 'files'] }
            },
            'order': {
                'title': 'Bottom Order',
                'type': 'range-input',
                'min': 0,
                'max': 100,
                'width': '1-1',
                'description-bottom': 'Set how far down this input appears. Higher number = lower position.',
                'device-selector': false
            }
        }
    };
    }

})(jQuery);
