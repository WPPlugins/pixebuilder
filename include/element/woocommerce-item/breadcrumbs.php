<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Breadcrumb_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }

        static function get_name(){
            return 'wc-breadcrumb';
        }

        static function get_title(){
            return esc_html__('Breadcrumb', 'pixebuilder');
        }

        static function get_icon(){
            return 'navigation';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Breadcrumb_Preview');