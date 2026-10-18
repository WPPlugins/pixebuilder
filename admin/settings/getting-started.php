<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // include necessary style & script
    function pixe_plugin_settings_getting_started_script(){
        pixe_enqueue_admin_styles(array('utility', 'settings'));
    }

    // getting start page content
    function pixe_plugin_settings_getting_started(){
        pixe_plugin_settings_head('none');

        $theme_recommendation = true;
        if( isset($_GET['theme-recommendation']) ){
            $theme_recommendation = false;
            update_option('pixe-disable-theme-recommendation', 1, false);
        }else{
            $theme_recommendation = empty(get_option('pixe-disable-theme-recommendation'));
        }
        
        // get necessary url
        $current_theme = wp_get_theme();
        $current_theme_slug = $current_theme->get_stylesheet();
        $current_theme_name = $current_theme->get('Name');
        $pixeone_theme = wp_get_theme('pixeone');
        $pixeone_url = $pixeone_theme->exists()
            ? wp_nonce_url(admin_url('themes.php?action=activate&stylesheet=pixeone'), 'switch-theme_pixeone')
            : wp_nonce_url(admin_url('update.php?action=install-theme&theme=pixeone'), 'install-theme_pixeone');
?>

<div class="pixe-getting-started-wrap" >
    <!-- hero + first-run checklist -->
    <?php echo pixe_onboarding_hero_html(pixe_onboarding_page_state()); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>

    <?php if( $theme_recommendation && $current_theme_slug != 'pixeone' ){ ?>
        <!-- theme -->
        <div class="pixe-getting-started-theme" >
            <div class="pixe-featured" >
                <img src="<?php echo esc_url(PIXE_URL . '/admin/img/recommended-theme.png'); ?>" alt="<?php esc_attr_e('Recommended theme preview', 'pixebuilder'); ?>" />
            </div>
            <div class="pixe-content" >
                <div class="pixe-banner" ><span></span><?php esc_html_e('Recommended theme', 'pixebuilder') ?></div>
                <h2><?php echo wp_kses(__('Pair PixeBuilder with <em>PixeOne</em>.', 'pixebuilder'), array('em' => array())); ?></h2>
                <div class="pixe-description" ><?php printf(esc_html__('We noticed you\'re running %s. PixeOne is our free theme built specifically for PixeBuilder. It unlocks full-site editing and removes the styling conflicts that come with generic themes.', 'pixebuilder'), '<strong>' . esc_html($current_theme_name) . '</strong>'); ?></div>
                <ul class="pixe-bullet" >
                    <li>
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none" ><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        <?php esc_html_e('Full-site editing', 'pixebuilder') ?>
                    </li>
                    <li>
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none" ><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        <?php esc_html_e('Zero theme conflicts', 'pixebuilder') ?>
                    </li>
                    <li>
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none" ><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        <?php esc_html_e('Free on WordPress.org', 'pixebuilder') ?>
                    </li>
                    <li>
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none" ><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        <?php esc_html_e('Native PixeBuilder blocks', 'pixebuilder') ?>
                    </li>
                </ul>
                <div class="pixe-button-wrap" >
                    <a class="pixe-button" href="<?php echo esc_url($pixeone_url); ?>" >
                        <svg width="12" height="15" viewBox="0 0 12 15" fill="none" ><path d="M7.5 0L0 9H5.25L4.5 15L12 6H6.75L7.5 0Z" fill="#B2DF20"/></svg>
                        <?php esc_html_e('Install & Activate PixeOne', 'pixebuilder') ?>
                    </a>
                    <a class="pixe-text" href="#" >
                        <?php esc_html_e('Free · 1-click install · No data lost when you switch', 'pixebuilder'); ?>
                    </a>
                </div>
            </div>
            <a class="pixe-close" href="<?php echo esc_attr(add_query_arg(array('theme-recommendation' => '0'))); ?>" >
                <svg width="12" height="12" viewBox="0 0 12 12" ><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="#8A88A0" stroke-width="1.16667" stroke-linecap="round"/></svg>
            </a>
        </div>
    <?php } ?>

    <!-- more to explore -->
    <div class="pixe-getting-started-title" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('More to explore', 'pixebuilder'); ?></div>
        <h3><?php echo wp_kses(__('Pick a design, then make it <em>yours</em>.', 'pixebuilder'), array('em' => array())); ?></h3>
    </div>
    <div class="pixe-getting-started-cols pixe-explore" >
        <div class="pixe-col pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Library', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Browse prebuilt pages (Free and Pro)', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Start from a finished page design, then swap in your own text and images.', 'pixebuilder'); ?></div>
            <a class="pixe-footer-link pixe-active" href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" >
                <svg width="13" height="12" viewBox="0 0 13 12" fill="none"><path d="M0.5 5.75H11M6.5 0.5L11.75 5.75L6.5 11" stroke="#B2DF20" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <?php esc_html_e('Browse Library', 'pixebuilder'); ?>
            </a>
        </div>
        <div class="pixe-col pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Tutorials', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Watch more tutorials', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Short videos on the editor, Blocks, layouts and mobile editing.', 'pixebuilder'); ?></div>
            <a class="pixe-footer-link pixe-active" href="https://www.youtube.com/playlist?list=PL4yAoI6rgxgNoZ5p3pjNnCw3-PU4mFfXx" target="_blank" rel="noopener noreferrer" >
                <svg width="13" height="12" viewBox="0 0 13 12" fill="none"><path d="M0.5 5.75H11M6.5 0.5L11.75 5.75L6.5 11" stroke="#B2DF20" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <?php esc_html_e('Open the playlist', 'pixebuilder'); ?>
            </a>
        </div>
        <div class="pixe-col pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Docs', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Read the docs', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Step-by-step guides for every element and setting.', 'pixebuilder'); ?></div>
            <a class="pixe-footer-link pixe-active" href="https://docs.pixebuilder.com/" target="_blank" >
                <svg width="13" height="12" viewBox="0 0 13 12" fill="none"><path d="M0.5 5.75H11M6.5 0.5L11.75 5.75L6.5 11" stroke="#B2DF20" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <?php esc_html_e('Open docs', 'pixebuilder'); ?>
            </a>
        </div>
    </div>

    <!-- plan -->
    <div class="pixe-getting-started-title pixe-align-center" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('Unlock the full kit', 'pixebuilder'); ?></div>
        <h3><?php echo wp_kses(__('Same builder. <em>Ten times</em> the toolbox.', 'pixebuilder'), array('em' => array())); ?></h3>
        <div class="pixe-content" ><?php esc_html_e('You\'re on the Starter Plan. Here\'s what changes when you go Pro.', 'pixebuilder'); ?></div>
    </div>
    <div class="pixe-getting-started-plan" >
        <div class="pixe-col pixe-head-col">
            <div class="pixe-title-wrap" ></div>
            <ul>
                <li><?php esc_html_e('Page builder elements', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Premade blocks', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Premade pages', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Query elements', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('WooCommerce', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Popup & header builder', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Support', 'pixebuilder'); ?></li>
            </ul>
            <div class="pixe-foot" ></div>
        </div>
        <div class="pixe-col pixe-active">
            <div class="pixe-title-wrap" >
                <span class="pixe-title" ><?php esc_html_e('Starter', 'pixebuilder'); ?></span>
                <span class="pixe-badge" ><?php esc_html_e('Your Plan', 'pixebuilder'); ?></span>
                <div class="pixe-plan-price" ><?php esc_html_e('0$ forever', 'pixebuilder'); ?></div>
            </div>
            <ul>
                <li><?php esc_html_e('14 basic', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Core set', 'pixebuilder'); ?></li>
                <li>-</li>
                <li>-</li>
                <li>-</li>
                <li>-</li>
                <li>Community</li>
            </ul>
            <div class="pixe-foot" >
                <span class="pixe-button pixe-white" >
                    <?php esc_html_e('Stay on Starter', 'pixebuilder') ?>
                </span>
            </div>
        </div>
        <div class="pixe-col pixe-recommend">
            <div class="pixe-title-wrap" >
                <span class="pixe-title" ><?php esc_html_e('PixeBuilder Pro', 'pixebuilder'); ?></span>
                <span class="pixe-badge" >
                    <svg width="6" height="6" viewBox="0 0 6 6" fill="none" ><path d="M2.91667 0L3.66667 2.16667L5.83333 2.91667L3.66667 3.66667L2.91667 5.83333L2.16667 3.66667L0 2.91667L2.16667 2.16667L2.91667 0Z" fill="#1F1BA5"/></svg>
                    <?php esc_html_e('Recommended', 'pixebuilder'); ?>
                </span>
                <div class="pixe-plan-price" ><?php esc_html_e('From $69 / year', 'pixebuilder'); ?></div>
            </div>
            <ul>
                <li><?php esc_html_e('53+ elements', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('400+ blocks', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('200+ premade pages', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('22 dynamic types', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Full shop kit', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Included', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Priority 1-on-1', 'pixebuilder'); ?></li>
            </ul>
            <div class="pixe-foot" >
                <a class="pixe-button" href="<?php echo esc_attr(PIXE_PRICING_URL); ?>?utm_source=getting_started&utm_medium=bottom_button&utm_campaign=upgrade" target="_blank" >
                    <?php esc_html_e('Upgrade to Pro', 'pixebuilder') ?>
                    <svg width="14" height="13" viewBox="0 0 14 13" fill="none"><path d="M0.666016 6.49984H12.3327M7.33268 0.666504L13.166 6.49984L7.33268 12.3332" stroke="#B2DF20" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>
            </div>
        </div>
    </div>
    <div class="pixe-getting-started-foot-note">
        <div class="pixe-icon pixe-admin-icon" >
            <svg width="11" height="14" viewBox="0 0 11 14" fill="none"><path d="M6.66667 0L0 8H4.66667L4 13.3333L10.6667 5.33333H6L6.66667 0Z" fill="#1F1BA5"/></svg>
        </div>
        <?php esc_html_e('Cancel anytime. 30-day money-back guarantee.', 'pixebuilder'); ?>
    </div>

    <!-- support -->
    <div class="pixe-getting-started-title" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('Need a hand?', 'pixebuilder'); ?></div>
        <h3><?php echo wp_kses(__('We got you.', 'pixebuilder'), array('em' => array())); ?></h3>
    </div>
    <div class="pixe-getting-started-support" >
        <div class="pixe-col" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="12" height="15" viewBox="0 0 12 15" fill="none"><path d="M7.26628 0.599609H1.93294C1.57932 0.599609 1.24018 0.740085 0.990134 0.990134C0.740085 1.24018 0.599609 1.57932 0.599609 1.93294V12.5996C0.599609 12.9532 0.740085 13.2924 0.990134 13.5424C1.24018 13.7925 1.57932 13.9329 1.93294 13.9329H9.93294C10.2866 13.9329 10.6257 13.7925 10.8758 13.5424C11.1258 13.2924 11.2663 12.9532 11.2663 12.5996V4.59961L7.26628 0.599609Z" stroke="#1F1BA5" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.26693 0.599609V4.59961H11.2669M3.93359 7.93294H7.93359M3.93359 10.5996H6.60026" stroke="#1F1BA5" stroke-width="1.2" stroke-linecap="round"/></svg>
            </div>
            <div class="pixe-title" ><?php esc_html_e('Documentation', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Detailed guides for every feature.', 'pixebuilder'); ?></div>
            <a href="https://docs.pixebuilder.com/" target="_blank" ></a>
        </div>
        <div class="pixe-col" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.125 0L7.7 4.55L12.25 6.125L7.7 7.7L6.125 12.25L4.55 7.7L0 6.125L4.55 4.55L6.125 0Z" fill="#1F1BA5"/></svg>
            </div>
            <div class="pixe-title" ><?php esc_html_e('Community Forum', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Ask questions, share what you\'ve built.', 'pixebuilder'); ?></div>
            <a href="https://pixebuilder.com/community" target="_blank" ></a>
        </div>
        <div class="pixe-col" >
            <div class="pixe-icon pixe-admin-icon" >
                <svg width="11" height="14" viewBox="0 0 11 14" fill="none"><path d="M6.66667 0L0 8H4.66667L4 13.3333L10.6667 5.33333H6L6.66667 0Z" fill="#1F1BA5"/></svg>
            </div>
            <div class="pixe-title" ><?php esc_html_e('Submit a ticket', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Priority 1-on-1 support for Pro users.', 'pixebuilder'); ?></div>
            <a href="https://account.pixebuilder.com/support/" target="_blank" ></a>
        </div>
    </div>
</div>
<?php
    }
