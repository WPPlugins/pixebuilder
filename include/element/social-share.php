<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    class Social_Share_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'social-share';
        }

        static function get_title(){
            return esc_html__('Social Share', 'pixebuilder');
        }

        static function get_icon(){
            return 'share';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Social_Share_Preview');