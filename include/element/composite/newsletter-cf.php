<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Newsletter_CF_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'composite';
        }

        static function get_data(){
            return 'composite';
        }

        static function get_name(){
            return 'newsletter-cf';
        }

        static function get_title(){
            return esc_html__('Newsletter (CF)', 'pixebuilder');
        }

        static function get_icon(){
            return '<svg width="15" height="12" viewBox="0 0 15 12" ><path fill-rule="evenodd" d="M1.5 0.5H13.5C14.05 0.5 14.5 0.95 14.5 1.5V10.5C14.5 11.05 14.05 11.5 13.5 11.5H1.5C0.95 11.5 0.5 11.05 0.5 10.5V1.5C0.5 0.95 0.95 0.5 1.5 0.5ZM1.7 1.7V2.05L7.5 6.4L13.3 2.05V1.7H1.7ZM13.3 3.55L7.86 7.63C7.65 7.79 7.35 7.79 7.14 7.63L1.7 3.55V10.3H13.3V3.55Z" /></svg>';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Newsletter_CF_Preview');
