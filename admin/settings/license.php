<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    function pixe_plugin_settings_license_script(){
        if( !empty($_GET['refresh']) && check_admin_referer('pixe-license', 'security') ){
            if( function_exists('pixe_pro_daily_schedule') ){
                $status = pixe_pro_daily_schedule();
            }
            
            if( is_wp_error($status) ){
                global $pixe_license_error;
                $pixe_license_error = $status;
            }else{
                wp_safe_redirect(remove_query_arg(array('refresh', 'security')));
                exit;
            }
        }

        pixe_enqueue_admin_styles(array('utility', 'settings'));
        pixe_enqueue_admin_scripts(array('jquery', 'utility'));
    }

    // content area
    function pixe_plugin_settings_license(){
        pixe_plugin_settings_head('license');
?>
<div class="pixe-plugin-settings-content" >
<?php
    if( !is_plugin_active( 'pixebuilder-pro/pixebuilder-pro.php' ) ) {
        pixe_plugin_license_no_pro();
    }else{
        $active = apply_filters('pixe_license_active', false);
        if( $active ){
            pixe_plugin_license_active();
        }else{
            pixe_plugin_license_unactive();
        }
    }
?>
</div>
<?php
    }

    function pixe_plugin_license_no_pro(){
?>
<div class="pixe-plugin-license-notice" >
    <h3><?php echo esc_html__('License is required only for Pro+ version', 'pixebuilder'); ?></h3>
    <p><?php echo esc_html__('It looks like you haven\'t subscribed to Pro+ yet.  Upgrade now to unlock premium features, updates, and priority support', 'pixebuilder'); ?></p>
    <a href="<?php echo esc_url(PIXE_PRICING_URL); ?>?utm_source=license_settings&utm_medium=upgrade_button&utm_campaign=upgrade" target="_blank" ><?php echo esc_html__('Upgrade Now', 'pixebuilder'); ?></a>
</div>
<?php
    }
    function pixe_plugin_license_active(){
?>
<div class="pixe-plugin-settings-tab-content pixe-type-license" >
    <div class="pixe-plugin-settings-tab-head">License Registered Successfully</div>
    <div class="pixe-plugin-license-content" >
        <p><?php echo wp_kses(__('Your license is <strong>active</strong> and fully registered!', 'pixebuilder'), array( 'strong' => true )); ?></p>
        <p><?php echo '<a class="pixe-button" href="' . esc_attr(add_query_arg(array('refresh' => true, 'security' => wp_create_nonce('pixe-license')))) . '" >' . esc_html__('Refresh Status', 'pixebuilder') . '</a>'; ?></p>
        <p><?php echo wp_kses(__('You can manage your licenses, view your sites from your <a href="https://account.pixebuilder.com/" target="_blank" >Account Page</a>.', 'pixebuilder'), array(
            'a' => array('href' => true, 'target' => true),
        ));
        ?></p>
        <p><strong><?php echo esc_html__('To use this license on another site, please uninstall the plugin and deregister it via your account page.', 'pixebuilder'); ?></strong></p>
        <div class="pixe-license-display" ><?php echo esc_html(apply_filters('pixe_license_key', '')); ?></div>
    </div>
</div>
<?php
    }
    function pixe_plugin_license_unactive(){
        global $pixe_license_error;
?>
<div class="pixe-plugin-settings-tab-content pixe-type-license" >
    <div class="pixe-plugin-settings-tab-head">No Active License Detected</div>
    <div class="pixe-plugin-license-content" >
        <?php
            if( !empty($pixe_license_error) && is_wp_error($pixe_license_error) ){
                echo '<p class="pixe-plugin-license-error" >' . esc_html($pixe_license_error->get_error_message()) . '</p>';
            }
        ?>
        <p><strong><?php echo esc_html__('Don\'t have a Pro+ license yet?','pixebuilder'); ?></strong></p>
        <p><?php echo esc_html__('Upgrade now to start using all of PixeBuilder\'s premium features:', 'pixebuilder') ?></p>
        <div style="height: 10px;" ></div>
        <a class="pixe-button" href="<?php echo esc_url(PIXE_PRICING_URL); ?>?source=admin-license" target="_blank" >
            <?php echo esc_html__('Upgrade Now', 'pixebuilder'); ?>
        </a>
        <?php echo '<a class="pixe-button" href="' . esc_attr(add_query_arg(array('refresh' => true, 'security' => wp_create_nonce('pixe-license')))) . '" >' . esc_html__('Refresh Status', 'pixebuilder') . '</a>'; ?>
    </div>
</div>
<?php
    }