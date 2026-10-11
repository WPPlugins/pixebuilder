<?php

	// prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

	// Add-ons whose older releases need an update for the vanilla JavaScript frontend.
	add_action('admin_notices', 'pixe_pro_compatibility_notice');
	add_action('network_admin_notices', 'pixe_pro_compatibility_notice');
	add_action('admin_notices', 'pixe_theme_core_compatibility_notice');
	add_action('network_admin_notices', 'pixe_theme_core_compatibility_notice');

	function pixe_version_update_notice($plugin_name, $version){
		echo '<div class="notice notice-warning"><p>';
		echo esc_html(sprintf(
			/* translators: 1: plugin name, 2: version number */
			__('Please update %1$s to a version newer than %2$s for compatibility with PixeBuilder\'s vanilla JavaScript frontend.', 'pixebuilder'),
			$plugin_name, $version
		));
		echo ' <a href="' . esc_url(network_admin_url('plugins.php')) . '">' . esc_html__('Manage plugins', 'pixebuilder') . '</a>';
		echo '</p></div>';
	}

	// PixeBuilder Pro 1.0.4 and older
	function pixe_pro_compatibility_notice(){
		if( !defined('PIXE_PRO_VERSION') || !current_user_can('update_plugins') ) return;
		if( version_compare(PIXE_PRO_VERSION, '1.0.4', '>') ) return;

		pixe_version_update_notice('PixeBuilder Pro', '1.0.4');
	}

	// the theme add-on that registers jQuery scripts into the PixeBuilder script block, 2.2.1 and older
	// (its name is read from the plugin header)
	function pixe_theme_core_plugin_data(){
		if( !defined('GDLR_CORE_LOCAL') ) return false;

		$plugin_file = GDLR_CORE_LOCAL . '/goodlayers-core.php';
		if( !file_exists($plugin_file) ) return false;

		$plugin_data = get_file_data($plugin_file, array('name' => 'Plugin Name', 'version' => 'Version'));
		if( empty($plugin_data['version']) ) return false;
		if( empty($plugin_data['name']) ){
			$plugin_data['name'] = __('the theme core plugin', 'pixebuilder');
		}

		return $plugin_data;
	}
	function pixe_theme_core_compatibility_notice(){
		if( !current_user_can('update_plugins') ) return;

		$plugin_data = pixe_theme_core_plugin_data();
		if( empty($plugin_data) || version_compare($plugin_data['version'], '2.2.1', '>') ) return;

		pixe_version_update_notice($plugin_data['name'], '2.2.1');
	}
