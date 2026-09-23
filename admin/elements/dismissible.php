<?php
    if( !defined('ABSPATH') ) exit;

    // dismissible script
    function pixe_render_dismissible($settings){
        $data = empty($settings['dismissible'])? array(): $settings['dismissible'];
        if( empty($data['enable-dismiss']) || $data['enable-dismiss'] !== 'yes' ) return '';

        $data['storage-key'] = empty($data['storage-key'])?
            'pixe-dismissible-' . ($settings['_id'] ?? '') . '-' . md5(wp_json_encode($settings['_elements'] ?? array())):
            'pixe-dismissible-' . $data['storage-key'];
        $icon = empty($data['icon'])? pixe_icon_preset('close'): pixe_get_icon($data['icon']);
        $label = empty($data['aria-label'])? 'Close': $data['aria-label'];
        return '<span role="button" tabindex="0" class="pixe-dismissible-close" aria-label="' . esc_attr($label) . '" data-dismissible="' . esc_attr(wp_json_encode($data)) . '">' . $icon . '</span>';
    }

    function pixe_dismissible_style(){
?>
.pixe-dismissible-close{ position: relative; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; 
    font-size: 10px; line-height: 1; cursor: pointer; z-index: 1000; }
.pixe-dismissible-close svg, 
.pixe-dismissible-close img{ display: block; width: 1em; height: 1em; }
.pixe-wrapper > .pixe-dismissible-close, 
.pixe-column > .pixe-dismissible-close{ position: absolute; top: 10px; right: 10px; }
<?php
    }
    Pixe_Dependency::get()->register_style('dismissible', 'pixe_dismissible_style');

    function pixe_dismissible_script(){
?>
$(function(){
    $('[data-dismissible]').each(function(){
        var button = $(this), container = button.closest('.pixe-wrapper, .pixe-column');
        if( !container.length || button.data('dismissible-ready') ) return;
        button.data('dismissible-ready', true);
        var options = button.data('dismissible'), key = options['storage-key'];
        var mode = options['remember-choice'] || '';
        var day = 86400000, now = Date.now();
        function number(name, fallback){
            var value = options[name];
            return value !== undefined && value !== '' && isFinite(Number(value))? Math.max(0, Number(value)): fallback;
        }
        function read(storage, name){
            try { return JSON.parse(window[storage].getItem(name)) || {}; } catch(e){ return {}; }
        }
        function write(storage, name, value){
            try { window[storage].setItem(name, JSON.stringify(value)); } catch(e){}
        }
        var storage = mode === 'session'? 'sessionStorage': 'localStorage';
        var dismissed = mode === ''? {}: read(storage, key);
        var views = read('localStorage', key + '-views');
        if( views.until && views.until <= now ) views = {};
        if( dismissed.forever || dismissed.until > now || (options['stop-showing-after-views'] === 'yes' && views.until > now) ){
            container.hide();
            return;
        }
        function hide(){
            var animation = options['close-animation'] || 'slide-up';
            var duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches? 0: number('duration', 300);
            if( animation === 'none' ) container.hide();
            else if( animation === 'fade' ) container.fadeOut(duration);
            else container.slideUp(duration);
        }
        button.on('keydown.pixeDismissible', function(event){
            if( event.key !== 'Enter' && event.key !== ' ' ) return;
            event.preventDefault();
            event.stopPropagation();
            if( !event.repeat ) button.trigger('click');
        });
        button.on('click.pixeDismissible', function(event){
            event.preventDefault();
            event.stopPropagation();
            if( mode !== '' ){
                write(storage, key, mode === 'forever' || mode === 'session'?
                    { forever: true }: { until: Date.now() + number('hide-for-days', 7) * day });
            }
            hide();
        });
        function updateVisibility(){
            var hidden = options['hide-on'] || [];
            button.toggle(hidden.indexOf(window.pixeDisplay || 'desktop') < 0);
        }
        button.hide();
        setTimeout(function(){
            updateVisibility();
            $(window).on('resize', updateVisibility);
        }, number('show-button-after', 0));
        if( options['stop-showing-after-views'] === 'yes' ){
            var observer = new IntersectionObserver(function(entries){
                if( !entries.some(function(entry){ return entry.isIntersecting; }) ) return;
                observer.disconnect();
                views.count = (Number(views.count) || 0) + 1;
                if( views.count >= Math.max(1, number('show-times', 3)) ){
                    views.until = Date.now() + number('then-hide-for-days', 7) * day;
                }
                write('localStorage', key + '-views', views);
            });
            observer.observe(container[0]);
        }
    });
});
<?php
    }
    Pixe_Dependency::get()->register_script('dismissible', 'pixe_dismissible_script');
