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
?>
<div class="pixe-plugin-settings-content" >
    <div class="pixe-plugin-settings-tab" >
        <div class="pixe-head" ><?php esc_html_e('Services', 'pixebuilder'); ?></div>
        <?php
            // ai
            echo '<a ';
            if( $active_tab == 'ai' ){
                echo 'href="#" class="pixe-active" ';
            }else{
                echo 'href="' . esc_attr(add_query_arg(array('type' => 'ai'))) . '" ';
            }
            echo '>';
            echo '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >';
            echo '<svg width="14" height="11" viewBox="0 0 14 11" fill="none"><path d="M9.90625 3.375H3.65625C2.62072 3.375 1.78125 4.21447 1.78125 5.25V8.375C1.78125 9.41053 2.62072 10.25 3.65625 10.25H9.90625C10.9418 10.25 11.7812 9.41053 11.7812 8.375V5.25C11.7812 4.21447 10.9418 3.375 9.90625 3.375Z" stroke="var(--pixe--svg--color, white)" stroke-width="1.0625"/><path d="M6.78125 0.875V3.375M4.28125 6.5V7.4375M9.28125 6.5V7.4375M0.53125 5.875V7.75M13.0312 5.875V7.75" stroke="var(--pixe--svg--color, white)" stroke-width="1.0625" stroke-linecap="round"/><path d="M6.78125 1.75C7.2645 1.75 7.65625 1.35825 7.65625 0.875C7.65625 0.391751 7.2645 0 6.78125 0C6.298 0 5.90625 0.391751 5.90625 0.875C5.90625 1.35825 6.298 1.75 6.78125 1.75Z" fill="var(--pixe--svg--color, white)"/></svg>';
            echo '</span>';
            esc_html_e('AI', 'pixebuilder'); 
            echo '</a>';

            // send active tab and menu position
            do_action('pixe_plugin_settings_integration_menu', $active_tab, 2);

            // stock image
            echo '<a ';
            if( $active_tab == 'stock-image' ){
                echo 'href="#" class="pixe-active" ';
            }else{
                echo 'href="' . esc_attr(add_query_arg(array('type' => 'stock-image'))) . '" ';
            }
            echo '>';
            echo '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >';
            echo '<svg width="13" height="10" viewBox="0 0 13 10" fill="none"><path d="M0.53125 3.03125C0.53125 2.69973 0.662946 2.38179 0.897366 2.14737C1.13179 1.91295 1.44973 1.78125 1.78125 1.78125H2.71875L3.34375 0.53125H6.46875L7.09375 1.78125H10.5312C10.8628 1.78125 11.1807 1.91295 11.4151 2.14737C11.6496 2.38179 11.7812 2.69973 11.7812 3.03125V8.03125C11.7812 8.36277 11.6496 8.68071 11.4151 8.91513C11.1807 9.14955 10.8628 9.28125 10.5312 9.28125H1.78125C1.44973 9.28125 1.13179 9.14955 0.897366 8.91513C0.662946 8.68071 0.53125 8.36277 0.53125 8.03125V3.03125Z" stroke="var(--pixe--svg--color, #1F1BA5)" stroke-width="1.0625" stroke-linejoin="round"/><path d="M6.15625 7.53125C7.26082 7.53125 8.15625 6.63582 8.15625 5.53125C8.15625 4.42668 7.26082 3.53125 6.15625 3.53125C5.05168 3.53125 4.15625 4.42668 4.15625 5.53125C4.15625 6.63582 5.05168 7.53125 6.15625 7.53125Z" stroke="var(--pixe--svg--color, #1F1BA5)" stroke-width="1.0625"/></svg>';
            echo '</span>';
            esc_html_e('Stock Image Settings', 'pixebuilder'); 
            echo '</a>';

            // recaptcha
            echo '<a ';
            if( $active_tab == 'recaptcha' ){
                echo 'href="#" class="pixe-active" ';
            }else{
                echo 'href="' . esc_attr(add_query_arg(array('type' => 'recaptcha'))) . '" ';
            }
            echo '>';
            echo '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >';
            echo '<svg width="10" height="13" viewBox="0 0 10 13" fill="none"><path d="M4.90625 0.53125L9.28125 2.40625V5.53125C9.28125 8.34375 7.40625 10.5312 4.90625 11.7812C2.40625 10.5312 0.53125 8.34375 0.53125 5.53125V2.40625L4.90625 0.53125Z" stroke="var(--pixe--svg--color, #5B5970)" stroke-width="1.0625" stroke-linejoin="round"/><path d="M3.03125 6.15625L4.28125 7.40625L6.78125 4.90625" stroke="var(--pixe--svg--color, #5B5970)" stroke-width="1.0625" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            echo '</span>';
            esc_html_e('reCAPTCHA', 'pixebuilder'); 
            echo '</a>';

            // mailchimp
            echo '<a ';
            if( $active_tab == 'mailchimp' ){
                echo 'href="#" class="pixe-active" ';
            }else{
                echo 'href="' . esc_attr(add_query_arg(array('type' => 'mailchimp'))) . '" ';
            }
            echo '>';
            echo '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >';
            echo '<svg width="13" height="10" viewBox="0 0 13 10" fill="none"><path d="M10.5312 0.53125H1.78125C1.09089 0.53125 0.53125 1.09089 0.53125 1.78125V8.03125C0.53125 8.72161 1.09089 9.28125 1.78125 9.28125H10.5312C11.2216 9.28125 11.7812 8.72161 11.7812 8.03125V1.78125C11.7812 1.09089 11.2216 0.53125 10.5312 0.53125Z" stroke="var(--pixe--svg--color, #5B5970)" stroke-width="1.0625"/><path d="M1.15625 1.78125L6.15625 5.53125L11.1562 1.78125" stroke="var(--pixe--svg--color, #5B5970)" stroke-width="1.0625" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            echo '</span>';
            esc_html_e('MailChimp', 'pixebuilder'); 
            echo '</a>';

            // active-campaign
            echo '<a ';
            if( $active_tab == 'active-campaign' ){
                echo 'href="#" class="pixe-active" ';
            }else{
                echo 'href="' . esc_attr(add_query_arg(array('type' => 'active-campaign'))) . '" ';
            }
            echo '>';
            echo '<span class="pixe-admin-icon pixe-icon pixe-type-svg" >';
            echo '<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M0.5 4.25V5.5C0.5 5.83152 0.631696 6.14946 0.866116 6.38388C1.10054 6.6183 1.41848 6.75 1.75 6.75H2.375L3.3125 9.5625C3.36965 9.68581 3.46545 9.78714 3.58536 9.85111C3.70528 9.91509 3.84278 9.93823 3.97703 9.91703C4.11128 9.89584 4.23497 9.83145 4.32934 9.73364C4.42371 9.63583 4.48362 9.50992 4.5 9.375V6.75L10.125 9.25V0.5L4.5 3H1.75C1.41848 3 1.10054 3.1317 0.866116 3.36612C0.631696 3.60054 0.5 3.91848 0.5 4.25Z" stroke="var(--pixe--svg--color, #5B5970)" stroke-linejoin="round"/></svg>';
            echo '</span>';
            esc_html_e('Active Campaign', 'pixebuilder'); 
            echo '</a>';
            
        ?>
    </div>
    <?php
        if( has_action('pixe_plugin_settings_integration_content_' . $active_tab) ){
            echo '<div class="pixe-plugin-settings-tab-content">';
            do_action('pixe_plugin_settings_integration_content_' . $active_tab);
            echo '</div>';
        }else if( function_exists('pixe_plugin_settings_integration_content') ){
            echo '<div class="pixe-plugin-settings-tab-content">';
            pixe_plugin_settings_integration_content($active_tab);
            echo '</div>';
        }else{
            pixe_plugin_license_no_pro();
        }
    ?>
</div>
<?php
    }