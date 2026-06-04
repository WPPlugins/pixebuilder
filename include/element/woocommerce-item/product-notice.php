<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Product_Notice_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }

        static function get_name(){
            return 'wc-product-notice';
        }

        static function get_title(){
            return esc_html__('Notice', 'pixebuilder');
        }

        static function get_icon(){
            return 'speaker';
        }
        
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Product_Notice_Preview');