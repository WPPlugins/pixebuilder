<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Loop_Sale_Badge_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }

        static function get_name(){
            return 'wc-loop-sale-badge';
        }

        static function get_title(){
            return esc_html__('Sale Badge (Loop)', 'pixebuilder');
        }

        static function get_icon(){
            return 'sale';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Loop_Sale_Badge_Preview');