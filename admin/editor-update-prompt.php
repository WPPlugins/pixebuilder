<?php

	// prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

	/*
	 * TEMPORARY (added 2026-10, remove after 2026-12-10):
	 * asks to update the add-ons that still use the old jQuery frontend when the editor opens.
	 * To remove, delete this file and its include in pixebuilder.php. The admin notices in
	 * version-check.php stay.
	 */
	add_action('admin_footer-edit_pixe_builder', 'pixe_editor_update_prompt');
	function pixe_editor_update_prompt(){
		if( !current_user_can('update_plugins') ) return;

		$prompts = array();

		// PixeBuilder Pro 1.0.4 and older
		if( defined('PIXE_PRO_VERSION') && version_compare(PIXE_PRO_VERSION, '1.0.4', '<=') ){
			$prompts[] = array(
				'id' => 'pixebuilder-pro',
				'message' => sprintf(
					/* translators: 1: PixeBuilder version */
					__('PixeBuilder %1$s requires PixeBuilder Pro 1.0.5 or newer. Pro elements may not work correctly until PixeBuilder Pro is updated.', 'pixebuilder'),
					PIXE_VERSION
				),
				'confirm' => __('Pro elements may not display correctly on your site until PixeBuilder Pro is updated. You can update anytime from the Plugins page.', 'pixebuilder')
			);
		}

		// the theme add-on checked in version-check.php, 2.2.1 and older
		$theme_core = pixe_theme_core_plugin_data();
		if( !empty($theme_core) && version_compare($theme_core['version'], '2.2.1', '<=') ){
			$prompts[] = array(
				'id' => 'theme-core',
				'message' => sprintf(
					/* translators: 1: PixeBuilder version, 2: plugin name */
					__('PixeBuilder %1$s requires %2$s 2.2.2 or newer. Theme elements such as sliders, filters and lightboxes may not work until %2$s is updated.', 'pixebuilder'),
					PIXE_VERSION, $theme_core['name']
				),
				'confirm' => sprintf(
					/* translators: 1: plugin name */
					__('Theme elements may not work on your site until %1$s is updated. You can update anytime from the Plugins page.', 'pixebuilder'),
					$theme_core['name']
				)
			);
		}

		if( empty($prompts) ) return;

		pixe_editor_print_update_prompt($prompts, network_admin_url('plugins.php'));
	}

	// PixeBuilder Pro prints the same prompt (pixebuilder-pro.php), keep both in sync
	function pixe_editor_print_update_prompt($prompts, $update_url){
		$data = array(
			'prompts' => $prompts,
			'url' => $update_url,
			'title' => __('Update Required', 'pixebuilder'),
			'confirmTitle' => __('Continue Without Updating?', 'pixebuilder'),
			'update' => __('Update Now', 'pixebuilder'),
			'later' => __('Remind Me Later', 'pixebuilder'),
			'continue' => __('Continue Anyway', 'pixebuilder')
		);
?><style>.pixe-confirmation.pixe-update-prompt .pixe-button-wrap input[type="button"]{ width: auto; min-width: 170px; padding-left: 24px; padding-right: 24px; } .pixe-confirmation.pixe-update-prompt .pixe-update-prompt-icon{ display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin: -4px 10px 0 0; vertical-align: middle; border-radius: 50%; background: #FDE5B8; color: #303238; } .pixe-confirmation.pixe-update-prompt .pixe-update-prompt-icon svg{ display: block; }</style><script>
(function($){
	if( !$ || !$.pixeConfirmationBox ) return;

	var data = <?php echo wp_json_encode($data); ?>;
	var esc = function(text){ return $('<div>').text(text).html(); };
	var icon = '<span class="pixe-update-prompt-icon" ><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg></span>';
	var dismissed = function(id){
		try{ return window.sessionStorage.getItem('pixe-update-prompt-' + id) === '1'; }catch(e){ return false; }
	};
	var dismiss = function(id){
		try{ window.sessionStorage.setItem('pixe-update-prompt-' + id, '1'); }catch(e){}
	};
	var update = function(){ window.open(data.url, '_blank', 'noopener'); };

	var queue = $.grep(data.prompts, function(prompt){ return !dismissed(prompt.id); });

	function next(){
		var prompt = queue.shift();
		if( !prompt ) return;

		var box = $.pixeConfirmationBox({
			title: icon + esc(data.title),
			icon: false,
			message: esc(prompt.message),
			confirmText: esc(data.update),
			cancelText: esc(data.later),
			overlay: true,
			extraClass: 'pixe-update-prompt',
			onSuccess: update
		});

		// remind me later asks once more before closing
		box.on('click', '.pixe-cancel', function(){
			$.pixeConfirmationBox({
				title: icon + esc(data.confirmTitle),
				icon: false,
				message: esc(prompt.confirm),
				confirmText: esc(data.update),
				cancelText: esc(data.continue),
				overlay: true,
				extraClass: 'pixe-update-prompt',
				onSuccess: update
			}).on('click', '.pixe-cancel', function(){
				dismiss(prompt.id);
				setTimeout(next, 200);
			});
		});
	}

	$(window).on('load', function(){ setTimeout(next, 300); });
})(window.jQuery);
</script><?php
	}
