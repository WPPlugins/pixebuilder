<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Testimonial_Preview extends Item{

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
            return 'testimonial';
        }

        static function get_title(){
            return esc_html__('Testimonial Carousel', 'pixebuilder');
        }

        static function get_icon(){
            return 'testimonial';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Testimonial_Preview');