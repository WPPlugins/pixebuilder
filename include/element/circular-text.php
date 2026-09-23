<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
    if( !defined( 'ABSPATH' ) ) exit;

    class Circular_Text_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'circular-text';
        }

        static function get_title(){
            return esc_html__('Circular Text', 'pixebuilder');
        }

        static function get_icon(){
            return 'progress-circle';
        }
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Circular_Text_Preview');
