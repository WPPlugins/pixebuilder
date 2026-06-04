<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Gallery_Featured_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'gallery_featured';
        }

        static function get_title(){
            return esc_html__('Gallery Featured', 'pixebuilder');
        }

        static function get_icon(){
            return 'gallery-featured';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Gallery_Featured_Preview');