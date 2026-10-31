<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // include necessary style & script
    function pixe_plugin_settings_getting_started_script(){
        pixe_enqueue_admin_styles(array('utility', 'settings'));

        if( pixe_newsletter_box_visible() ){
            wp_enqueue_script('pixe-newsletter', PIXE_URL . '/admin/js/newsletter.js', array(), PIXE_VERSION, true);
            wp_localize_script('pixe-newsletter', 'pixeNewsletter', array(
                'ajaxUrl' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('pixe-newsletter'),
                'endpoint' => apply_filters('pixe_newsletter_subscribe_url', 'https://pixebuilder.com/wp-json/pixemain/v1/subscribe'),
                'i18n' => array(
                    'invalidEmail' => esc_html__('Please enter a full email address, like name@example.com.', 'pixebuilder'),
                    'error' => esc_html__('We could not sign you up right now. Please try again in a moment.', 'pixebuilder')
                )
            ));
        }

        if( pixe_pro_card_visible() || pixe_review_request_visible() ){
            wp_enqueue_script('pixe-getting-started', PIXE_URL . '/admin/js/getting-started.js', array(), PIXE_VERSION, true);
            wp_localize_script('pixe-getting-started', 'pixeGettingStarted', array(
                'ajaxUrl' => admin_url('admin-ajax.php'),
                'nonce' => wp_create_nonce('pixe-getting-started')
            ));
        }
    }

    // first time the plugin ran on this site ( kept on update, existing installs start counting now )
    add_action('admin_init', 'pixe_install_time');
    function pixe_install_time(){
        $time = intval(get_option('pixe-install-time', 0));
        if( empty($time) ){
            $time = time();
            add_option('pixe-install-time', $time);
        }
        return $time;
    }

    // pro card : after the onboarding checklist is complete, until the user closes it
    function pixe_pro_card_visible(){
        if( defined('PIXE_PRO_VERSION') || !pixe_onboarding_user_can() ) return false;
        if( get_user_meta(get_current_user_id(), 'pixe-pro-card', true) ) return false;

        $state = pixe_onboarding_get_state();
        return $state['count'] == 5;
    }

    // review request : 1+ published PixeBuilder post / page, 14+ days since install, never with the pro card
    function pixe_review_request_visible(){
        if( !current_user_can('manage_options') || pixe_pro_card_visible() ) return false;
        if( pixe_install_time() + 14 * DAY_IN_SECONDS > time() ) return false;

        $review = get_user_meta(get_current_user_id(), 'pixe-review', true);
        if( !empty($review['state']) ){
            if( $review['state'] == 'done' ) return false;
            if( $review['state'] == 'snoozed' && !empty($review['until']) && $review['until'] > time() ) return false;
        }

        $general_settings = get_option('pixe_general', array());
        $published = get_posts(array(
            'post_type' => empty($general_settings['builder-post-types'])? array('post', 'page'): $general_settings['builder-post-types'],
            'post_status' => 'publish',
            'meta_key' => 'use-pixe-builder', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- only after the other checks pass
            'posts_per_page' => 1,
            'fields' => 'ids',
            'no_found_rows' => true
        ));
        return !empty($published);
    }

    add_action('wp_ajax_pixe_getting_started_box', 'pixe_ajax_getting_started_box');
    function pixe_ajax_getting_started_box(){

        // check nonce
        if( !check_ajax_referer('pixe-getting-started', 'security', false) ){
            wp_send_json_error(array('message' => pixe_get_error_message('nonce-message')), 403);
        }

        // check permission
        if( !current_user_can('manage_options') ){
            wp_send_json_error(array('message' => esc_html__('Sorry, you are not allowed to do this.', 'pixebuilder')), 403);
        }

        $user_id = get_current_user_id();
        $box = empty($_POST['box'])? '': sanitize_text_field(wp_unslash($_POST['box']));
        if( $box == 'pro-card' ){
            update_user_meta($user_id, 'pixe-pro-card', 'dismissed');
            wp_send_json_success();

        }else if( $box == 'review' ){

            // maybe later : snooze 30 days once, the second time stops asking
            $review = get_user_meta($user_id, 'pixe-review', true);
            $count = empty($review['count'])? 0: intval($review['count']);
            if( !empty($_POST['state']) && $_POST['state'] == 'later' && $count < 1 ){
                $review = array('state' => 'snoozed', 'until' => time() + 30 * DAY_IN_SECONDS, 'count' => $count + 1);
            }else{
                $review = array('state' => 'done', 'count' => $count);
            }
            update_user_meta($user_id, 'pixe-review', $review);
            wp_send_json_success(array('state' => $review['state']));
        }

        wp_send_json_error(array(), 400);
    }

    // newsletter box : hidden for good once the user dismissed it or subscribed
    function pixe_newsletter_box_visible(){
        return current_user_can('manage_options') && !get_user_meta(get_current_user_id(), 'pixe-newsletter-box', true);
    }

    add_action('wp_ajax_pixe_newsletter_box', 'pixe_ajax_newsletter_box');
    function pixe_ajax_newsletter_box(){

        // check nonce
        if( !check_ajax_referer('pixe-newsletter', 'security', false) ){
            wp_send_json_error(array('message' => pixe_get_error_message('nonce-message')), 403);
        }

        // check permission
        if( !current_user_can('manage_options') ){
            wp_send_json_error(array('message' => esc_html__('Sorry, you are not allowed to do this.', 'pixebuilder')), 403);
        }

        $state = (!empty($_POST['state']) && $_POST['state'] == 'subscribed')? 'subscribed': 'dismissed';
        update_user_meta(get_current_user_id(), 'pixe-newsletter-box', $state);

        wp_send_json_success();
    }

    // getting start page content
    function pixe_plugin_settings_getting_started(){
        pixe_plugin_settings_head('none');

        $theme_recommendation = true;
        if( isset($_GET['theme-recommendation']) ){
            if( !current_user_can('manage_options') ){
                wp_die(esc_html__('Sorry, you are not allowed to do this.', 'pixebuilder'));
            }
            check_admin_referer('pixe-dismiss-theme-recommendation');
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
    <?php
        $pro_card = pixe_pro_card_visible();
        $review_request = !$pro_card && pixe_review_request_visible();
        $close_icon = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" ><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="#8A88A0" stroke-width="1.16667" stroke-linecap="round"/></svg>';
        $check_icon = '<svg width="13" height="10" viewBox="0 0 9 7" fill="none" aria-hidden="true" ><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    ?>
    <?php if( $review_request ){ ?>
        <!-- review request ( nothing is sent, the link opens the public WordPress.org review form ) -->
        <div class="pixe-getting-started-review" >
            <div class="pixe-review-ask" >
                <span class="pixe-icon" >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" ><path d="M8 1.3l1.95 4.1 4.5.55-3.3 3.1.85 4.45L8 11.3l-4 2.2.85-4.45-3.3-3.1 4.5-.55L8 1.3z" stroke="#1F1BA5" stroke-width="1.2" stroke-linejoin="round"/></svg>
                </span>
                <div class="pixe-review-text" >
                    <div class="pixe-title" ><?php esc_html_e('Enjoying PixeBuilder?', 'pixebuilder'); ?></div>
                    <div class="pixe-content" ><?php esc_html_e('A short review on WordPress.org helps other people find it. It takes about a minute.', 'pixebuilder'); ?></div>
                </div>
                <div class="pixe-review-actions" >
                    <a class="pixe-button" href="https://wordpress.org/support/plugin/pixebuilder/reviews/#new-post" target="_blank" rel="noopener noreferrer" data-state="done" >
                        <?php esc_html_e('Leave a review', 'pixebuilder'); ?>
                        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true" ><path d="M4 1H1v9h9V7M6 1h4v4M10 1L5 6" stroke="#B2DF20" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </a>
                    <button type="button" class="pixe-button pixe-white" data-state="later" ><?php esc_html_e('Maybe later', 'pixebuilder'); ?></button>
                    <button type="button" class="pixe-text-button" data-state="done" ><?php esc_html_e('I already did', 'pixebuilder'); ?></button>
                    <button type="button" class="pixe-close" data-state="done" aria-label="<?php esc_attr_e('Don\'t ask again', 'pixebuilder'); ?>" >
                        <?php echo $close_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                        <span class="pixe-tooltip" aria-hidden="true" ><?php esc_html_e('Don\'t ask again', 'pixebuilder'); ?></span>
                    </button>
                </div>
            </div>
            <div class="pixe-review-note" data-state="later" role="status" hidden >
                <span class="pixe-icon" ><?php echo $check_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                <div class="pixe-review-text" ><strong><?php esc_html_e('Got it.', 'pixebuilder'); ?></strong> <?php
                    $review = get_user_meta(get_current_user_id(), 'pixe-review', true);
                    if( empty($review['count']) ){
                        esc_html_e('We won\'t ask again for 30 days.', 'pixebuilder');
                    }else{
                        esc_html_e('We won\'t ask again.', 'pixebuilder');
                    }
                ?></div>
                <button type="button" class="pixe-close" aria-label="<?php esc_attr_e('Close', 'pixebuilder'); ?>" ><?php echo $close_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></button>
            </div>
            <div class="pixe-review-note pixe-done" data-state="done" role="status" hidden >
                <span class="pixe-icon" >
                    <svg width="16" height="15" viewBox="0 0 16 15" fill="none" aria-hidden="true" ><path d="M8 14S1 9.8 1 5.1A3.6 3.6 0 0 1 8 3.6a3.6 3.6 0 0 1 7 1.5C15 9.8 8 14 8 14z" fill="#1F1BA5"/></svg>
                </span>
                <div class="pixe-review-text" ><strong><?php esc_html_e('Thank you.', 'pixebuilder'); ?></strong> <?php esc_html_e('We won\'t ask again.', 'pixebuilder'); ?></div>
                <button type="button" class="pixe-close" aria-label="<?php esc_attr_e('Close', 'pixebuilder'); ?>" ><?php echo $close_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></button>
            </div>
        </div>
    <?php } ?>

    <!-- hero + first-run checklist -->
    <?php echo pixe_onboarding_hero_html(pixe_onboarding_page_state()); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>

    <?php if( $pro_card ){ ?>
        <!-- next step : pro card ( shown after the checklist is complete, until closed, links to the pricing page only ) -->
        <div class="pixe-getting-started-pro-card" >
            <div class="pixe-pro-card-left" >
                <div class="pixe-caption" ><span></span><?php esc_html_e('Next step · optional', 'pixebuilder'); ?></div>
                <h3><?php echo wp_kses(__('Ready for more? Here\'s what <em>Pro</em> adds.', 'pixebuilder'), array('em' => array())); ?></h3>
                <div class="pixe-content" ><?php esc_html_e('You\'re on the free Starter plan, and it stays free. PixeBuilder Pro is a paid upgrade for when you want the rest of the site:', 'pixebuilder'); ?></div>
                <div class="pixe-pro-card-tiles" >
                    <div class="pixe-tile" >
                        <span class="pixe-icon" ><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" ><rect x="1" y="1" width="6" height="6" rx="1.5" stroke="#1F1BA5" stroke-width="1.2"/><rect x="9" y="1" width="6" height="6" rx="1.5" stroke="#1F1BA5" stroke-width="1.2"/><rect x="1" y="9" width="6" height="6" rx="1.5" stroke="#1F1BA5" stroke-width="1.2"/><rect x="9" y="9" width="6" height="6" rx="1.5" fill="#B2DF20"/></svg></span>
                        <div class="pixe-title" ><?php esc_html_e('Full prebuilt website library', 'pixebuilder'); ?></div>
                        <div class="pixe-text" ><?php esc_html_e('Finished pages, blocks and full websites you can import.', 'pixebuilder'); ?></div>
                    </div>
                    <div class="pixe-tile" >
                        <span class="pixe-icon" ><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" ><rect x="1" y="1" width="14" height="14" rx="2" stroke="#1F1BA5" stroke-width="1.2"/><rect x="1.6" y="1.6" width="12.8" height="3.4" fill="#1F1BA5"/><rect x="1.6" y="11" width="12.8" height="3.4" fill="#B2DF20"/></svg></span>
                        <div class="pixe-title" ><?php esc_html_e('Header & footer builder', 'pixebuilder'); ?></div>
                        <div class="pixe-text" ><?php esc_html_e('Design site-wide headers and footers in the same editor.', 'pixebuilder'); ?></div>
                    </div>
                    <div class="pixe-tile" >
                        <span class="pixe-icon" ><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" ><rect x="1" y="1" width="14" height="14" rx="2" stroke="#1F1BA5" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="4" y="4.5" width="8" height="7" rx="1.5" fill="#1F1BA5"/><circle cx="11.5" cy="4.5" r="1.8" fill="#B2DF20"/></svg></span>
                        <div class="pixe-title" ><?php esc_html_e('Popup builder', 'pixebuilder'); ?></div>
                        <div class="pixe-text" ><?php esc_html_e('Build popups with the elements you already know.', 'pixebuilder'); ?></div>
                    </div>
                </div>
            </div>
            <div class="pixe-pro-card-right" >
                <div class="pixe-plan" ><?php esc_html_e('PixeBuilder Pro', 'pixebuilder'); ?> <span class="pixe-badge" ><?php esc_html_e('Pro', 'pixebuilder'); ?></span></div>
                <?php /* translators: %s: yearly price */ ?>
                <div class="pixe-price" ><?php printf(esc_html__('From %s / year', 'pixebuilder'), '<strong>$69</strong>'); ?></div>
                <ul>
                    <li><?php echo $check_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?><?php esc_html_e('30-day money-back guarantee', 'pixebuilder'); ?></li>
                    <li><?php echo $check_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?><?php esc_html_e('Cancel anytime', 'pixebuilder'); ?></li>
                </ul>
                <a class="pixe-button" href="<?php echo esc_url(PIXE_PRICING_URL . '?utm_source=getting_started&utm_medium=pro_card&utm_campaign=onboarding_complete'); ?>" target="_blank" rel="noopener noreferrer" >
                    <?php esc_html_e('See Pro plans', 'pixebuilder'); ?>
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" aria-hidden="true" ><path d="M4 1H1v9h9V7M6 1h4v4M10 1L5 6" stroke="#B2DF20" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </a>
                <a class="pixe-compare" href="#pixe-getting-started-plan" ><?php esc_html_e('Compare Starter and Pro', 'pixebuilder'); ?> &darr;</a>
            </div>
            <button type="button" class="pixe-close" aria-label="<?php esc_attr_e('Hide this card', 'pixebuilder'); ?>" >
                <?php echo $close_icon; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                <span class="pixe-tooltip" aria-hidden="true" ><?php esc_html_e('Hide this card', 'pixebuilder'); ?></span>
            </button>
        </div>
    <?php } ?>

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
            <a class="pixe-close" href="<?php echo esc_url(wp_nonce_url(add_query_arg(array('theme-recommendation' => '0')), 'pixe-dismiss-theme-recommendation')); ?>" >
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

    <?php if( pixe_newsletter_box_visible() ){ ?>
        <!-- newsletter ( optional, nothing is sent until the user ticks the box and clicks Subscribe ) -->
        <div class="pixe-getting-started-newsletter" >
            <div class="pixe-newsletter-form-wrap" >
                <div class="pixe-icon pixe-admin-icon" >
                    <svg width="16" height="13" viewBox="0 0 16 13" fill="none"><rect x="0.6" y="0.6" width="14.8" height="11.8" rx="2" stroke="#1F1BA5" stroke-width="1.2"/><path d="M1 1.5L8 7L15 1.5" stroke="#1F1BA5" stroke-width="1.2" stroke-linejoin="round"/></svg>
                </div>
                <div class="pixe-newsletter-text" >
                    <div class="pixe-title" ><?php esc_html_e('Get new templates and tutorials by email', 'pixebuilder'); ?></div>
                    <div class="pixe-content" ><?php esc_html_e('One email when we add new prebuilt websites (about monthly), short tutorials, and early access to our Black Friday offer. 1–2 emails a month.', 'pixebuilder'); ?></div>
                </div>
                <form class="pixe-newsletter-form" novalidate >
                    <div class="pixe-newsletter-row" >
                        <input type="email" name="email" value="" placeholder="you@example.com" autocomplete="off" aria-label="<?php esc_attr_e('Email address', 'pixebuilder'); ?>" />
                        <button type="submit" class="pixe-button" disabled ><?php esc_html_e('Subscribe', 'pixebuilder'); ?></button>
                    </div>
                    <label class="pixe-newsletter-consent" >
                        <input type="checkbox" name="consent" value="1" />
                        <span><?php esc_html_e('Yes, email me about new templates, tutorials and offers from PixeBuilder. I can unsubscribe at any time.', 'pixebuilder'); ?> <a href="https://pixebuilder.com/privacy-policy/" target="_blank" rel="noopener noreferrer" ><?php esc_html_e('Privacy Policy', 'pixebuilder'); ?></a></span>
                    </label>
                    <div class="pixe-newsletter-error" role="alert" hidden ></div>
                </form>
            </div>
            <div class="pixe-newsletter-done" hidden >
                <div class="pixe-icon" >
                    <svg width="16" height="13" viewBox="0 0 16 13" fill="none"><rect x="0.6" y="0.6" width="14.8" height="11.8" rx="2" stroke="#1F1BA5" stroke-width="1.2"/><path d="M1 1.5L8 7L15 1.5" stroke="#1F1BA5" stroke-width="1.2" stroke-linejoin="round"/></svg>
                </div>
                <div class="pixe-newsletter-text" >
                    <div class="pixe-title" role="status" ><?php esc_html_e('Check your inbox to confirm.', 'pixebuilder'); ?></div>
                    <div class="pixe-content" >
                        <?php
                            /* translators: %s: email address */
                            printf(esc_html__('We sent a confirmation link to %s. Click it to start getting new templates and tutorials. Nothing arrives until you confirm.', 'pixebuilder'), '<strong class="pixe-newsletter-email" ></strong>');
                        ?>
                    </div>
                </div>
            </div>
            <button type="button" class="pixe-close" aria-label="<?php esc_attr_e('Dismiss', 'pixebuilder'); ?>" >
                <svg width="12" height="12" viewBox="0 0 12 12" ><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="#8A88A0" stroke-width="1.16667" stroke-linecap="round"/></svg>
            </button>
        </div>
    <?php } ?>

    <!-- plan -->
    <div class="pixe-getting-started-title pixe-align-center" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('Unlock the full kit', 'pixebuilder'); ?></div>
        <h3><?php echo wp_kses(__('Same builder. <em>Ten times</em> the toolbox.', 'pixebuilder'), array('em' => array())); ?></h3>
        <div class="pixe-content" ><?php esc_html_e('You\'re on the Starter Plan. Here\'s what changes when you go Pro.', 'pixebuilder'); ?></div>
    </div>
    <div class="pixe-getting-started-plan" id="pixe-getting-started-plan" >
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
