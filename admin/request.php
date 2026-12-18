<?php
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    define('PIXE_REQUEST_DIR', 'https://account.pixebuilder.com/wp-content/uploads/pixedownload');
    define('PIXE_REQUEST_URL', 'https://account.pixebuilder.com/wp-json/pixebuilder/v1/request');
    define('PIXE_REQUEST_CLIENT_KEY', 'yE7Z_t7v5VdiCtKcAQO2uhdA9iRPxBy9WgV7QlxX2nA');

    // Schedule background checks without contacting the account server during page requests.
    add_action('init', 'pixe_schedule_daily_request');
    function pixe_schedule_daily_request(){
        if( !defined('PIXE_PRO_VERSION') ){
            if( wp_next_scheduled('pixe_daily_request_event') ) wp_clear_scheduled_hook('pixe_daily_request_event');
            return;
        }
        if( !wp_next_scheduled('pixe_daily_request_event') ){
            wp_schedule_event(time() + MINUTE_IN_SECONDS, 'daily', 'pixe_daily_request_event');
        }
    }

    add_action('pixe_daily_request_event', 'pixe_daily_schedule_request');
    function pixe_daily_schedule_request(){
        if( !defined('PIXE_PRO_VERSION') ) return;

        // These requests wait for their responses inside WP-Cron, not the visitor's request.
        pixe_update_plugin_info();
        do_action('pixe_daily_schedule');
    }

    // retrieve plugin info from json file
    function pixe_get_plugin_info(){
        return get_option('pixe_plugin_info', array());
    }

    // refresh plugin info from server
    function pixe_update_plugin_info(){
        $response = wp_remote_get(PIXE_REQUEST_DIR . '/info.json', array('timeout' => 10));
        if( is_wp_error($response) || wp_remote_retrieve_response_code($response) !== 200 ) return false;

        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);
        if( !is_array($data) || empty($data['version']) || !is_string($data['version']) ) return false;

        $data = map_deep($data, 'sanitize_text_field');
        update_option('pixe_plugin_info', $data, false);
    }

    // request pre built data
    function pixe_request($data){

        $timestamp = time();
        $domain = wp_parse_url(home_url(), PHP_URL_HOST);
        if( $domain == 'localhost' ){
            $domain .= wp_parse_url(home_url(), PHP_URL_PATH);
        }
        $license_key = apply_filters('pixe_license_key', 'FREE_LICENSE');
        $signature = hash_hmac('sha256', $license_key . '|' . $timestamp, PIXE_REQUEST_CLIENT_KEY);

        $body = array(
            'license_key' => $license_key,
            'timestamp'   => $timestamp,
            'signature'   => $signature,
            'domain'      => $domain,
            'data'        => $data
        );
        $args = array(
            'body'        => wp_json_encode($body),
            'headers'     => array(
                'Content-Type' => 'application/json',
            ),
            'timeout'     => 10,
            'redirection' => 5,
            'httpversion' => '1.1',
            'blocking'    => true,
        );

        $response = wp_remote_post(PIXE_REQUEST_URL, $args);

        // handle error
        if( is_wp_error($response) ){
            return $response; 
        }

        $code = wp_remote_retrieve_response_code($response);
        $body_raw = wp_remote_retrieve_body($response);
        $data = json_decode($body_raw, true);

        // handle error
        // the HTTP status goes into the error data, so callers can tell a server outage (5xx)
        // from a real rejection (4xx); a transport failure keeps WP's 'http_request_failed' code
        if( $code !== 200 ){
            $message = empty($data['message'])? 'Unknown Error : ' . $code: $data['message'];
            return new WP_Error('request_error', $message, array('status' => intval($code)));
        }

        if( !is_array($data) ){
            return new WP_Error('request_error', esc_html__('Invalid import data.', 'pixebuilder'), array('status' => intval($code)));
        }

        return $data;
    }

    // ajax copy template
    add_action('wp_ajax_pixe_copy_prebuilt_template', 'pixe_ajax_copy_prebuilt_template');
    function pixe_ajax_copy_prebuilt_template(){
        
        // check nonce
        if( !check_ajax_referer('pixe-editor', 'security', false) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('nonce-head'),
                'message'=> pixe_get_error_message('nonce-message')
            )));
        }

        // check permission
        if( !current_user_can('manage_options') || !current_user_can('upload_files') ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('permission-head'),
                'message'=> pixe_get_error_message('permission-message')
            )));
        }

        // check data
        if( empty($_POST['id']) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Invalid Data', 'pixebuilder'),
                'message'=> esc_html__('Please refresh the page and try again.' ,'pixebuilder')
            )));
        }

        $data = pixe_request(array(
            'id' => intval($_POST['id']),
            'type' => 'template',
            'key' => apply_filters('pixe_site_key', '')
        ));

        if( is_wp_error($data) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Error', 'pixebuilder'),
                'message'=> $data->get_error_message()
            )));
        }else{

            // import menu
            if( !empty($data['menus']) ){
                // check permission
                if( !current_user_can('edit_theme_options') ){
                    wp_send_json(array(
                        'status' => 'failed',
                        'head' => pixe_get_error_message('permission-head'),
                        'message' => pixe_get_error_message('permission-message')
                    ));
                }

                foreach($data['menus'] as $menu){
                    pixe_import_menu($menu);
                }
            }

            // import additional templates
            $templates_data = array();
            if( !empty($data['templates']) ){
                $templates_data = pixe_import_templates($data['templates']);
            }

            // import main template
            $template_id = pixe_import_template($data);
            if( !$template_id ){
                wp_send_json(array(
                    'status' => 'failed', 
                    'message' => esc_html__('Invalid template data.', 'pixebuilder')
                ));
            }
            $template_data = pixe_get_template_list_item(pixe_get_template($template_id));

            die(json_encode(array(
                'status' => 'success',
                'template' => $template_data,
                'templates' => $templates_data
            )));
        }
    }

    // ajax get prebuilt content
    add_action('wp_ajax_pixe_get_prebuilt_content', 'pixe_ajax_get_prebuilt_content');
    function pixe_ajax_get_prebuilt_content(){
        
        // check nonce
        if( !check_ajax_referer('pixe-editor', 'security', false) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('nonce-head'),
                'message'=> pixe_get_error_message('nonce-message')
            )));
        }

        // check permission
        if( !current_user_can('edit_posts') || !Pixe_Builder::can_use_builder() || !current_user_can('upload_files') ){
            wp_send_json(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('permission-head'),
                'message' => pixe_get_error_message('permission-message')
            ));
        }

        // check data
        if( empty($_POST['id']) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Invalid Data', 'pixebuilder'),
                'message'=> esc_html__('Please refresh the page and try again.' ,'pixebuilder')
            )));
        }

        $data = pixe_request(array(
            'id' => intval($_POST['id']),
            'type' => 'prebuilt-content',
            'key' => apply_filters('pixe_site_key', '')
        ));

        if( is_wp_error($data) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Error', 'pixebuilder'),
                'message'=> $data->get_error_message()
            )));
        }else{

            if( empty($data['content']) || !is_array($data['content']) ){
                die(json_encode(array(
                    'status' => 'failed',
                    'head' => esc_html__('An Error Occurred', 'pixebuilder'),
                    'message'=> esc_html__('Content Not Found', 'pixebuilder')
                )));
            }

            // import template if necessary
            $templates_data = array();
            if( !empty($data['templates']) ){
                if( !current_user_can('manage_options') ){
                    wp_send_json(array(
                        'status' => 'failed',
                        'head' => pixe_get_error_message('permission-head'),
                        'message' => pixe_get_error_message('permission-message')
                    ));
                }
                $templates_data = pixe_import_templates($data['templates']);
            }

            // content
            $content = pixe_update_elem_import_data($data['content']);
            
            $ret = array(
                'status' => 'success',
                'type' => 'wrapper',
                'content' => $content
            );

            if( !empty($data['control']) ){
                $ret['control'] = map_deep($data['control'], 'sanitize_textarea_field');
            }
            if( !empty($templates_data) ){
                $ret['templates'] = $templates_data;
            }

            die(json_encode($ret));
        }
    }

    // find attachment and update id
    function pixe_upload_image($url){
        global $pixe_attachment_map;

        // Only download media over https. The URL comes from the imported prebuilt data,
        // so skip anything else (http://, file://, php://, ...). No host check, so the
        // library can move to a CDN; download_url() also refuses local/private addresses.
        if( !is_string($url) || stripos($url, 'https://') !== 0 ) return;

        if( empty($pixe_attachment_map) ) $pixe_attachment_map = array();
        if( !empty($pixe_attachment_map[$url]) ) return $pixe_attachment_map[$url];

        // include necessary files
        require_once(ABSPATH . 'wp-admin/includes/file.php');
        require_once(ABSPATH . 'wp-admin/includes/media.php');
        require_once(ABSPATH . 'wp-admin/includes/image.php');

        // disable size generation
        add_filter('intermediate_image_sizes_advanced', '__return_empty_array');
        
        // skip a media host that already failed to connect during this request, so a
        // hanging CDN cannot stall the whole import one image at a time
        global $pixe_download_failed_hosts;
        if( empty($pixe_download_failed_hosts) ) $pixe_download_failed_hosts = array();
        $host = wp_parse_url($url, PHP_URL_HOST);
        if( !empty($pixe_download_failed_hosts[$host]) ) return;

        // prepare files (30s per file instead of the 300s download_url() default)
        $tmp = download_url($url, 30);
        if( is_wp_error($tmp) ){
            if( $tmp->get_error_code() === 'http_request_failed' ) $pixe_download_failed_hosts[$host] = true;
            return;
        }
        $file_array = [
            'name' => basename(wp_parse_url($url, PHP_URL_PATH)),
            'tmp_name' => $tmp
        ];
        $attachment_id = media_handle_sideload($file_array);

        if( is_wp_error($attachment_id) ){
            @wp_delete_file($tmp);
            return;
        }

        $pixe_attachment_map[$url] = $attachment_id;

        // return original filter
        remove_filter('intermediate_image_sizes_advanced', '__return_empty_array');

        return $attachment_id;
    }
    function pixe_update_prebuilt_attachment($content){
        if( !is_array($content) ) return $content;

        if( !empty($content['type']) && $content['type'] == 'attachment' ){

            // uploads image to media
            if( !empty($content['url']) ){
                $attachment_id = pixe_upload_image($content['url']);
                if( !empty($attachment_id) ){
                    $attachment = wp_get_attachment_image_src($attachment_id, 'full');

                    // video / other files have no image src -> the file url, so the page doesn't keep
                    // pointing at the demo site ( its hotlink protection refuses other sites )
                    if( empty($attachment) ){
                        $file_url = wp_get_attachment_url($attachment_id);
                        if( !empty($file_url) ) $attachment = array($file_url);
                    }
                }
            }

            // replace attachment
            if( !empty($attachment) ){
                $content['id'] = $attachment_id;
                $content['url'] = $attachment[0];
                if( isset($attachment[1]) ) $content['width'] = $attachment[1];
                if( isset($attachment[2]) ) $content['height'] = $attachment[2];
            }else{
                unset($content['id']);
            }
        
        // recursive through all data
        }else{

            // Scroll background with a Scroll Video Library clip : a Pro clip ships as its watermarked preview,
            // a licensed site gets the full clip instead ( admin/scroll-video-library.php )
            if( !empty($content['type']) && $content['type'] == 'scroll' && !empty($content['library']) &&
                function_exists('pixe_scroll_video_library_prebuilt') ){
                $content = pixe_scroll_video_library_prebuilt($content);
            }

            foreach($content as $key => $value){
                $content[$key] = pixe_update_prebuilt_attachment($value);
            }
        }
        return $content;
    }

    // update specific item data
    function pixe_update_elem_dependency($dependency){
        global $pixe_template_map;

        if( !empty($dependency['template']) ){
            $template = array();
            foreach($dependency['template'] as $template_id){
                if( !empty($pixe_template_map[$template_id]) ){
                    $template[] = $pixe_template_map[$template_id];
                }
            }
            $dependency['template'] = $template;
        }
        
        return $dependency;
    }
    function pixe_update_elem_import_data($content){
        if( !is_array($content) ) return array();
        array_walk_recursive($content, 'pixe_sanitize_builder_data', true);
        $content = pixe_update_prebuilt_attachment($content);
        pixe_update_elem_data($content, 'post-list', ['layout', 'template'], 'template');
        pixe_update_elem_data($content, 'post-list', ['layout', 'include'], array());
        pixe_update_elem_data($content, 'icon', ['link', 'popup'], 'template');
        pixe_update_elem_data($content, 'hamburger-button', ['link', 'popup'], 'template');
        pixe_update_elem_data($content, 'wc-cart-icon', ['link', 'popup'], 'template');
        return $content;
    }
    function pixe_update_elem_data(&$content, $element, $keys, $data){
        if( !is_array($content) ) return;

        if( !empty($content['_type']) && $content['_type'] == 'element' && 
            !empty($content['_element']) && $content['_element'] == $element ){
            
            // get ref variable to target value
            $ref =& $content;
            foreach($keys as $key){
                if( empty($ref[$key]) ) $ref[$key] = array();
                $ref =& $ref[$key];
            }

            // replace data
            if( $data == 'template' ){
                global $pixe_template_map;
                if( !empty($ref) && !empty($pixe_template_map[$ref]) ){
                    $ref = $pixe_template_map[$ref];
                }
            }else{
                $ref = $data;
            }

        // recursive through all data
        }else{
            foreach($content as $key => $value){
                pixe_update_elem_data($content[$key], $element, $keys, $data);
            }
        }
    }

    // pixe import site
    function pixe_import_site($data, $options = array()){
        global $pixe_template_map, $pixe_post_map;

        if( !is_array($data) || !is_string($data['slug'] ?? null) || !is_string($data['title'] ?? null) ) return false;
        $site_settings = $data['settings'] ?? array();
        if( is_string($site_settings) ) $site_settings = json_decode($site_settings, true);
        if( !is_array($site_settings) ) return false;

        $term_slug = sanitize_key($data['slug']);
        $term_title = sanitize_text_field($data['title']);

        // controls
        if( in_array('controls', $options) && !empty($data['controls']) ){
            update_option('pixe_controls', map_deep($data['controls'], 'sanitize_textarea_field'), true);
        }

        // typo
        if( in_array('typo', $options) && !empty($data['typo']) ){
            update_option('pixe_typo', map_deep($data['typo'], 'sanitize_textarea_field'), true);
        }

        // color
        if( in_array('color', $options) && !empty($data['color']) ){
            $colors = get_option('pixe_colors', array());
            if( empty($colors) ){
                $colors = pixe_get_default_colors();
            }

            $colors['active-preset'] = $term_slug;
            $colors['preset'][$term_slug] = map_deep($data['color'], 'sanitize_textarea_field');
            $colors['preset'][$term_slug]['label'] = $term_title;
            if( !in_array($term_slug, $colors['presetOrder']) ){
                $colors['presetOrder'][] = $term_slug;
            }
            
            update_option('pixe_colors', $colors);
        }

        
        if( in_array('template', $options) && !empty($data['templates']) ){

            // import template parts
            $subtypes = array('synced_block', 'post_template', 'taxonomy_template', 'popup', 'header', 'footer');
            foreach($subtypes as $subtype){
                foreach($data['templates'] as $template){
                    if( !empty($template['pixe_type']) && $template['pixe_type'] == 'template_part' && 
                        !empty($template['pixe_subtype']) && $template['pixe_subtype'] == $subtype ){
                        pixe_import_template($template);
                    }
                }
            }
        
            // import templates
            foreach($data['templates'] as $template){
                if( !empty($template['pixe_type']) && $template['pixe_type'] == 'template' ){
                    pixe_import_template($template);
                }
            }
        }

        // widget areas used by the widget element (same id, so no remap is needed)
        if( in_array('template', $options) && !empty($data['widgets']) ){
            pixe_import_widget_areas($data['widgets']);
        }

        // import post
        if( in_array('post', $options) ){

            // create category
            if( !empty($data['post-category']) ){
                foreach($data['post-category'] as $cat) {
                    $term = get_term_by('slug', $cat['slug'], 'category');

                    if( empty($term) ){
                        $result = wp_insert_term($cat['title'], 'category', array('slug' => $cat['slug']));
                    }
                }
            }

            // insert all posts
            if( !empty($data['posts']) ){
                foreach($data['posts'] as $page){
                    pixe_import_post($page, 'post');
                }
            }
        }

        // import pages
        if( in_array('page', $options) && !empty($data['pages']) ){
            foreach($data['pages'] as $page){
                pixe_import_post($page);
            }

            // assign single page template
            if( !empty($site_settings['single-custom-page-template']) ){
                if( !empty($pixe_template_map[$site_settings['single-custom-page-template']]) ){
                    pixe_set_template_area('page', $pixe_template_map[$site_settings['single-custom-page-template']]);
                }
            }

            // assign woocommerce pages
            if( !empty($site_settings['shop-page']) ){
                if( !empty($pixe_post_map[$site_settings['shop-page']]) ){
                    update_option('woocommerce_shop_page_id', $pixe_post_map[$site_settings['shop-page']]);
                    update_option('woocommerce_queue_flush_rewrite_rules', 'yes'); // product archive slug follows the shop page
                }
            }
            if( !empty($site_settings['cart-page']) ){
                if( !empty($pixe_post_map[$site_settings['cart-page']]) ){
                    update_option('woocommerce_cart_page_id', $pixe_post_map[$site_settings['cart-page']]);
                }
            }
            if( !empty($site_settings['checkout-page']) ){
                if( !empty($pixe_post_map[$site_settings['checkout-page']]) ){
                    update_option('woocommerce_checkout_page_id', $pixe_post_map[$site_settings['checkout-page']]);
                }
            }
            if( !empty($site_settings['account-page']) ){
                if( !empty($pixe_post_map[$site_settings['account-page']]) ){
                    update_option('woocommerce_myaccount_page_id', $pixe_post_map[$site_settings['account-page']]);
                }
            }
            if( !empty($site_settings['purchase-summary-page']) ){
                if( !empty($pixe_post_map[$site_settings['purchase-summary-page']]) ){
                    update_option('woocommerce_order_summary_page_id', $pixe_post_map[$site_settings['purchase-summary-page']]);
                }
            }
        }

        // product
        if( in_array('product', $options) && !empty($data['products']) && function_exists('wc_get_product') ){
            foreach($data['products'] as $page){
                pixe_import_post($page, 'product');
            }
            
            // assign single product tempalte
            if( !empty($site_settings['single-product-template']) ){
                if( !empty($pixe_template_map[$site_settings['single-product-template']]) ){
                    pixe_set_template_area('single-product', $pixe_template_map[$site_settings['single-product-template']]);
                }
            }

            // assign shop template (shop page, product category & tag archives)
            if( !empty($site_settings['shop-template']) ){
                if( !empty($pixe_template_map[$site_settings['shop-template']]) ){
                    pixe_set_template_area('archive-post-product', $pixe_template_map[$site_settings['shop-template']]);
                    pixe_set_template_area('archive-tax-product_cat', $pixe_template_map[$site_settings['shop-template']]);
                    pixe_set_template_area('archive-tax-product_tag', $pixe_template_map[$site_settings['shop-template']]);
                }
            }
        }

        // set as front page
        if( in_array('front-page', $options) && !empty($site_settings['home-page']) ){
            if( !empty($pixe_post_map[$site_settings['home-page']]) ){
                $front_page_id = $pixe_post_map[$site_settings['home-page']];
                update_option('show_on_front', 'page');
                update_option('page_on_front', $front_page_id);
            }
        }

        // menu
        if( in_array('menu', $options) && !empty($data['menus']) ){
            foreach($data['menus'] as $menu){
                pixe_import_menu($menu);
            }
            pixe_assign_import_menu_location($data['menus']);
        }
        
        // point element links to the imported pages / posts / products (needs every post imported first)
        pixe_update_import_links();
    }
    function pixe_update_import_links(){
        global $pixe_template_map, $pixe_post_map;
        if( empty($pixe_post_map) ) return;

        if( !empty($pixe_template_map) ){
            foreach($pixe_template_map as $template_id){
                $template = pixe_get_template($template_id, '', ARRAY_A);
                if( empty($template['content']) ) continue;

                $content = json_decode($template['content'], true);
                if( pixe_update_import_link_data($content) ){
                    pixe_set_template_data(array('id' => $template_id, 'content' => $content));
                }
            }
        }

        foreach($pixe_post_map as $post_id){
            $content = get_post_meta($post_id, 'pixe-builder-main', true);
            if( pixe_update_import_link_data($content) ){
                update_post_meta($post_id, 'pixe-builder-main', wp_slash($content));
            }
        }
    }
    function pixe_update_import_link_data(&$content){
        global $pixe_post_map;
        if( !is_array($content) ) return false;

        $changed = false;
        if( !empty($content['link-to']) && !empty($content['post-id']) && !empty($pixe_post_map[$content['post-id']]) &&
            ($content['link-to'] == 'custom-page' || post_type_exists($content['link-to'])) ){
            $content['post-id'] = strval($pixe_post_map[$content['post-id']]);
            $content['link-to'] = get_post_type($content['post-id']);
            $changed = true;
        }

        foreach($content as $key => $value){
            if( is_array($value) && pixe_update_import_link_data($content[$key]) ){
                $changed = true;
            }
        }

        return $changed;
    }
    function pixe_import_widget_areas($areas){
        global $wp_widget_factory;

        $widget_areas = pixe_get_custom_widget_areas();
        $sidebars_widgets = get_option('sidebars_widgets', array());
        if( !is_array($sidebars_widgets) ) $sidebars_widgets = array();

        foreach($areas as $area){
            $area_id = empty($area['id'])? '': sanitize_key($area['id']);
            if( empty($area_id) || strpos($area_id, 'pixe_widget_area_') !== 0 ) continue;

            if( empty($widget_areas[$area_id]) ){
                $widget_areas[$area_id] = array(
                    'id' => $area_id,
                    'name' => empty($area['name'])? $area_id: sanitize_text_field($area['name'])
                );
            }

            // keep the widgets of an area that already exists (importing the site again)
            if( !empty($sidebars_widgets[$area_id]) || empty($area['widgets']) ) continue;

            $sidebars_widgets[$area_id] = array();
            foreach($area['widgets'] as $widget){
                $id_base = empty($widget['id_base'])? '': sanitize_key($widget['id_base']);
                if( empty($id_base) || empty($wp_widget_factory->get_widget_object($id_base)) ) continue;

                $instance = empty($widget['instance']) || !is_array($widget['instance'])? array(): $widget['instance'];
                if( $id_base == 'block' ){
                    $instance = array('content' => empty($instance['content'])? '': wp_kses_post($instance['content']));
                }else{
                    $instance = map_deep($instance, 'sanitize_textarea_field');
                }

                $instances = get_option('widget_' . $id_base, array());
                if( !is_array($instances) ) $instances = array();
                $numbers = array_filter(array_keys($instances), 'is_int');
                $number = empty($numbers)? 2: max($numbers) + 1;
                $instances[$number] = $instance;
                $instances['_multiwidget'] = 1;
                update_option('widget_' . $id_base, $instances);

                $sidebars_widgets[$area_id][] = $id_base . '-' . $number;
            }
        }

        update_option('pixe_custom_widget_areas', $widget_areas);
        update_option('sidebars_widgets', $sidebars_widgets);
    }
    function pixe_import_templates($templates){
        $templates_data = array();
        if( !is_array($templates) ) return $templates_data;

        foreach($templates as $template){
            $template_id = pixe_import_template($template);
            if( !$template_id ) continue;
            
            $saved_data = pixe_get_template($template_id);
            $template_data = pixe_get_template_list_item($saved_data);
            $template_data['pixe_type'] = $saved_data->pixe_type;
            $template_data['pixe_subtype'] = $saved_data->pixe_subtype;
            $templates_data[] = $template_data;
        }

        return $templates_data;
    }

    function pixe_import_template($template){
        global $pixe_template_map;
        
        // check the data format
        if( !is_array($template) || !is_scalar($template['id'] ?? null) ||
            !is_string($template['title'] ?? null) || !is_string($template['pixe_type'] ?? null) ||
            !is_string($template['pixe_subtype'] ?? '') || !is_string($template['style'] ?? '') ) return false;
        $content = $template['content'] ?? array();
        if( is_string($content) ) $content = json_decode($content, true);
        $template_settings = empty($template['settings'])? array(): $template['settings'];
        if( is_string($template_settings) ) $template_settings = json_decode($template_settings, true);
        $template_dependency = empty($template['dependency'])? array(): $template['dependency'];
        if( is_string($template_dependency) ) $template_dependency = json_decode($template_dependency, true);
        if( !is_array($content) || !is_array($template_settings) || !is_array($template_dependency) ) return false;
        $template['pixe_subtype'] = $template['pixe_subtype'] ?? '';
        $template['content'] = wp_json_encode($content);
        $template['pixe_type'] = sanitize_key($template['pixe_type']);
        $template['pixe_subtype'] = sanitize_key($template['pixe_subtype']);

        $currentuser = wp_get_current_user();
        $currenttime = current_time('mysql', true);

        $template_id = pixe_set_template_data(array(
            'author' => $currentuser->ID,
            'date_utc' => $currenttime,
            'pixe_type' => $template['pixe_type'],
            'pixe_subtype' => $template['pixe_subtype'],
            'title' => sanitize_text_field($template['title'])
        ));

        $template_settings = map_deep($template_settings, 'sanitize_textarea_field');
        unset($template_settings['admin']);
        $template_settings = pixe_update_prebuilt_attachment($template_settings);
        
        // update parts id for template
        if( $template['pixe_type'] == 'template' && !empty($template_settings['template']) ){
            $parts = array('header', 'tablet-header', 'mobile-header', 'footer', 'tablet-footer', 'mobile-footer');
            foreach($parts as $part){
                if( !empty($template_settings['template'][$part]) ){
                    $old_template = $template_settings['template'][$part];
                    if( !empty($pixe_template_map[$old_template]) ){
                        $template_settings['template'][$part] = $pixe_template_map[$old_template];
                    }
                }
            }
        }

        $template_dependency = map_deep($template_dependency, 'sanitize_textarea_field');
        $template_dependency = pixe_update_elem_dependency($template_dependency);

        $style = empty($template['style'])?  '': pixe_update_template_part_id($template['style'], $template['pixe_subtype'], $template['id'], $template_id);
        $style = sanitize_textarea_field($style);
        $content = empty($template['content'])?  '': pixe_update_template_part_id($template['content'], $template['pixe_subtype'], $template['id'], $template_id);
        $content = json_decode($content, true);
        $content = pixe_update_elem_import_data($content);

        pixe_set_template_data(array(
            'id' => $template_id,
            'settings' => $template_settings,
            'dependency' => $template_dependency,
            'content' => $content,
            'style' => $style
        ));

        // add to template map
        if( empty($pixe_template_map) ){
            $pixe_template_map = array();
        }
        if( !empty($template_id) ){
            $pixe_template_map[$template['id']] = $template_id;
        }

        return $template_id;
    }
    // assign imported menu to the theme menu location if it is empty
    function pixe_assign_import_menu_location($menus){
        $registered = get_registered_nav_menus();
        if( isset($registered['primary']) ){
            $location = 'primary';
        }else if( count($registered) == 1 ){
            $location = key($registered);
        }else{
            return;
        }

        $locations = get_nav_menu_locations();
        if( !empty($locations[$location]) ) return;

        // use header menu if available
        $first_menu = reset($menus);
        $menu_slug = $first_menu['slug'];
        foreach($menus as $menu){
            if( strpos($menu['slug'], 'header') !== false ){
                $menu_slug = $menu['slug'];
                break;
            }
        }

        $menu = get_term_by('slug', $menu_slug, 'nav_menu');
        if( !empty($menu) ){
            $locations[$location] = $menu->term_id;
            set_theme_mod('nav_menu_locations', $locations);
        }
    }
    function pixe_import_menu($menu){
        global $pixe_menu_map, $pixe_menu_parent_backfill, $pixe_post_map;
        
        // initialize
        if( empty($pixe_menu_map) ){
            $pixe_menu_map = array();
        }
        if( empty($pixe_menu_parent_backfill) ){
            $pixe_menu_parent_backfill = array();
        }

        // import menu
        if( !is_array($menu) || !is_string($menu['slug'] ?? null) || !is_string($menu['title'] ?? null) || !is_array($menu['items'] ?? array()) ) return false;
        $menu_slug = sanitize_title($menu['slug']);
        $menu_name = sanitize_text_field($menu['title']);

        // if menu exists ignore
        $current_menu = get_term_by('slug', $menu_slug, 'nav_menu');
        if( !empty($current_menu) ){
            return;
        } 
        
        // create menu if not exists
        $menu_id = wp_create_nav_menu($menu_name);

        if( !is_wp_error($menu_id) ){
            wp_update_term($menu_id, 'nav_menu', array('slug' => $menu_slug));
            
            // import menu one by one
            if( !empty($menu['items']) ){
                foreach($menu['items'] as $menu_item){
                    if( !is_array($menu_item) || !is_string($menu_item['title'] ?? null) || !is_string($menu_item['type'] ?? null) ) continue;
                    $menu_object = array(
                        'menu-item-title'=> sanitize_text_field($menu_item['title']),
                        'menu-item-type'=> $menu_item['type'],
                        'menu-item-status' => 'publish',
                    );
                    switch($menu_item['type']){
                        case 'custom':
                            if( !empty($menu_item['url']) && is_string($menu_item['url']) ){
                                $menu_object['menu-item-url'] = esc_url_raw($menu_item['url']);
                            }
                            break;
                        case 'post_type':
                            if( !empty($menu_item['object_id']) && !empty($pixe_post_map[$menu_item['object_id']]) ){
                                $post_id = $pixe_post_map[$menu_item['object_id']];
                                $post_type = get_post_type($post_id);
                                $menu_object['menu-item-object'] = $post_type;
                                $menu_object['menu-item-object-id'] = $post_id;
                            }
                            break;
                        case 'taxonomy':
                            $menu_object['menu-item-object'] = $menu_item['object'];
                            $menu_object['menu-item-object-id'] = $menu_item['object_id']; // taxonomy id
                            break;
                    }

                    $menu_item_id = wp_update_nav_menu_item($menu_id, 0, $menu_object);
                    $pixe_menu_map[$menu_item['id']] = $menu_item_id;

                    // add backfill if has parent
                    if( !empty($menu_item['parent']) ){
                        $pixe_menu_parent_backfill[$menu_item_id] = $menu_item['parent'];
                    }
                }
            }
        }

    }
    function pixe_import_post($page, $post_type = 'page'){
        global $pixe_template_map, $pixe_post_map;

        if( !is_array($page) || !is_string($page['title'] ?? null) ) return false;

        $page_data = array(
            'post_title' => sanitize_text_field($page['title']),
            'post_content' => '',
            'post_status' => 'publish',
            'post_type' => $post_type,
            'post_author'  => 1,
        );
        $post_id = wp_insert_post($page_data);

        if( empty($post_id) || is_wp_error($post_id) ) return false;

        // set feature image
        if( !empty($page['featured-image']) ){
            $image_id = pixe_upload_image($page['featured-image']);
            if( !empty($image_id) ){
                set_post_thumbnail($post_id, $image_id);
            }
        }
        
        // set category of post
        $taxonomies = array('category');
        foreach($taxonomies as $taxonomy){
            if( !empty($page[$taxonomy]) ){
                $terms = get_terms(array('taxonomy' => $taxonomy, 'slug' => $page[$taxonomy], 'hide_empty' => false));
                $term_ids = wp_list_pluck($terms, 'term_id');
                wp_set_post_terms($post_id, $term_ids, $taxonomy, false);
            }
        }

        // update builder data
        if( !empty($page['content']) ){
            $content = pixe_update_elem_import_data($page['content']);
            update_post_meta($post_id, 'pixe-builder-main', wp_slash($content));
            update_post_meta($post_id, 'use-pixe-builder', time());
        }
        if( !empty($page['style']) ){
            update_post_meta($post_id, 'pixe-builder-styles', wp_slash(map_deep($page['style'], 'sanitize_textarea_field')));
        }
        if( !empty($page['dependency']) ){
            $dependency = pixe_update_elem_dependency($page['dependency']);
            update_post_meta($post_id, 'pixe-builder-dependency', wp_slash(map_deep($dependency, 'sanitize_textarea_field')));
        }

        if( $post_type == 'product' ){
            $product = wc_get_product($post_id);

            if( !$product ){
                $product = new WC_Product_Simple( $post_id );
            }
            if( !empty($page['description']) ){
                $product->set_description(wp_kses_post($page['description']));
            }
            if( !empty($page['short-description']) ){
                $product->set_short_description(wp_kses_post($page['short-description']));
            }
            if( !empty($page['sku']) ){
                $product->set_sku($page['sku']);
            }
            if( !empty($page['regular-price']) ){
                $product->set_regular_price($page['regular-price']);
            }
            if( !empty($page['sale-price']) ){
                $product->set_sale_price($page['sale-price']);
            }
            if( !empty($page['gallery']) ){
                $gallery_ids = array();
                foreach($page['gallery'] as $image_url){
                    $image_id = pixe_upload_image($image_url);
                    $gallery_ids[] = $image_id;
                }
                $product->set_gallery_image_ids($gallery_ids);
            }

            $product->save();
        }

        // replace template id in page settings
        $page_settings = empty($page['settings'])? array(): $page['settings'];
        if( !empty($page_settings['layout']['template']) ){
            $old_template = $page_settings['layout']['template'];
            if( !empty($pixe_template_map[$old_template]) ){
                $page_settings['layout']['template'] = $pixe_template_map[$old_template];
            }
            update_post_meta($post_id, 'pixe-builder-settings', wp_slash(map_deep($page_settings, 'sanitize_textarea_field')));
        }

        // update map data
        if( empty($pixe_post_map) ){
            $pixe_post_map = array();
        }
        if( !empty($post_id) ){
            $pixe_post_map[$page['id']] = $post_id;
        }
    }

    add_action('wp_ajax_pixe_import_site', 'pixe_ajax_import_site');
    function pixe_ajax_import_site(){
        
        // check nonce
        if( !check_ajax_referer('pixe-editor', 'security', false) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('nonce-head'),
                'message'=> pixe_get_error_message('nonce-message')
            )));
        }

        // check permission
        if( !current_user_can('manage_options') ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => pixe_get_error_message('permission-head'),
                'message'=> pixe_get_error_message('permission-message')
            )));
        }
        
        // check data
        if( empty($_POST['id']) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Invalid Data', 'pixebuilder'),
                'message'=> esc_html__('Please refresh the page and try again.' ,'pixebuilder')
            )));
        }

        $data = pixe_request(array(
            'id' => intval($_POST['id']),
            'pb-type' => 'sites',
            'type' => 'prebuilt-content',
            'key' => apply_filters('pixe_site_key', '')
        ));

        if( is_wp_error($data) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Error', 'pixebuilder'),
                'message'=> $data->get_error_message()
            )));
        }else{
            $options = empty($_POST['options'])? array(): map_deep(wp_unslash($_POST['options']), 'sanitize_text_field');
            $options[] = 'page';

            // templates (header, footer) only render with pro, use the theme ones instead
            if( !defined('PIXE_PRO_VERSION') ){
                $options = array_values(array_diff($options, array('template')));
            }
            if( in_array('post', $options) ){
                $options[] = 'product';
            }
            pixe_import_site($data, $options);

            die(json_encode(array(
                'status' => 'success',
                'data' => $data,
                'options' => $options
            )));
        }
    }
