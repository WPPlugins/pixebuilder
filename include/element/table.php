<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Table extends Item{

        static function get_name(){
            return 'table';
        }

        static function get_title(){
            return esc_html__('Table', 'pixebuilder');
        }

        static function get_icon(){
            return 'tab';
        }
        
        static function render_content($settings){
            $ret = 'table code goes here';

            return $ret;
        }

    }

    //\Pixe_Builder::register_element('Pixebuilder\Element\Table');
    
    // register table style
    function table_style(){
?>

<?php
    }
    \Pixe_Dependency::get()->register_style('table', 'Pixebuilder\Element\table_style');