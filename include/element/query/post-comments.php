<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Post_Comments_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_type(){
            return 'post';
        }

        static function get_name(){
            return 'post-comments';
        }

        static function get_title(){
            return esc_html__('Post Comments', 'pixebuilder');
        }

        static function get_icon(){
            return 'comment';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Post_Comments_Preview');