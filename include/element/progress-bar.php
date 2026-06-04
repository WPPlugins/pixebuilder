<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    class Progress_Bar extends Item{

        static function get_name(){
            return 'progress-bar';
        }

        static function get_default(){
            return array( 
                'progress' => array(
                    'text' => esc_html__('Progress Title', 'pixebuilder')
                )
            );
        }

        static function get_title(){
            return esc_html__('Progress Bar', 'pixebuilder');
        }

        static function get_icon(){
            return 'progress-bar';
        }
        
        static function render_content($settings){

            $progress = empty($settings['progress'])? '': $settings['progress'];
            $percent = empty($progress['percent'])? '75': floatval($progress['percent']);
            $type = empty($progress['type'])? 'outer': $progress['type'];

            $title  = '<div class="pixe-title" >';
            if( !empty($progress['text']) ){
                $title .= '<span class="pixe-head" ' . pixe_get_data_atts(array(
                    'typo-preset' => empty($settings['typo']['title']['preset'])? '': $settings['typo']['title']['preset']
                )) . ' >' . $progress['text'] . '</span>';
            }
            if( empty($progress['display-percent']) ){
                $title .= '<span class="pixe-tail" ' . pixe_get_data_atts(array(
                    'typo-preset' => empty($settings['typo']['percent']['preset'])? '': $settings['typo']['percent']['preset']
                )) . ' >' . $percent . '%</span>';
            }
            $title .= '</div>';

            $ret  = '<div class="pixe-progress-bar pixe-type-' . esc_attr($type) . '" >';
            $ret .= $title;
            $ret .= '<div class="pixe-track" >';
            $ret .= '<div class="pixe-percent" >';
            $ret .= '</div>';
            $ret .= '</div>';
            $ret .= '</div>';

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Progress_Bar');

    function progress_bar_style(){
?>
.pixe-progress-bar{ position: relative; }
.pixe-progress-bar .pixe-title{ position: relative; font-size: 17px; font-weight: 500; display: flex; justify-content: space-between; align-items: center; z-index: 1; }
.pixe-progress-bar .pixe-tail{ margin-left: auto; }
.pixe-progress-bar .pixe-track{ width: 100%; height: 8px; background: #e7e7e7; }
.pixe-progress-bar .pixe-percent{ height: 100%; width: 0; background: var(--pixe--color--primary); transition: width 800ms cubic-bezier(0.02, 0.58, 0.07, 0.99); }
.pixe-progress-bar.pixe-active .pixe-percent{ width: 75%; }
.pixe-progress-bar.pixe-type-outer .pixe-title{ margin-bottom: 5px; }
.pixe-progress-bar.pixe-type-inner .pixe-title{ width: 75%; font-size: 14px; font-weight: 500; padding: 5px 12px; color: #fff; }
.pixe-progress-bar.pixe-type-inner .pixe-track{ position: absolute; height: 100%; top: 0; left: 0; }
<?php
    }
    \Pixe_Dependency::get()->register_style('progress-bar', 'Pixebuilder\Element\progress_bar_style');

    function progress_bar_script(){
?>
$(document).ready(function(){
    $('.pixe-progress-bar').each(function(){
        var progressBar = $(this);
        progressBar.data('trigger-location', {
            d: 1
        });
        progressBar.pixeTriggerLocation({
            onSuccess: function(){
                progressBar.addClass('pixe-active');
            }
        })
    });
});
<?php
    }
    \Pixe_Dependency::get()->register_script('progress-bar', 'Pixebuilder\Element\progress_bar_script');