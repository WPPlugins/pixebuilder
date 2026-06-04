<?php

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // include necessary style & script
    function pixe_plugin_settings_getting_started_script(){
        pixe_enqueue_admin_styles(array('utility', 'settings'));
    }

    // getting start page content
    function pixe_plugin_settings_getting_started(){
?>
<div class="pixe-getting-started-wrap" >
    <div class="pixe-getting-started-head" >
        <img src="<?php echo esc_attr(PIXE_URL . '/admin/img/getting-started-logo.png'); ?>" alt="pixebuilder" />
        <?php if( !is_plugin_active('pixebuilder-pro/pixebuilder-pro.php') ){ ?>
            <a class="pixe-upgrade-button" href="<?php echo esc_url(PIXE_PRICING_URL); ?>?utm_source=getting_started&utm_medium=top_button&utm_campaign=upgrade" target="_blank" >
                <svg width="12" height="15" viewBox="0 0 12 15"><path d="M4.9125 12.15L8.79375 7.5H5.79375L6.3375 3.24375L2.86875 8.25H5.475L4.9125 12.15ZM3 15L3.75 9.75H0L6.75 0H8.25L7.5 6H12L4.5 15H3Z" fill="white"/></svg>
                <?php esc_html_e('Upgrade Now', 'pixebuilder') ?>
            </a>
        <?php } ?>
    </div>
    <div class="pixe-getting-started-hero-wrap" >
        <div class="pixe-getting-started-hero" >
            <h2><?php esc_html_e('You\'re 2 minutes away from a faster website.', 'pixebuilder'); ?></h2>
            <div class="pixe-content" ><?php esc_html_e('Experience next-level website building. Design beautiful, high-performance sites with total freedom and zero code.', 'pixebuilder'); ?></div>
            <div class="pixe-button-wrap" >
                <a class="pixe-button" href="<?php echo esc_url(add_query_arg(array('action' => 'edit-with-pxb'), admin_url('post-new.php?post_type=page'))); ?>" target="_blank" ><?php esc_html_e('Create Your First Page', 'pixebuilder') ?></a>
                <a class="pixe-button pixe-white pixe-right-icon" href="https://docs.pixebuilder.com/" target="_blank" >
                    <?php esc_html_e('Read the Docs', 'pixebuilder') ?>
                    <svg width="40" height="40" viewBox="0 0 40 40" ><path d="M14.75 30C14 30 13.3542 29.7459 12.8125 29.2375C12.2708 28.7292 12 28.1 12 27.35V13.4C12 12.7667 12.1958 12.2 12.5875 11.7C12.9792 11.2 13.4917 10.8834 14.125 10.75L24 8.80005V24.8L14.525 26.7C14.375 26.7334 14.25 26.8125 14.15 26.9375C14.05 27.0625 14 27.2001 14 27.35C14 27.5334 14.075 27.6875 14.225 27.8125C14.375 27.9375 14.55 28 14.75 28H26V12H28V30H14.75ZM17 24.175L22 23.2V11.25L17 12.225V24.175ZM15 24.575V12.625L14.625 12.7C14.4417 12.7334 14.2917 12.8125 14.175 12.9375C14.0583 13.0625 14 13.2167 14 13.4V24.825C14.0833 24.7917 14.1708 24.7625 14.2625 24.7375C14.3542 24.7125 14.4417 24.6917 14.525 24.675L15 24.575Z" fill="white"/></svg>
                </a>
            </div>
        </div>
    </div>
    <div class="pixe-getting-started-title" >
        <h3><?php esc_html_e('Let\'s Get You Started.', 'pixebuilder'); ?></h3>
        <div class="pixe-content" ><?php esc_html_e('Follow this quick path to your first published page.', 'pixebuilder'); ?></div>
    </div>
    <div class="pixe-getting-started-cols" >
        <div class="pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Tutorial', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Watch the Crash Course', 'pixebuilder'); ?></div>
            <a class="pixe-video-preview" href="https://www.youtube.com/watch?v=eGdsvyyD96g&list=PL4yAoI6rgxgNoZ5p3pjNnCw3-PU4mFfXx" target="_blank" >
                <svg width="15" height="18" viewBox="0 0 15 18"><path d="M0 16.3204V1.50625C0 1.06625 0.150695 0.705137 0.452084 0.422915C0.753195 0.140971 1.10472 0 1.50667 0C1.63472 0 1.76708 0.0181943 1.90375 0.0545832C2.04069 0.0906943 2.1732 0.145138 2.30125 0.217916L13.9613 7.64083C14.1901 7.79694 14.3617 7.98389 14.4758 8.20167C14.5903 8.41972 14.6475 8.65694 14.6475 8.91333C14.6475 9.16972 14.5903 9.40694 14.4758 9.625C14.3617 9.84278 14.1901 10.0297 13.9613 10.1858L2.30125 17.6087C2.1732 17.6815 2.04069 17.736 1.90375 17.7721C1.76708 17.8085 1.63472 17.8267 1.50667 17.8267C1.10472 17.8267 0.753195 17.6857 0.452084 17.4037C0.150695 17.1215 0 16.7604 0 16.3204ZM2.5 14.4967L11.2821 8.91333L2.5 3.33V14.4967Z" fill="#1F1BA5"/></svg>
                <?php esc_html_e('Intro Video (2 min)', 'pixebuilder'); ?>
            </a>
            <div class="pixe-content" ><?php esc_html_e('Learn the basics of our drag-and-drop interface and how to use the structure tree.', 'pixebuilder'); ?></div>
        </div> 
        <div class="pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Library', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Import a Full Site', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Why start from scratch? Browse our Website Library to import a professionally designed site in one click.', 'pixebuilder'); ?></div>
            <a class="pixe-button pixe-right-icon" href="<?php echo esc_url(admin_url('admin.php?page=pixe_plugin_settings_sites')); ?>" target="_blank" >
                <?php esc_html_e('Browse Website Library', 'pixebuilder') ?>
                <svg width="40" height="40" viewBox="0 0 40 40" ><path fill-rule="evenodd" clip-rule="evenodd" d="M14.75 13.25C13.9216 13.25 13.25 13.9216 13.25 14.75V25.25C13.25 26.0785 13.9216 26.75 14.75 26.75H25.25C26.0785 26.75 26.75 26.0785 26.75 25.25V14.75C26.75 13.9216 26.0785 13.25 25.25 13.25H14.75ZM25.25 17.75H14.75V14.75H25.25V17.75ZM25.25 25.25H19.25V19.25H25.25V25.25ZM17.75 25.25V19.25H14.75V25.25H17.75Z" fill="#1F1BA5"/></svg>
            </a>
        </div> 
        <div class="pixe-col3">
            <div class="pixe-badge" ><?php esc_html_e('Support', 'pixebuilder'); ?></div>
            <div class="pixe-title" ><?php esc_html_e('Join the Community & Get Support', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Join the Community Forum to connect and share with fellow creators! For priority 1-on-1 ticketed support, upgrade to any PixeBuilder Pro plan.', 'pixebuilder'); ?></div>
            <div class="pixe-links" >
                <a href="https://pixebuilder.com/community" target="_blank" ><?php esc_html_e('Ask the Community →', 'pixebuilder'); ?></a>
                <a href="https://account.pixebuilder.com/support/" target="_blank" ><?php esc_html_e('Submit Ticket (Pro) →', 'pixebuilder'); ?></a>
            </div>
        </div> 
    </div>
    <div class="pixe-getting-started-title" >
        <h3><?php esc_html_e('Unlock Your Full Potential', 'pixebuilder'); ?></h3>
        <div class="pixe-content" ><?php esc_html_e('You are on the Starter Plan. See what you can achieve with Pro.', 'pixebuilder'); ?></div>
    </div>
    <div class="pixe-getting-started-cols" >
        <div class="pixe-col2">
            <div class="pixe-title pixe-size-m" ><?php esc_html_e('Starter Plan', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('Best for simple landing pages.', 'pixebuilder'); ?></div>
            <ul class="pixe-basic-ul" >
                <li><?php esc_html_e('14 basic page builder elements', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Core drag-and-drop builder', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Mobile-friendly responsive design', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Lightweight performance', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Regular plugin updates', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Access to documentation and community', 'pixebuilder'); ?></li>
            </ul>
        </div>
        <div class="pixe-col2 pixe-featured">
            <div class="pixe-title pixe-size-m" ><?php esc_html_e('PixeBuilder Pro', 'pixebuilder'); ?></div>
            <div class="pixe-content" ><?php esc_html_e('For serious creators and shops.', 'pixebuilder'); ?></div>
            <ul class="pixe-pro-ul" >
                <li><?php esc_html_e('Full Website Library Access', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('400+ Premade Blocks', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('70+ premade pages for instant project setup', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('41 basic elements for flexible design layouts', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('18 query elements for dynamic post displays', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('WooCommerce elements for building shop pages', 'pixebuilder'); ?></li>
                <li><?php esc_html_e('Popup & Header Builder', 'pixebuilder'); ?></li>
            </ul>
            <a class="pixe-button pixe-right-icon" href="<?php echo esc_attr(PIXE_PRICING_URL); ?>?utm_source=getting_started&utm_medium=bottom_button&utm_campaign=upgrade" target="_blank" >
                <?php esc_html_e('Find Your Plan', 'pixebuilder') ?>
                <svg width="40" height="40" viewBox="0 0 40 40" ><path d="M24.1716 18.9999L18.8076 13.6359L20.2218 12.2217L28 19.9999L20.2218 27.778L18.8076 26.3638L24.1716 20.9999H12V18.9999H24.1716Z" fill="#1D1A9B"/></svg>
            </a>
            <div class="pixe-top-badge" ><?php esc_html_e('Recommend', 'pixebuilder'); ?></div>
        </div>
    </div>

</div>
<?php
    }