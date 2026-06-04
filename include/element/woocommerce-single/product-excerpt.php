<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Product_Excerpt_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-single';
        }

        static function get_name(){
            return 'wc-product-excerpt';
        }

        static function get_title(){
            return esc_html__('Excerpt', 'pixebuilder');
        }

        static function get_icon(){
            return 'content';
        }
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Product_Excerpt_Preview');