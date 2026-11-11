<?php 
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // create admin settings page
    if( is_admin() ){
        add_action('admin_menu', 'pixe_plugin_settings');
        add_action('admin_enqueue_scripts', 'pixe_plugin_settings_script');
        add_filter('admin_footer_text', 'pixe_plugin_settings_footer_text');
    }

    function pixe_plugin_settings_footer_text($text){
        $page = empty($_GET['page'])? '': sanitize_key(wp_unslash($_GET['page']));

        if( strpos($page, 'pixe_plugin_settings_') !== 0 ){
            return $text;
        }

        $ret  = sprintf(
            esc_html__('Thank you for creating with %s.', 'pixebuilder'),
            '<strong>PixeBuilder</strong>'
        );
        $ret .= ' ' . sprintf(
            esc_html__('Version %s', 'pixebuilder'),
            esc_html(PIXE_VERSION)
        );
        $ret .= ' &middot; <a href="https://docs.pixebuilder.com/" target="_blank" rel="noopener noreferrer">' . esc_html__('Docs', 'pixebuilder') . '</a>';
        $ret .= ' &middot; <a href="https://docs.pixebuilder.com/changelog/" target="_blank" rel="noopener noreferrer">' . esc_html__('Changelog', 'pixebuilder') . '</a>';
        $ret .= ' &middot; <a href="https://wordpress.org/plugins/pixebuilder/#reviews" target="_blank" rel="noopener noreferrer">' . esc_html__('Leave a review', 'pixebuilder') . ' &#9733;</a>';

        return $ret;
    }

    function pixe_plugin_settings(){

        add_menu_page( 
            esc_html__('PixeBuilder', 'pixebuilder'), 
            esc_html__('PixeBuilder', 'pixebuilder'),
            'manage_options', 
            'pixe_plugin_settings_main', 
            'pixe_plugin_settings_main', 
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMTgiIHZpZXdCb3g9IjAgMCAxMyAxOCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4NCjxwYXRoIGQ9Ik0zLjUyMjQ3IDBDNS4yODIwMyAwIDUuMjgyMDMgMCA1LjI4MjAzIDBWNS40MDM1OUwxLjU0MjQ4IDUuNDAzNjRMMC4wMDI5Mjk2OSA1LjQwMzU5QzAuMDAyOTI5NjkgNS40MDM1OSAwLjAwMjkyOTY5IDUuNDAzNTkgMC4wMDI5Mjk2OSAzLjYwMjM5QzAuMDAyOTI5NjkgMCAzLjA0MTU2IDAgMy41MjI0NyAwWiIgZmlsbD0iI0JGQkZCRiIvPg0KPHBhdGggZD0iTTAgNy4xOTk3MUg1LjI3NjQ2QzUuMjc2NDYgNy4xOTk3MSA1LjI4MDg2IDEyLjU5NjEgNS4yODA4NiAxNi4xOTg1QzUuMjgwODYgMTcuOTk5NyAzLjk0NjM1IDE3Ljk5OTcgMy41MjEzMSAxNy45OTk3QzAuNDEwMDggMTcuOTk5NyAwLjAwMTc2MTcxIDE3Ljk5OTcgMC4wMDE3NjE3MSAxNy45OTk3TDAgNy4xOTk3MVoiIGZpbGw9IndoaXRlIi8+DQo8cGF0aCBkPSJNNy4wMzcxMSAwQzcuMDM3MTEgMCA4Ljc5OTI2IDAgMTAuNTU4IDBDMTIuMzE2MiAwIDEyLjMxNjIgMC45ODA4NDMgMTIuMzE2MiAxLjgwMDAyQzEyLjMxNjIgNS40MDAwNCAxMi4zMTYyIDguMDM1NDMgMTIuMzE2MiAxMC44QzEyLjMxNjIgMTIuNjMxNSAxMS4xMzEzIDEyLjYwODUgMTAuNTU2NiAxMi42MDg1QzguNzk2NjYgMTIuNjA4NSA3LjAzNzExIDEyLjYwODUgNy4wMzcxMSAxMi42MDg1VjBaIiBmaWxsPSJ3aGl0ZSIvPg0KPC9zdmc+DQo=', // icon_url
            '35.1'
        );

        // template
        add_submenu_page(
            'pixe_plugin_settings_main',
            'Templates',
            'Templates',
            'manage_options',
            'pixe_plugin_settings_template',
            'pixe_plugin_settings_template'
        );
        
        // sites
        add_submenu_page(
            'pixe_plugin_settings_main',
            'Website Library',
            'Website Library',
            'manage_options',
            'pixe_plugin_settings_sites',
            'pixe_plugin_settings_sites'
        );

        // general
        add_submenu_page(
            'pixe_plugin_settings_main',
            'General',
            'General',
            'manage_options',
            'pixe_plugin_settings_general',
            'pixe_plugin_settings_general'
        );

        // integration
        add_submenu_page(
            'pixe_plugin_settings_main',
            'Integration',
            'Integration',
            'manage_options',
            'pixe_plugin_settings_integration',
            'pixe_plugin_settings_integration'
        );

        // tools
        add_submenu_page(
            'pixe_plugin_settings_main',
            'Tools',
            'Tools',
            'manage_options',
            'pixe_plugin_settings_tools',
            'pixe_plugin_settings_tools'
        );

        // license
        add_submenu_page(
            'pixe_plugin_settings_main',
            'License',
            'License',
            'manage_options',
            'pixe_plugin_settings_license',
            'pixe_plugin_settings_license'
        );

        // license
        add_submenu_page(
            'pixe_plugin_settings_main',
            'Getting Started',
            'Getting Started',
            'manage_options',
            'pixe_plugin_settings_getting_started',
            'pixe_plugin_settings_getting_started'
        );

    }

    function pixe_plugin_settings_script($hook){

        // register handle for inline style & script
        wp_register_style('pixe-inline', false, array(), PIXE_VERSION);
        wp_enqueue_style('pixe-inline');

        wp_register_script('pixe-inline', false, array('jquery'), PIXE_VERSION, true);
        wp_enqueue_script('pixe-inline');

        // main
        if( strpos($hook, 'page_pixe_plugin_settings_main') !== false ){
            pixe_plugin_settings_main_script();

        // template
        }else if( strpos($hook, 'page_pixe_plugin_settings_template') !== false ){
            pixe_plugin_settings_template_script();
            
        // sites
        }else if( strpos($hook, 'page_pixe_plugin_settings_sites') !== false ){
            pixe_plugin_settings_sites_script();
            
        // general
        }else if( strpos($hook, 'page_pixe_plugin_settings_general') !== false ){
            pixe_plugin_settings_general_script();

        // tools
        }else if( strpos($hook, 'page_pixe_plugin_settings_tools') !== false ){
            pixe_plugin_settings_tools_script();

        // integration
        }else if( strpos($hook, 'page_pixe_plugin_settings_integration') !== false ){
            pixe_plugin_settings_integration_script();

        // license
        }else if( strpos($hook, 'page_pixe_plugin_settings_license') !== false ){
            pixe_plugin_settings_license_script();

        // getting started
        }else if( strpos($hook, 'page_pixe_plugin_settings_getting_started') !== false ){
            pixe_plugin_settings_getting_started_script();
        }else{
            do_action('pixe_plugin_settings_script', $hook);
        }
    }

    function pixe_plugin_settings_script_data($types = array()){
        $ret = array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'svgIconUrls' => pixe_svg_icon_urls(),
            'nonce' => wp_create_nonce('pixe-editor')
        );

        // post types
        foreach( $types as $type ){
            switch($type){
                case 'post-type':
                    $ret['postTypes'] = pixe_get_post_types();
                    break;

                case 'taxonomy':
                    $ret['taxonomies'] = pixe_get_taxonomies();
                    break;

                case 'sites':
                    $ret['pageType'] = 'website_library_settings';
                    $ret['favouriteBlock'] = pixe_get_favourite_block();
                    $ret['pageUrl'] = admin_url('edit.php?post_type=page');
                    $ret['prebuiltTemplateDir'] = PIXE_PREBUILT_TEMPLATE_DIR;
                    break; 

                case 'template':
                    $ret['pageType'] = 'template_settings';
                    $ret['template'] = pixe_get_template_list('template');
                    $ret['prebuiltTemplateDir'] = PIXE_PREBUILT_TEMPLATE_DIR;
                    $ret['headerTemplate'] = pixe_get_template_list('template_part', 'header');
                    $ret['footerTemplate'] = pixe_get_template_list('template_part', 'footer');
                    $ret['postTemplate'] = pixe_get_template_list('template_part', 'post_template');
                    $ret['taxonomyTemplate'] = pixe_get_template_list('template_part', 'taxonomy_template');
                    $ret['popupTemplate'] = pixe_get_template_list('template_part', 'popup');
                    $ret['syncedBlocks'] = pixe_get_template_list('template_part', 'synced_block');
                    $ret['templateArea'] = pixe_get_template_area();
                    $ret['defaultHeader'] = get_option('pixe_default_header', '');
                    $ret['defaultFooter'] = get_option('pixe_default_footer', '');
                    break;

                case 'user-role':
                    $ret['userRoles'] = pixe_get_user_role_list();
                    break;

                case 'page':
                    if( empty($ret['posts']) ) $ret['posts'] = array();
                    $ret['posts']['page'] = pixe_get_post_list('page');
                    break;
                
                case 'variable-preset':
                    $ret['variablePreset'] = pixe_get_variables();
                    break;

                case 'color-preset':
                    $ret['colorPreset'] = pixe_get_colors();
                    break;
                
                case 'typo-preset':
                    $ret['typoPreset'] = pixe_get_typo();
                    break;

                case 'script-handle':
                    $handle = Pixe_Dependency::get()->get_script_handles();
                    $ret['scriptHandle'] = $handle;
                    break;
            }
        }
        

        return $ret;
    }

    function pixe_plugin_settings_head( $active_tab = 'main' ){
?>
<div class="pixe-plugin-settings-head" >
    <div class="pixe-left" >
        <div class="pixe-logo" >
            <svg width="17" height="25" viewBox="0 0 17 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.841 0C7.2602 0 7.2602 0 7.2602 0V7.22356L2.11873 7.22364L0.00195312 7.22356C0.00195312 7.22356 0.00195312 7.22356 0.00195312 4.81571C0.00195312 3.47694e-07 4.17976 0 4.841 0Z" fill="#B2DF20"/>
            <path d="M0 9.625H7.25458C7.25458 9.625 7.26066 16.8389 7.26066 21.6546C7.26066 24.0625 5.42579 24.0625 4.84147 24.0625C0.56381 24.0625 0.00241737 24.0625 0.00241737 24.0625L0 9.625Z" fill="#1F1BA5"/>
            <path d="M9.67578 0C9.67578 0 12.0986 0 14.5166 0C16.9339 0 16.9339 1.31119 16.9339 2.40632C16.9339 7.21882 16.9339 10.7418 16.9339 14.4376C16.9339 16.886 15.3049 16.8553 14.5148 16.8553C12.095 16.8553 9.67578 16.8553 9.67578 16.8553V0Z" fill="#1F1BA5"/>
            </svg>
        </div>

        <div class="pixe-version" ><?php echo esc_html(PIXE_VERSION); ?></div>
        <div class="pixe-divider" ></div>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_main')); ?>" class="pixe-link<?php echo $active_tab == 'main'? ' pixe-active': ''; ?>" >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 0C0.671572 0 0 0.671572 0 1.5V12C0 12.8285 0.671572 13.5 1.5 13.5H12C12.8285 13.5 13.5 12.8285 13.5 12V1.5C13.5 0.671572 12.8285 0 12 0H1.5ZM12 4.5H1.5V1.5H12V4.5ZM12 12H6V6H12V12ZM4.5 12V6H1.5V12H4.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            Site Settings
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_template')); ?>" class="pixe-link<?php echo $active_tab == 'template'? ' pixe-active': ''; ?>" >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M4.12062 10.4062H12.9589C13.0186 10.4062 13.0734 10.3815 13.123 10.3321C13.1729 10.2827 13.1978 10.2284 13.1978 10.169V2.69792H3.8817V10.169C3.8817 10.2284 3.9066 10.2827 3.95642 10.3321C4.0061 10.3815 4.06084 10.4062 4.12062 10.4062ZM4.12062 11.5625C3.72843 11.5625 3.39648 11.4276 3.12477 11.1578C2.85305 10.888 2.71719 10.5584 2.71719 10.169V1.39347C2.71719 1.00407 2.85305 0.674479 3.12477 0.404688C3.39648 0.134896 3.72843 0 4.12062 0H12.9589C13.351 0 13.683 0.134896 13.9547 0.404688C14.2264 0.674479 14.3623 1.00407 14.3623 1.39347V10.169C14.3623 10.5584 14.2264 10.888 13.9547 11.1578C13.683 11.4276 13.351 11.5625 12.9589 11.5625H4.12062ZM1.40343 14.2604C1.01125 14.2604 0.679297 14.1255 0.407578 13.8557C0.135859 13.5859 0 13.2563 0 12.8669V3.51327C0 3.34921 0.0557671 3.21181 0.167301 3.10106C0.278706 2.99045 0.417024 2.93514 0.582254 2.93514C0.747485 2.93514 0.885868 2.99045 0.997402 3.10106C1.10881 3.21181 1.16451 3.34921 1.16451 3.51327V12.8669C1.16451 12.9263 1.18942 12.9806 1.23923 13.03C1.28892 13.0794 1.34365 13.1042 1.40343 13.1042H10.8239C10.9891 13.1042 11.1275 13.1595 11.2391 13.2701C11.3505 13.3808 11.4062 13.5182 11.4062 13.6823C11.4062 13.8464 11.3505 13.9837 11.2391 14.0943C11.1275 14.205 10.9891 14.2604 10.8239 14.2604H1.40343Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            Templates
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" class="pixe-link<?php echo $active_tab == 'sites'? ' pixe-active': ''; ?>" >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 0C0.671572 0 0 0.671572 0 1.5V12C0 12.8285 0.671572 13.5 1.5 13.5H12C12.8285 13.5 13.5 12.8285 13.5 12V1.5C13.5 0.671572 12.8285 0 12 0H1.5ZM12 4.5H1.5V1.5H12V4.5ZM12 12H6V6H12V12ZM4.5 12V6H1.5V12H4.5Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            Website Library
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_general')); ?>" class="pixe-link<?php echo $active_tab == 'general'? ' pixe-active': ''; ?>" >
            <svg width="15" height="16" viewBox="0 0 15 16" fill="none"><path d="M6.57565 15.8333C6.29148 15.8333 6.04607 15.739 5.8394 15.5504C5.63259 15.3619 5.50676 15.1299 5.4619 14.8542L5.25836 13.2948C5.03516 13.2201 4.80627 13.1154 4.57169 12.9808C4.33725 12.8461 4.12759 12.7019 3.94273 12.5481L2.49877 13.1619C2.23697 13.2773 1.97391 13.2885 1.70961 13.1954C1.44516 13.1025 1.23975 12.9338 1.09336 12.6892L0.154191 11.0608C0.0078022 10.8163 -0.0343506 10.5574 0.0277328 10.2844C0.0896772 10.0115 0.231761 9.78632 0.453983 9.60896L1.70232 8.67146C1.68315 8.54757 1.66954 8.42313 1.66148 8.29813C1.65343 8.17313 1.6494 8.04861 1.6494 7.92458C1.6494 7.80611 1.65343 7.6857 1.66148 7.56333C1.66954 7.44097 1.68315 7.30715 1.70232 7.16188L0.453983 6.22438C0.231761 6.04701 0.0909967 5.82049 0.0316911 5.54479C-0.0276144 5.26924 0.0159272 5.0091 0.162316 4.76438L1.09336 3.16021C1.23975 2.9209 1.44516 2.75347 1.70961 2.65792C1.97391 2.56222 2.23697 2.57208 2.49877 2.6875L3.93461 3.29333C4.13558 3.13417 4.35009 2.98861 4.57815 2.85667C4.8062 2.72472 5.0303 2.61868 5.25044 2.53854L5.4619 0.979167C5.50676 0.703472 5.63259 0.471389 5.8394 0.282917C6.04607 0.0943059 6.29148 0 6.57565 0H8.4219C8.70607 0 8.95148 0.0943059 9.15815 0.282917C9.36495 0.471389 9.49079 0.703472 9.53565 0.979167L9.73919 2.54646C9.98919 2.63729 10.2154 2.74333 10.4177 2.86458C10.6202 2.98583 10.8246 3.12875 11.0309 3.29333L12.5069 2.6875C12.7686 2.57208 13.0316 2.56222 13.2961 2.65792C13.5605 2.75347 13.7659 2.9209 13.9121 3.16021L14.8434 4.7725C14.9897 5.01708 15.0319 5.2759 14.9698 5.54896C14.9079 5.82188 14.7658 6.04701 14.5436 6.22438L13.2631 7.18583C13.293 7.32042 13.3093 7.44625 13.3121 7.56333C13.3147 7.68028 13.3161 7.79806 13.3161 7.91667C13.3161 8.02986 13.3134 8.145 13.3079 8.26208C13.3027 8.37903 13.2835 8.51285 13.2504 8.66354L14.5067 9.60896C14.7289 9.78632 14.8724 10.0115 14.9371 10.2844C15.0017 10.5574 14.9608 10.8163 14.8144 11.0608L13.8704 12.681C13.7242 12.9258 13.5175 13.0946 13.2504 13.1875C12.9834 13.2804 12.7189 13.2692 12.4571 13.1538L11.0309 12.54C10.8246 12.7046 10.6141 12.8501 10.3994 12.9767C10.1847 13.1033 9.96461 13.2067 9.73919 13.2869L9.53565 14.8542C9.49079 15.1299 9.36495 15.3619 9.15815 15.5504C8.95148 15.739 8.70607 15.8333 8.4219 15.8333H6.57565ZM6.66544 14.5833H8.30336L8.60294 12.351C9.02822 12.2399 9.41683 12.0821 9.76877 11.8775C10.1209 11.6728 10.4604 11.4097 10.7873 11.0881L12.8577 11.9583L13.6784 10.5417L11.8706 9.17958C11.9401 8.96375 11.9873 8.75215 12.0123 8.54479C12.0375 8.33757 12.05 8.12819 12.05 7.91667C12.05 7.69972 12.0375 7.49035 12.0123 7.28854C11.9873 7.0866 11.9401 6.88035 11.8706 6.66979L13.6942 5.29167L12.8738 3.875L10.7792 4.75792C10.5003 4.45986 10.1662 4.19653 9.7769 3.96792C9.38745 3.73931 8.99349 3.57743 8.59502 3.48229L8.33211 1.25H6.67836L6.40252 3.47438C5.97739 3.57479 5.58482 3.72861 5.22482 3.93583C4.86468 4.14319 4.52114 4.41028 4.19419 4.73708L2.12377 3.875L1.30336 5.29167L3.10294 6.63292C3.0335 6.8307 2.98489 7.03639 2.95711 7.25C2.92933 7.46361 2.91544 7.68847 2.91544 7.92458C2.91544 8.14153 2.92933 8.35417 2.95711 8.5625C2.98489 8.77083 3.03086 8.97653 3.09502 9.17958L1.30336 10.5417L2.12377 11.9583L4.18627 11.0833C4.50252 11.4081 4.84065 11.6741 5.20065 11.8815C5.56079 12.0887 5.95877 12.2478 6.39461 12.359L6.66544 14.5833ZM7.50836 10.4167C8.20169 10.4167 8.79169 10.1733 9.27836 9.68667C9.76502 9.2 10.0084 8.61 10.0084 7.91667C10.0084 7.22333 9.76502 6.63333 9.27836 6.14667C8.79169 5.66 8.20169 5.41667 7.50836 5.41667C6.80641 5.41667 6.21426 5.66 5.7319 6.14667C5.24954 6.63333 5.00836 7.22333 5.00836 7.91667C5.00836 8.61 5.24954 9.2 5.7319 9.68667C6.21426 10.1733 6.80641 10.4167 7.50836 10.4167Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            General
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_integration')); ?>" class="pixe-link<?php echo $active_tab == 'integration'? ' pixe-active': ''; ?>" >
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path d="M8.01861 9.93528L6.10195 8.01861L8.01861 6.10195L9.93528 8.01861L8.01861 9.93528ZM5.98216 4.63689L4.36042 3.01492L6.92947 0.445864C7.08424 0.291093 7.25682 0.178091 7.44721 0.106855C7.63776 0.0356186 7.82823 0 8.01861 0C8.209 0 8.39947 0.0356186 8.59002 0.106855C8.78041 0.178091 8.95299 0.291093 9.10776 0.445864L11.6768 3.01492L10.0551 4.63689L8.01861 2.60044L5.98216 4.63689ZM3.01492 11.6768L0.445865 9.10776C0.291094 8.95299 0.17809 8.78041 0.106854 8.59002C0.0356182 8.39947 0 8.209 0 8.01861C0 7.82823 0.0356182 7.63776 0.106854 7.44721C0.17809 7.25682 0.291094 7.08424 0.445865 6.92947L3.01492 4.36042L4.6369 5.98216L2.60044 8.01861L4.6369 10.0551L3.01492 11.6768ZM13.0223 11.6768L11.4003 10.0551L13.4368 8.01861L11.4003 5.98216L13.0223 4.36042L15.5914 6.92947C15.7461 7.08424 15.8591 7.25682 15.9304 7.44721C16.0016 7.63776 16.0372 7.82823 16.0372 8.01861C16.0372 8.209 16.0016 8.39947 15.9304 8.59002C15.8591 8.78041 15.7461 8.95299 15.5914 9.10776L13.0223 11.6768ZM6.92947 15.5914L4.36042 13.0223L5.98216 11.4003L8.01861 13.4368L10.0551 11.4003L11.6768 13.0223L9.10776 15.5914C8.95299 15.7461 8.78041 15.8591 8.59002 15.9304C8.39947 16.0016 8.209 16.0372 8.01861 16.0372C7.82823 16.0372 7.63776 16.0016 7.44721 15.9304C7.25682 15.8591 7.08424 15.7461 6.92947 15.5914Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            Integration
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_tools')); ?>" class="pixe-link<?php echo $active_tab == 'tools'? ' pixe-active': ''; ?>" >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M4.96146 6.80306L6.80938 4.94243L5.37021 3.49035L4.86854 3.99202C4.75313 4.10743 4.61021 4.16861 4.43979 4.17556C4.26951 4.1825 4.11972 4.12132 3.99042 3.99202C3.86111 3.86271 3.79646 3.71424 3.79646 3.5466C3.79646 3.37882 3.86111 3.23028 3.99042 3.10097L4.47917 2.61222L3.19708 1.33014L1.33646 3.19077L4.96146 6.80306ZM11.6427 13.4968L13.5031 11.6362L12.221 10.3541L11.7196 10.8431C11.5956 10.9669 11.4505 11.0302 11.2844 11.0328C11.1183 11.0355 10.9706 10.9722 10.8413 10.8431C10.7121 10.7138 10.6475 10.5674 10.6475 10.4039C10.6475 10.2404 10.7121 10.094 10.8413 9.96472L11.3302 9.46327L9.88625 8.03202L8.03833 9.87993L11.6427 13.4968ZM1.17 14.4247C0.955139 14.4247 0.775903 14.3528 0.632292 14.2091C0.488542 14.0655 0.416667 13.8863 0.416667 13.6714V11.6539C0.416667 11.5535 0.434861 11.4578 0.47125 11.367C0.5075 11.2762 0.564653 11.1918 0.642709 11.1139L4.07063 7.68597L0.29 3.89743C0.0966667 3.7041 0 3.46854 0 3.19077C0 2.91299 0.0966667 2.67743 0.29 2.4841L2.49042 0.283682C2.68375 0.0903487 2.91931 -0.00416486 3.19708 0.000140695C3.47486 0.00430736 3.71042 0.103126 3.90375 0.296599L7.71313 4.08493L11.1475 0.637849C11.2768 0.508543 11.4189 0.412919 11.5738 0.350975C11.7286 0.28903 11.8905 0.258057 12.0594 0.258057C12.2281 0.258057 12.3899 0.28903 12.5448 0.350975C12.6998 0.412919 12.8419 0.508543 12.971 0.637849L14.2035 1.90722C14.3328 2.03639 14.4271 2.17847 14.4863 2.33347C14.5456 2.48834 14.5752 2.65014 14.5752 2.81889C14.5752 2.98778 14.5456 3.14618 14.4863 3.2941C14.4271 3.44202 14.3328 3.58063 14.2035 3.70993L10.7852 7.1491L14.5577 10.9376C14.751 11.131 14.8477 11.3665 14.8477 11.6443C14.8477 11.9221 14.751 12.1576 14.5577 12.351L12.3573 14.5514C12.164 14.7447 11.9284 14.8414 11.6506 14.8414C11.3728 14.8414 11.1373 14.7447 10.944 14.5514L7.15542 10.7708L3.7275 14.1987C3.64958 14.2767 3.56521 14.3339 3.47438 14.3701C3.38354 14.4065 3.28792 14.4247 3.1875 14.4247H1.17ZM1.66667 13.1747H2.96958L11.1442 5.01285L9.82854 3.69722L1.66667 11.8718V13.1747ZM10.4969 4.35743L9.82854 3.69722L11.1442 5.01285L10.4969 4.35743Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            Tools
        </a>

        <a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_license')); ?>" class="pixe-link<?php echo $active_tab == 'license'? ' pixe-active': ''; ?>" >
            <svg width="12" height="16" viewBox="0 0 12 16" fill="none"><path d="M6 8.25C5.375 8.25 4.84375 8.03125 4.40625 7.59375C3.96875 7.15625 3.75 6.625 3.75 6C3.75 5.375 3.96875 4.84375 4.40625 4.40625C4.84375 3.96875 5.375 3.75 6 3.75C6.625 3.75 7.15625 3.96875 7.59375 4.40625C8.03125 4.84375 8.25 5.375 8.25 6C8.25 6.625 8.03125 7.15625 7.59375 7.59375C7.15625 8.03125 6.625 8.25 6 8.25ZM6 14.25L2.49375 15.4125C2.24375 15.5 2.01562 15.4688 1.80938 15.3188C1.60313 15.1688 1.5 14.9688 1.5 14.7188V9.95625C1.025 9.43125 0.65625 8.83125 0.39375 8.15625C0.13125 7.48125 0 6.7625 0 6C0 4.325 0.58125 2.90625 1.74375 1.74375C2.90625 0.58125 4.325 0 6 0C7.675 0 9.09375 0.58125 10.2563 1.74375C11.4187 2.90625 12 4.325 12 6C12 6.7625 11.8688 7.48125 11.6063 8.15625C11.3438 8.83125 10.975 9.43125 10.5 9.95625V14.7188C10.5 14.9688 10.3969 15.1688 10.1906 15.3188C9.98438 15.4688 9.75625 15.5 9.50625 15.4125L6 14.25ZM6 10.5C7.25 10.5 8.3125 10.0625 9.1875 9.1875C10.0625 8.3125 10.5 7.25 10.5 6C10.5 4.75 10.0625 3.6875 9.1875 2.8125C8.3125 1.9375 7.25 1.5 6 1.5C4.75 1.5 3.6875 1.9375 2.8125 2.8125C1.9375 3.6875 1.5 4.75 1.5 6C1.5 7.25 1.9375 8.3125 2.8125 9.1875C3.6875 10.0625 4.75 10.5 6 10.5ZM3 13.5187L6 12.75L9 13.5187V11.1938C8.5625 11.4438 8.09062 11.6406 7.58438 11.7844C7.07812 11.9281 6.55 12 6 12C5.45 12 4.92188 11.9281 4.41563 11.7844C3.90938 11.6406 3.4375 11.4438 3 11.1938V13.5187Z" fill="var(--pixe--svg--color, #383C49)"/></svg>
            License
        </a>
    </div>
    <div class="pixe-right" >
        <a class="pixe-link" href="https://docs.pixebuilder.com/" target="_blank" >Docs</a>
        <?php if( !defined('PIXE_PRO_VERSION') ){ ?>
        <a class="pixe-button" href="https://pixebuilder.com/pricing?utm_source=plugin-settings" target="_blank" >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5.95327 9.6608C5.89379 9.43023 5.77361 9.21981 5.60523 9.05144C5.43686 8.88306 5.22644 8.76288 4.99587 8.7034L0.908425 7.64939C0.838689 7.6296 0.777313 7.5876 0.733609 7.52976C0.689906 7.47193 0.66626 7.40142 0.66626 7.32893C0.66626 7.25644 0.689906 7.18592 0.733609 7.12809C0.777313 7.07025 0.838689 7.02825 0.908425 7.00846L4.99587 5.95379C5.22636 5.89436 5.43672 5.77428 5.60509 5.60603C5.77346 5.43778 5.89368 5.2275 5.95327 4.99705L7.00728 0.909607C7.02687 0.839596 7.06883 0.777917 7.12675 0.73398C7.18467 0.690043 7.25538 0.66626 7.32808 0.66626C7.40078 0.66626 7.47148 0.690043 7.5294 0.73398C7.58733 0.777917 7.62928 0.839596 7.64888 0.909607L8.70222 4.99705C8.7617 5.22762 8.88188 5.43804 9.05025 5.60642C9.21863 5.77479 9.42905 5.89497 9.65962 5.95445L13.7471 7.00779C13.8174 7.02718 13.8793 7.06909 13.9235 7.1271C13.9677 7.18511 13.9916 7.25601 13.9916 7.32893C13.9916 7.40184 13.9677 7.47274 13.9235 7.53075C13.8793 7.58876 13.8174 7.63067 13.7471 7.65006L9.65962 8.7034C9.42905 8.76288 9.21863 8.88306 9.05025 9.05144C8.88188 9.21981 8.7617 9.43023 8.70222 9.6608L7.64821 13.7482C7.62862 13.8183 7.58666 13.8799 7.52874 13.9239C7.47082 13.9678 7.40011 13.9916 7.32741 13.9916C7.25471 13.9916 7.18401 13.9678 7.12608 13.9239C7.06816 13.8799 7.0262 13.8183 7.00661 13.7482L5.95327 9.6608Z" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.6565 1.33325V3.99897" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.9902 2.66528H11.3245" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.99634 10.6604V11.9933" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.66318 11.3264H1.33032" stroke="var(--pixe--svg--color, white)" stroke-width="1.3325" stroke-linecap="round" stroke-linejoin="round"/></svg>  
            <span class="pixe-text-full" >Upgrade to Pro</span>
            <span class="pixe-text-short" >Go Pro</span>
        </a>
        <?php } ?>
    </div>
</div>
<?php
    }

    // save settings
    add_action('wp_ajax_pixe_save_plugin_settings', 'pixe_ajax_save_plugin_settings');
    function pixe_ajax_save_plugin_settings(){
        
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
                'head' => esc_html__('Permission Denied', 'pixebuilder'),
                'message'=> esc_html__('Sorry, you are not allowed to edit this page.' ,'pixebuilder')
            )));
        }
        
        $type = empty($_POST['type'])? '': sanitize_text_field(wp_unslash($_POST['type']));
        $value = empty($_POST['value'])? '': map_deep(wp_unslash($_POST['value']), 'sanitize_textarea_field');

        // check type
        if( empty($type) ){
            die(json_encode(array(
                'status' => 'failed',
                'head' => esc_html__('Invalid Type', 'pixebuilder'),
                'message'=> esc_html__('Please refresh the page and try again.' ,'pixebuilder')
            )));
        }

        switch($type){
            case 'layout':
            case 'page-transition':
                pixe_save_main_settings($type, $value);
                break;
            case 'general':
                pixe_save_plugin_settings_general($value);
                break;
            default:
                $updated = false;
                if( function_exists('pixe_pro_save_plugin_settings') ){
                    $updated = pixe_pro_save_plugin_settings($type, $value);
                }

                if( !$updated ){
                    die(json_encode(array(
                        'status' => 'failed',
                        'head' => esc_html__('Not Implemented', 'pixebuilder')
                    )));
                }
                break;
        }
    }
