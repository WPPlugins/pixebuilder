<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Icon_List_Preview extends Item{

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
            return 'icon-list';
        }

        static function get_title(){
            return esc_html__('Icon List', 'pixebuilder');
        }

        static function get_icon(){
            return 'icon-list';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Icon_List_Preview');