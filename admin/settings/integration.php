<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    function pixe_plugin_settings_integration_script(){
        pixe_enqueue_admin_styles(array('utility', 'settings'));

        $active_tab = empty($_GET['type'])? 'ai': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        if( in_array($active_tab, array('ai', 'stock-image', 'recaptcha')) ){
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'plugin-option'));
            wp_localize_script('pixe-plugin-option', 'pixeData', pixe_plugin_settings_script_data());
        }
    }

    // content area
    function pixe_plugin_settings_integration(){
        pixe_plugin_settings_head('integration');

        $active_tab = empty($_GET['type'])? 'ai': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        $tabs = array(
            'ai' => __('AI Integration', 'pixebuilder'),
            'stock-image' => __('Stock Image Settings', 'pixebuilder'),
            'recaptcha' => __('reCAPTCHA', 'pixebuilder'),
            'mailchimp' => __('MailChimp', 'pixebuilder'),
            'active-campaign' => __('Active Campaign', 'pixebuilder'),
        );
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
        if( function_exists('pixe_plugin_settings_integration_content') ){
            echo '<div class="pixe-plugin-settings-tab-content pixe-type-' . esc_attr($active_tab) . '">';
            pixe_plugin_settings_integration_content($active_tab);
            echo '</div>';
        }else{
            pixe_print_plugin_settings_upgrade_notice('integration');
        }
    ?>
</div>
<?php
    }