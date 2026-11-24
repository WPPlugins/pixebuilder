<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    class Image_Compare_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'image-compare';
        }

        static function get_title(){
            return esc_html__('Before After', 'pixebuilder');
        }

        static function get_icon(){
            return 'image-compare';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Image_Compare_Preview');
