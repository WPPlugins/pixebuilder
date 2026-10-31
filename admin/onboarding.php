<?php
    /*
    *   First-run onboarding checklist
    *   ---------------------------------------------------------------------
    *   Five steps ( install, create a page, add a section from Blocks,
    *   edit + check mobile, publish ) that tick themselves off while the
    *   user works. Progress is stored per user and per site ( user option )
    *   in this site's own database, nothing is sent off the site.
    *
    *   Shown on : Getting Started ( full checklist ), Dashboard / Pages / Posts
    *   ( compact box ) and in the builder ( next-step bar + publish toast ).
    */

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // 2-minute tutorial link
    function pixe_tutorial_url(){
        return apply_filters('pixe_tutorial_url', 'https://www.youtube.com/watch?v=OZnkhgIfWiw&list=PL4yAoI6rgxgNoZ5p3pjNnCw3-PU4mFfXx');
    }

    // allow site owners to turn the checklist off
    function pixe_onboarding_enabled(){
        return apply_filters('pixe_onboarding_enabled', true);
    }

    // user who can see the checklist ( same as the Getting Started page )
    function pixe_onboarding_user_can( $user_id = 0 ){
        if( !pixe_onboarding_enabled() ) return false;

        $user_id = empty($user_id)? get_current_user_id(): $user_id;
        return !empty($user_id) && user_can($user_id, 'manage_options');
    }

    // step list
    function pixe_onboarding_steps(){
        return array(
            'install' => array(
                'title' => esc_html__('Install and activate PixeBuilder', 'pixebuilder'),
                'description' => esc_html__('PixeBuilder is active on this site.', 'pixebuilder')
            ),
            'page' => array(
                'title' => esc_html__('Create your first page', 'pixebuilder'),
                'description' => esc_html__('Add a page, then click Edit with PixeBuilder.', 'pixebuilder'),
                'button' => esc_html__('Create page', 'pixebuilder'),
                'next' => esc_html__('create your first page', 'pixebuilder'),
                'continue' => esc_html__('Create a page', 'pixebuilder')
            ),
            'block' => array(
                'title' => esc_html__('Add a ready-made section from Blocks', 'pixebuilder'),
                'description' => esc_html__('In the builder, open Blocks and insert any free section.', 'pixebuilder'),
                'button' => esc_html__('Open Blocks', 'pixebuilder'),
                'next' => esc_html__('add a ready-made section from Blocks', 'pixebuilder'),
                'continue' => esc_html__('Add a section', 'pixebuilder')
            ),
            'edit' => array(
                'title' => esc_html__('Edit text or an image, then check mobile', 'pixebuilder'),
                'compact-title' => esc_html__('Edit text or an image, then check mobile view', 'pixebuilder'),
                'description' => esc_html__('Click any text or image to change it, then switch to the mobile preview.', 'pixebuilder'),
                'button' => esc_html__('Open builder', 'pixebuilder'),
                'next' => esc_html__('edit text or an image, then check mobile', 'pixebuilder'),
                'continue' => esc_html__('Edit and check mobile', 'pixebuilder')
            ),
            'publish' => array(
                'title' => esc_html__('Publish and view your page', 'pixebuilder'),
                'description' => esc_html__('Click Publish, then View Page to see it live.', 'pixebuilder'),
                'button' => esc_html__('Open builder', 'pixebuilder'),
                'next' => esc_html__('publish and view your page', 'pixebuilder'),
                'continue' => esc_html__('Publish your page', 'pixebuilder')
            )
        );
    }

    /*
    *   data
    */

    // raw data of the user
    function pixe_onboarding_get_data( $user_id = 0 ){
        $user_id = empty($user_id)? get_current_user_id(): $user_id;

        $data = get_user_option('pixe_onboarding', $user_id);
        if( !is_array($data) ){
            $data = pixe_onboarding_initial_data();
            update_user_option($user_id, 'pixe_onboarding', $data);
        }

        return wp_parse_args($data, array(
            'steps' => array(),     // step slug => time
            'page' => 0,            // page the user builds through the checklist
            'live' => 0,            // published page
            'hidden' => 0,          // hidden by the user
            'completed' => 0,       // time when all steps are done
            'retired' => 0          // time when the checklist was retired
        ));
    }
    function pixe_onboarding_set_data( $data, $user_id = 0 ){
        $user_id = empty($user_id)? get_current_user_id(): $user_id;
        update_user_option($user_id, 'pixe_onboarding', $data);
    }

    // first visit of a user, decide from the existing data of the site
    // - site already has a published PixeBuilder page : long-time user, no checklist
    // - site has a PixeBuilder draft : "create your first page" is pre-ticked
    function pixe_onboarding_initial_data(){
        $data = array('steps' => array());

        $general_settings = get_option('pixe_general', array());
        $post_types = empty($general_settings['builder-post-types'])? array('post', 'page'): $general_settings['builder-post-types'];

        $published = get_posts(array(
            'post_type' => $post_types,
            'post_status' => 'publish',
            'meta_key' => 'use-pixe-builder', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one-time check per user
            'posts_per_page' => 1,
            'fields' => 'ids',
            'no_found_rows' => true
        ));
        if( !empty($published) ){
            $data['retired'] = time();
            $data['live'] = $published[0];
            return $data;
        }

        $drafts = get_posts(array(
            'post_type' => $post_types,
            'post_status' => array('draft', 'pending', 'private', 'future'),
            'meta_key' => 'use-pixe-builder', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- one-time check per user
            'posts_per_page' => 1,
            'fields' => 'ids',
            'no_found_rows' => true
        ));
        if( !empty($drafts) ){
            $data['steps']['page'] = time();
            $data['page'] = $drafts[0];
        }

        return $data;
    }

    // checklist state for display
    function pixe_onboarding_get_state( $user_id = 0 ){
        $data = pixe_onboarding_get_data($user_id);
        $steps = array(
            'install' => true,
            'page' => !empty($data['steps']['page']),
            'block' => !empty($data['steps']['block']),
            'edit' => !empty($data['steps']['edit']) && !empty($data['steps']['mobile']),
            'publish' => !empty($data['steps']['publish'])
        );

        $count = count(array_filter($steps));
        $next = '';
        foreach( $steps as $slug => $done ){
            if( !$done ){ $next = $slug; break; }
        }

        // status
        if( !empty($data['retired']) ){
            $status = 'retired';
        }else if( $count == 5 ){
            $completed = empty($data['completed'])? time(): $data['completed'];
            $status = ($completed + 3 * DAY_IN_SECONDS < time())? 'retired': 'complete';
        }else{
            $status = 'active';
        }

        // page for the step buttons
        $page = 0;
        foreach( array($data['page'], $data['live']) as $page_id ){
            if( !empty($page_id) && in_array(get_post_status($page_id), array('publish', 'draft', 'pending', 'private', 'future')) && current_user_can('edit_post', $page_id) ){
                $page = $page_id; break;
            }
        }

        $live = 0;
        foreach( array($data['live'], $data['page']) as $page_id ){
            if( !empty($page_id) && get_post_status($page_id) == 'publish' ){
                $live = $page_id; break;
            }
        }

        return array(
            'status' => $status,
            'hidden' => !empty($data['hidden']),
            'steps' => $steps,
            'edited' => !empty($data['steps']['edit']),
            'mobile' => !empty($data['steps']['mobile']),
            'count' => $count,
            'percent' => $count * 20,
            'next' => $next,
            'page' => $page,
            'live' => $live
        );
    }

    // state for the getting started page ( no checklist : after-onboarding hero )
    function pixe_onboarding_page_state(){
        if( pixe_onboarding_user_can() ){
            return pixe_onboarding_get_state();
        }

        return array(
            'status' => 'retired',
            'hidden' => false,
            'steps' => array('install' => true, 'page' => false, 'block' => false, 'edit' => false, 'publish' => false),
            'edited' => false,
            'mobile' => false,
            'count' => 1,
            'percent' => 20,
            'next' => 'page',
            'page' => 0,
            'live' => 0
        );
    }

    // tick a step for a user
    function pixe_onboarding_mark( $step, $post_id = 0, $user_id = 0 ){
        $user_id = empty($user_id)? get_current_user_id(): $user_id;
        if( !pixe_onboarding_user_can($user_id) ) return false;
        if( !in_array($step, array('page', 'block', 'edit', 'mobile', 'publish')) ) return false;

        $data = pixe_onboarding_get_data($user_id);
        if( !empty($data['retired']) ) return false;

        $changed = false;
        $marks = ($step == 'publish')? array('page', 'publish'): array($step);
        foreach( $marks as $mark ){
            if( empty($data['steps'][$mark]) ){
                $data['steps'][$mark] = time();
                $changed = true;
            }
        }

        if( !empty($post_id) ){
            if( empty($data['page']) ){
                $data['page'] = $post_id;
                $changed = true;
            }
            if( $step == 'publish' && $data['live'] != $post_id ){
                $data['live'] = $post_id;
                $changed = true;
            }
        }

        // all steps done
        if( empty($data['completed']) ){
            $done = array_intersect(array('page', 'block', 'edit', 'mobile', 'publish'), array_keys(array_filter($data['steps'])));
            if( count($done) == 5 ){
                $data['completed'] = time();
                $changed = true;
            }
        }

        if( $changed ){
            pixe_onboarding_set_data($data, $user_id);
        }
        return $changed;
    }

    /*
    *   step detection ( local only )
    */

    // step 2 : new page from "Create page" ( post-new.php?action=edit-with-pxb ),
    // runs before Pixe_Switch_Editor::builder_redirect
    add_action('wp_after_insert_post', 'pixe_onboarding_new_page', 5, 4);
    function pixe_onboarding_new_page( $post_id, $post, $update, $post_before ){
        global $pagenow;

        if( $pagenow === 'post-new.php' && !empty($_GET['action']) && $_GET['action'] == 'edit-with-pxb' ){ // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only check, same as builder_redirect
            pixe_onboarding_mark('page', $post_id);
        }
    }

    // step 2 + 5 : content saved from the PixeBuilder editor
    add_action('added_post_meta', 'pixe_onboarding_builder_saved', 10, 4);
    add_action('updated_post_meta', 'pixe_onboarding_builder_saved', 10, 4);
    function pixe_onboarding_builder_saved( $meta_id, $post_id, $meta_key, $meta_value ){
        if( $meta_key != 'pixe-builder-main' || empty($meta_value) ) return;
        if( !doing_action('wp_ajax_pixe_save_post_editor') ) return;

        if( get_post_status($post_id) == 'publish' ){
            pixe_onboarding_mark('publish', $post_id);
        }else{
            pixe_onboarding_mark('page', $post_id);
        }
    }

    // step 5 : a PixeBuilder page becomes published ( builder, block editor, quick edit )
    add_action('transition_post_status', 'pixe_onboarding_published', 10, 3);
    function pixe_onboarding_published( $new_status, $old_status, $post ){
        if( $new_status != 'publish' || $old_status == 'publish' ) return;
        if( empty(get_post_meta($post->ID, 'use-pixe-builder', true)) ) return;

        pixe_onboarding_mark('publish', $post->ID);
    }

    /*
    *   ajax : refresh / hide / show / dismiss / mark
    */
    add_action('wp_ajax_pixe_onboarding', 'pixe_ajax_onboarding');
    function pixe_ajax_onboarding(){

        // check nonce
        if( !check_ajax_referer('pixe-onboarding', 'security', false) ){
            wp_send_json_error(array('message' => pixe_get_error_message('nonce-message')), 403);
        }

        // check permission
        if( !pixe_onboarding_user_can() ){
            wp_send_json_error(array('message' => esc_html__('Sorry, you are not allowed to do this.', 'pixebuilder')), 403);
        }

        $task = empty($_POST['task'])? 'state': sanitize_key(wp_unslash($_POST['task']));
        $context = empty($_POST['context'])? '': sanitize_key(wp_unslash($_POST['context']));

        switch( $task ){
            case 'mark':
                $step = empty($_POST['step'])? '': sanitize_key(wp_unslash($_POST['step']));
                if( in_array($step, array('block', 'edit', 'mobile')) ){
                    pixe_onboarding_mark($step);
                }
                break;

            case 'hide':
            case 'show':
            case 'dismiss':
                $data = pixe_onboarding_get_data();
                if( $task == 'dismiss' ){
                    $data['retired'] = time();
                }else{
                    $data['hidden'] = ($task == 'hide')? 1: 0;
                }
                pixe_onboarding_set_data($data);
                break;
        }

        $state = pixe_onboarding_get_state();
        $ret = array(
            'status' => $state['status'],
            'hidden' => $state['hidden'],
            'steps' => $state['steps'],
            'count' => $state['count'],
            'next' => $state['next'],
            'edited' => $state['edited'],
            'mobile' => $state['mobile'],
            'liveUrl' => empty($state['live'])? '': get_permalink($state['live'])
        );

        if( $context == 'hero' ){
            $ret['html'] = pixe_onboarding_hero_html($state);
        }else if( $context == 'compact' ){
            $screen = (!empty($_POST['screen']) && $_POST['screen'] == 'dashboard')? 'dashboard': 'list';
            $ret['html'] = ($state['status'] == 'active' && !$state['hidden'])? pixe_onboarding_compact_html($state, $screen): '';
        }

        wp_send_json_success($ret);
    }

    /*
    *   urls
    */
    function pixe_onboarding_create_url(){
        return add_query_arg(array('action' => 'edit-with-pxb'), admin_url('post-new.php?post_type=page'));
    }
    function pixe_onboarding_getting_started_url(){
        return admin_url('admin.php?page=pixe_plugin_settings_getting_started');
    }
    function pixe_onboarding_show_url(){
        return add_query_arg(array('pixe-checklist' => 'show', '_wpnonce' => wp_create_nonce('pixe-onboarding-show')), pixe_onboarding_getting_started_url());
    }
    function pixe_onboarding_step_url( $step, $state ){
        if( $step == 'page' || empty($state['page']) ){
            return pixe_onboarding_create_url();
        }

        $url = Pixe_Builder::get_post_edit_url($state['page']);
        if( $step == 'block' ){
            $url = add_query_arg(array('pixe-onboarding' => 'blocks'), $url);
        }
        return $url;
    }

    // "Show checklist" item in the PixeBuilder admin menu ( only when hidden )
    add_action('admin_menu', 'pixe_onboarding_admin_menu', 20);
    function pixe_onboarding_admin_menu(){
        if( !pixe_onboarding_user_can() ) return;

        $state = pixe_onboarding_get_state();
        if( !$state['hidden'] || $state['status'] == 'retired' ) return;

        add_submenu_page(
            'pixe_plugin_settings_main',
            esc_html__('Show checklist', 'pixebuilder'),
            esc_html__('Show checklist', 'pixebuilder'),
            'manage_options',
            pixe_onboarding_show_url()
        );
    }

    // "Show checklist" request
    add_action('admin_menu', 'pixe_onboarding_show_request', 5); // before the menu is built
    function pixe_onboarding_show_request(){
        if( empty($_GET['pixe-checklist']) || $_GET['pixe-checklist'] != 'show' ) return;
        if( empty($_GET['_wpnonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_GET['_wpnonce'])), 'pixe-onboarding-show') ) return;
        if( !pixe_onboarding_user_can() ) return;

        $data = pixe_onboarding_get_data();
        $data['hidden'] = 0;
        pixe_onboarding_set_data($data);
    }

    /*
    *   scripts
    */
    function pixe_onboarding_script_data( $context ){
        return array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('pixe-onboarding'),
            'context' => $context,
            'gettingStartedUrl' => pixe_onboarding_getting_started_url(),
            'i18n' => array(
                'stepOf' => esc_html__('Step %1$s of %2$s', 'pixebuilder'),
                'next' => esc_html__('Next:', 'pixebuilder'),
                'nextLabels' => array(
                    'page' => esc_html__('Save this page', 'pixebuilder'),
                    'block' => esc_html__('Add a section from Blocks', 'pixebuilder'),
                    'edit' => esc_html__('Click any text or image to edit it', 'pixebuilder'),
                    'mobile' => esc_html__('Check the mobile view', 'pixebuilder'),
                    'publish' => esc_html__('Publish your page', 'pixebuilder')
                ),
                'liveTitle' => esc_html__('Your first page is live', 'pixebuilder'),
                'liveText' => esc_html__('Checklist complete · 5 of 5 done', 'pixebuilder'),
                'viewPage' => esc_html__('View page', 'pixebuilder'),
                'backToGettingStarted' => esc_html__('Back to Getting Started', 'pixebuilder'),
                'collapse' => esc_html__('Collapse', 'pixebuilder'),
                'expand' => esc_html__('Expand', 'pixebuilder'),
                'close' => esc_html__('Close', 'pixebuilder')
            )
        );
    }
    function pixe_onboarding_enqueue( $context ){
        wp_enqueue_style('pixe-onboarding', PIXE_URL . '/admin/css/onboarding.css', array(), PIXE_VERSION);
        wp_enqueue_script('pixe-onboarding', PIXE_URL . '/admin/js/onboarding.js', array(), PIXE_VERSION, true);
        wp_localize_script('pixe-onboarding', 'pixeOnboarding', pixe_onboarding_script_data($context));
    }

    // dashboard, pages and posts : compact box
    function pixe_onboarding_compact_screen(){
        if( !function_exists('get_current_screen') ) return false;

        $screen = get_current_screen();
        if( empty($screen) ) return false;

        if( $screen->id == 'dashboard' ) return 'dashboard';
        if( $screen->base == 'edit' && in_array($screen->post_type, array('post', 'page')) ) return 'list';
        return false;
    }
    function pixe_onboarding_show_compact(){
        if( !pixe_onboarding_user_can() || !pixe_onboarding_compact_screen() ) return false;

        $state = pixe_onboarding_get_state();
        return ($state['status'] == 'active' && !$state['hidden'])? $state: false;
    }

    add_action('admin_enqueue_scripts', 'pixe_onboarding_admin_scripts');
    function pixe_onboarding_admin_scripts( $hook ){

        // getting started page
        if( strpos($hook, 'page_pixe_plugin_settings_getting_started') !== false ){
            if( pixe_onboarding_user_can() ){
                pixe_onboarding_enqueue('hero');
            }

        // builder
        }else if( $hook == 'edit_pixe_builder' ){
            global $pixe_builder;
            if( empty($pixe_builder['type']) || $pixe_builder['type'] != 'post' || !pixe_onboarding_user_can() ) return;

            $state = pixe_onboarding_get_state();
            if( $state['status'] != 'active' ) return;

            wp_enqueue_style('pixe-onboarding', PIXE_URL . '/admin/css/onboarding.css', array(), PIXE_VERSION);
            wp_enqueue_script('pixe-onboarding-builder', PIXE_URL . '/admin/js/onboarding-builder.js', array(), PIXE_VERSION, true);

            $data = pixe_onboarding_script_data('builder');
            $data['state'] = array(
                'status' => $state['status'],
                'hidden' => $state['hidden'],
                'steps' => $state['steps'],
                'count' => $state['count'],
                'next' => $state['next'],
                'edited' => $state['edited'],
                'mobile' => $state['mobile']
            );
            $data['openBlocks'] = (!empty($_GET['pixe-onboarding']) && $_GET['pixe-onboarding'] == 'blocks'); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only ui flag
            wp_localize_script('pixe-onboarding-builder', 'pixeOnboarding', $data);

        // compact box
        }else if( pixe_onboarding_show_compact() ){
            pixe_onboarding_enqueue('compact');
        }
    }

    // editor ( iframe ) : report block inserts and element edits only while those steps are open
    add_filter('pixe_editor_script_data', 'pixe_onboarding_editor_script_data');
    function pixe_onboarding_editor_script_data( $data ){
        $editor = Pixe_Editor::get_instance();
        if( empty($editor) || $editor->type != 'post' || !pixe_onboarding_user_can() ) return $data;

        $state = pixe_onboarding_get_state();
        if( $state['status'] == 'active' && (!$state['steps']['block'] || !$state['edited']) ){
            $data['onboarding'] = 1;
        }
        return $data;
    }

    // compact box on dashboard / pages / posts
    add_action('admin_notices', 'pixe_onboarding_compact');
    function pixe_onboarding_compact(){
        $state = pixe_onboarding_show_compact();
        if( empty($state) ) return;

        echo pixe_onboarding_compact_html($state, pixe_onboarding_compact_screen()); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering
    }

    /*
    *   html
    */
    function pixe_onboarding_icon( $type, $color = 'currentColor' ){
        $color = esc_attr($color);

        switch( $type ){
            case 'arrow':
                return '<svg class="pixe-icon-arrow" width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true"><path d="M0.666016 6.49984H12.3327M7.33268 0.666504L13.166 6.49984L7.33268 12.3332" stroke="' . $color . '" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            case 'check':
                return '<svg width="11" height="9" viewBox="0 0 9 7" fill="none" aria-hidden="true"><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="' . $color . '" stroke-width="1.14583" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            case 'close':
                return '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="' . $color . '" stroke-width="1.3" stroke-linecap="round"/></svg>';
            case 'chevron':
                return '<svg class="pixe-icon-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1L5 5L9 1" stroke="' . $color . '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            case 'chevron-right':
                return '<svg width="6" height="10" viewBox="0 0 6 10" fill="none" aria-hidden="true"><path d="M1 1L5 5L1 9" stroke="' . $color . '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            case 'play':
                return '<svg width="9" height="11" viewBox="0 0 9 11" fill="none" aria-hidden="true"><path d="M0 0V10.5L8.25 5.25L0 0Z" fill="' . $color . '"/></svg>';
            case 'eye-off':
                return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' . $color . '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>';
            case 'layout':
                return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="' . $color . '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>';
            case 'logo':
                return '<svg width="15" height="21" viewBox="0 0 17 25" fill="none" aria-hidden="true"><path d="M4.841 0C7.2602 0 7.2602 0 7.2602 0V7.22356L2.11873 7.22364L0.00195312 7.22356C0.00195312 7.22356 0.00195312 7.22356 0.00195312 4.81571C0.00195312 3.47694e-07 4.17976 0 4.841 0Z" fill="#B2DF20"/><path d="M0 9.625H7.25458C7.25458 9.625 7.26066 16.8389 7.26066 21.6546C7.26066 24.0625 5.42579 24.0625 4.84147 24.0625C0.56381 24.0625 0.00241737 24.0625 0.00241737 24.0625L0 9.625Z" fill="#1F1BA5"/><path d="M9.67578 0C9.67578 0 12.0986 0 14.5166 0C16.9339 0 16.9339 1.31119 16.9339 2.40632C16.9339 7.21882 16.9339 10.7418 16.9339 14.4376C16.9339 16.886 15.3049 16.8553 14.5148 16.8553C12.095 16.8553 9.67578 16.8553 9.67578 16.8553V0Z" fill="#1F1BA5"/></svg>';
        }
        return '';
    }

    // progress label + bar
    function pixe_onboarding_progress_html( $state ){
        ob_start();
?>
<div class="pixe-onboarding-progress" >
    <div class="pixe-onboarding-progress-text" >
        <?php /* translators: %s: number of finished steps */ ?>
        <span class="pixe-done" ><?php printf(esc_html__('%s of 5 done', 'pixebuilder'), esc_html($state['count'])); ?></span>
        <span class="pixe-percent" ><?php echo esc_html($state['percent']); ?>%</span>
    </div>
    <div class="pixe-onboarding-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="<?php echo esc_attr($state['count']); ?>" >
        <span style="width: <?php echo esc_attr($state['percent']); ?>%;" ></span>
    </div>
</div>
<?php
        return ob_get_clean();
    }

    // tutorial chip
    function pixe_onboarding_tutorial_html(){
        ob_start();
?>
<a class="pixe-onboarding-tutorial" href="<?php echo esc_url(pixe_tutorial_url()); ?>" target="_blank" rel="noopener noreferrer" >
    <span class="pixe-icon" ><?php echo pixe_onboarding_icon('play', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
    <span class="pixe-head-text" ><?php esc_html_e('Watch the 2-minute tutorial', 'pixebuilder'); ?></span>
    <span class="pixe-tail-text" ><?php esc_html_e('1:38 · Install and publish your first page', 'pixebuilder'); ?></span>
</a>
<?php
        return ob_get_clean();
    }

    // getting started : hero ( left copy + checklist )
    function pixe_onboarding_hero_html( $state ){
        $steps = pixe_onboarding_steps();
        $site = preg_replace('#^https?://#', '', untrailingslashit(home_url()));
        $show_card = !$state['hidden'] && in_array($state['status'], array('active', 'complete'));
        $kses_heading = array('strong' => array(), 'span' => array(), 'em' => array(), 'br' => array());
        $complete = ($state['status'] == 'complete' || empty($state['next']));

        ob_start();
?>
<div class="pixe-getting-started-hero pixe-onboarding-hero<?php echo $show_card? ' pixe-with-checklist': ''; ?>" data-status="<?php echo esc_attr($state['status']); ?>" data-count="<?php echo esc_attr($state['count']); ?>" >
    <div class="pixe-getting-started-hero-left" >
        <?php if( $state['status'] == 'retired' ){ ?>
            <div class="pixe-badge<?php echo empty($state['live'])? '': ' pixe-badge-live'; ?>" >
                <span class="pixe-badge-check" ><?php echo pixe_onboarding_icon('check', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                <?php 
                    if( empty($state['live']) ){
                        esc_html_e('Plugin activated successfully', 'pixebuilder');
                    }else{
                        esc_html_e('Your first page is live', 'pixebuilder');
                    }
                ?>
            </div>
            <h2><?php echo wp_kses(__('Let\'s build your <strong><span>next page</span></strong>.', 'pixebuilder'), $kses_heading); ?></h2>
            <?php /* translators: %s: site address */ ?>
            <div class="pixe-content" ><?php printf(esc_html__('PixeBuilder is installed on %s. Start your next page from scratch or from a prebuilt design. Drag, drop, publish.', 'pixebuilder'), '<strong>' . esc_html($site) . '</strong>'); ?></div>
            <div class="pixe-button-wrap" >
                <a class="pixe-button" href="<?php echo esc_url(pixe_onboarding_create_url()); ?>" target="_blank" >
                    <?php esc_html_e('Create a New Page', 'pixebuilder'); ?>
                    <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                </a>
                <a class="pixe-button pixe-white" href="https://docs.pixebuilder.com/" target="_blank" ><?php esc_html_e('Read the Docs', 'pixebuilder'); ?></a>
            </div>
            <div class="pixe-services" >
                <?php if( !defined('PIXE_PRO_VERSION') ){ ?>
                <div class="pixe-service" >
                    <span class="pixe-icon pixe-admin-icon">
                        <svg width="22" height="12" viewBox="0 0 24 12" fill="none" aria-hidden="true"><path d="M12 6c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z" stroke="#5B5970" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </span>
                    <div class="pixe-text" ><?php esc_html_e('Free forever', 'pixebuilder'); ?></div>
                </div>
                <?php } ?>
                <div class="pixe-service" >
                    <span class="pixe-icon pixe-admin-icon">
                        <svg width="18" height="13" viewBox="0 0 18 13" fill="none" aria-hidden="true"><path d="M0.840499 6.05718C0.774521 6.23492 0.774521 6.43044 0.840499 6.60818C1.4831 8.1663 2.57387 9.49853 3.97453 10.436C5.37519 11.3734 7.02266 11.8739 8.70808 11.8739C10.3935 11.8739 12.041 11.3734 13.4416 10.436C14.8423 9.49853 15.9331 8.1663 16.5757 6.60818C16.6416 6.43044 16.6416 6.23492 16.5757 6.05718C15.9331 4.49907 14.8423 3.16684 13.4416 2.22939C12.041 1.29195 10.3935 0.791504 8.70808 0.791504C7.02266 0.791504 5.37519 1.29195 3.97453 2.22939C2.57387 3.16684 1.4831 4.49907 0.840499 6.05718Z" stroke="#5B5970" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.70808 8.70768C10.0198 8.70768 11.0831 7.64436 11.0831 6.33268C11.0831 5.02101 10.0198 3.95768 8.70808 3.95768C7.39641 3.95768 6.33308 5.02101 6.33308 6.33268C6.33308 7.64436 7.39641 8.70768 8.70808 8.70768Z" stroke="#5B5970" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </span>
                    <div class="pixe-text" ><?php esc_html_e('Instant preview', 'pixebuilder'); ?></div>
                </div>
                <div class="pixe-service" >
                    <span class="pixe-icon pixe-admin-icon">
                        <svg width="15" height="18" viewBox="0 0 15 18" fill="none" aria-hidden="true"><path d="M13.4577 9.50019C13.4577 13.4585 10.6868 15.4377 7.39352 16.5856C7.22106 16.6441 7.03373 16.6413 6.8631 16.5777C3.56185 15.4377 0.791016 13.4585 0.791016 9.50019V3.95853C0.791016 3.74856 0.874423 3.5472 1.02289 3.39873C1.17136 3.25027 1.37272 3.16686 1.58268 3.16686C3.16602 3.16686 5.14518 2.21686 6.52268 1.01353C6.6904 0.870234 6.90375 0.791504 7.12435 0.791504C7.34494 0.791504 7.5583 0.870234 7.72602 1.01353C9.11143 2.22478 11.0827 3.16686 12.666 3.16686C12.876 3.16686 13.0773 3.25027 13.2258 3.39873C13.3743 3.5472 13.4577 3.74856 13.4577 3.95853V9.50019Z" stroke="#5B5970" stroke-width="1.58333" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </span>
                    <div class="pixe-text" ><?php esc_html_e('GPL licensed', 'pixebuilder'); ?></div>
                </div>
            </div>
        <?php }else{ ?>
            <div class="pixe-badge" >
                <?php echo pixe_onboarding_icon('check', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                <?php
                    if( $complete ){
                        esc_html_e('First page published', 'pixebuilder');
                    }else if( $state['count'] <= 1 ){
                        esc_html_e('Plugin activated successfully', 'pixebuilder');
                    }else{
                        esc_html_e('Welcome back', 'pixebuilder');
                    }
                ?>
            </div>
            <h2><?php echo wp_kses(__('Let\'s build your <strong><span>first page</span></strong>.', 'pixebuilder'), $kses_heading); ?></h2>
            <div class="pixe-content" ><?php
                if( $complete ){
                    /* translators: %s: site address */
                    printf(esc_html__('PixeBuilder is installed on %s. Your page is live. Start the next one from a prebuilt page, or learn more with a short tutorial.', 'pixebuilder'), '<strong>' . esc_html($site) . '</strong>');
                }else if( $state['next'] == 'page' ){
                    /* translators: %s: site address */
                    printf(esc_html__('PixeBuilder is installed on %s. Follow five short steps to build, edit and publish a page. Each step ticks itself off as you go.', 'pixebuilder'), '<strong>' . esc_html($site) . '</strong>');
                }else{
                    /* translators: 1: site address, 2: next step, e.g. "add a ready-made section from Blocks" */
                    printf(esc_html__('PixeBuilder is installed on %1$s. You have a page. Next, %2$s. Each step ticks itself off as you go.', 'pixebuilder'), '<strong>' . esc_html($site) . '</strong>', esc_html($steps[$state['next']]['next']));
                }
            ?></div>
            <div class="pixe-button-wrap" >
                <?php if( $complete ){ ?>
                    <a class="pixe-button" href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" >
                        <?php esc_html_e('Browse prebuilt pages', 'pixebuilder'); ?>
                        <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                    </a>
                <?php }else{ ?>
                    <a class="pixe-button" href="<?php echo esc_url(pixe_onboarding_step_url($state['next'], $state)); ?>" target="_blank" >
                        <?php
                            if( $state['next'] == 'page' ){
                                esc_html_e('Create Your First Page', 'pixebuilder');
                            }else{
                                /* translators: %s: next step, e.g. "Add a section" */
                                printf(esc_html__('Continue: %s', 'pixebuilder'), esc_html($steps[$state['next']]['continue']));
                            }
                        ?>
                        <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                    </a>
                <?php } ?>
                <a class="pixe-button pixe-white" href="https://docs.pixebuilder.com/" target="_blank" ><?php esc_html_e('Read the Docs', 'pixebuilder'); ?></a>
            </div>
            <?php if( $state['hidden'] ){ ?>
                <a class="pixe-onboarding-show" href="<?php echo esc_url(pixe_onboarding_show_url()); ?>" >
                    <span class="pixe-logo" ><?php echo pixe_onboarding_icon('logo'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                    <?php /* translators: %s: number of finished steps */ ?>
                    <?php printf(esc_html__('Show checklist · %s of 5 done', 'pixebuilder'), esc_html($state['count'])); ?>
                </a>
            <?php } ?>
            <?php echo pixe_onboarding_tutorial_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>
        <?php } ?>
    </div>
    <div class="pixe-getting-started-hero-right" >
        <?php
            if( $show_card && $state['status'] == 'complete' ){
                echo pixe_onboarding_complete_card_html($state); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering
            }else if( $show_card ){
                echo pixe_onboarding_card_html($state); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering
            }else{
        ?>
            <video class="pixe-getting-started-video" autoplay muted loop playsinline >
                <source src="https://cdn.pixebuilder.com/pxb-activation-landing.mp4" type="video/mp4">
            </video>
        <?php } ?>
    </div>
</div>
<?php
        return ob_get_clean();
    }

    // getting started : checklist card ( A, B )
    function pixe_onboarding_card_html( $state ){
        $steps = pixe_onboarding_steps();

        ob_start();
?>
<div class="pixe-onboarding-card" >
    <div class="pixe-onboarding-card-head" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('Your first page', 'pixebuilder'); ?></div>
        <button type="button" class="pixe-onboarding-text-button" data-pixe-onboarding="hide" >
            <?php echo pixe_onboarding_icon('eye-off', '#5B5970'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
            <?php esc_html_e('Hide checklist', 'pixebuilder'); ?>
        </button>
    </div>
    <h3><?php echo wp_kses(__('Five steps to your first <em>live page</em>.', 'pixebuilder'), array('em' => array())); ?></h3>
    <?php echo pixe_onboarding_progress_html($state); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>
    <ol class="pixe-onboarding-steps" >
    <?php
        $number = 0;
        foreach( $steps as $slug => $step ){ $number++;
            $class = $state['steps'][$slug]? 'pixe-done': ($state['next'] == $slug? 'pixe-next': 'pixe-todo');
    ?>
        <li class="pixe-onboarding-step <?php echo esc_attr($class); ?>" data-step="<?php echo esc_attr($slug); ?>" >
            <span class="pixe-step-marker" >
                <?php
                    if( $state['steps'][$slug] ){
                        echo pixe_onboarding_icon('check', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg
                    }else{
                        echo esc_html($number);
                    }
                ?>
            </span>
            <span class="pixe-step-text" >
                <?php if( $class == 'pixe-next' ){ ?><span class="pixe-step-badge" ><?php esc_html_e('Next', 'pixebuilder'); ?></span><?php } ?>
                <span class="pixe-step-title" ><?php echo esc_html($step['title']); ?></span>
                <span class="pixe-step-description" ><?php echo esc_html($step['description']); ?></span>
            </span>
            <?php if( $state['steps'][$slug] ){ ?>
                <span class="pixe-step-done" ><?php echo pixe_onboarding_icon('check', '#5B5970'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?><?php esc_html_e('Done', 'pixebuilder'); ?></span>
            <?php }else{ ?>
                <a class="pixe-step-button<?php echo ($class == 'pixe-next')? ' pixe-primary': ''; ?>" href="<?php echo esc_url(pixe_onboarding_step_url($slug, $state)); ?>" target="_blank" >
                    <?php echo esc_html($step['button']); ?>
                    <?php echo pixe_onboarding_icon('arrow', ($class == 'pixe-next')? '#B2DF20': '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                </a>
            <?php } ?>
        </li>
    <?php } ?>
    </ol>
    <div class="pixe-onboarding-note" ><span></span><?php esc_html_e('Steps tick off on their own as you work. No need to come back here.', 'pixebuilder'); ?></div>
</div>
<?php
        return ob_get_clean();
    }

    // getting started : checklist complete ( C )
    function pixe_onboarding_complete_card_html( $state ){
        $steps = pixe_onboarding_steps();
        $live_url = empty($state['live'])? '': get_permalink($state['live']);

        ob_start();
?>
<div class="pixe-onboarding-card pixe-complete" >
    <div class="pixe-onboarding-card-head" >
        <div class="pixe-caption" ><span></span><?php esc_html_e('Checklist complete', 'pixebuilder'); ?></div>
        <button type="button" class="pixe-onboarding-text-button" data-pixe-onboarding="dismiss" >
            <?php echo pixe_onboarding_icon('close', 'currentColor'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
            <?php esc_html_e('Dismiss', 'pixebuilder'); ?>
        </button>
    </div>
    <div class="pixe-onboarding-complete-head" >
        <span class="pixe-onboarding-complete-icon" ><svg width="24" height="18" viewBox="0 0 9 7" fill="none" aria-hidden="true"><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="#1F1BA5" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <div class="pixe-onboarding-complete-text" >
            <h3><?php esc_html_e('Your first page is live', 'pixebuilder'); ?> <span aria-hidden="true">&#127881;</span></h3>
            <div class="pixe-content" ><?php esc_html_e('You created, edited and published a page with PixeBuilder.', 'pixebuilder'); ?></div>
        </div>
    </div>
    <?php echo pixe_onboarding_progress_html($state); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>
    <details class="pixe-onboarding-completed-steps" >
        <summary><?php echo pixe_onboarding_icon('chevron', '#5B5970'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?><?php esc_html_e('Show the 5 completed steps', 'pixebuilder'); ?></summary>
        <ul>
            <?php foreach( $steps as $step ){ ?>
                <li><span class="pixe-step-marker" ><?php echo pixe_onboarding_icon('check', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span><?php echo esc_html($step['title']); ?></li>
            <?php } ?>
        </ul>
    </details>
    <div class="pixe-onboarding-next-title" ><?php esc_html_e('What\'s next', 'pixebuilder'); ?></div>
    <a class="pixe-onboarding-next-link" href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" >
        <span class="pixe-icon" ><?php echo pixe_onboarding_icon('layout', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
        <span class="pixe-text" >
            <span class="pixe-title" ><?php esc_html_e('Browse prebuilt pages (Free and Pro)', 'pixebuilder'); ?></span>
            <span class="pixe-description" ><?php esc_html_e('Start your next page from a finished design.', 'pixebuilder'); ?></span>
        </span>
        <?php echo pixe_onboarding_icon('arrow', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
    </a>
    <a class="pixe-onboarding-next-link" href="https://www.youtube.com/playlist?list=PL4yAoI6rgxgNoZ5p3pjNnCw3-PU4mFfXx" target="_blank" rel="noopener noreferrer" >
        <span class="pixe-icon" ><?php echo pixe_onboarding_icon('play', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
        <span class="pixe-text" >
            <span class="pixe-title" ><?php esc_html_e('Watch more tutorials', 'pixebuilder'); ?></span>
            <span class="pixe-description" ><?php esc_html_e('Short videos on the editor, Blocks and page layouts.', 'pixebuilder'); ?></span>
        </span>
        <?php echo pixe_onboarding_icon('arrow', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
    </a>
    <div class="pixe-onboarding-card-buttons" >
        <?php if( !empty($live_url) ){ ?>
            <a class="pixe-step-button pixe-primary" href="<?php echo esc_url($live_url); ?>" target="_blank" >
                <?php esc_html_e('View your page', 'pixebuilder'); ?>
                <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
            </a>
        <?php } ?>
        <a class="pixe-step-button" href="<?php echo esc_url(pixe_onboarding_create_url()); ?>" target="_blank" ><?php esc_html_e('Create another page', 'pixebuilder'); ?></a>
    </div>
</div>
<?php
        return ob_get_clean();
    }

    // dashboard / pages / posts : compact box ( D1, D2 )
    function pixe_onboarding_compact_html( $state, $screen = 'list' ){
        $steps = pixe_onboarding_steps();
        $next_url = pixe_onboarding_step_url($state['next'], $state);

        ob_start();
?>
<div class="pixe-onboarding-compact<?php echo ($screen == 'dashboard')? ' pixe-expanded pixe-on-dashboard': ''; ?>" data-screen="<?php echo esc_attr($screen); ?>" data-count="<?php echo esc_attr($state['count']); ?>" >
    <div class="pixe-onboarding-compact-head" >
        <span class="pixe-logo" ><?php echo pixe_onboarding_icon('logo'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
        <div class="pixe-onboarding-compact-title" >
            <div class="pixe-collapsed-only" >
                <?php /* translators: %s: number of finished steps */ ?>
                <div class="pixe-title" ><?php printf(esc_html__('Your first page · %s of 5 done', 'pixebuilder'), esc_html($state['count'])); ?></div>
                <?php /* translators: %s: title of the next step */ ?>
                <div class="pixe-description" ><?php printf(esc_html__('Next: %s', 'pixebuilder'), esc_html($steps[$state['next']]['title'])); ?></div>
            </div>
            <div class="pixe-expanded-only" >
                <div class="pixe-caption" ><?php esc_html_e('PixeBuilder', 'pixebuilder'); ?></div>
                <div class="pixe-title pixe-large" ><?php esc_html_e('Your first page', 'pixebuilder'); ?></div>
            </div>
        </div>
        <div class="pixe-onboarding-compact-actions" >
            <div class="pixe-collapsed-only pixe-onboarding-progress-bar" ><span style="width: <?php echo esc_attr($state['percent']); ?>%;" ></span></div>
            <a class="pixe-collapsed-only pixe-step-button pixe-primary" href="<?php echo esc_url($next_url); ?>" target="_blank" >
                <?php esc_html_e('Continue', 'pixebuilder'); ?>
                <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
            </a>
            <button type="button" class="pixe-onboarding-round-button pixe-onboarding-toggle" aria-expanded="<?php echo ($screen == 'dashboard')? 'true': 'false'; ?>" aria-label="<?php esc_attr_e('Show or hide the steps', 'pixebuilder'); ?>" >
                <?php echo pixe_onboarding_icon('chevron', '#2A2942'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
            </button>
            <span class="pixe-onboarding-tooltip-wrap" >
                <button type="button" class="pixe-onboarding-round-button" data-pixe-onboarding="hide" aria-label="<?php esc_attr_e('Hide checklist', 'pixebuilder'); ?>" >
                    <?php echo pixe_onboarding_icon('close', '#2A2942'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                </button>
                <span class="pixe-onboarding-tooltip" role="tooltip" >
                    <strong><?php esc_html_e('Hide checklist', 'pixebuilder'); ?></strong>
                    <?php esc_html_e('Bring it back any time: PixeBuilder → Getting Started', 'pixebuilder'); ?>
                </span>
            </span>
        </div>
    </div>
    <div class="pixe-expanded-only pixe-onboarding-compact-body" >
        <?php echo pixe_onboarding_progress_html($state); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped while rendering ?>
        <ol class="pixe-onboarding-compact-steps" >
        <?php
            $number = 0;
            foreach( $steps as $slug => $step ){ $number++;
                $done = $state['steps'][$slug];
                $class = $done? 'pixe-done': ($state['next'] == $slug? 'pixe-next': 'pixe-todo');
                $title = empty($step['compact-title'])? $step['title']: $step['compact-title'];
        ?>
            <li class="<?php echo esc_attr($class); ?>" >
            <?php if( $done ){ ?>
                <span class="pixe-step-marker" ><?php echo pixe_onboarding_icon('check', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                <span class="pixe-step-title" ><?php echo esc_html($title); ?></span>
                <span class="pixe-step-done" ><?php esc_html_e('Done', 'pixebuilder'); ?></span>
            <?php }else{ ?>
                <a href="<?php echo esc_url(pixe_onboarding_step_url($slug, $state)); ?>" target="_blank" >
                    <span class="pixe-step-marker" ><?php echo esc_html($number); ?></span>
                    <span class="pixe-step-title" ><?php echo esc_html($title); ?></span>
                    <?php if( $class == 'pixe-next' ){ ?>
                        <span class="pixe-step-continue" ><?php esc_html_e('Continue', 'pixebuilder'); ?><?php echo pixe_onboarding_icon('arrow', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                    <?php }else{ ?>
                        <span class="pixe-step-chevron" ><?php echo pixe_onboarding_icon('chevron-right', '#5B5970'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?></span>
                    <?php } ?>
                </a>
            <?php } ?>
            </li>
        <?php } ?>
        </ol>
        <div class="pixe-onboarding-compact-foot" >
            <a href="<?php echo esc_url(pixe_tutorial_url()); ?>" target="_blank" rel="noopener noreferrer" >
                <?php echo pixe_onboarding_icon('play', '#1F1BA5'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                <?php esc_html_e('Watch the 2-minute tutorial (1:38)', 'pixebuilder'); ?>
            </a>
            <a href="<?php echo esc_url(pixe_onboarding_getting_started_url()); ?>" >
                <?php echo pixe_onboarding_icon('arrow', '#B2DF20'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static svg ?>
                <?php esc_html_e('Open Getting Started', 'pixebuilder'); ?>
            </a>
        </div>
    </div>
</div>
<?php
        return ob_get_clean();
    }
