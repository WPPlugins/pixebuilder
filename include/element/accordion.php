<?php

    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Accordion extends Item{

        static function get_name(){
            return 'accordion';
        }

        static function get_title(){
            return esc_html__('Accordion', 'pixebuilder');
        }

        static function get_icon(){
            return 'accordion';
        }

        static function item_data($atts, $settings){
            $atts['accordion'] = $settings['_id'];
            if( !empty($settings['tab-action']) ){
                $atts['action'] = $settings['tab-action'];
            }
            return $atts;
        }
        
        static function render_content($settings){
            $ret = '';

            if( !empty($settings['_tab']) ){
                $title_tag = !empty($settings['title-tag']) && in_array($settings['title-tag'], array('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span'), true)? $settings['title-tag']: 'span';
                $plus_icon = '';
                $minus_icon = '';
                if( !empty($settings['icon']['plus']) && $settings['icon']['plus'] != 'none' ){
                    $plus_icon = pixe_get_icon($settings['icon']['plus'], array('class' => 'pixe-plus'));
                }else{
                    $plus_icon = pixe_icon_preset('acc-plus', array('class' => 'pixe-plus'));
                }
                if( !empty($settings['icon']['minus']) && $settings['icon']['minus'] != 'none' ){
                    $minus_icon = pixe_get_icon($settings['icon']['minus'], array('class' => 'pixe-minus'));
                }else{
                    $minus_icon = pixe_icon_preset('acc-minus', array('class' => 'pixe-minus'));
                }

                $title_atts = array();
                $side_text_atts = array();
                if( !empty($settings['title-typo']['preset']) ){
                    $title_atts['typo-preset'] = $settings['title-typo']['preset'];
                }
                if( !empty($settings['typo']['title']['preset']) ){
                    $title_atts['typo-preset'] = $settings['typo']['title']['preset'];
                }
                if( !empty($settings['typo']['side-text']['preset']) ){
                    $side_text_atts['typo-preset'] = $settings['typo']['side-text']['preset'];
                }
                
                $type = 'accordion';
                if( !empty($settings['tab-action']) ){
                    if( $settings['tab-action'] == 'toggle-hover' || $settings['tab-action'] == 'toggle-click' ){
                        $type = 'toggle';
                    }
                }
                
                foreach( $settings['_tab'] as $index => $tab ){

                    // active class
                    $active_class = '';
                    if( $type == 'accordion' && $index == 0 ){
                        $active_class = ' pixe-active';
                    }else if( $type == 'toggle' && !empty($tab['data']['toggle']['open']) ){
                        $active_class = ' pixe-active';
                    }

                    // side text
                    $side_text = '';
                    if( !empty($tab['data']['toggle']['side-text']) ){
                        $side_text = '<div class="pixe-accordion-side-text" ' . pixe_get_data_atts($side_text_atts) . ' >' . esc_html($tab['data']['toggle']['side-text']) . '</div>';
                    }
                    
                    $ret .= '<div class="pixe-accordion' . esc_attr($active_class) . '" >';
                    $ret .= '<div class="pixe-accordion-title" ' . pixe_get_data_atts($title_atts) . ' >';
                    $ret .= $plus_icon . $minus_icon;
                    if( !empty($side_text) ){
                        $ret .= '<span class="pixe-text-wrap" >';
                    }
                    if( !empty($side_text) && empty($tab['data']['toggle']['side-text-position']) ){
                        $ret .= $side_text;
                    }
                    $ret .= '<' . $title_tag . ' class="pixe-text" > ' . $tab['title'] . '</' . $title_tag . '>';
                    if( !empty($side_text) && !empty($tab['data']['toggle']['side-text-position']) ){
                        $ret .= $side_text;
                    }
                    if( !empty($side_text) ){
                        $ret .= '</span>';
                    }
                    $ret .= '</div>';
                    $ret .= '<div class="pixe-accordion-content" >';
                    if( !empty($tab['content']) ){
                        $ret .= pixe_get_builder_content($tab['content']);
                    }
                    $ret .= '</div>';
                    $ret .= '</div>';
                }
            }

            return $ret;
        }
    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Accordion');

    // register tab style
    function accordion_style(){
?>
.pixe-accordion-title{ position: relative; display: flex; align-items: center; gap: 10px; width: 100%; padding: 12px 0px; font-weight: 500; cursor: pointer;
    background-position: center; background-size: cover; transition: color 300ms, background 300ms; }
.pixe-accordion-title .pixe-icon{ align-items: center; justify-content: center; flex-shrink: 0; color: var(--pixe--color--primary); fill: var(--pixe--color--primary); }
.pixe-accordion-title .pixe-minus{ display: none; }
.pixe-accordion-title .pixe-plus{ display: flex; }
.pixe-accordion-title .pixe-text-wrap{ display: flex; align-items: center; gap: 5px; }
.pixe-accordion-title .pixe-text{ margin: 0; color: var(--pixe--color--heading); }
.pixe-accordion-content{ display: none; flex-wrap: wrap; background-position: center; background-size: cover; transition: background 300ms; }
.pixe-accordion.pixe-active > .pixe-accordion-title .pixe-plus{ display: none; }
.pixe-accordion.pixe-active > .pixe-accordion-title .pixe-minus{ display: flex; }
.pixe-accordion.pixe-active > .pixe-accordion-content{ display: flex; }
<?php
    }
    \Pixe_Dependency::get()->register_style('accordion', 'Pixebuilder\Element\accordion_style');

    // register tab script
    function accordion_core_script(){
?>
Pixe.initAccordion = function(item, refreshAction = false){
    var action = item.getAttribute('data-action');
    var event = action === 'hover' || action === 'toggle-hover'? 'mouseover': 'click';
    var animations = new Map();

    function setOpen(accordion, open){
        var panel = Array.from(accordion.children).find(function(child){ return child.matches('.pixe-accordion-content'); });
        if( !panel ) return;
        // slide first, it reads the current display before the active class changes it
        animations.set(panel, open? Pixe.slideDown(panel, 300, 'flex'): Pixe.slideUp(panel));
        accordion.classList.toggle('pixe-active', open);
    }

    function activate(e){
        if( !(e.target instanceof Element) ) return;
        var title = e.target.closest('.pixe-accordion-title');
        if( !title || title.parentElement.parentElement !== item ) return;
        if( event === 'mouseover' && e.relatedTarget instanceof Node && title.contains(e.relatedTarget) ) return;
        if( e.target.closest('[data-tab-type]') ) return;
        var accordion = title.parentElement;
        if( !accordion.matches('.pixe-accordion') ) return;
        setOpen(accordion, !accordion.classList.contains('pixe-active'));
        if( refreshAction ){ action = item.getAttribute('data-action'); }
        if( !action || action === 'hover' ){
            Array.from(item.children).forEach(function(sibling){
                if( sibling !== accordion && sibling.matches('.pixe-accordion.pixe-active') ){ setOpen(sibling, false); }
            });
        }
    }
    function cleanup(){
        item.removeEventListener(event, activate);
        Array.from(animations.values()).forEach(function(finish){ finish(); });
    }
    item.addEventListener(event, activate);
    return cleanup;
};
<?php
    }
    function accordion_script(){
?>
Pixe.ready(function(){ document.querySelectorAll('.pixe-item-accordion').forEach(function(element){ Pixe.initAccordion(element); }); });
<?php
    }
    \Pixe_Dependency::get()->register_core_script('accordion', 'Pixebuilder\Element\accordion_core_script');
    \Pixe_Dependency::get()->register_script('accordion', 'Pixebuilder\Element\accordion_script');
