<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // three testimonial cards as normal columns (duplicate a column to add one); the carousel version is Pro
    class Testimonial_Grid extends Item{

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
            return 'testimonial-grid';
        }

        static function get_title(){
            return esc_html__('Testimonial Grid', 'pixebuilder');
        }

        static function get_default(){
            return array(
                array('_type' => 'column', 'width' => '1/1', '_elements' => array(
                    array('_type' => 'element', 'title' => 'Testimonial', '_element' => 'title', 'title-typo' => array('font-family' => '', 'font-weight' => '500', 'font-size' => '50px'), 'title-text-align' => 'center', 'title-color' => array()), 
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">What clients say</p>', '_element' => 'text-box', 'content-typo' => array('font-size' => '18px', 'font-family' => ''), 'content-color' => array(), 'padding' => array('bottom' => '36px')), 
                    array('_type' => 'element', 'icon' => array('alignment' => 'center', 'icon' => array('type' => 'tet', 'value' => array('type' => 'svg', 'svg' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 55" height="55" width="64"><path d="M0.686523 36.5566C1.0485 24.2493 6.74967 12.123 17.79 0.177734L23.4912 4.25C15.7087 12.3945 11.7269 18.9102 11.5459 23.7969C11.7269 25.7878 13.8083 27.3262 17.79 28.4121C18.333 28.5931 19.057 28.7741 19.9619 28.9551C25.7536 31.127 28.6494 35.1087 28.6494 40.9004C28.6494 42.7103 28.2874 44.5202 27.5635 46.3301C25.3916 51.7598 21.4098 54.4746 15.6182 54.4746C14.3512 54.4746 12.9938 54.2936 11.5459 53.9316C4.30631 52.1217 0.686523 46.3301 0.686523 36.5566ZM35.708 36.5566C36.07 24.2493 41.7712 12.123 52.8115 0.177734L58.5127 4.25C50.7301 12.3945 46.7484 18.9102 46.5674 23.7969C46.7484 25.7878 48.8298 27.3262 52.8115 28.4121C53.3545 28.5931 54.0785 28.7741 54.9834 28.9551C60.7751 31.127 63.6709 35.1087 63.6709 40.9004C63.6709 42.7103 63.3089 44.5202 62.585 46.3301C60.4131 51.7598 56.4313 54.4746 50.6396 54.4746C49.3727 54.4746 48.0153 54.2936 46.5674 53.9316C39.3278 52.1217 35.708 46.3301 35.708 36.5566Z"></path></svg>')), 'width' => '57px'), '_element' => 'icon', 'alignment' => 'center')
                )),
                array('_type' => 'column', 'width' => '1/3', '_elements' => array(
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">Choosing PixeBuilder was the best decision for our startup. Their team\'s expertise and dedication exceeded our expectations. PixeBuilder doesn\'t just understand business; they understand our vision and help us turn it into reality.</p>', '_element' => 'text-box', 'padding' => array('bottom' => '27px'), 'content-typo' => array('font-size' => '20px', 'mobile-font-size' => '16px'), 'content-color' => array(), 'mobile-padding' => array('bottom' => '20px')), 
                    array('_type' => 'element', '_element' => 'image', 'image' => array('url' => 'https://templates.pixebuilder.com/wp-content/uploads/2025/01/author01.jpg', 'width' => '122', 'height' => '122'), 'layout' => array('alignment' => 'center', 'max-width' => '70px'), 'padding' => array('bottom' => '18px')), 
                    array('_type' => 'element', 'content' => '<div style="text-align: center;">MARK J.</div>', '_element' => 'text-box', 'content-typo' => array('font-size' => '15px', 'font-weight' => '700'), 'padding' => array('bottom' => '7px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'heading'))), 
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">Founder, Stellar Startups</p>', '_element' => 'text-box', 'content-typo' => array('font-size' => '17px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'secondary')))
                ), 'padding' => array('top' => '10px', 'bottom' => '30px'), 'tablet-width' => '1/2', 'mobile-width' => '100%'),
                array('_type' => 'column', 'width' => '1/3', '_elements' => array(
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">Choosing PixeBuilder was the best decision for our startup. Their team\'s expertise and dedication exceeded our expectations. PixeBuilder doesn\'t just understand business; they understand our vision and help us turn it into reality.</p>', '_element' => 'text-box', 'padding' => array('bottom' => '27px'), 'content-typo' => array('font-size' => '20px', 'mobile-font-size' => '16px'), 'content-color' => array(), 'mobile-padding' => array('bottom' => '20px')), 
                    array('_type' => 'element', '_element' => 'image', 'image' => array('url' => 'https://templates.pixebuilder.com/wp-content/uploads/2025/01/author03.jpg', 'width' => '122', 'height' => '122'), 'layout' => array('alignment' => 'center', 'max-width' => '70px'), 'padding' => array('bottom' => '18px')), 
                    array('_type' => 'element', 'content' => '<div style="text-align: center;">Paul S.</div>', '_element' => 'text-box', 'content-typo' => array('font-size' => '15px', 'font-weight' => '700'), 'padding' => array('bottom' => '7px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'heading'))), 
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">Marketing, Apps Startups</p>', '_element' => 'text-box', 'content-typo' => array('font-size' => '17px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'secondary')))
                ), 'padding' => array('top' => '10px', 'bottom' => '30px'), 'tablet-width' => '1/2', 'mobile-width' => '100%'),
                array('_type' => 'column', 'width' => '1/3', '_elements' => array(
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">Choosing PixeBuilder was the best decision for our startup. Their team\'s expertise and dedication exceeded our expectations. PixeBuilder doesn\'t just understand business; they understand our vision and help us turn it into reality.</p>', '_element' => 'text-box', 'padding' => array('bottom' => '27px'), 'content-typo' => array('font-size' => '20px', 'mobile-font-size' => '16px'), 'content-color' => array(), 'mobile-padding' => array('bottom' => '20px')), 
                    array('_type' => 'element', '_element' => 'image', 'image' => array('url' => 'https://templates.pixebuilder.com/wp-content/uploads/2025/01/author02.jpg', 'width' => '122', 'height' => '122'), 'layout' => array('alignment' => 'center', 'max-width' => '70px'), 'padding' => array('bottom' => '18px')), 
                    array('_type' => 'element', 'content' => '<div style="text-align: center;">John S.</div>', '_element' => 'text-box', 'content-typo' => array('font-size' => '15px', 'font-weight' => '700'), 'padding' => array('bottom' => '7px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'text'))), 
                    array('_type' => 'element', 'content' => '<p style="text-align: center;">CEO, Pixe Startups</p>', '_element' => 'text-box', 'content-typo' => array('font-size' => '17px'), 'content-color' => array('color' => array('type' => 'preset', 'name' => 'secondary')))
                ), 'padding' => array('top' => '10px', 'bottom' => '30px'), 'tablet-width' => '1/2', 'mobile-width' => '100%')
            );
        }

        static function get_icon(){
            return 'testimonial';
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Testimonial_Grid');