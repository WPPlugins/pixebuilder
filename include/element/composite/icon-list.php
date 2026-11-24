<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Icon_List_Free extends Item{

        static function is_pro(){
            return false;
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

        static function get_default(){
            return array(
                array('_type' => 'column', 'width' => '1/1', '_elements' => array(
                    array('_type' => 'column', 'width' => '100%', '_elements' => array(
                        array('_type' => 'element', 'title' => 'Tailored Energy Solutions', '_element' => 'title', 'title-typo' => array('font-size' => '23px', 'font-weight' => '500', 'mobile-font-size' => '20px'), 'padding' => array('bottom' => '5px'), 'title-icon' => array('icon' => array('type' => 'material-symbols', 'value' => 'energy_savings_leaf'), 'gap' => '8px', 'width' => '49px', 'v-offset' => '4px'), 'title-color' => array()), 
                        array('_type' => 'element', 'content' => '<div>Custom systems designed to fit your unique needs.</div>', '_element' => 'text-box', 'content-typo' => array('font-size' => '18px'), 'content-color' => array(), 'margin' => array('left' => '57px'))
                    ), 'padding' => array('left' => '0px'), 'tablet-padding' => array('top' => '10px')), 
                    array('_type' => 'column', 'width' => '100%', '_elements' => array(
                        array('_type' => 'element', 'title' => 'Cutting-Edge Technology', '_element' => 'title', 'title-typo' => array('font-size' => '23px', 'font-weight' => '500', 'mobile-font-size' => '20px'), 'padding' => array('bottom' => '5px'), 'title-icon' => array('icon' => array('type' => 'material-symbols', 'value' => 'captive_portal'), 'width' => '47px', 'gap' => '10px', 'v-offset' => '4px'), 'title-color' => array()), 
                        array('_type' => 'element', 'content' => '<div>Integrating the latest innovations for maximum efficiency.</div>', '_element' => 'text-box', 'content-typo' => array('font-size' => '18px'), 'content-color' => array(), 'margin' => array('left' => '57px'))
                    ), 'padding' => array('left' => '0px'), 'tablet-padding' => array('top' => '10px'), 'mobile-width' => '91.87%'), 
                    array('_type' => 'column', 'width' => '100%', '_elements' => array(
                        array('_type' => 'element', 'title' => 'Sustainable Project Design', '_element' => 'title', 'title-typo' => array('font-size' => '23px', 'font-weight' => '500', 'mobile-font-size' => '20px'), 'padding' => array('bottom' => '5px'), 'title-icon' => array('icon' => array('type' => 'material-symbols', 'value' => 'energy_program_saving'), 'width' => '47px', 'gap' => '10px', 'v-offset' => '4px'), 'title-color' => array()), 
                        array('_type' => 'element', 'content' => '<p>Eco-friendly designs from start to finish.</p>', '_element' => 'text-box', 'content-typo' => array('font-size' => '18px'), 'content-color' => array(), 'margin' => array('left' => '57px'))
                    ), 'padding' => array('left' => '0px', 'top' => '16px'), 'tablet-padding' => array('top' => '10px'), 'mobile-width' => '100%')
                ))
            );
        }

        static function get_icon(){
            return 'icon-list';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Icon_List_Free');