<?php
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    // template script
    function pixe_plugin_settings_sites_script(){
        pixe_enqueue_admin_styles(array('utility', 'preset', 'settings'));
        pixe_enqueue_admin_scripts(array('jquery', 'utility', 'site-settings'));
        wp_localize_script('pixe-block-settings', 'pixeData', pixe_plugin_settings_script_data(array('sites')));
    }

    // content area
    function pixe_print_plugin_settings_sites_script(){
?>
(function($){
    "use strict";

    $(document).ready(function(){
        var t = $.pixeBlockSettings;

        var container = $('<div class="pixe-template-settings pixe-box-sizing" ></div>');
        var tab = $('<div class="pixe-settings-tab" ></div>');
        tab.appendTo(container);

        t.tabHead = $('<div class="pixe-settings-tab-head" ></div>');
        t.tabHead.append('<span data-tab="sites" class="pixe-text" >' + $.pixeGetAdminIcon('page') + pixei18n.template.siteLibrary + '</span>');
        tab.append(t.tabHead);

        var tabHeadRight = $('<div class="pixe-settings-tab-head-right" ></div>');
        tabHeadRight.append('<div data-tab="favourites" ><svg width="19" height="17" viewBox="0 0 19 17" ><path d="M16.1921 0.908099C13.7721 -0.7419 10.7838 0.0280997 9.17044 1.91643C7.55711 0.0280997 4.56878 -0.751067 2.14878 0.908099C0.865443 1.7881 0.0587762 3.2731 0.00377618 4.8406C-0.124557 8.39727 3.02878 11.2481 7.84128 15.6206L7.93294 15.7031C8.62961 16.3356 9.70211 16.3356 10.3988 15.6939L10.4996 15.6023C15.3121 11.2389 18.4563 8.3881 18.3371 4.83143C18.2821 3.2731 17.4754 1.7881 16.1921 0.908099ZM9.26211 14.2548L9.17044 14.3464L9.07878 14.2548C4.71544 10.3039 1.83711 7.69143 1.83711 5.04227C1.83711 3.20893 3.21211 1.83393 5.04544 1.83393C6.45711 1.83393 7.83211 2.74143 8.31794 3.99727H10.0321C10.5088 2.74143 11.8838 1.83393 13.2954 1.83393C15.1288 1.83393 16.5038 3.20893 16.5038 5.04227C16.5038 7.69143 13.6254 10.3039 9.26211 14.2548Z" /></svg></div>');
        tabHeadRight.appendTo(t.tabHead);

        t.tabContent = $('<div class="pixe-settings-tab-content" ></div>');
        tab.append(t.tabContent);

        $('#pixe-plugin-settings-content').each(function(){
            $(this).append(container);
        });

        t.hideInsertButton = true;
        
        t.changeTab('sites');
        t.tabHead.on('click', '[data-tab]', function(){
            var tab = $(this).attr('data-tab');
            if( $(this).hasClass('pixe-active') && tab == 'favourites' ){
                t.changeTab('sites');
            }else{
                t.changeTab(tab);
            }
        });
    });
})(jQuery);
<?php
    }
    function pixe_plugin_settings_sites(){
        pixe_plugin_settings_head('sites');

        echo '<div class="pixe-plugin-settings-content" id="pixe-plugin-settings-content" ></div>';
        ob_start();
        pixe_print_plugin_settings_sites_script();
        wp_add_inline_script('pixe-inline', ob_get_clean());
    }