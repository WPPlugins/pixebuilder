<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Current_Time_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'current-time';
        }

        static function get_title(){
            return esc_html__('Current Time', 'pixebuilder');
        }

        static function get_icon(){
            return 'time';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Current_Time_Preview');
    