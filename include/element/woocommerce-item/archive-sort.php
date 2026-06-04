<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Archive_Sort_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }

        static function get_name(){
            return 'wc-archive-sort';
        }

        static function get_title(){
            return esc_html__('Product Sort (Archive)', 'pixebuilder');
        }

        static function get_icon(){
            return 'sort';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Archive_Sort_Preview');