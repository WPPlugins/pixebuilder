<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Gallery extends Item{

        static function get_name(){
            return 'gallery';
        }

        static function get_title(){
            return esc_html__('Gallery', 'pixebuilder');
        }

        static function get_icon(){
            return 'gallery';
        }

        static function get_query_data($settings){
            $ret = array( 
                '_id' => $settings['_id'],
                'security' => wp_create_nonce('pixe-gallery-nonce')
            );

            // image data
            if( !empty($settings['link']['image-link']) ){
                $ret['link'] = array('image-link' => $settings['link']['image-link']);
            }

            // layout
            $ret['layout'] = array();
            if( !empty($settings['layout']['image-size']) ){
                $ret['layout']['image-size'] = $settings['layout']['image-size'];
            }
            if( !empty($settings['layout']['random']) ){
                $ret['layout']['random'] = $settings['layout']['random'];
            }

            // pagination
            $ret['pagination'] = array();
            if( !empty($settings['pagination']['enable-pagination']) ){
                $ret['pagination']['enable-pagination'] = $settings['pagination']['enable-pagination'];
            }
            if( !empty($settings['pagination']['item-per-page']) ){
                $ret['pagination']['item-per-page'] = $settings['pagination']['item-per-page'];
            }
            if( !empty($settings['pagination']['pagination-style']) ){
                $ret['pagination']['pagination-style'] = $settings['pagination']['pagination-style'];
            }

            // overlay data
            if( !empty($settings['overlay']) ){
                $ret['overlay'] = array();
                if( !empty($settings['overlay']['icon-position']) ){
                    $ret['overlay']['icon-position'] = $settings['overlay']['icon-position'];
                }
                if( !empty($settings['overlay']['image-icon']) ){
                    $ret['overlay']['image-icon'] = $settings['overlay']['image-icon'];
                }
                if( !empty($settings['overlay']['link-icon']) ){
                    $ret['overlay']['link-icon'] = $settings['overlay']['link-icon'];
                }
                if( !empty($settings['overlay']['video-icon']) ){
                    $ret['overlay']['video-icon'] = $settings['overlay']['video-icon'];
                }
            }
            if( !empty($settings['overlay-atts']) ){
                $ret['overlay-atts'] = $settings['overlay-atts'];
            }
            if( !empty($settings['overlay-typo']) ){
                $ret['overlay-typo'] = array();
            }
            if( !empty($settings['overlay-typo']['title']['preset']) ){
                $ret['overlay-typo']['title'] = array('preset' => $settings['overlay-typo']['title']['preset']);
            }
            if( !empty($settings['overlay-typo']['caption']['preset']) ){
                $ret['overlay-typo']['caption'] = array('preset' => $settings['overlay-typo']['caption']['preset']);
            }
            if( !empty($settings['overlay-typo']['description']['preset']) ){
                $ret['overlay-typo']['description'] = array('preset' => $settings['overlay-typo']['description']['preset']);
            }

            // gallery image
            if( !empty($settings['gallery']) ){
                $ret['gallery'] = array();
                foreach( $settings['gallery'] as $key => $gallery ){ 
                    $ret['gallery'][$key] = array();
                    if( !empty($gallery['images']) ){
                        foreach( $gallery['images'] as $image ){
                            unset($image['url']);
                            unset($image['width']);
                            unset($image['height']);
                            $ret['gallery'][$key]['images'][] = $image;
                        }
                    }
                }
            }

            if( !empty($settings['random-seed']) ){
                $ret['random-seed'] = $settings['random-seed'];
            }

            return $ret;
        }
        
        static function get_gallery_images($settings, $atts = array(), $index = 0, $page = 1){
            if( empty($settings['gallery']) || !is_array($settings['gallery']) ) return '';
            if( !isset($settings['overlay']) ) $settings['overlay'] = '';
            if( !isset($settings['overlay-atts']) ) $settings['overlay-atts'] = '';

            $ret = '';

            // list printable image to array
            $images = array();
            foreach( $settings['gallery'] as $i => $gallery ){ 
                if( empty($gallery['images']) ) continue;
                if( $index == 'all' || $i == $index ){
                    foreach( $gallery['images'] as $j => $image ){
                        $images[] = array(
                            'image' => $image,
                            'filter' => $i,
                            'index' => $j
                        );
                    }
                }
            }

            // random
            if( !empty($settings['layout']['random']) ){
                $random_seed = empty($settings['random-seed'])? -1: $settings['random-seed'];
                pixe_shuffle($images, $random_seed);
            }

            // pagination 
            if( !empty($settings['pagination']['enable-pagination']) ){
                $item_per_page = empty($settings['pagination']['item-per-page'])? 8: $settings['pagination']['item-per-page'];

                global $pixe_max_pages;
                $pixe_max_pages = ceil(count($images) / $item_per_page);
                $start_index = ($page - 1) * $item_per_page;
                $images = array_slice($images, $start_index, $item_per_page);
            }

            // cache for thumbnail
            if( !empty($atts['cache']) ){
                global $pixe_gallery_images;
                $pixe_gallery_images = $images;
            }

            $image_atts = empty($atts['image-atts'])? array(): $atts['image-atts'];
            $image_size = empty($settings['layout']['image-size'])? '': $settings['layout']['image-size'];
            $default_link = empty($settings['link'])? array(): $settings['link'];

            // lightbox group
            $image_atts = array();
            if( !empty($atts['group']) ){
                $image_atts['data-atts'] = array(
                    'lightbox-group'=> $atts['group']
                );
            }
            
            // print image
            foreach($images as $image_data){
                $image = $image_data['image'];
                $filter = $image_data['filter'];
                $index = $image_data['index'];

                // image link
                if( empty($image['link-to']) ){
                    $image = array_merge($image, $default_link);
                }
                $link_tag = pixe_get_link_tag($image, $image_atts);

                // image style
                $image_style = array('style' => pixe_get_style_atts(array('object-position' => pixe_get_css('object-position', $image, false) ), false));
                
                // html
                $ret .= '<div class="pixe-image pixe-grid-item" ';
                if( pixe_is_admin() ){
                    $ret .= 'data-filter="' . esc_attr($filter) . '" ';
                    $ret .= 'data-index="' . esc_attr($index) . '" ';
                }
                $ret .= '>';
                $ret .= $link_tag;
                if( !empty($image['id']) ){
                    $ret .= wp_get_attachment_image($image['id'], $image_size, false, $image_style);
                    $ret .= pixe_get_image_overlay_content($image['id'], $settings['overlay-atts'], $settings['overlay']);
                }else if( !empty($image['url']) ){
                    $ret .= pixe_get_image($image['url']);
                }
                $ret .= empty($link_tag)? '': '</a>';
                if( pixe_is_admin() ){
                    $ret .= '<div class="pixe-extra-settings"></div>';
                }
                $ret .= '</div>';

            }

            return $ret;
        }

        static function render_content($settings){
            if( empty($settings['gallery']) || !is_array($settings['gallery']) ) return '';

            $layout = empty($settings['layout'])? array(): $settings['layout'];
            $alignment = empty($layout['alignment'])? 'grid': $layout['alignment'];

            $atts = array(
                'layout' => $alignment
            );

            // add seed for random
            if( !empty($settings['layout']['random']) ){
                $settings['random-seed'] = random_int(0, 9999999);
            }

            $filter = (sizeof($settings['gallery']) > 1);
            $filter_all = empty($settings['filter']['all'])? true: false;

            $ret = '';

            // for masonry
            if( $alignment == 'masonry' ){
                $atts['col'] = empty($layout['column'])? 4: $layout['column'];
                $atts['tablet-col'] = empty($layout['tablet-column'])? '': $layout['tablet-column'];
                $atts['mobile-col'] = empty($layout['mobile-column'])? '': $layout['mobile-column'];
            }

            // for ajax data
            if( $filter || !empty($settings['pagination']['enable-pagination']) ){
                $atts['query'] = self::get_query_data($settings);
            }

            // filter html
            if( $filter ){
                $active_filter = false;
                $fitler_tag = empty($settings['filter-tag'])? 'span': $settings['filter-tag'];
                $ret .= '<div class="pixe-item-gallery-filter pixe-filter" '; 
                if( empty($settings['filter-bar']['enable']) || $settings['filter-bar']['enable'] == 'yes' ){
                    $ret .= 'data-filter-bar' . (empty($settings['filter-bar']['style'])? ' ': '="' . esc_attr($settings['filter-bar']['style']) . '" ');
                }
                $ret .= empty($settings['filter-typo']['preset'])? '': 'data-typo-preset="' . esc_attr($settings['filter-typo']['preset']) . '" ';
                $ret .= '>';
                if( $filter_all ){
                    $ret .= '<' . $fitler_tag . ' class="pixe-text pixe-active" data-filter="all" >' . esc_html__('All', 'pixebuilder') . '</' . $fitler_tag . '>';
                    $active_filter = true;
                }
                foreach( $settings['gallery'] as $key => $gallery ){
                    if( !empty($gallery['title']) ){
                        $ret .= '<' . $fitler_tag . ' class="pixe-text ' . ($active_filter? '': 'pixe-active') . '"';
                        $ret .= 'data-filter="' . esc_attr($key) . '" >' . $gallery['title'] . '</' . $fitler_tag . '>';
                        $active_filter = true;
                    }
                }
                $ret .= '</div>';
            }

            // galley html
            $display_index = ($filter && $filter_all)? 'all': 0;
            $ret .= '<div class="pixe-item-gallery-images pixe-grid" ' . pixe_get_data_atts($atts) . '>';
            $ret .= self::get_gallery_images($settings, array('group' => $settings['_id']), $display_index);
            $ret .= '</div>';

            // pagination 
            if( !empty($settings['pagination']['enable-pagination']) ){
                global $pixe_max_pages;
                $settings['pagination']['link-type'] = 'ajax';
                $ret .= pixe_get_pagination($pixe_max_pages, 1, $settings['pagination']);
            }

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Gallery');

    // register ajax request
    add_filter('wp_ajax_pixe_get_gallery_images', 'Pixebuilder\Element\ajax_get_gallery_images');
    add_filter('wp_ajax_nopriv_pixe_get_gallery_images', 'Pixebuilder\Element\ajax_get_gallery_images');
    function ajax_get_gallery_images(){
            
        // check nonce
        if( empty($_POST['settings']['security']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['settings']['security'])), 'pixe-gallery-nonce') ){
            pixe_get_error_message('nonce', true);
            die();
        }

        global $pixe_is_admin;
        $builder_html_safe = '';

        if( !empty($_POST['is-admin']) ){
            $pixe_is_admin = true;
        }

        if( !empty($_POST['settings']) ){
            $settings = map_deep(wp_unslash($_POST['settings']), 'sanitize_text_field');
            $index = !isset($_POST['index'])? 'all': sanitize_text_field(wp_unslash($_POST['index']));
            $page = !isset($_POST['page'])? '1': sanitize_text_field(wp_unslash($_POST['page']));

            $builder_html_safe  = '<div class="pixe-item-gallery-images" >';
            $builder_html_safe .= Gallery::get_gallery_images($settings, array('group' => $settings['_id']), $index, $page);
            $builder_html_safe .= '</div>';

            // pagination 
            if( !empty($settings['pagination']['enable-pagination']) ){
                global $pixe_max_pages;
                $settings['pagination']['link-type'] = 'ajax';
                $builder_html_safe .= pixe_get_pagination($pixe_max_pages, $page, $settings['pagination']);
            }
        }
    
        die($builder_html_safe); // phpcs:ignore WordPress.Security.EscapeOutput -- Output escaped during element rendering.
    }

    function gallery_style(){
?>
.pixe-now-loading.pixe-style-1 .pixe-icon{ width: 70px; height: 70px; margin: 0px auto; background-color: #fff; background-position: center; background-repeat: no-repeat; border-radius: 50%;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='xMidYMid' width='60' height='60' style='shape-rendering: auto; display: block; background: transparent;' xmlns:xlink='http://www.w3.org/1999/xlink'%3E%3Ccircle stroke-width='4' stroke='%236f6f6f' fill='none' r='0' cy='50' cx='50'%3E%3Canimate begin='0s' calcMode='spline' keySplines='0 0.2 0.8 1' keyTimes='0;1' values='0;34' dur='1.639344262295082s' repeatCount='indefinite' attributeName='r'%3E%3C/animate%3E%3Canimate begin='0s' calcMode='spline' keySplines='0.2 0 0.8 1' keyTimes='0;1' values='1;0' dur='1.639344262295082s' repeatCount='indefinite' attributeName='opacity'%3E%3C/animate%3E%3C/circle%3E%3Ccircle stroke-width='4' stroke='%23ababab' fill='none' r='0' cy='50' cx='50'%3E%3Canimate begin='-0.819672131147541s' calcMode='spline' keySplines='0 0.2 0.8 1' keyTimes='0;1' values='0;34' dur='1.639344262295082s' repeatCount='indefinite' attributeName='r'%3E%3C/animate%3E%3Canimate begin='-0.819672131147541s' calcMode='spline' keySplines='0.2 0 0.8 1' keyTimes='0;1' values='1;0' dur='1.639344262295082s' repeatCount='indefinite' attributeName='opacity'%3E%3C/animate%3E%3C/circle%3E%3C/svg%3E"); }
.pixe-item-gallery-images .pixe-grid-item.pixe-setup{ opacity: 0; transform: translateY(60px); }
.pixe-item-gallery-images .pixe-grid-item.pixe-animated{ opacity: 1; transform: translateY(0); transition: opacity 600ms, transform 600ms; }
<?php
    }
    \Pixe_Dependency::get()->register_style('gallery', 'Pixebuilder\Element\gallery_style');

    // register gallery script
    function gallery_core_script(){
?>
$.pixeGalleryContent = function(item, gallery, options){
    options = $.extend({
        paged: '',
        category: '',
        preloadTarget: undefined,
        onSuccess: undefined,
        scrollToTop: true
    }, options);

    var settings = gallery.data('query');

    // hide gallery
    gallery.animate({opacity: 0}, {duration: 300, queue: false});
    gallery.siblings('.pixe-pagination').animate({opacity: 0}, {duration: 300, queue: false});

    // preloader
    var preload = $('<div class="pixe-now-loading pixe-style-1" ><div class="pixe-icon" ></div></div>');
    preload.css({ position: 'absolute', top: gallery.position().top, left: 0, right: 0, opacity: 0 });
    preload.insertAfter(gallery);
    preload.animate({opacity: 1}, {duration: 300, queue: false});

    // animate to top 15% of the screen
    if( options.scrollToTop ){
        var topPos = item.offset().top - (window.innerHeight * 0.25);
        $('html, body').animate({scrollTop: topPos}, {duration: 500, queue: false});
    }
    
    // ajax request
    $.pixeGetAjaxContent(settings, {
        data: {
            action: 'pixe_get_gallery_images',
            page: options.paged,
            index: options.category
        },
        onSuccess: function(data){
            var content = $(data);
            var imageItems = content.filter('.pixe-item-gallery-images').children();
            var pagination = content.filter('.pixe-pagination');
            var layout = gallery.attr('data-layout');

            console.log(imageItems);
            console.log(pagination);

            // replace action
            if( layout == 'masonry' ){
                var masonry = gallery.data('masonry');
                masonry.update(imageItems, true);

                gallery.siblings('.pixe-pagination').remove();
                pagination.insertAfter(gallery);
            }else if( layout == 'justified' ){
                var justified = gallery.data('justified');
                justified.update(imageItems);

                gallery.siblings('.pixe-pagination').remove();
                pagination.insertAfter(gallery);
            }else{
                gallery.empty().append(imageItems);
                $.pixeSequenceAnimation(imageItems);

                gallery.siblings('.pixe-pagination').remove();
                pagination.insertAfter(gallery);
            }

            // animate
            if( preload ){ preload.remove(); }
            gallery.animate({opacity: 1}, {duration: 300, queue: false});

            if( options.onSuccess ){
                options.onSuccess();
            }
        }
    });

}
$.pixeGalleryLayout = function(gallery, args = {}){
    var layout = gallery.attr('data-layout');

    if( layout == 'masonry' ){
        if( $.pixeMasonry ){
            $.pixeOnImageReady(gallery, function(){
                new $.pixeMasonry(gallery);
            });
        }
    }else if( layout == 'justified' ){
        if( $.pixeJustified ){
            $.pixeOnImageReady(gallery, function(){
                new $.pixeJustified(gallery);
            });
        }

    }
}
$.pixeGalleryFilter = function(item, gallery){
    var category = '';
    var filter = item.children('.pixe-item-gallery-filter');

    // apply filter bar script
    if( $.pixeFilterBar ){
        $.pixeFilterBar(filter);
    }

    // filter
    item.children('.pixe-item-gallery-filter').on('click', '[data-filter]', function(){
        if( $(this).hasClass('pixe-active') ) return;
        $(this).addClass('pixe-active').siblings().removeClass('pixe-active');

        category = $(this).attr('data-filter');
        $.pixeGalleryContent(item, gallery, {
            paged: 1,
            category: category,
            scrollToTop: false
        });

        return false;
    });

    // pagination
    item.on('click', '.pixe-pagination [data-page]', function(){
        if( $(this).hasClass('pixe-active') ) return;

        $.pixeGalleryContent(item, gallery, {
            paged: $(this).attr('data-page'),
            category: category
        });

        return false;
    });
        
}
<?php
    }

    function gallery_script(){
?>
$(document).ready(function(){
    $('.pixe-item-gallery').each(function(){  
        var item = $(this);
        var gallery = $(this).children('.pixe-item-gallery-images');
        
        $.pixeGalleryFilter(item, gallery);
        $.pixeGalleryLayout(gallery);
    }); 
});
<?php
    }
    \Pixe_Dependency::get()->register_core_script('gallery', 'Pixebuilder\Element\gallery_core_script');
    \Pixe_Dependency::get()->register_script('gallery', 'Pixebuilder\Element\gallery_script');