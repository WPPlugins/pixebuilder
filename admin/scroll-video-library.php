<?php
	/*
	*	Scroll Video Library
	*	---------------------------------------------------------------------
	*	ready-made scroll clips the editor can pick for a container's Scroll background.
	*	the list ( manifest ) lives on our CDN, so clips can be added without a plugin release.
	*/

	// prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

	// where the manifest is ( filterable, e.g. for a staging list )
	if( !function_exists('pixe_scroll_video_library_url') ){
		function pixe_scroll_video_library_url(){
			return apply_filters('pixe_scroll_video_library_url', 'https://cdn.pixebuilder.com/scroll-video/library.json');
		}
	}

	// manifest, cleaned and cached for 6 hours
	if( !function_exists('pixe_get_scroll_video_library') ){
		function pixe_get_scroll_video_library($refresh = false){
			$url = pixe_scroll_video_library_url();
			$cache_key = 'pixe_sv_library_' . md5($url);

			if( !$refresh ){
				$cached = get_transient($cache_key);
				if( is_array($cached) ) return $cached;
			}

			$response = wp_remote_get($url, array('timeout' => 10));
			if( is_wp_error($response) || wp_remote_retrieve_response_code($response) != 200 ){
				// keep the last good list for a while instead of asking again on every popup
				$library = array('categories' => array(), 'clips' => array(), 'error' => true);
				set_transient($cache_key, $library, 10 * MINUTE_IN_SECONDS);
				return $library;
			}

			$data = json_decode(wp_remote_retrieve_body($response), true);
			$library = pixe_clean_scroll_video_library(is_array($data)? $data: array());
			set_transient($cache_key, $library, 6 * HOUR_IN_SECONDS);
			return $library;
		}
	}

	// only https urls, known keys and plain text survive
	if( !function_exists('pixe_clean_scroll_video_library') ){
		function pixe_clean_scroll_video_library($data){
			$https = function($url){
				if( !is_string($url) || strpos($url, 'https://') !== 0 ) return '';
				return esc_url_raw($url, array('https'));
			};

			$categories = array();
			if( !empty($data['categories']) && is_array($data['categories']) ){
				foreach( $data['categories'] as $category ){
					if( empty($category['id']) || empty($category['name']) ) continue;
					$categories[] = array(
						'id' => sanitize_key($category['id']),
						'name' => sanitize_text_field($category['name'])
					);
				}
			}

			$clips = array();
			if( !empty($data['clips']) && is_array($data['clips']) ){
				foreach( $data['clips'] as $clip ){
					if( empty($clip['id']) || empty($clip['files']['desktop']) ) continue;

					$files = array();
					foreach( array('desktop', 'tablet', 'mobile') as $device ){
						if( !empty($clip['files'][$device]) && $https($clip['files'][$device]) ){
							$files[$device] = $https($clip['files'][$device]);
						}
					}
					if( empty($files['desktop']) ) continue;

					$posters = array();
					foreach( array('desktop', 'tablet', 'mobile') as $device ){
						if( !empty($clip['posters'][$device]) && $https($clip['posters'][$device]) ){
							$posters[$device] = $https($clip['posters'][$device]);
						}
					}

					$timeline = array();
					if( !empty($clip['timeline']) && is_array($clip['timeline']) ){
						foreach( $clip['timeline'] as $row ){
							if( !is_array($row) ) continue;
							if( !empty($row['type']) && $row['type'] == 'hold' ){
								$timeline[] = array('type' => 'hold', 'screens' => isset($row['screens'])? floatval($row['screens']): 1);
							}else{
								$timeline[] = array(
									'type' => 'play',
									'from' => isset($row['from'])? floatval($row['from']): 0,
									'to' => isset($row['to'])? floatval($row['to']): 0
								);
							}
						}
					}

					$clips[] = array(
						'id' => sanitize_key($clip['id']),
						'name' => empty($clip['name'])? $clip['id']: sanitize_text_field($clip['name']),
						'category' => empty($clip['category'])? '': sanitize_key($clip['category']),
						'tier' => (!empty($clip['tier']) && $clip['tier'] == 'pro')? 'pro': 'free',
						'duration' => empty($clip['duration'])? 0: floatval($clip['duration']),
						'files' => $files,
						'posters' => $posters,
						'thumb' => empty($clip['thumb'])? '': $https($clip['thumb']),
						'keywords' => empty($clip['keywords'])? '': sanitize_text_field($clip['keywords']),
						'timeline' => $timeline
					);
				}
			}

			return array('categories' => $categories, 'clips' => $clips);
		}
	}

	// editor : get the library
	add_action('wp_ajax_pixe_scroll_video_library', 'pixe_ajax_scroll_video_library');
	if( !function_exists('pixe_ajax_scroll_video_library') ){
		function pixe_ajax_scroll_video_library(){

			// check nonce
			if( !check_ajax_referer('pixe-editor', 'security', false) ){
				die(json_encode(array(
					'status' => 'failed',
					'head' => pixe_get_error_message('nonce-head'),
					'message'=> pixe_get_error_message('nonce-message')
				)));
			}

			// check permission
			if( !current_user_can('edit_posts') ){
				die(json_encode(array(
					'status' => 'failed',
					'head' => pixe_get_error_message('permission-head'),
					'message'=> pixe_get_error_message('permission-message')
				)));
			}

			die(json_encode(array(
				'status' => 'success',
				'library' => pixe_get_scroll_video_library(!empty($_POST['refresh']))
			)));
		}
	}

	// editor : a Pro clip goes into this site's Media Library
	// the manifest only lists watermarked previews of Pro clips; the clean files come from account.pixebuilder.com
	// as short-lived links after the license check ( pixelicense 'scroll-video' request ), so they are never public.
	add_action('wp_ajax_pixe_scroll_video_library_clip', 'pixe_ajax_scroll_video_library_clip');
	if( !function_exists('pixe_ajax_scroll_video_library_clip') ){
		function pixe_ajax_scroll_video_library_clip(){

			// check nonce
			if( !check_ajax_referer('pixe-editor', 'security', false) ){
				die(json_encode(array(
					'status' => 'failed',
					'head' => pixe_get_error_message('nonce-head'),
					'message'=> pixe_get_error_message('nonce-message')
				)));
			}

			// check permission
			if( !current_user_can('edit_posts') || !current_user_can('upload_files') ){
				die(json_encode(array(
					'status' => 'failed',
					'head' => pixe_get_error_message('permission-head'),
					'message'=> pixe_get_error_message('permission-message')
				)));
			}

			$id = empty($_POST['id'])? '': sanitize_key(wp_unslash($_POST['id']));
			$clip = null;
			$library = pixe_get_scroll_video_library();
			foreach( $library['clips'] as $item ){
				if( $item['id'] === $id ){ $clip = $item; break; }
			}
			if( empty($clip) || $clip['tier'] != 'pro' ){
				die(json_encode(array(
					'status' => 'failed',
					'head' => esc_html__('Clip Not Found', 'pixebuilder'),
					'message'=> esc_html__('Please refresh the page and try again.', 'pixebuilder')
				)));
			}

			$ret = pixe_scroll_video_library_import($id);
			if( is_wp_error($ret) ){

				// the license server answers in plain codes ( Session Expired, Permission Denied: …, Site Inactive )
				// -> one readable message + a link to the license page ( the editor shows it under the clip )
				$message = $ret->get_error_message();
				if( preg_match('/^(Session Expired|Site Inactive|Permission Denied)/', $message) ){
					die(json_encode(array(
						'status' => 'failed',
						'head' => esc_html__('PixeBuilder Pro License Needed', 'pixebuilder'),
						'message' => esc_html__('Your Pro license has expired or this site needs to be activated again. Open the License page to check it, then try again.', 'pixebuilder'),
						'license' => esc_url_raw(admin_url('admin.php?page=pixe_plugin_settings_license'))
					)));
				}
				die(json_encode(array(
					'status' => 'failed',
					'head' => esc_html__('Could Not Get The Clip', 'pixebuilder'),
					'message'=> $ret->get_error_message()
				)));
			}

			die(json_encode(array('status' => 'success', 'files' => $ret['files'], 'posters' => $ret['posters'])));
		}
	}

	// Pro clip -> attachments ( { files: { desktop: { id, url } … }, posters: { … } } ), reusing ones imported before
	if( !function_exists('pixe_scroll_video_library_import') ){
		function pixe_scroll_video_library_import($id){
			$parts = array('files' => array('desktop', 'tablet', 'mobile'), 'posters' => array('desktop', 'tablet', 'mobile'));

			// imported before ( the same clip picked again only costs a lookup )
			$ret = array('files' => array(), 'posters' => array());
			$existing = get_posts(array(
				'post_type' => 'attachment', 'post_status' => 'inherit', 'posts_per_page' => 10, 'fields' => 'ids',
				'meta_key' => '_pixe_svl_clip', 'meta_value' => $id
			));
			foreach( $existing as $attachment_id ){
				$part = explode('.', (string) get_post_meta($attachment_id, '_pixe_svl_part', true));
				$url = wp_get_attachment_url($attachment_id);
				if( count($part) == 2 && isset($parts[$part[0]]) && $url ){
					$ret[$part[0]][$part[1]] = array('id' => $attachment_id, 'url' => $url);
				}
			}
			if( !empty($ret['files']['desktop']) ) return $ret;

			// short-lived links from the license server
			$data = pixe_request(array(
				'type' => 'scroll-video',
				'id' => $id,
				'key' => apply_filters('pixe_site_key', '')
			));
			if( is_wp_error($data) ) return $data;
			if( empty($data['files']['desktop']) ){
				return new WP_Error('svl-empty', esc_html__('Content Not Found', 'pixebuilder'));
			}

			if( !function_exists('pixe_upload_image') ){
				return new WP_Error('svl-import', esc_html__('Please refresh the page and try again.', 'pixebuilder'));
			}
			if( function_exists('set_time_limit') ) @set_time_limit(300);

			foreach( $parts as $group => $devices ){
				foreach( $devices as $device ){
					if( !empty($ret[$group][$device]) || empty($data[$group][$device]) || !is_string($data[$group][$device]) ) continue;

					$attachment_id = pixe_upload_image($data[$group][$device]);
					if( empty($attachment_id) ){
						if( $group == 'files' && $device == 'desktop' ){
							return new WP_Error('svl-import', esc_html__('The clip could not be downloaded. Please try again.', 'pixebuilder'));
						}
						continue;
					}
					update_post_meta($attachment_id, '_pixe_svl_clip', $id);
					update_post_meta($attachment_id, '_pixe_svl_part', $group . '.' . $device);
					$ret[$group][$device] = array('id' => $attachment_id, 'url' => wp_get_attachment_url($attachment_id));
				}
			}

			return $ret;
		}
	}

	// prebuilt import : a Scroll background ( bg-media ) whose library clip is Pro carries the watermarked preview
	// ( the demo site never holds the full clip ). With a valid license the full clip is imported and each video
	// slot that holds a preview gets the matching full file; otherwise the preview stays and is imported as usual.
	if( !function_exists('pixe_scroll_video_library_prebuilt') ){
		function pixe_scroll_video_library_prebuilt($bg){
			static $clips = array();

			$id = (!empty($bg['library']['id']) && is_string($bg['library']['id']))? sanitize_key($bg['library']['id']): '';
			if( empty($id) ) return $bg;

			// one license request + download per clip for the whole import
			if( !isset($clips[$id]) ){
				$clips[$id] = false;

				$library = pixe_get_scroll_video_library();
				foreach( $library['clips'] as $item ){
					if( $item['id'] === $id && $item['tier'] == 'pro' ){
						$ret = pixe_scroll_video_library_import($id);
						if( !is_wp_error($ret) && !empty($ret['files']['desktop']) ){
							$clips[$id] = $ret['files'];
						}
						break;
					}
				}
			}
			if( empty($clips[$id]) ) return $bg;

			// <id>-preview.mp4 = desktop, <id>-preview-mobile.mp4 = mobile ( WordPress may add -1, -2 … )
			$replaced = false;
			foreach( array('video', 'tablet-video', 'mobile-video') as $key ){
				if( empty($bg[$key]['url']) || !is_string($bg[$key]['url']) ) continue;

				$name = basename((string) wp_parse_url($bg[$key]['url'], PHP_URL_PATH));
				if( preg_match('/-preview-mobile(-\d+)?\.mp4$/i', $name) ){
					$device = 'mobile';
				}else if( preg_match('/-preview(-\d+)?\.mp4$/i', $name) ){
					$device = 'desktop';
				}else{
					continue;
				}
				if( empty($clips[$id][$device]) ) continue;

				// no 'type' => 'attachment' : pixe_update_prebuilt_attachment() leaves it alone
				$bg[$key] = array('id' => $clips[$id][$device]['id'], 'url' => $clips[$id][$device]['url']);
				$replaced = true;
			}

			// the editor shows the clip card while the video is still the library one
			if( $replaced && !empty($bg['video']['url']) ){
				$bg['library']['src'] = $bg['video']['url'];
			}

			return $bg;
		}
	}
