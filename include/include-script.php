<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    add_action('wp_enqueue_scripts', 'pixe_enqueue_scroll_anchor_script', 99);
    function pixe_enqueue_scroll_anchor_script(){
        if( !Pixe_Dependency::use_pixebuilder() ) return;

        $general = get_option('pixe_general', array());

        // smooth scroll off : still load the script for links set to jump
        $smooth = !(!empty($general['smooth-anchor-scroll']) && $general['smooth-anchor-scroll'] == 'no');

        ob_start();
        pixe_print_scroll_anchor_script($smooth);
        wp_add_inline_script('pixe-inline', ob_get_clean());
    }

    function pixe_print_scroll_anchor_script( $smooth = true ){
?>
(function(){
    'use strict';

    var smooth = <?php echo $smooth? 'true': 'false'; ?>;

    function getTarget(hash){
        if( !hash || hash == '#' ) return null;

        try{
            hash = decodeURIComponent(hash);
        }catch(e){}

        return document.getElementById(hash.replace(/^#/, ''));
    }

    function isVisible(element){
        if( !element ) return false;
        return !!(element.offsetWidth || element.offsetHeight || element.getClientRects().length);
    }

    function getOffset(){
        var offset = 0;
        var adminBar = document.getElementById('wpadminbar');

        if( isVisible(adminBar) && getComputedStyle(adminBar).position == 'fixed' ){
            offset += adminBar.getBoundingClientRect().height;
        }

        return offset;
    }

    function scrollToTarget(target, updateHash, jump){
        if( !target ) return false;

        var top = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - getOffset());

        // jump : instant scroll even when css scroll-behavior is smooth
        if( jump ){
            var html = document.documentElement;
            var scrollBehavior = html.style.getPropertyValue('scroll-behavior');
            var priority = html.style.getPropertyPriority('scroll-behavior');
            html.style.setProperty('scroll-behavior', 'auto', 'important');
            window.scrollTo(0, top);
            html.style.setProperty('scroll-behavior', scrollBehavior, priority);
        }else{
            window.scrollTo({
                top: top,
                behavior: 'smooth'
            });
        }

        if( updateHash && history.pushState ){
            history.pushState(null, '', '#' + target.id);
        }

        return true;
    }

    function isSamePage(link){
        return link.origin == window.location.origin &&
            link.pathname.replace(/^\//, '') == window.location.pathname.replace(/^\//, '') &&
            link.search == window.location.search;
    }

    // on link clicked
    document.addEventListener('click', function(e){
        var link = e.target.closest? e.target.closest('a[href*="#"]'): null;
        if( !link || !link.hash || !isSamePage(link) ) return;

        var jump = link.getAttribute('data-pixe-anchor-scroll') == 'jump';
        if( !smooth && !jump ) return;

        var target = getTarget(link.hash);
        if( !target ) return;

        e.preventDefault();
        scrollToTarget(target, true, jump);
    });

    // on load with hash
    if( smooth ) window.addEventListener('load', function(){
        var target = getTarget(window.location.hash);
        if( !target ) return;

        setTimeout(function(){
            scrollToTarget(target, false);
        }, 1);
    });
})();
<?php
    }
