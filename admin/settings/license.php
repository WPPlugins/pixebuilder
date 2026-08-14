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
<div class="pixe-plugin-settings-tab-content pixe-type-license" >
    <div class="pixe-plugin-settings-tab-inner" >
        <div class="pixe-plugin-license-head pixe-inactive" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" ><path d="M12.042 5.37533L13.9587 7.29199C14.1144 7.44468 14.3239 7.53021 14.542 7.53021C14.7601 7.53021 14.9696 7.44468 15.1253 7.29199L16.8753 5.54199C17.028 5.38622 17.1135 5.17679 17.1135 4.95866C17.1135 4.74053 17.028 4.5311 16.8753 4.37533L14.9587 2.45866M16.6253 0.791992L8.62533 8.79199M9.95866 12.042C9.95866 14.5733 7.90663 16.6253 5.37533 16.6253C2.84402 16.6253 0.791992 14.5733 0.791992 12.042C0.791992 9.51069 2.84402 7.45866 5.37533 7.45866C7.90663 7.45866 9.95866 9.51069 9.95866 12.042Z" stroke="#8A88A0" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div class="pixe-content" >
                <div class="pixe-title" ><?php esc_html_e('No License Activated', 'pixebuilder'); ?></div>
                <div class="pixe-description" ><?php echo wp_kses(__('License is required only for the <strong>Pro+ version</strong>.', 'pixebuilder'), array('strong' => array())); ?></div>
            </div>
            <div class="pixe-status" ><span></span><?php esc_html_e('Inactive', 'pixebuilder'); ?></div>
        </div>
        <div class="pixe-plugin-license-content pixe-inactive" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="28" height="31" viewBox="0 0 28 31" fill="none"><path d="M2.4215 18.0037C2.15341 18.0046 1.89058 17.9294 1.66352 17.7869C1.43646 17.6444 1.2545 17.4404 1.13878 17.1985C1.02306 16.9567 0.97833 16.687 1.00979 16.4208C1.04125 16.1546 1.1476 15.9027 1.3165 15.6945L15.3415 1.24452C15.4467 1.12309 15.5901 1.04103 15.7481 1.01181C15.906 0.982594 16.0693 1.00796 16.2109 1.08374C16.3526 1.15952 16.4643 1.28121 16.5277 1.42884C16.5911 1.57647 16.6024 1.74127 16.5598 1.89619L13.8398 10.4245C13.7596 10.6392 13.7327 10.8701 13.7613 11.0974C13.79 11.3248 13.8733 11.5418 14.0043 11.7299C14.1352 11.9179 14.3098 12.0714 14.5131 12.1772C14.7164 12.2829 14.9423 12.3378 15.1715 12.337H25.0882C25.3562 12.3361 25.6191 12.4113 25.8461 12.5538C26.0732 12.6963 26.2552 12.9004 26.3709 13.1422C26.4866 13.384 26.5313 13.6537 26.4999 13.9199C26.4684 14.1862 26.3621 14.438 26.1932 14.6462L12.1682 29.0962C12.063 29.2176 11.9196 29.2997 11.7616 29.3289C11.6036 29.3581 11.4404 29.3328 11.2987 29.257C11.157 29.1812 11.0453 29.0595 10.9819 28.9119C10.9185 28.7642 10.9072 28.5994 10.9498 28.4445L13.6698 19.9162C13.75 19.7015 13.777 19.4706 13.7483 19.2433C13.7197 19.0159 13.6363 18.7989 13.5054 18.6108C13.3744 18.4228 13.1998 18.2693 12.9965 18.1635C12.7932 18.0578 12.5673 18.0029 12.3382 18.0037H2.4215Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
            </div>
            <div class="pixe-title" ><?php esc_html_e('Upgrade to Pro+', 'pixebuilder'); ?></div>
            <div class="pixe-description" ><?php esc_html_e('It looks like you haven\'t subscribed to Pro+ yet. Upgrade now to unlock premium features, updates, and priority support.', 'pixebuilder'); ?></div>
            <?php 
                echo '<a class="pixe-button" href="' . esc_url(PIXE_PRICING_URL . '?utm_source=plugin-settings&utm_medium=license') . '" target="_blank" >';
                echo '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" ><path d="M5.95303 9.66056C5.89354 9.42999 5.77336 9.21957 5.60499 9.05119C5.43661 8.88282 5.22619 8.76264 4.99562 8.70316L0.908181 7.64915C0.838445 7.62935 0.777069 7.58735 0.733365 7.52952C0.689661 7.47168 0.666016 7.40117 0.666016 7.32868C0.666016 7.25619 0.689661 7.18568 0.733365 7.12784C0.777069 7.07001 0.838445 7.02801 0.908181 7.00822L4.99562 5.95354C5.22611 5.89412 5.43648 5.77404 5.60484 5.60579C5.77321 5.43753 5.89344 5.22725 5.95303 4.99681L7.00703 0.909363C7.02663 0.839352 7.06858 0.777673 7.12651 0.733736C7.18443 0.689798 7.25513 0.666016 7.32783 0.666016C7.40053 0.666016 7.47124 0.689798 7.52916 0.733736C7.58708 0.777673 7.62904 0.839352 7.64863 0.909363L8.70197 4.99681C8.76145 5.22738 8.88164 5.4378 9.05001 5.60617C9.21839 5.77455 9.4288 5.89473 9.65937 5.95421L13.7468 7.00755C13.8171 7.02694 13.8791 7.06885 13.9233 7.12686C13.9674 7.18487 13.9914 7.25577 13.9914 7.32868C13.9914 7.4016 13.9674 7.4725 13.9233 7.5305C13.8791 7.58851 13.8171 7.63043 13.7468 7.64981L9.65937 8.70316C9.4288 8.76264 9.21839 8.88282 9.05001 9.05119C8.88164 9.21957 8.76145 9.42999 8.70197 9.66056L7.64797 13.748C7.62837 13.818 7.58642 13.8797 7.52849 13.9236C7.47057 13.9676 7.39987 13.9913 7.32717 13.9913C7.25447 13.9913 7.18376 13.9676 7.12584 13.9236C7.06792 13.8797 7.02596 13.818 7.00637 13.748L5.95303 9.66056Z" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6562 1.33203V3.99775" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.9899 2.66406H11.3242" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.99609 10.6602V11.993" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.66294 11.3262H1.33008" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                echo esc_html__('Upgrade Now', 'pixebuilder');
                echo '</a>'; 
            ?>
        </div>
    </div>
</div>
<?php
    }
    function pixe_plugin_license_active(){
?>
<div class="pixe-plugin-settings-tab-content pixe-type-license" >
    <div class="pixe-plugin-settings-tab-inner pixe-pro-active" >
        <div class="pixe-plugin-license-head" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="16" height="12" viewBox="0 0 16 12" fill="none" ><path d="M14.3753 1.04199L5.20866 10.2087L1.04199 6.04199" stroke="white" stroke-width="2.08333" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div class="pixe-content" >
                <div class="pixe-title" ><?php esc_html_e('License Registered Successfully', 'pixebuilder'); ?></div>
                <div class="pixe-description" ><?php echo wp_kses(__('Your license is <strong>active</strong> and fully registered.', 'pixebuilder'), array('strong' => array())); ?></div>
            </div>
            <div class="pixe-status" ><span></span><?php esc_html_e('Active', 'pixebuilder'); ?></div>
        </div>
        <div class="pixe-plugin-license-content" >

            <div class="pixe-input-wrap pixe-plugin-settings-input" data-width="1-1">
                <div class="pixe-head-wrap">
                    <label><?php esc_html_e('License Key', 'pixebuilder'); ?></label>
                    <div class="pixe-description pixe-top"><?php esc_html_e('Manage licenses and view your registered sites from your account page.', 'pixebuilder') ?></div>
                </div>
                <div class="pixe-plugin-settings-input-group">
                    <div class="pixe-license-display" ><?php echo esc_html(apply_filters('pixe_license_key', '')); ?></div>
                </div>
            </div>

            <div class="pixe-input-wrap pixe-plugin-settings-input" data-width="1-1">
                <div class="pixe-head-wrap">
                    <label><?php esc_html_e('Status', 'pixebuilder'); ?></label>
                    <div class="pixe-description pixe-top"><?php esc_html_e('To use this license on another site, deregister it from your account page first.', 'pixebuilder') ?></div>
                </div>
                <div class="pixe-plugin-settings-input-group">
                    <?php 
                        echo '<a class="pixe-button" href="' . esc_attr(add_query_arg(array('refresh' => true, 'security' => wp_create_nonce('pixe-license')))) . '" >';
                        echo '<svg width="13" height="12" viewBox="0 0 13 12" fill="none" ><path d="M5.87501 10.1181C3.53163 10.1181 1.63194 8.21841 1.63194 5.875C1.63194 3.53163 3.53163 1.63194 5.87501 1.63194C7.30669 1.63194 8.57268 2.34099 9.34113 3.42708H7.89863C7.44795 3.42708 7.08265 3.7924 7.08265 4.24306C7.08265 4.69373 7.44795 5.05903 7.89863 5.05903H11.3257C11.5421 5.05903 11.7496 4.97306 11.9027 4.82005C12.0557 4.66703 12.1417 4.45946 12.1417 4.24306V0.815972C12.1417 0.365321 11.7763 0 11.3257 0C10.875 0 10.5097 0.365321 10.5097 0.815972V2.26417C9.43461 0.88612 7.75828 0 5.87501 0C2.63033 0 0 2.63033 0 5.875C0 9.1197 2.63033 11.75 5.87501 11.75C8.38155 11.75 10.5215 10.1803 11.3654 7.97022C11.5487 7.4901 11.1606 7.01736 10.6466 7.01736H10.5821C10.2159 7.01736 9.9018 7.26535 9.75278 7.59983C9.09184 9.08366 7.60422 10.1181 5.87501 10.1181Z" fill="#B2DF20"/></svg>';
                        echo esc_html__('Refresh Status', 'pixebuilder');
                        echo '</a>'; 
                        echo '<a class="pixe-button pixe-alt" href="https://account.pixebuilder.com" target="_blank" >';
                        echo '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" ><path d="M9.79199 4.45866L11.3253 5.99199C11.4499 6.11414 11.6175 6.18256 11.792 6.18256C11.9665 6.18256 12.134 6.11414 12.2587 5.99199L13.6587 4.59199C13.7808 4.46737 13.8492 4.29983 13.8492 4.12533C13.8492 3.95082 13.7808 3.78328 13.6587 3.65866L12.1253 2.12533M13.4587 0.791992L7.05866 7.19199M8.12533 9.79199C8.12533 11.817 6.4837 13.4587 4.45866 13.4587C2.43362 13.4587 0.791992 11.817 0.791992 9.79199C0.791992 7.76695 2.43362 6.12533 4.45866 6.12533C6.4837 6.12533 8.12533 7.76695 8.12533 9.79199Z" stroke="black" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                        echo esc_html__('Account Page', 'pixebuilder');
                        echo '</a>'; 
                    ?>
                </div>
            </div>
        </div>
    </div>
</div>
<?php
    }
    function pixe_plugin_license_unactive(){
        global $pixe_license_error;
?>
<div class="pixe-plugin-settings-tab-content pixe-type-license" >
    <div class="pixe-plugin-settings-tab-inner" >
        <div class="pixe-plugin-license-head pixe-inactive" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" ><path d="M12.042 5.37533L13.9587 7.29199C14.1144 7.44468 14.3239 7.53021 14.542 7.53021C14.7601 7.53021 14.9696 7.44468 15.1253 7.29199L16.8753 5.54199C17.028 5.38622 17.1135 5.17679 17.1135 4.95866C17.1135 4.74053 17.028 4.5311 16.8753 4.37533L14.9587 2.45866M16.6253 0.791992L8.62533 8.79199M9.95866 12.042C9.95866 14.5733 7.90663 16.6253 5.37533 16.6253C2.84402 16.6253 0.791992 14.5733 0.791992 12.042C0.791992 9.51069 2.84402 7.45866 5.37533 7.45866C7.90663 7.45866 9.95866 9.51069 9.95866 12.042Z" stroke="#8A88A0" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            <div class="pixe-content" >
                <div class="pixe-title" ><?php esc_html_e('No Active License Detected', 'pixebuilder'); ?></div>
                <div class="pixe-description" ><?php echo wp_kses(__('License is required only for the <strong>Pro+ version</strong>.', 'pixebuilder'), array('strong' => array())); ?></div>
            </div>
            <div class="pixe-status" ><span></span><?php esc_html_e('Inactive', 'pixebuilder'); ?></div>
        </div>
        <div class="pixe-plugin-license-content pixe-inactive" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="28" height="31" viewBox="0 0 28 31" fill="none"><path d="M2.4215 18.0037C2.15341 18.0046 1.89058 17.9294 1.66352 17.7869C1.43646 17.6444 1.2545 17.4404 1.13878 17.1985C1.02306 16.9567 0.97833 16.687 1.00979 16.4208C1.04125 16.1546 1.1476 15.9027 1.3165 15.6945L15.3415 1.24452C15.4467 1.12309 15.5901 1.04103 15.7481 1.01181C15.906 0.982594 16.0693 1.00796 16.2109 1.08374C16.3526 1.15952 16.4643 1.28121 16.5277 1.42884C16.5911 1.57647 16.6024 1.74127 16.5598 1.89619L13.8398 10.4245C13.7596 10.6392 13.7327 10.8701 13.7613 11.0974C13.79 11.3248 13.8733 11.5418 14.0043 11.7299C14.1352 11.9179 14.3098 12.0714 14.5131 12.1772C14.7164 12.2829 14.9423 12.3378 15.1715 12.337H25.0882C25.3562 12.3361 25.6191 12.4113 25.8461 12.5538C26.0732 12.6963 26.2552 12.9004 26.3709 13.1422C26.4866 13.384 26.5313 13.6537 26.4999 13.9199C26.4684 14.1862 26.3621 14.438 26.1932 14.6462L12.1682 29.0962C12.063 29.2176 11.9196 29.2997 11.7616 29.3289C11.6036 29.3581 11.4404 29.3328 11.2987 29.257C11.157 29.1812 11.0453 29.0595 10.9819 28.9119C10.9185 28.7642 10.9072 28.5994 10.9498 28.4445L13.6698 19.9162C13.75 19.7015 13.777 19.4706 13.7483 19.2433C13.7197 19.0159 13.6363 18.7989 13.5054 18.6108C13.3744 18.4228 13.1998 18.2693 12.9965 18.1635C12.7932 18.0578 12.5673 18.0029 12.3382 18.0037H2.4215Z" stroke="var(--pixe--svg--color, #0487FF)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>
            </div>
            <div class="pixe-title" ><?php esc_html_e('Upgrade to Pro+', 'pixebuilder'); ?></div>
            <div class="pixe-description" ><?php esc_html_e('It looks like you haven\'t subscribed to Pro+ yet. Upgrade now to unlock premium features, updates, and priority support.', 'pixebuilder'); ?></div>
            <?php 
                echo '<div class="pixe-button-wrap" >';
                echo '<a class="pixe-button" href="' . esc_url(PIXE_PRICING_URL . '?utm_source=plugin-settings&utm_medium=license') . '" target="_blank" >';
                echo '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" ><path d="M5.95303 9.66056C5.89354 9.42999 5.77336 9.21957 5.60499 9.05119C5.43661 8.88282 5.22619 8.76264 4.99562 8.70316L0.908181 7.64915C0.838445 7.62935 0.777069 7.58735 0.733365 7.52952C0.689661 7.47168 0.666016 7.40117 0.666016 7.32868C0.666016 7.25619 0.689661 7.18568 0.733365 7.12784C0.777069 7.07001 0.838445 7.02801 0.908181 7.00822L4.99562 5.95354C5.22611 5.89412 5.43648 5.77404 5.60484 5.60579C5.77321 5.43753 5.89344 5.22725 5.95303 4.99681L7.00703 0.909363C7.02663 0.839352 7.06858 0.777673 7.12651 0.733736C7.18443 0.689798 7.25513 0.666016 7.32783 0.666016C7.40053 0.666016 7.47124 0.689798 7.52916 0.733736C7.58708 0.777673 7.62904 0.839352 7.64863 0.909363L8.70197 4.99681C8.76145 5.22738 8.88164 5.4378 9.05001 5.60617C9.21839 5.77455 9.4288 5.89473 9.65937 5.95421L13.7468 7.00755C13.8171 7.02694 13.8791 7.06885 13.9233 7.12686C13.9674 7.18487 13.9914 7.25577 13.9914 7.32868C13.9914 7.4016 13.9674 7.4725 13.9233 7.5305C13.8791 7.58851 13.8171 7.63043 13.7468 7.64981L9.65937 8.70316C9.4288 8.76264 9.21839 8.88282 9.05001 9.05119C8.88164 9.21957 8.76145 9.42999 8.70197 9.66056L7.64797 13.748C7.62837 13.818 7.58642 13.8797 7.52849 13.9236C7.47057 13.9676 7.39987 13.9913 7.32717 13.9913C7.25447 13.9913 7.18376 13.9676 7.12584 13.9236C7.06792 13.8797 7.02596 13.818 7.00637 13.748L5.95303 9.66056Z" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6562 1.33203V3.99775" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.9899 2.66406H11.3242" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.99609 10.6602V11.993" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.66294 11.3262H1.33008" stroke="white" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                echo esc_html__('Upgrade Now', 'pixebuilder');
                echo '</a>'; 
                echo '<a class="pixe-button" href="' . esc_attr(add_query_arg(array('refresh' => true, 'security' => wp_create_nonce('pixe-license')))) . '" >' . esc_html__('Refresh Status', 'pixebuilder') . '</a>';
                echo '</div>';
            ?>
        </div>
    </div>
</div>
<?php
    }