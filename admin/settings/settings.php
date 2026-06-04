<?php 
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // create admin settings page
    if( is_admin() ){
        add_action('admin_menu', 'pixe_plugin_settings');
        add_action('admin_enqueue_scripts', 'pixe_plugin_settings_script');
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

<div class="pixe-logo" >
    <svg width="22" height="31" viewBox="0 0 22 31" >
    <path d="M6.38118 0.0771484C9.45322 0.0771484 9.45322 0.0771484 9.45322 0.0771484V9.20764L2.92427 9.20772L0.236328 9.20764C0.236328 9.20764 0.236328 9.20764 0.236328 6.16415C0.236328 0.0771484 5.54153 0.0771484 6.38118 0.0771484Z" fill="#7B7B7B"/>
    <path d="M0.231445 12.2429H9.44373C9.44373 12.2429 9.45141 21.3612 9.45141 27.4482C9.45141 30.4917 7.12146 30.4917 6.37937 30.4917C0.947412 30.4917 0.234521 30.4917 0.234521 30.4917L0.231445 12.2429Z" fill="#2A2A2A"/>
    <path d="M12.5166 0.0771484C12.5166 0.0771484 15.5932 0.0771484 18.6637 0.0771484C21.7335 0.0771484 21.7335 1.73449 21.7335 3.11867C21.7335 9.20164 21.7335 13.6547 21.7335 18.326C21.7335 21.4208 19.6647 21.382 18.6615 21.382C15.5886 21.382 12.5166 21.382 12.5166 21.382V0.0771484Z" fill="#2A2A2A"/>
    </svg>
</div>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_main')); ?>" class="pixe-link<?php echo $active_tab == 'main'? ' pixe-active': ''; ?>" >
    <svg width="15" height="14" viewBox="0 0 15 14" ><path d="M2.24609 13.75C1.83359 13.75 1.48047 13.6031 1.18672 13.3094C0.892969 13.0156 0.746094 12.6625 0.746094 12.25V1.75C0.746094 1.3375 0.892969 0.984375 1.18672 0.690625C1.48047 0.396875 1.83359 0.25 2.24609 0.25H12.7461C13.1586 0.25 13.5117 0.396875 13.8055 0.690625C14.0992 0.984375 14.2461 1.3375 14.2461 1.75V12.25C14.2461 12.6625 14.0992 13.0156 13.8055 13.3094C13.5117 13.6031 13.1586 13.75 12.7461 13.75H2.24609ZM2.24609 12.25H12.7461V1.75H2.24609V12.25ZM6.37109 5.5H10.8711C11.1836 5.5 11.4492 5.39062 11.668 5.17188C11.8867 4.95312 11.9961 4.6875 11.9961 4.375C11.9961 4.0625 11.8867 3.79688 11.668 3.57812C11.4492 3.35938 11.1836 3.25 10.8711 3.25H6.37109C6.05859 3.25 5.79297 3.35938 5.57422 3.57812C5.35547 3.79688 5.24609 4.0625 5.24609 4.375C5.24609 4.6875 5.35547 4.95312 5.57422 5.17188C5.79297 5.39062 6.05859 5.5 6.37109 5.5Z" fill="#383C49"/></svg>
    Site Settings
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_template')); ?>" class="pixe-link<?php echo $active_tab == 'template'? ' pixe-active': ''; ?>" >
    <svg width="15" height="15" viewBox="0 0 15 15" ><path d="M4.75147 11.0833H13.5897C13.6495 11.0833 13.7042 11.0585 13.7539 11.0091C13.8037 10.9597 13.8286 10.9054 13.8286 10.846V3.37492H4.51256V10.846C4.51256 10.9054 4.53746 10.9597 4.58728 11.0091C4.63696 11.0585 4.6917 11.0833 4.75147 11.0833ZM4.75147 12.2395C4.35929 12.2395 4.02734 12.1046 3.75563 11.8348C3.48391 11.565 3.34805 11.2354 3.34805 10.846V2.07048C3.34805 1.68108 3.48391 1.35148 3.75563 1.08169C4.02734 0.811898 4.35929 0.677002 4.75147 0.677002H13.5897C13.9819 0.677002 14.3138 0.811898 14.5856 1.08169C14.8573 1.35148 14.9931 1.68108 14.9931 2.07048V10.846C14.9931 11.2354 14.8573 11.565 14.5856 11.8348C14.3138 12.1046 13.9819 12.2395 13.5897 12.2395H4.75147ZM2.03429 14.9374C1.64211 14.9374 1.31016 14.8025 1.03844 14.5327C0.766719 14.2629 0.630859 13.9333 0.630859 13.5439V4.19027C0.630859 4.02621 0.686626 3.88881 0.798161 3.77806C0.909565 3.66745 1.04788 3.61214 1.21311 3.61214C1.37834 3.61214 1.51673 3.66745 1.62826 3.77806C1.73967 3.88881 1.79537 4.02621 1.79537 4.19027V13.5439C1.79537 13.6033 1.82028 13.6576 1.87009 13.707C1.91978 13.7564 1.97451 13.7812 2.03429 13.7812H11.4548C11.62 13.7812 11.7584 13.8365 11.8699 13.9471C11.9813 14.0578 12.037 14.1952 12.037 14.3593C12.037 14.5234 11.9813 14.6607 11.8699 14.7713C11.7584 14.882 11.62 14.9374 11.4548 14.9374H2.03429Z" fill="#383C49"/></svg>
    Templates
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" class="pixe-link<?php echo $active_tab == 'sites'? ' pixe-active': ''; ?>" >
    <svg width="14" height="14" viewBox="0 0 14 14" ><path fill-rule="evenodd" clip-rule="evenodd" d="M1.5 0C0.671572 0 0 0.671572 0 1.5V12C0 12.8285 0.671572 13.5 1.5 13.5H12C12.8285 13.5 13.5 12.8285 13.5 12V1.5C13.5 0.671572 12.8285 0 12 0H1.5ZM12 4.5H1.5V1.5H12V4.5ZM12 12H6V6H12V12ZM4.5 12V6H1.5V12H4.5Z" fill="#383C49"/></svg>
    Website Library
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_general')); ?>" class="pixe-link<?php echo $active_tab == 'general'? ' pixe-active': ''; ?>" >
    <svg width="16" height="17" viewBox="0 0 16 17" ><path d="M6.95456 16.0417C6.67039 16.0417 6.42497 15.9474 6.21831 15.7588C6.0115 15.5703 5.88567 15.3382 5.84081 15.0625L5.63726 13.5032C5.41407 13.4284 5.18518 13.3238 4.9506 13.1892C4.71615 13.0545 4.5065 12.9102 4.32164 12.7565L2.87768 13.3702C2.61587 13.4857 2.35282 13.4968 2.08851 13.4038C1.82407 13.3109 1.61865 13.1421 1.47226 12.8975L0.533097 11.2692C0.386708 11.0246 0.344556 10.7658 0.406639 10.4928C0.468583 10.2198 0.610667 9.99469 0.832889 9.81733L2.08122 8.87983C2.06206 8.75594 2.04844 8.6315 2.04039 8.5065C2.03233 8.3815 2.02831 8.25699 2.02831 8.13296C2.02831 8.01449 2.03233 7.89407 2.04039 7.77171C2.04844 7.64935 2.06206 7.51553 2.08122 7.37025L0.832889 6.43275C0.610667 6.25539 0.469903 6.02886 0.410597 5.75317C0.351292 5.47761 0.394833 5.21747 0.541222 4.97275L1.47226 3.36858C1.61865 3.12928 1.82407 2.96185 2.08851 2.86629C2.35282 2.7706 2.61587 2.78046 2.87768 2.89587L4.31351 3.50171C4.51449 3.34254 4.729 3.19699 4.95706 3.06504C5.18511 2.9331 5.40921 2.82705 5.62935 2.74692L5.84081 1.18754C5.88567 0.911846 6.0115 0.679763 6.21831 0.491291C6.42497 0.30268 6.67039 0.208374 6.95456 0.208374H8.80081C9.08497 0.208374 9.33039 0.30268 9.53706 0.491291C9.74386 0.679763 9.86969 0.911846 9.91455 1.18754L10.1181 2.75483C10.3681 2.84567 10.5943 2.95171 10.7966 3.07296C10.9991 3.19421 11.2035 3.33712 11.4098 3.50171L12.8858 2.89587C13.1475 2.78046 13.4105 2.7706 13.675 2.86629C13.9394 2.96185 14.1448 3.12928 14.291 3.36858L15.2223 4.98088C15.3687 5.22546 15.4108 5.48428 15.3487 5.75733C15.2868 6.03025 15.1447 6.25539 14.9225 6.43275L13.6421 7.39421C13.6719 7.52879 13.6882 7.65462 13.691 7.77171C13.6937 7.88865 13.695 8.00643 13.695 8.12504C13.695 8.23824 13.6923 8.35337 13.6868 8.47046C13.6816 8.5874 13.6624 8.72122 13.6293 8.87192L14.8856 9.81733C15.1078 9.99469 15.2513 10.2198 15.316 10.4928C15.3806 10.7658 15.3397 11.0246 15.1933 11.2692L14.2493 12.8894C14.1031 13.1341 13.8964 13.303 13.6293 13.3959C13.3623 13.4888 13.0978 13.4775 12.836 13.3621L11.4098 12.7484C11.2035 12.913 10.993 13.0585 10.7783 13.185C10.5636 13.3117 10.3435 13.4151 10.1181 13.4953L9.91455 15.0625C9.86969 15.3382 9.74386 15.5703 9.53706 15.7588C9.33039 15.9474 9.08497 16.0417 8.80081 16.0417H6.95456ZM7.04435 14.7917H8.68226L8.98185 12.5594C9.40712 12.4483 9.79574 12.2905 10.1477 12.0859C10.4998 11.8812 10.8393 11.618 11.1662 11.2965L13.2366 12.1667L14.0573 10.75L12.2496 9.38796C12.319 9.17212 12.3662 8.96053 12.3912 8.75317C12.4164 8.54594 12.4289 8.33657 12.4289 8.12504C12.4289 7.9081 12.4164 7.69872 12.3912 7.49692C12.3662 7.29497 12.319 7.08872 12.2496 6.87817L14.0731 5.50004L13.2527 4.08337L11.1581 4.96629C10.8792 4.66824 10.5451 4.4049 10.1558 4.17629C9.76636 3.94768 9.3724 3.78581 8.97393 3.69067L8.71101 1.45837H7.05726L6.78143 3.68275C6.35629 3.78317 5.96372 3.93699 5.60372 4.14421C5.24358 4.35157 4.90004 4.61865 4.5731 4.94546L2.50268 4.08337L1.68226 5.50004L3.48185 6.84129C3.4124 7.03907 3.36379 7.24476 3.33601 7.45837C3.30824 7.67199 3.29435 7.89685 3.29435 8.13296C3.29435 8.3499 3.30824 8.56254 3.33601 8.77087C3.36379 8.97921 3.40976 9.1849 3.47393 9.38796L1.68226 10.75L2.50268 12.1667L4.56518 11.2917C4.88143 11.6164 5.21956 11.8825 5.57956 12.0898C5.93969 12.2971 6.33768 12.4562 6.77351 12.5673L7.04435 14.7917ZM7.88726 10.625C8.5806 10.625 9.1706 10.3817 9.65726 9.89504C10.1439 9.40837 10.3873 8.81837 10.3873 8.12504C10.3873 7.43171 10.1439 6.84171 9.65726 6.35504C9.1706 5.86837 8.5806 5.62504 7.88726 5.62504C7.18532 5.62504 6.59317 5.86837 6.11081 6.35504C5.62844 6.84171 5.38726 7.43171 5.38726 8.12504C5.38726 8.81837 5.62844 9.40837 6.11081 9.89504C6.59317 10.3817 7.18532 10.625 7.88726 10.625Z" fill="#383C49"/></svg>
    General
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_integration')); ?>" class="pixe-link<?php echo $active_tab == 'integration'? ' pixe-active': ''; ?>" >
    <svg width="17" height="18" viewBox="0 0 17 18" ><path d="M8.25299 10.9166L6.33632 8.99994L8.25299 7.08327L10.1697 8.99994L8.25299 10.9166ZM6.21653 5.61822L4.59479 3.99624L7.16384 1.42719C7.31861 1.27242 7.49119 1.15941 7.68158 1.08818C7.87213 1.01694 8.0626 0.981323 8.25299 0.981323C8.44338 0.981323 8.63385 1.01694 8.82439 1.08818C9.01478 1.15941 9.18736 1.27242 9.34213 1.42719L11.9112 3.99624L10.2894 5.61822L8.25299 3.58176L6.21653 5.61822ZM3.24929 12.6581L0.68024 10.0891C0.525469 9.93431 0.412465 9.76173 0.341229 9.57134C0.269993 9.38079 0.234375 9.19033 0.234375 8.99994C0.234375 8.80955 0.269993 8.61908 0.341229 8.42853C0.412465 8.23814 0.525469 8.06556 0.68024 7.91079L3.24929 5.34174L4.87127 6.96348L2.83481 8.99994L4.87127 11.0364L3.24929 12.6581ZM13.2567 12.6581L11.6347 11.0364L13.6712 8.99994L11.6347 6.96348L13.2567 5.34174L15.8257 7.91079C15.9805 8.06556 16.0935 8.23814 16.1647 8.42853C16.236 8.61908 16.2716 8.80955 16.2716 8.99994C16.2716 9.19033 16.236 9.38079 16.1647 9.57134C16.0935 9.76173 15.9805 9.93431 15.8257 10.0891L13.2567 12.6581ZM7.16384 16.5727L4.59479 14.0036L6.21653 12.3817L8.25299 14.4181L10.2894 12.3817L11.9112 14.0036L9.34213 16.5727C9.18736 16.7275 9.01478 16.8405 8.82439 16.9117C8.63385 16.9829 8.44338 17.0186 8.25299 17.0186C8.0626 17.0186 7.87213 16.9829 7.68158 16.9117C7.49119 16.8405 7.31861 16.7275 7.16384 16.5727Z" fill="#383C49"/></svg>
    Integration
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_tools')); ?>" class="pixe-link<?php echo $active_tab == 'tools'? ' pixe-active': ''; ?>" >
    <svg width="16" height="15" viewBox="0 0 16 15" ><path d="M5.71439 6.83663L7.56231 4.976L6.12314 3.52392L5.62147 4.02558C5.50606 4.141 5.36314 4.20218 5.19272 4.20913C5.02244 4.21607 4.87265 4.15489 4.74335 4.02558C4.61404 3.89628 4.54939 3.74781 4.54939 3.58017C4.54939 3.41239 4.61404 3.26385 4.74335 3.13454L5.2321 2.64579L3.95001 1.36371L2.08939 3.22434L5.71439 6.83663ZM12.3956 13.5304L14.2561 11.6698L12.974 10.3877L12.4725 10.8766C12.3485 11.0005 12.2034 11.0638 12.0373 11.0664C11.8712 11.0691 11.7235 11.0058 11.5942 10.8766C11.465 10.7473 11.4004 10.6009 11.4004 10.4375C11.4004 10.274 11.465 10.1276 11.5942 9.99829L12.0831 9.49683L10.6392 8.06559L8.79126 9.9135L12.3956 13.5304ZM1.92293 14.4583C1.70807 14.4583 1.52883 14.3864 1.38522 14.2427C1.24147 14.0991 1.1696 13.9198 1.1696 13.705V11.6875C1.1696 11.587 1.18779 11.4914 1.22418 11.4006C1.26043 11.3098 1.31758 11.2254 1.39564 11.1475L4.82356 7.71954L1.04293 3.931C0.849596 3.73767 0.75293 3.50211 0.75293 3.22434C0.75293 2.94656 0.849596 2.711 1.04293 2.51767L3.24335 0.317251C3.43668 0.123918 3.67224 0.0294045 3.95001 0.03371C4.22779 0.0378767 4.46335 0.136696 4.65668 0.330168L8.46606 4.1185L11.9004 0.671418C12.0297 0.542112 12.1718 0.446488 12.3267 0.384544C12.4815 0.322599 12.6434 0.291627 12.8123 0.291627C12.9811 0.291627 13.1429 0.322599 13.2977 0.384544C13.4527 0.446488 13.5948 0.542112 13.724 0.671418L14.9565 1.94079C15.0858 2.06996 15.18 2.21204 15.2392 2.36704C15.2985 2.5219 15.3281 2.68371 15.3281 2.85246C15.3281 3.02135 15.2985 3.17975 15.2392 3.32767C15.18 3.47558 15.0858 3.6142 14.9565 3.7435L11.5381 7.18267L15.3106 10.9712C15.504 11.1645 15.6006 11.4001 15.6006 11.6779C15.6006 11.9557 15.504 12.1912 15.3106 12.3845L13.1102 14.585C12.9169 14.7783 12.6813 14.875 12.4036 14.875C12.1258 14.875 11.8902 14.7783 11.6969 14.585L7.90835 10.8043L4.48043 14.2323C4.40251 14.3103 4.31814 14.3675 4.2273 14.4037C4.13647 14.4401 4.04085 14.4583 3.94043 14.4583H1.92293ZM2.4196 13.2083H3.72251L11.8971 5.04642L10.5815 3.73079L2.4196 11.9054V13.2083ZM11.2498 4.391L10.5815 3.73079L11.8971 5.04642L11.2498 4.391Z" fill="#383C49"/></svg>
    Tools
</a>

<a href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_license')); ?>" class="pixe-link<?php echo $active_tab == 'license'? ' pixe-active': ''; ?>" >
    <svg width="13" height="16" viewBox="0 0 13 16" ><path d="M6.75293 8.75C6.12793 8.75 5.59668 8.53125 5.15918 8.09375C4.72168 7.65625 4.50293 7.125 4.50293 6.5C4.50293 5.875 4.72168 5.34375 5.15918 4.90625C5.59668 4.46875 6.12793 4.25 6.75293 4.25C7.37793 4.25 7.90918 4.46875 8.34668 4.90625C8.78418 5.34375 9.00293 5.875 9.00293 6.5C9.00293 7.125 8.78418 7.65625 8.34668 8.09375C7.90918 8.53125 7.37793 8.75 6.75293 8.75ZM6.75293 14.75L3.24668 15.9125C2.99668 16 2.76855 15.9688 2.5623 15.8188C2.35605 15.6688 2.25293 15.4688 2.25293 15.2188V10.4563C1.77793 9.93125 1.40918 9.33125 1.14668 8.65625C0.88418 7.98125 0.75293 7.2625 0.75293 6.5C0.75293 4.825 1.33418 3.40625 2.49668 2.24375C3.65918 1.08125 5.07793 0.5 6.75293 0.5C8.42793 0.5 9.84668 1.08125 11.0092 2.24375C12.1717 3.40625 12.7529 4.825 12.7529 6.5C12.7529 7.2625 12.6217 7.98125 12.3592 8.65625C12.0967 9.33125 11.7279 9.93125 11.2529 10.4563V15.2188C11.2529 15.4688 11.1498 15.6688 10.9436 15.8188C10.7373 15.9688 10.5092 16 10.2592 15.9125L6.75293 14.75ZM6.75293 11C8.00293 11 9.06543 10.5625 9.94043 9.6875C10.8154 8.8125 11.2529 7.75 11.2529 6.5C11.2529 5.25 10.8154 4.1875 9.94043 3.3125C9.06543 2.4375 8.00293 2 6.75293 2C5.50293 2 4.44043 2.4375 3.56543 3.3125C2.69043 4.1875 2.25293 5.25 2.25293 6.5C2.25293 7.75 2.69043 8.8125 3.56543 9.6875C4.44043 10.5625 5.50293 11 6.75293 11ZM3.75293 14.0187L6.75293 13.25L9.75293 14.0187V11.6938C9.31543 11.9438 8.84355 12.1406 8.33731 12.2844C7.83105 12.4281 7.30293 12.5 6.75293 12.5C6.20293 12.5 5.6748 12.4281 5.16855 12.2844C4.6623 12.1406 4.19043 11.9438 3.75293 11.6938V14.0187Z" fill="#383C49"/></svg>
    License
</a>

</div>
<?php
    }

    // plugin settings upgrade notice
    function pixe_print_plugin_settings_upgrade_notice($type){
?>
<div class="pixe-plugin-settings-tab-content" >
    <div class="pixe-pro-notice pixe-type-plugin-settings" >
        <h3 class="pixe-title" >
            <svg width="12" height="15" viewBox="0 0 12 15"><path d="M4.9125 12.15L8.79375 7.5H5.79375L6.3375 3.24375L2.86875 8.25H5.475L4.9125 12.15ZM3 15L3.75 9.75H0L6.75 0H8.25L7.5 6H12L4.5 15H3Z" fill="#D77534"/></svg>
            <?php esc_html_e('Upgrade Your PixeBuilder Plan', 'pixebuilder') ?>
        </h3>
        <div class="pixe-caption" ><?php esc_html_e('You\'ve discovered a Pro feature! Upgrading your plan gives you access to even more powerful features, ensuring your WordPress site is intuitive, efficient, and fast.', 'pixebuilder'); ?></div>
        <div class="pixe-button-wrap" >
            <a class="pixe-upgrade-button" href="<?php echo esc_url(PIXE_PRICING_URL); ?>?utm_source=integration_setting&utm_medium=upgrade_button&utm_campaign=upgrade" target="_blank" >
                <svg width="12" height="15" viewBox="0 0 12 15"><path d="M4.9125 12.15L8.79375 7.5H5.79375L6.3375 3.24375L2.86875 8.25H5.475L4.9125 12.15ZM3 15L3.75 9.75H0L6.75 0H8.25L7.5 6H12L4.5 15H3Z" fill="white"/></svg>
                <?php esc_html_e('Upgrade Now', 'pixebuilder') ?>
            </a>
        </div>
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
