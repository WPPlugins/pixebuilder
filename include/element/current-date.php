<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Current_Date_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'current-date';
        }

        static function get_title(){
            return esc_html__('Current Date', 'pixebuilder');
        }

        static function get_icon(){
            return 'calendar';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Current_Date_Preview');
    