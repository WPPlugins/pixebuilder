<?php
	// prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

	/*
	 * Cache / optimization plugins in the editor iframe.
	 * "Delay JS", defer and combine features rewrite the script tags of the page, so jQuery and
	 * the editor scripts never run inside the iframe and the editor stays blank.
	 */

	// SiteGround Optimizer checks its page builder list before init
	add_filter('sgo_pb_params', 'pixe_optimizer_sgo_params');
	function pixe_optimizer_sgo_params($params){
		$params[] = 'pixe_editor';
		return $params;
	}

	// Pixe_Editor::initialize() runs on init 10
	add_action('init', 'pixe_optimizer_disable_on_editor', 11);
	function pixe_optimizer_disable_on_editor(){
		if( !Pixe_Editor::is_editor() ) return;

		// constants read by the plugins in the comments
		$constants = array(
			'DONOTCACHEPAGE', // most page cache plugins
			'DONOTMINIFY', // W3 Total Cache, Autoptimize
			'DONOTCDN', // W3 Total Cache
			'DONOTROCKETOPTIMIZE', // WP Rocket (delay js, defer js, minify)
			'LITESPEED_NO_OPTM', // LiteSpeed Cache (all page optimization)
			'WPHBDONOTDELAYJS', // Hummingbird
		);
		foreach( $constants as $constant ){
			if( !defined($constant) ){
				define($constant, true);
			}
		}

		add_filter('wpo_minify_run_on_page', '__return_false'); // WP-Optimize minify / defer
		add_filter('autoptimize_filter_noptimize', '__return_true');
		add_filter('jetpack_boost_should_defer_js', '__return_false');
		add_filter('wphb_should_minify_on_page', '__return_false'); // Hummingbird
		add_filter('perfmatters_delay_js', '__return_false');
		add_filter('w3tc_deferscripts_can_process', 'pixe_optimizer_w3tc_defer');

		// WP-Optimize "Delay JS" has no switch, it skips every script with data-no-delay-js
		if( defined('WPO_VERSION') ){
			ob_start('pixe_optimizer_wpo_no_delay');
		}
	}
	function pixe_optimizer_w3tc_defer($can_process){
		$can_process['enabled'] = false;
		$can_process['reason'] = 'PixeBuilder editor';
		return $can_process;
	}
	function pixe_optimizer_wpo_no_delay($buffer){
		return preg_replace('/<script(?=[\s>])(?![^>]*\bdata-no-delay-js\b)/i', '<script data-no-delay-js', $buffer);
	}

	// editor page: tell the user when the iframe scripts did not run
	add_action('admin_footer-edit_pixe_builder', 'pixe_optimizer_editor_notice');
	function pixe_optimizer_editor_notice(){
		$data = array(
			'title' => __('The Editor Could Not Load', 'pixebuilder'),
			'message' => __('The editor scripts did not run on this page. This usually happens when a cache or optimization plugin delays, defers or combines JavaScript (for example a "Delay JS" option). Please turn that option off or exclude this page from it, clear the plugin cache, then reload the editor.', 'pixebuilder'),
			'reload' => __('Reload Editor', 'pixebuilder'),
			'close' => __('Close', 'pixebuilder')
		);
?><script>
(function($){
	if( !$ || !$.pixeConfirmationBox ) return;

	var data = <?php echo wp_json_encode($data); ?>;
	var esc = function(text){ return $('<div>').text(text).html(); };

	function check(){
		var iframe = document.getElementById('pixe-builder-iframe');
		if( !iframe ) return;

		// skip when the iframe can't be read (other origin) or is still loading
		try{
			var win = iframe.contentWindow;
			if( win.document.readyState !== 'complete' ) return setTimeout(check, 3000);
			if( win.jQuery && win.jQuery.pixeEditor ) return;
		}catch(e){ return; }

		$.pixeConfirmationBox({
			title: esc(data.title),
			message: esc(data.message),
			confirmText: esc(data.reload),
			cancelText: esc(data.close),
			overlay: true,
			onSuccess: function(){ window.location.reload(); }
		});
	}

	$(window).on('load', function(){ setTimeout(check, 5000); });
})(window.jQuery);
</script><?php
	}
