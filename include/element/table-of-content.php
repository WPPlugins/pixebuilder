<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Table_Of_Contents extends Item{

        static function get_name(){
            return 'table-of-contents';
        }

        static function get_title(){
            return esc_html__('Table Of Contents', 'pixebuilder');
        }

        static function get_icon(){
            return 'toc';
        }
        
        static function render_content($settings){

            $atts = array(
                'tag' => empty($settings['content-layout']['style'])? '': $settings['content-layout']['style'],
                'sublevel' => empty($settings['content-layout']['collapse'])? '': '0',
                'hierarchy' => empty($settings['content-layout']['hierarchy'])? '': '0',
                'selector' => empty($settings['content-layout']['tags'])? '': implode(',', $settings['content-layout']['tags']),
                'includes' => empty($settings['content-layout']['included-class'])? '': $settings['content-layout']['included-class'],
                'excludes' => empty($settings['content-layout']['excluded-class'])? '': $settings['content-layout']['excluded-class'],
            );
            $icon = '';
            $extra_class = '';

            // title layout
            if( empty($settings['title-layout']['toggle']) ){
                $extra_class .= ' pixe-toggle';

                if( empty($settings['title-layout']['initial']) ){
                    $extra_class .= ' pixe-active';
                }

                // icon
                if( empty($settings['title-icon']['icon']) ){
                    $icon = pixe_icon_preset('down');
                }else if( $settings['title-icon']['icon'] != 'none' ){
                    $icon = pixe_get_icon($settings['title-icon']['icon']);
                    $extra_class .= ' pixe-custom-icon';
                }
            }else{
                $extra_class .= ' pixe-active';
            }

            // typo
            $title = empty($settings['title-layout']['title'])? esc_html__('Table Of Contents', 'pixebuilder'): $settings['title-layout']['title'];
            $head_atts = array(
                'typo-preset' => empty($settings['title-typo']['preset'])? '': $settings['title-typo']['preset']
            );
            $content_atts = array(
                'typo-preset' => empty($settings['content-typo']['preset'])? '': $settings['content-typo']['preset']
            );
        
            $ret  = '<div class="pixe-table-of-contents ' . esc_attr(trim($extra_class)) . '" ';
            $ret .= pixe_get_data_atts($atts);
            $ret .= ' >';
            $ret .= '<div class="pixe-head" ' . pixe_get_data_atts($head_atts) . ' >' . $title . $icon . '</div>';
            $ret .= '<div class="pixe-content" ' . pixe_get_data_atts($content_atts) . ' ></div>';
            $ret .= '</div>';
            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Table_Of_Contents');
   
    // register tab script
    function table_of_contents_style(){
?>
.pixe-table-of-contents{ font-size: 17px;  }
.pixe-table-of-contents .pixe-head{ display: flex; align-items: center; justify-content: space-between; position: relative; font-weight: 500; padding: 20px 22px; 
    color: #313131; background: #ececec; transition: color 300ms, background 300ms, border 300ms, shadow 300ms; }
.pixe-table-of-contents .pixe-content{ display: none; position: relative; padding: 22px 22px; background: #fafafa; }
.pixe-table-of-contents .pixe-content.pixe-list-style-none ul{ margin-left: 0; list-style: none; }
.pixe-table-of-contents .pixe-content.pixe-list-style-none ul ul{ margin-left: 20px; }
.pixe-table-of-contents.pixe-active .pixe-content{ display: block; }
.pixe-table-of-contents.pixe-toggle .pixe-head{ cursor: pointer; color: var(--pixe--color--heading); }
.pixe-table-of-contents ul{ margin-bottom: 0; }
.pixe-table-of-contents ol{ counter-reset: item; margin-left: 0; margin-bottom: 0; }
.pixe-table-of-contents ol ol{ margin-left: 20px; }
.pixe-table-of-contents ol li{ display: block }
.pixe-table-of-contents ol li:before{ content: counters(item, ".") ". "; counter-increment: item }
.pixe-table-of-contents li{ margin-bottom: 5px; }
.pixe-table-of-contents li ul,
.pixe-table-of-contents li ol{ margin-top: 5px; }
<?php
    }
    \Pixe_Dependency::get()->register_style('table-of-contents', 'Pixebuilder\Element\table_of_contents_style');

    // register tab script
    function table_of_contents_core_script(){
?>
Pixe.initTableOfContents = function(container, editor = false){
    function getLevel(tagName){
        tagName = tagName.toLowerCase();
        if( tagName === 'div' ) return 7;
        if( tagName === 'span' ) return 8;
        return parseInt(tagName.substring(1));
    }

    container.querySelectorAll('.pixe-table-of-contents').forEach(function(toc){
        var head = toc.querySelector('.pixe-head');
        var content = toc.querySelector('.pixe-content');

        if( toc.classList.contains('pixe-toggle') ){
            head.addEventListener('click', function(e){
                if( e.target.closest('.pixe-tab-settings') ) return;
                var open = !toc.classList.contains('pixe-active');
                // Capture the current display before the active class changes it.
                if( open ){
                    Pixe.slideDown(content, 500);
                }else{
                    Pixe.slideUp(content, 500);
                }
                toc.classList.toggle('pixe-active', open);
            });
        }

        var area = toc.closest('.pixe-editor');
        var selector = toc.dataset.selector;
        var items = area? Array.from(area.querySelectorAll('.pixe-item-title')): [];
        items = items.filter(function(item){
            return !selector || Array.from(item.querySelectorAll('.pixe-inline')).some(function(header){
                return header.matches(selector);
            });
        });
        if( editor && !items.length ){
            items = [3, 3, 4, 4, 4, 3, 3].map(function(level){
                var item = document.createElement('div');
                var header = document.createElement('h' + level);
                header.className = 'pixe-inline';
                header.textContent = 'Heading Text';
                item.append(header);
                return item;
            });
        }
        if( !items.length ){
            toc.remove();
            return;
        }

        var listTag = toc.dataset.tag || 'ol';
        content.classList.toggle('pixe-list-style-none', listTag === 'none');
        if( listTag === 'none' ){ listTag = 'ul'; }
        var hierarchy = toc.dataset.hierarchy !== '0';
        var currentLevel = -1;
        var topList = document.createElement(listTag);
        var stack = [{ list: topList, level: 0 }];
        content.replaceChildren(topList);

        var targetTag = '';
        if( toc.dataset.sublevel === '0' ){
            var lowestLevel = 99;
            items.forEach(function(item){
                var header = item.querySelector('.pixe-inline');
                if( header && getLevel(header.tagName) < lowestLevel ){
                    lowestLevel = getLevel(header.tagName);
                    targetTag = header.tagName;
                }
            });
        }

        items.forEach(function(item){
            var headers = Array.from(item.querySelectorAll(targetTag + '.pixe-inline'));
            if( !headers.length ) return;
            var level = getLevel(headers[0].tagName);
            if( currentLevel === -1 ){ currentLevel = level; }
            var listItem = document.createElement('li');
            listItem.dataset.level = level;
            var link = document.createElement('a');
            link.href = '#';
            link.textContent = headers.map(function(header){ return header.textContent; }).join('').trim();
            listItem.append(link);
            link.addEventListener('click', function(e){
                e.preventDefault();
                e.stopPropagation();
                window.scrollTo({ top: item.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
            });

            if( hierarchy && level > currentLevel ){
                var nestedList = document.createElement(listTag);
                var parentList = stack[stack.length - 1].list;
                (parentList.lastElementChild || parentList).append(nestedList);
                stack.push({ list: nestedList, level: level });
            }else{
                while( stack.length > 1 && level < stack[stack.length - 1].level ){
                    stack.pop();
                }
            }
            stack[stack.length - 1].list.append(listItem);
            currentLevel = level;
        });
    });
};
<?php
    }
    function table_of_contents_script(){
?>
Pixe.ready(function(){
        document.querySelectorAll('.pixe-item-table-of-contents').forEach(function(element){
            Pixe.initTableOfContents(element);
        });
});
<?php
    }
    \Pixe_Dependency::get()->register_core_script('table-of-contents', 'Pixebuilder\Element\table_of_contents_core_script');
    \Pixe_Dependency::get()->register_script('table-of-contents', 'Pixebuilder\Element\table_of_contents_script');