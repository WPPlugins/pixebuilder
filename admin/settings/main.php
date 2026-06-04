<?php
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    function pixe_plugin_settings_main_script(){
        
        $active_tab = empty($_GET['type'])? 'layout': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        if( in_array($active_tab, array('layout', 'page-transition')) ){
            pixe_enqueue_admin_styles(array('utility', 'settings'));
            pixe_enqueue_admin_scripts(array('jquery', 'wp-media', 'utility', 'plugin-option'));
            wp_localize_script('pixe-plugin-option', 'pixeData', pixe_plugin_settings_script_data(array('color-preset')));
        }else if( $active_tab == 'typography' ){
            pixe_enqueue_admin_styles(array('utility', 'preset', 'settings'));
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'typo-preset'));
            wp_localize_script('pixe-typo-settings', 'pixeData', pixe_plugin_settings_script_data(array('typo-preset')));
        }else if( $active_tab == 'color' ){
            pixe_enqueue_admin_styles(array('utility', 'preset', 'settings'));
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'sortable', 'color-preset'));
            wp_localize_script('pixe-color-settings', 'pixeData', pixe_plugin_settings_script_data(array('color-preset')));
        }

        do_action('pixe_plugin_settings_main_script', $active_tab);
        
    }

    // main content
    function pixe_plugin_settings_main(){
        pixe_plugin_settings_head('main');

        $active_tab = empty($_GET['type'])? 'layout': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        $tabs = apply_filters('pixe_plugin_settings_main_tab', array(
            'layout' => __('Layout Settings', 'pixebuilder'),
            'typography' => __('Typography', 'pixebuilder'),
            'color' => __('Color', 'pixebuilder'),
            'page-transition' => __('Page Transition', 'pixebuilder')
        ));
        
?>
<div class="pixe-plugin-settings-content" >
    <div class="pixe-plugin-settings-tab" >
        <?php
            foreach( $tabs as $tab_slug => $tab_title ){
                echo '<a ';
                if( $tab_slug == $active_tab ){
                    echo 'href="#" ';
                    echo 'class="pixe-active" ';
                }else{
                    echo 'href="' . esc_attr(add_query_arg(array('type' => $tab_slug))) . '" ';
                }
                echo '>' . esc_html($tab_title) . '</a>';
            }
        ?>
    </div>
    <?php
        switch($active_tab){
            case 'layout':
                echo '<div class="pixe-plugin-settings-tab-content">';
                pixe_plugin_settings_layout();
                echo '</div>';
                break;
            case 'typography':
                echo '<div class="pixe-plugin-settings-tab-content pixe-type-settings pixe-blank">';
                pixe_plugin_settings_typography();
                echo '</div>';
                break;
            case 'color':
                echo '<div class="pixe-plugin-settings-tab-content pixe-type-settings pixe-blank">';
                pixe_plugin_settings_color();
                echo '</div>';
                break;
            case 'page-transition':
                echo '<div class="pixe-plugin-settings-tab-content">';
                pixe_plugin_settings_transition();
                echo '</div>';
                break;
            default: 
                do_action('pixe_plugin_settings_main_tab_content', $active_tab);
                break;
        }
    ?>
</div>
<?php
    }

    // layout
    function pixe_plugin_settings_layout(){
?>
<div class="pixe-plugin-settings-tab-head" ><?php esc_html_e('Layout Settings', 'pixebuilder'); ?></div>
<div class="pixe-plugin-settings-area pixe-width-60" id="pixe-plugin-settings-area" data-type="layout" data-value="<?php
    $value = pixe_get_main_settings('layout');
    if( !empty($value) ){
        echo esc_attr(json_encode($value));
    }
?>" ></div>
<?php
    }

    // typography, color preset
    function pixe_print_plugin_settings_typo_script(){
?>
(function($){
    "use strict";
    $(document).ready(function(){
        $.pixeVariableInit(['typoPreset']);
        $('#pixe-plugin-settings-section').each(function(){
            $.pixeTypoSettings.init({
                container: $(this)
            });
        });
    });
})(jQuery);
<?php
    }
    function pixe_plugin_settings_typography(){
        echo '<div class="pixe-plugin-settings-section" id="pixe-plugin-settings-section" ></div>';

        ob_start(); 
        pixe_print_plugin_settings_typo_script();
        wp_add_inline_script('pixe-inline', ob_get_clean());
    }
    function pixe_print_plugin_settings_color_script(){
?>
(function($){
    "use strict";
    $(document).ready(function(){
        $('#pixe-plugin-settings-section').each(function(){
            $.pixeVariableInit(['colorPreset']);
            $.pixeColorSettings.init({
                container: $(this)
            });
        });
    });
})(jQuery);
<?php
    }
    function pixe_plugin_settings_color(){
        echo '<div class="pixe-plugin-settings-section" id="pixe-plugin-settings-section" ></div>';
        ob_start();
        pixe_print_plugin_settings_color_script();
        wp_add_inline_script('pixe-inline', ob_get_clean());
    }

    // page transition
    function pixe_plugin_settings_transition(){
?>
<div class="pixe-plugin-settings-tab-head" ><?php esc_html_e('Page Transitions', 'pixebuilder'); ?></div>
<div class="pixe-plugin-settings-area" id="pixe-plugin-settings-area" data-type="page-transition" data-value="<?php
    $value = pixe_get_main_settings('page-transition');
    if( !empty($value) ){
        echo esc_attr(json_encode($value));
    }
?>" ></div>
<?php
    }

    function pixe_save_main_settings($type, $value){
        $settings = get_option('pixe_main', array());

        if( !empty($value) ){
            $settings[$type] = $value;
        }else if( !empty($settings[$type]) ){
            unset($settings[$type]);
        }

        if( empty($settings) ){
            delete_option('pixe_main');
        }else{
            update_option('pixe_main', $settings, true);
        }
    }