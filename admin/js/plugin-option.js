(function($){

    $.pixePluginOption = {
        'layout': {
            'page-margin': {
                'title': 'Page Margin',
                'type': 'margin',
            },
            'page-type': {
                'title': 'Page Type',
                'type': 'combobox',
                'options': {
                    '': 'Full Width',
                    'boxed': 'Boxed Width'
                },
                'with-default': false,
                'width': '1-1'
            },
            'boxed-width': {
                'title': 'Box Width',
                'type': 'range-input',
                'range': 'box-width',
                'width': '1-1',
                'condition': { 'page-type': 'boxed' }
            },
            'content-width': {
                'title': 'Content Width',
                'type': 'range-input',
                'range': 'content-width',
                'width': '1-1',
            },
            'body-background': {
                'title': 'Body BG Color',
                'type': 'colordisplay',
                'width': '1-2'
            },
            'boxed-background': {
                'title': 'Boxed BG Color',
                'type': 'colordisplay',
                'width': '1-2',
                'condition': { 'page-type': 'boxed' }
            },
            'content-background': {
                'title': 'Content BG Color',
                'type': 'colordisplay',
                'width': '1-2',
                'condition': { 'page-type': '' }
            },
            'overflow': {
                'title': 'Overflow',
                'type': 'combobox',
                'options': 'overflow',
                'width': '1-1',
            },
            'tablet-breakout': {
                'title': 'Tablet Breakout',
                'type': 'range-input',
                'suffix-text': 'px',
                'min': '600',
                'max': '1200',
                'width': '1-2'
            },
            'mobile-breakout': {
                'title': 'Mobile Breakout',
                'type': 'range-input',
                'suffix-text': 'px',
                'min': '300',
                'max': '900',
                'width': '1-2'
            }
        },
        'general': {
            'builder-post-types': {
                'title': 'Apply PixeBuilder to Post Type',
                'type': 'checkbox-multiple-raw',
                'options': pixeData.postTypes,
                'width': '1-1'
            },
            'builder-user-role': {
                'title': 'Assign PixeBuilder Access by User Role',
                'type': 'checkbox-multiple-raw',
                'callback': 'user-role',
                'width': '1-1',
                'condition': { 'callback': 'pixe-callback' }
            },
            'upload-file-type': {
                'title': 'Security',
                'type': 'checkbox-multiple-raw',
                'options': {
                    'svg': 'Enable SVG Uploads (Required if you\'re using SVG icons)',
                    'json': 'Enable JSON Uploads (Required to export or import custom blocks and pages.)',
                    'fonts': 'Enable Font Uploads (TTF, OTF, WOFF, WOFF2 format)'
                },
                'width': '1-1'
            },
            'tools': {
                'title': 'Tools & Interaction',
                'type': 'checkbox-multiple-raw',
                'options': {
                    'disable-pb-right-click': 'Disable Page Builder Right-Click Controls'
                },
                'width': '1-1'
            },
        },
        'page-transition': {
            'preload': {
                'type': 'ssoption',
                'options': 'page-transition-preloader'
            },
            'overlay': {
                'type': 'ssoption',
                'options': 'page-transition-overlay'
            }
        }
    };

    $.pixePluginSettings = {

        init: function(container){
            var t = this;
            var type = container.attr('data-type');
            var values = container.data('value');
            if( typeof(values) != 'object' || Array.isArray(values) ) values = {};

            var options = $.pixePluginOption[type];

            for( var slug in options ){
                var option = options[slug];

                // style selector
                if( option.type == 'ssoption' ){
                    var ss = new $.pixeStyleSelector({
                        obj: {'': values},
                        slug: '',
                        type: option.options,
                        display: 'html'
                    });
                    ss.getContent(container, option.options);
                }else{
                    var input = $.pixeGetInput(slug, values[slug], option, container);
                    if( option.condition ){
                        input.pixeInputCondition(values);
                    }
                }
            }

            var submitWrap = $('<div class="pixe-input-wrap pixe-input-submit-wrap" data-width="1-1" ></div>');
            submitWrap.insertAfter(container);

            var submitText = container.attr('data-submit-text');
            if( !submitText ) submitText = 'Save Options';

            var submit = $('<div class="pixe-update-plugin-settings" >' + submitText + '</div>');
            submit.appendTo(submitWrap);

            // top note
            if( $.pixePluginOption[type + '-note'] ){
                submitWrap.prepend('<div class="pixe-note">' + $.pixePluginOption[type + '-note'] + '</div>');
            } 

            // on input changes
            container.on('input change pickerchange', '[data-slug]', function(e){
                if( $(this).closest('.pixe-sselector-options').length ) return;
                
                var slug = $(this).attr('data-slug');
                var value = $.pixeGetInputVal($(this));
                $.pixeSetData(values, slug, value);

                // conditional
                container.find('[data-condition]').each(function(){
                    $(this).pixeInputCondition(values);
                });
            });

            // on submit
            submit.on('click', function(){
                if( $(this).hasClass('pixe-loading') ) return;

                var button = $(this);
                button.addClass('pixe-loading');

                t.onUpdateFilter(type, values);

                // update ajax data
                var ajaxData = $.pixeGetAjaxData({
                    action: 'pixe_save_plugin_settings',
                    type: type,
                    value: values
                });

                $.pixeAjax({ 
                    ajaxData: ajaxData,
                    onSuccess: function(){
                        button.removeClass('pixe-loading');
                        $.pixeConfirmationBox({
                            extraClass: 'pixe-style-2',
                            title: 'Settings Saved',
                            message: 'Options successfully saved!',
                            confirmText: '',
                            cancelText: ''
                        });
                    }
                });
            });

        },

        onUpdateFilter: function(type, values){
            if( !values ) return;
            var t = this;

            if( type == 'layout' ){
                var style = $.pixeGetLayoutCss(values);
                $.pixeSetData(values, 'style', style);
            }
        },

    }

    $(document).ready(function(){
        $('#pixe-plugin-settings-area').each(function(){
            $.pixePluginSettings.init($(this));
        });
    });

})(jQuery);