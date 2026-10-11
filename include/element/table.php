<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Table extends Item{

        static function get_name(){
            return 'table';
        }

        static function get_default(){
            return array(
                'padding' => array( 'bottom' => '40px' )
            );
        }

        static function get_title(){
            return esc_html__('Table', 'pixebuilder');
        }

        static function get_icon(){
            return 'toc';
        }
        
        // small screen layout : '' (default), 'scroll' or 'switch'
        static function get_mobile_mode($settings){
            $layout = empty($settings['layout']) || !is_array($settings['layout'])? array(): $settings['layout'];
            $mode = empty($layout['mobile-mode'])? '': $layout['mobile-mode'];
            if( !in_array($mode, array('scroll', 'switch')) ) return '';

            // switch columns needs the header row for its labels and at least two value columns
            if( $mode == 'switch' ){
                $has_header = empty($layout['header']) || $layout['header'] !== 'no';
                $col = empty($settings['col'])? 0: absint($settings['col']);
                if( !$has_header || $col < 3 ){
                    $mode = 'scroll';
                }
            }

            return $mode;
        }

        static function item_class($settings){
            $mode = self::get_mobile_mode($settings);
            if( empty($mode) ) return '';

            $layout = $settings['layout'];
            $device = (!empty($layout['mobile-device']) && $layout['mobile-device'] == 'tablet')? 'tablet': 'mobile';

            $ret = 'pixe-table-' . $device . '-' . $mode;
            if( $mode == 'scroll' && !empty($layout['mobile-sticky']) && $layout['mobile-sticky'] == 'yes' ){
                $ret .= ' pixe-table-sticky';
            }
            return $ret;
        }

        static function render_content($settings){
            if( empty($settings['_tab']) || !is_array($settings['_tab']) ) return '';

            $tab = $settings['_tab'];
            $row = empty($settings['row'])? 0: absint($settings['row']);
            $col = empty($settings['col'])? 0: absint($settings['col']);
            $layout = empty($settings['layout']) || !is_array($settings['layout'])? array(): $settings['layout'];

            if( empty($col) ){
                $col = 1;
            }
            if( empty($row) ){
                $row = (int) ceil(count($tab) / $col);
            }
            if( empty($row) ) return '';

            $has_header = empty($layout['header']) || $layout['header'] !== 'no';
            $has_footer = empty($layout['footer']) || $layout['footer'] !== 'no';
            $is_switch = (self::get_mobile_mode($settings) == 'switch');
            $head_atts = array(
                'typo-preset' => empty($settings['head-typo']['preset'])? '': $settings['head-typo']['preset']
            );
            $body_atts = array(
                'typo-preset' => empty($settings['body-typo']['preset'])? '': $settings['body-typo']['preset']
            );
            $footer_atts = array(
                'typo-preset' => empty($settings['footer-typo']['preset'])? '': $settings['footer-typo']['preset']
            );

            $rows = array();
            $switch = '';
            for( $i = 0; $i < $row; $i++ ){
                $row_html = '<tr>';
                for( $j = 0; $j < $col; $j++ ){
                    $index = ($i * $col) + $j;
                    $cell = empty($tab[$index]) || !is_array($tab[$index])? array(): $tab[$index];
                    $content = empty($cell['content']) || !is_array($cell['content'])? array(): $cell['content'];
                    $content_html = empty($content)? '': pixe_get_builder_content($content);

                    // switch columns : the first value column is shown until another one is chosen
                    $row_html .= ($is_switch && $j == 1)? '<td class="pixe-col-active" >': '<td>';
                    $row_html .= $content_html;
                    $row_html .= '</td>';

                    // switch columns : header cells become the column selector
                    if( $is_switch && $i == 0 && $j > 0 ){
                        $label = trim(wp_strip_all_tags($content_html));
                        if( $label === '' ){
                            /* translators: %d: column number */
                            $label = sprintf(esc_html__('Column %d', 'pixebuilder'), $j);
                        }
                        $switch .= '<span ' . ($j == 1? 'class="pixe-active" ': '') . 'data-col="' . esc_attr($j) . '" role="button" tabindex="0" >';
                        $switch .= esc_html($label);
                        $switch .= '</span>';
                    }
                }
                $row_html .= '</tr>';
                $rows[] = $row_html;
            }

            $ret = '';
            if( !empty($switch) ){
                $ret .= '<div class="pixe-table-switch" >' . $switch . '</div>';
            }
            $is_scroll = (self::get_mobile_mode($settings) == 'scroll');
            if( $is_scroll ){
                $ret .= '<div class="pixe-table-scroll" >';
            }
            $ret .= '<table>';
            if( $has_header && !empty($rows) ){
                $ret .= '<thead ' . pixe_get_data_atts($head_atts) . '>' . array_shift($rows) . '</thead>';
            }
            if( $has_footer && !empty($rows) ){
                $footer = array_pop($rows);
            }else{
                $footer = '';
            }
            if( !empty($rows) ){
                $ret .= '<tbody ' . pixe_get_data_atts($body_atts) . '>' . implode('', $rows) . '</tbody>';
            }
            if( !empty($footer) ){
                $ret .= '<tfoot ' . pixe_get_data_atts($footer_atts) . '>' . $footer . '</tfoot>';
            }
            $ret .= '</table>';
            if( $is_scroll ){
                $ret .= '</div>';
            }

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Table');
    
    
    // register tab style
    // $area : '' for the front end, ' > .pixe-item-content' for the editor markup
    function table_device_style($device){
        $css = '';
        foreach( array('', ' > .pixe-item-content') as $area ){
            $scroll = '.pixe-item-table.pixe-table-' . $device . '-scroll' . $area . ' > .pixe-table-scroll';
            $sticky = '.pixe-item-table.pixe-table-' . $device . '-scroll.pixe-table-sticky' . $area . ' > .pixe-table-scroll';
            $switch = '.pixe-item-table.pixe-table-' . $device . '-switch' . $area;

            $css .= $scroll . '{ overflow-x: auto; -webkit-overflow-scrolling: touch; }';
            $css .= $scroll . ' > table{ min-width: 600px; }';
            $css .= $sticky . ' > table{ border-collapse: separate; border-spacing: 0; }';
            $css .= $sticky . ' > table > * > tr > :first-child{ position: sticky; left: 0; z-index: 2; }';
            $css .= ':where(' . $sticky . ' > table > * > tr > :first-child){ background-color: #fff; }';
            $css .= $switch . ' > .pixe-table-switch{ display: flex; }';
            $css .= $switch . ' > table > * > tr > :not(:first-child):not(.pixe-col-active),';
            $css .= $switch . ' > .pixe-table-scroll > table > * > tr > :not(:first-child):not(.pixe-col-active){ display: none; }';
        }

        pixe_device_css($device, 'media-tag', true);
        pixe_print_esc_css($css);
        echo '}';
    }
    // editor only : keep the row / column controls inside the scrolling area
    function table_editor_device_style($device){
        $scroll = '.pixe-item-table.pixe-table-' . $device . '-scroll > .pixe-item-content > .pixe-table-scroll';

        pixe_device_css($device, 'media-tag', true);
        pixe_print_esc_css($scroll . '{ padding: 24px 14px 0px 24px; margin: -24px -14px 0px -24px; }');
        echo '}';
    }
    function table_editor_style(){
        table_editor_device_style('tablet');
        table_editor_device_style('mobile');
    }
    add_action('pixe_print_editor_dependency_style/table', 'Pixebuilder\Element\table_editor_style');
    function table_style(){
?>
.pixe-item-table table{ position: relative; text-align: center; border-collapse: collapse; border-width: 1px; border-style: solid; }
.pixe-item-table table tr{ position: relative; }
.pixe-item-table table thead{ color: var(--pixe--color--heading); font-weight: 600; }
.pixe-item-table table th,
.pixe-item-table table td{ position: relative; vertical-align: middle; border-width: 1px; border-style: solid; border-top-width: 0; border-left-width: 0; }
.pixe-item-table table th:last-child,
.pixe-item-table table td:last-child{ border-right: 0; }
.pixe-item-table table tbody tr:last-child td{ border-bottom: 0; }
.pixe-item-table table tfoot th,
.pixe-item-table table tfoot td{ border-top-width: 1px; border-bottom-width: 0; }
.pixe-table-switch{ display: none; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
.pixe-table-switch [data-col]{ padding: 8px 16px; font-size: 14px; font-weight: 600; line-height: 1.4; cursor: pointer; color: var(--pixe--color--text);
    border: 1px solid var(--pixe--color--border); transition: color 300ms, background 300ms, border-color 300ms; }
.pixe-table-switch [data-col].pixe-active{ color: var(--pixe--color--button-text); background: var(--pixe--color--button-background);
    border-color: var(--pixe--color--button-background); }
<?php
        table_device_style('tablet');
        table_device_style('mobile');
    }
    \Pixe_Dependency::get()->register_style('table', 'Pixebuilder\Element\table_style');

    // register table script
    function table_core_script(){
?>
Pixe.initTable = function(item){
    Array.from(item.children).filter(function(child){ return child.matches('.pixe-table-switch'); }).forEach(function(controls){
        function activate(e){
            var button = e.target.closest('[data-col]');
            if( !button || !controls.contains(button) ) return;
            if( e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ' ) return;
            e.preventDefault();
            var col = parseInt(button.getAttribute('data-col'));
            Array.from(button.parentElement.children).forEach(function(sibling){ sibling.classList.toggle('pixe-active', sibling === button); });
            item.querySelectorAll(':scope > table, :scope > .pixe-table-scroll > table').forEach(function(table){
                Array.from(table.rows).forEach(function(row){
                    Array.from(row.cells).forEach(function(cell, index){ cell.classList.toggle('pixe-col-active', index === col); });
                });
            });
        }
        controls.addEventListener('click', activate);
        controls.addEventListener('keydown', activate);
    });
};
<?php
    }
    function table_script(){
?>
Pixe.ready(function(){
document.querySelectorAll('.pixe-item-table').forEach(Pixe.initTable);
});
<?php
    }
    \Pixe_Dependency::get()->register_core_script('table', 'Pixebuilder\Element\table_core_script');
    \Pixe_Dependency::get()->register_script('table', 'Pixebuilder\Element\table_script');
