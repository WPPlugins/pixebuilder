<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Gallery_Carousel_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'gallery_carousel';
        }

        static function get_title(){
            return esc_html__('Gallery Carousel', 'pixebuilder');
        }

        static function get_icon(){
            return 'gallery-carousel';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Gallery_Carousel_Preview');