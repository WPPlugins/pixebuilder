<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    class Star_Rating_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'star-rating';
        }

        static function get_title(){
            return esc_html__('Star Rating', 'pixebuilder');
        }

        static function get_icon(){
            return 'star';
        }
        
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Star_Rating_Preview');