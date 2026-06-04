<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Product_Category_List_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }

        static function get_name(){
            return 'wc-product-category';
        }

        static function get_title(){
            return esc_html__('Product Category', 'pixebuilder');
        }

        static function get_icon(){
            return 'label';
        }
        
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Product_Category_List_Preview');