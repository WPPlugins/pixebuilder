<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    function pixe_plugin_settings_tools_script(){
        pixe_enqueue_admin_styles(array('utility', 'settings'));
        
        $active_tab = empty($_GET['type'])? 'system-status': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        if( $active_tab == 'maintenance' ){
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'plugin-option'));
            wp_localize_script('pixe-plugin-option', 'pixeData', pixe_plugin_settings_script_data(array('post-type', 'page', 'user-role')));
        }else if( $active_tab == 'replace-url' ){
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'plugin-option'));
            wp_localize_script('pixe-plugin-option', 'pixeData', pixe_plugin_settings_script_data());
        }else if( $active_tab == 'performance' ){
            pixe_enqueue_admin_scripts(array('jquery', 'utility', 'plugin-option'));
            wp_localize_script('pixe-plugin-option', 'pixeData', pixe_plugin_settings_script_data(array('script-handle')));
        }
    }

    // content area
    function pixe_plugin_settings_tools(){
        pixe_plugin_settings_head('tools');

        $active_tab = empty($_GET['type'])? 'system-status': sanitize_text_field(wp_unslash($_GET['type'])); // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Nonce not required: request performs read-only query.
        $tabs = array(
            'system-status' => __('System Status', 'pixebuilder'),
            'maintenance' => __('Maintenance Mode', 'pixebuilder'),
            'performance' => __('Performance', 'pixebuilder')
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
        if( $active_tab == 'system-status' ){
            echo '<div class="pixe-plugin-settings-tab-content">';
            pixe_plugin_settings_system_status();
            echo '</div>';
        }else if( function_exists('pixe_plugin_settings_tools_content') ){
            pixe_plugin_settings_tools_content($active_tab);
        }else{
            pixe_print_plugin_settings_upgrade_notice('tools');
        }
    ?>
    </div>
</div>
<?php
    }

    // system status conteent
    function pixe_plugin_settings_system_status(){
?>
<div class="pixe-plugin-settings-tab-head" ><?php esc_html_e('Server Status', 'pixebuilder'); ?></div>

<div class="pixe-plugin-settings-area" >
    <div class="pixe-plugin-info pixe-type-system" >
        <div class="pixe-head" ><?php esc_html_e('Debug Mode', 'pixebuilder'); ?></div>
        <div class="pixe-tail" ><?php
            if( defined('WP_DEBUG') && WP_DEBUG ){
                esc_html_e('On', 'pixebuilder');
                echo '<span class="pixe-info">' . esc_html__('You should turn debug mode off when you make your site live', 'pixebuilder') . '</span>';
            }else{
                esc_html_e('Off', 'pixebuilder');
            }
        ?></div>
    </div>
    <div class="pixe-plugin-info pixe-type-system" >
        <div class="pixe-head" ><?php esc_html_e('PHP Version', 'pixebuilder'); ?></div>
        <div class="pixe-tail" ><?php
            if( function_exists('phpversion') ){
                echo esc_html(phpversion());
            }else{
                echo '-';
            }
        ?></div>
    </div>
    <div class="pixe-plugin-info pixe-type-system" >
        <div class="pixe-head" >wp_max_upload_size</div>
        <div class="pixe-tail" ><?php
            echo intval(wp_max_upload_size() / 1048576) . 'M';
        ?></div>
    </div>
    <?php if( function_exists('ini_get') ){ ?>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >upload_max_filesize</div>
            <div class="pixe-tail" ><?php
                echo esc_html(ini_get('upload_max_filesize'));
            ?></div>
        </div>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >post_max_size</div>
            <div class="pixe-tail" ><?php
                echo esc_html(ini_get('post_max_size'));
            ?></div>
        </div>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >max_execution_time</div>
            <div class="pixe-tail" ><?php
                echo esc_html(ini_get('max_execution_time'));
            ?></div>
        </div>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >memory_limit</div>
            <div class="pixe-tail" ><?php
                $memory_limit = ini_get('memory_limit');
                echo esc_html($memory_limit);
                if( intval($memory_limit) < 512 ){
                    echo '<span class="pixe-info">' . esc_html__('512M Recommended', 'pixebuilder') . '</span>';
                }
            ?></div>
        </div>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >max_input_vars</div>
            <div class="pixe-tail" ><?php
                $max_input_vars = ini_get('max_input_vars');
                echo esc_html($max_input_vars);
                if( intval($max_input_vars) < 512 ){
                    echo '<span class="pixe-info">' . esc_html__('512M Recommended', 'pixebuilder') . '</div>';
                }
            ?></div>
        </div>
        <div class="pixe-plugin-info pixe-type-system" >
            <div class="pixe-head" >default_socket_timeout</div>
            <div class="pixe-tail" ><?php
                echo esc_html(ini_get('default_socket_timeout'));
            ?></div>
        </div>
    <?php } ?>
    <div class="pixe-plugin-info pixe-type-system" >
        <div class="pixe-head" >suhosin</div>
        <div class="pixe-tail" ><?php
            if( extension_loaded( 'suhosin' ) ){
                echo esc_html__('On', 'pixebuilder');
            }else{
                echo esc_html__('Off', 'pixebuilder');
            }
        ?></div>
    </div>

    <div class="pixe-divider" ></div>

    <div class="pixe-detail" >
        <strong><?php esc_html_e('Recommended Server Settings for Template Import:', 'pixebuilder'); ?></strong><br>
        <?php 
            /* translators: %1$s: PHP setting name max_execution_time, %2$s: recommended seconds value, %3$s: PHP setting name memory_limit, %4$s: recommended memory size */
            echo sprintf(esc_html__('Set %1$s to at least %2$s seconds and %3$s to at least %4$s for smooth page/block import.', 'pixebuilder'), 
                '<strong>max_execution_time</strong>',
                '<strong>300</strong>',
                '<strong>memory_limit</strong>',
                '<strong>512MB</strong>',
            );
        ?>
    </div>
</div>
<?php
    }