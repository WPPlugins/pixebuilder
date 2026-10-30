<?php
    /*
    *   Optional deactivation question ( Plugins screen )
    *   ---------------------------------------------------------------------
    *   Opens only when the user clicks Deactivate on the PixeBuilder row.
    *   "Skip & Deactivate" sends nothing. "Submit & Deactivate" sends the
    *   chosen reason and note ( site URL only when ticked ) to PixeBuilder
    *   once, then deactivates whatever the result. Bulk deactivate, network
    *   admin and no-JS keep the normal WordPress flow.
    */

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    function pixe_deactivation_reasons(){
        return array(
            'just-testing' => __('Just testing', 'pixebuilder'),
            'cant-start' => __('Couldn\'t figure out how to start', 'pixebuilder'),
            'missing-feature' => __('Missing a feature', 'pixebuilder'),
            'conflict' => __('Conflict with my theme or another plugin', 'pixebuilder'),
            'other-builder' => __('Found another builder', 'pixebuilder'),
            'other' => __('Other', 'pixebuilder')
        );
    }

    function pixe_deactivation_screen(){
        return !is_network_admin() && current_user_can('activate_plugins');
    }

    add_action('admin_enqueue_scripts', 'pixe_deactivation_scripts');
    function pixe_deactivation_scripts( $hook ){
        if( $hook != 'plugins.php' || !pixe_deactivation_screen() ) return;

        wp_enqueue_style('pixe-deactivate', PIXE_URL . '/admin/css/deactivate.css', array(), PIXE_VERSION);
        wp_enqueue_script('pixe-deactivate', PIXE_URL . '/admin/js/deactivate.js', array(), PIXE_VERSION, true);
        wp_localize_script('pixe-deactivate', 'pixeDeactivate', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('pixe-deactivate'),
            'plugin' => plugin_basename(PIXE_LOCAL_URL . '/pixebuilder.php'),
            'i18n' => array(
                'note' => __('Anything else we should know?', 'pixebuilder'),
                'feature' => __('Which feature were you missing?', 'pixebuilder')
            )
        ));
    }

    // admin_footer runs before the footer scripts, so the markup is there when deactivate.js starts
    add_action('admin_footer', 'pixe_deactivation_modal');
    function pixe_deactivation_modal(){
        global $pagenow;
        if( $pagenow != 'plugins.php' || !pixe_deactivation_screen() ) return;

        $site = preg_replace('#^https?://#', '', untrailingslashit(home_url()));
?>
<div class="pixe-deactivate-overlay" hidden >
    <div class="pixe-deactivate-modal" role="dialog" aria-modal="true" aria-labelledby="pixe-deactivate-title" >
        <div class="pixe-deactivate-head" >
            <span class="pixe-logo" aria-hidden="true" ><b></b><b></b></span>
            <span class="pixe-kicker" ><?php esc_html_e('Deactivating PixeBuilder', 'pixebuilder'); ?></span>
        </div>
        <button type="button" class="pixe-close" data-action="cancel" aria-label="<?php esc_attr_e('Close, keep PixeBuilder active', 'pixebuilder'); ?>" >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" ><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="#8A88A0" stroke-width="1.16667" stroke-linecap="round"/></svg>
        </button>
        <h2 id="pixe-deactivate-title" ><?php esc_html_e('Quick question: why are you deactivating?', 'pixebuilder'); ?></h2>
        <p class="pixe-sub" ><?php esc_html_e('Optional. It helps us fix what got in the way. PixeBuilder deactivates either way.', 'pixebuilder'); ?></p>
        <form class="pixe-deactivate-form" >
            <fieldset>
                <legend class="screen-reader-text" ><?php esc_html_e('Reason', 'pixebuilder'); ?></legend>
                <?php foreach( pixe_deactivation_reasons() as $slug => $title ){ ?>
                    <label class="pixe-reason" >
                        <input type="radio" name="reason" value="<?php echo esc_attr($slug); ?>" />
                        <span><?php echo esc_html($title); ?></span>
                        <?php if( $slug == 'missing-feature' ){ ?>
                            <span class="pixe-hint" ><?php esc_html_e('tell us which below', 'pixebuilder'); ?></span>
                        <?php } ?>
                    </label>
                <?php } ?>
            </fieldset>
            <label class="pixe-note-label" for="pixe-deactivate-note" >
                <span class="pixe-note-title" ><?php esc_html_e('Anything else we should know?', 'pixebuilder'); ?></span>
                <span class="pixe-optional" ><?php esc_html_e('(optional)', 'pixebuilder'); ?></span>
            </label>
            <textarea id="pixe-deactivate-note" name="note" rows="2" maxlength="500" placeholder="<?php esc_attr_e('Type here, or leave it empty', 'pixebuilder'); ?>" ></textarea>
            <label class="pixe-site-url" >
                <input type="checkbox" name="site_url" value="1" />
                <?php /* translators: %s: site address */ ?>
                <span><?php printf(esc_html__('Include my site URL (%s) so you can look into it', 'pixebuilder'), esc_html($site)); ?></span>
            </label>
            <div class="pixe-privacy" >
                <?php esc_html_e('Submit sends only your reason and note (site URL if ticked) to PixeBuilder.', 'pixebuilder'); ?>
                <a href="https://pixebuilder.com/privacy-policy/" target="_blank" rel="noopener noreferrer" ><?php esc_html_e('Privacy Policy', 'pixebuilder'); ?></a>
            </div>
            <div class="pixe-deactivate-foot" >
                <button type="button" class="pixe-cancel" data-action="cancel" ><?php esc_html_e('Cancel', 'pixebuilder'); ?></button>
                <button type="submit" class="pixe-button pixe-outline" disabled ><?php esc_html_e('Submit & Deactivate', 'pixebuilder'); ?></button>
                <button type="button" class="pixe-button pixe-primary" data-action="skip" ><?php esc_html_e('Skip & Deactivate', 'pixebuilder'); ?></button>
            </div>
        </form>
    </div>
</div>
<?php
    }

    // send the answer to PixeBuilder, called once on "Submit & Deactivate"
    add_action('wp_ajax_pixe_deactivation_feedback', 'pixe_ajax_deactivation_feedback');
    function pixe_ajax_deactivation_feedback(){

        // check nonce
        if( !check_ajax_referer('pixe-deactivate', 'security', false) ){
            wp_send_json_error(array('message' => pixe_get_error_message('nonce-message')), 403);
        }

        // check permission
        if( !current_user_can('activate_plugins') ){
            wp_send_json_error(array('message' => esc_html__('Sorry, you are not allowed to do this.', 'pixebuilder')), 403);
        }

        $reason = empty($_POST['reason'])? '': sanitize_key(wp_unslash($_POST['reason']));
        $note = empty($_POST['note'])? '': sanitize_textarea_field(wp_unslash($_POST['note']));
        if( !array_key_exists($reason, pixe_deactivation_reasons()) ) $reason = '';
        if( empty($reason) && $note === '' ){
            wp_send_json_error(array(), 400);
        }

        $body = array(
            'reason' => $reason,
            'note' => function_exists('mb_substr')? mb_substr($note, 0, 500): substr($note, 0, 500),
            'plugin_version' => PIXE_VERSION,
            'wp_version' => get_bloginfo('version'),
            'php_version' => PHP_VERSION,
            'locale' => get_locale()
        );
        if( !empty($_POST['site_url']) ){
            $body['site_url'] = home_url();
        }

        $response = wp_remote_post(apply_filters('pixe_deactivation_feedback_url', 'https://account.pixebuilder.com/wp-json/pixebuilder/v1/deactivation-feedback'), array(
            'timeout' => 3,
            'headers' => array('Content-Type' => 'application/json'),
            'body' => wp_json_encode($body)
        ));

        if( is_wp_error($response) || wp_remote_retrieve_response_code($response) != 200 ){
            wp_send_json_error(array(), 502);
        }
        wp_send_json_success();
    }
