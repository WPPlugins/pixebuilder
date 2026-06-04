<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Spacer extends Item{

        static function get_name(){
            return 'spacer';
        }

        static function get_default(){
            return array( 
                'spaces' => array(
                    'height' => '30px'
                )
            );
        }

        static function get_title(){
            return esc_html__('Spacer', 'pixebuilder');
        }

        static function get_icon(){
            return 'space';
        }
        
        static function render_content($settings){
            return true;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Spacer');
    