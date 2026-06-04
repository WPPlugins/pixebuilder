<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Taxonomy_List_Preview extends Item{

        static function is_pro(){
            return true;
        }

        static function get_name(){
            return 'taxonomy-list';
        }
        
        static function get_title(){
            return esc_html__('Taxonomy List', 'pixebuilder');
        }

        static function get_icon(){
            return 'link-list';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Taxonomy_List_Preview');