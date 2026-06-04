<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Wc_Cart_Popup_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'woocommerce-item';
        }
        
        static function get_name(){
            return 'wc-cart-popup';
        }

        static function get_title(){
            return esc_html__('Cart Popup', 'pixebuilder');
        }

        static function get_icon(){
            return 'cart';
        }
        
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Wc_Cart_Popup_Preview');