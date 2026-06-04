<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Menu_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'menu';
        }
        
        static function get_title(){
            return esc_html__('WP Menu', 'pixebuilder');
        }

        static function get_icon(){
            return 'menu';
        }

    }
    
    \Pixe_Builder::register_element('Pixebuilder\Element\Menu_Preview');