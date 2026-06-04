<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Current_Date extends Item{

        static function get_name(){
            return 'current-date';
        }

        static function get_title(){
            return esc_html__('Current Date', 'pixebuilder');
        }

        static function get_icon(){
            return 'calendar';
        }
        
        static function render_content($settings){
            
            // get format
            $format = empty($settings['format'])? '': $settings['format'];
            if( $format == 'custom' ){
                $format = empty($settings['custom-format'])? '': $settings['custom-format'];
            }
            if( empty($format) ){
                $format = get_option('date_format');
            }

            // get date
            $date = current_time($format);

            // attributes
            $atts = array();
            if( !empty($settings['typo']['preset']) ){
                $atts['typo-preset'] = $settings['typo']['preset'];
            }

            // print
            $ret = '';
            if( !empty($date) ){
                $ret .= '<div class="pixe-detail" >';

                // icon
                if( empty($settings['icon']['icon']) ){
                    $icon = pixe_icon_preset('date');
                }else{
                    $icon = pixe_get_icon($settings['icon']['icon']);
                }

                // left icon
                if( !empty($icon) && (empty($settings['icon']['position']) || $settings['icon']['position'] == 'left') ){
                    $ret .= $icon;
                }
                
                // date
                $ret .= '<span class="pixe-inline" ';
                $ret .= pixe_get_data_atts($atts);  
                $ret .= '>' . $date . '</span>';

                // right icon
                if( !empty($icon) && !empty($settings['icon']['position']) && $settings['icon']['position'] == 'right' ){
                    $ret .= $icon;
                }

                $ret .= '</div>';
            }

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Current_Date');
    