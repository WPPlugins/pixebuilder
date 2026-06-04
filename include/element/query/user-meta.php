<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class User_Meta_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'post';
        }

        static function get_name(){
            return 'user-meta';
        }

        static function get_title(){
            return esc_html__('User Meta', 'pixebuilder');
        }

        static function get_icon(){
            return 'content';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\User_Meta_Preview');