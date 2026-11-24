<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Social_Icons_Free extends Item{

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
            return 'social-icons';
        }

        static function get_title(){
            return esc_html__('Social Icons', 'pixebuilder');
        }

        static function get_default(){
            return array(
                array('_type' => 'column', 'width' => '1/1', '_elements' => array(
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-facebook-f'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '18px', 'right' => '18px')), 'background' => array('color' => 'rgb(48, 114, 255)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-twitter'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '14px', 'right' => '14px')), 'background' => array('color' => 'rgb(29, 161, 242)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-linkedin-in'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '16px', 'right' => '16px')), 'background' => array('color' => 'rgb(0, 119, 181)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-pinterest-p'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '17px', 'right' => '17px')), 'background' => array('color' => 'rgb(230, 0, 35)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-reddit-alien'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '14px', 'right' => '14px')), 'background' => array('color' => 'rgb(255, 69, 0)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-tumblr'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '18px', 'right' => '18px')), 'background' => array('color' => 'rgb(44, 71, 98)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-threads'), 'width' => '22px', 'color' => 'rgb(255, 255, 255)'), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '16px', 'right' => '16px')), 'background' => array('color' => 'rgb(24, 24, 24)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'width' => '22px', 'color' => 'rgb(255, 255, 255)', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-skype')), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '15px', 'right' => '15px')), 'background' => array('color' => 'rgb(0, 175, 240)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'width' => '22px', 'color' => 'rgb(255, 255, 255)', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-stumbleupon')), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '14px', 'right' => '14px')), 'background' => array('color' => 'rgb(233, 72, 38)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'width' => '22px', 'color' => 'rgb(255, 255, 255)', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-telegram')), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '14px', 'right' => '14px')), 'background' => array('color' => 'rgb(0, 136, 204)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'width' => '22px', 'color' => 'rgb(255, 255, 255)', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-whatsapp')), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '15px', 'right' => '15px')), 'background' => array('color' => 'rgb(37, 211, 102)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'width' => '22px', 'color' => 'rgb(255, 255, 255)', 'icon' => array('type' => 'font-awesome', 'value' => 'fab fa-x-twitter')), '_element' => 'icon', 'spaces' => array('padding' => array('top' => '14px', 'bottom' => '14px', 'left' => '14px', 'right' => '14px')), 'background' => array('color' => 'rgb(0, 0, 0)', 'border' => array('radius' => array('top-left' => '51px', 'top-right' => '51px', 'bottom-left' => '51px', 'bottom-right' => '51px'))), 'margin' => array('right' => '10px'), 'link' => array('custom-url' => '#'))
                ), 'flex-direction' => 'row')
            );
        }

        static function get_icon(){
            return 'camera';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Social_Icons_Free');