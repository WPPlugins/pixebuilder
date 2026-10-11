<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    class Hamburger_Button extends Item{

        static function get_name(){
            return 'hamburger-button';
        }

        static function item_class($settings){
            return 'pixe-type-button';
        }

        static function get_title(){
            return esc_html__('Hamburger Button', 'pixebuilder');
        }

        static function get_icon(){
            return 'menu';
        }
        
        static function render_content($settings){

            $settings['link'] = empty($settings['link'])? array(): $settings['link'];

            $line_count = empty($settings['button']['line-count'])? 3: intval($settings['button']['line-count']);
            if( is_nan($line_count) || $line_count < 1 || $line_count > 6 ){
                $line_count = 3;
            } 

            // print item
            $class = 'pixe-hamburger-button';
            if( empty($settings['button']['hover-animation']) ){
                $class .= ' pixe-hover-slide';
            }
            if( empty($settings['button']['x-morph']) ){
                $class .= ' pixe-active-morph';
            }

            $ret  = pixe_get_link_tag($settings['link'], array(
                'class' => $class,
                'default-link-to' => 'custom',
                'always-show' => true
            ));
            for( $i = 0; $i < $line_count; $i++ ){
                $ret .= '<span></span>';
            }
            $ret .= '</a>';

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Hamburger_Button');

    // register timeline style
    function hamburger_button_style(){
?>
.pixe-item-hamburger-button .pixe-hamburger-button{ position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; width: 40px;
    background: none; border: none; cursor: pointer; padding: 0; }
.pixe-item-hamburger-button .pixe-hamburger-button span{ display: block; height: 4px; width: 100%; background-color: #333; border-radius: 2px; 
    transition: background 300ms, opacity 300ms, transform 400ms; }
.pixe-hamburger-button.pixe-hover-slide.pixe-hover{ overflow: hidden; }
.pixe-hamburger-button.pixe-hover-slide.pixe-hover span.pixe-hover{ animation: pixeHamburgerSlideOutIn 300ms forwards; }
@keyframes pixeHamburgerSlideOutIn{ 0% { transform: translateX(0); } 50% { transform: translateX(100%); } 50.01% { transform: translateX(-100%); } 100% { transform: translateX(0); } }
<?php
    }
    \Pixe_Dependency::get()->register_style('hamburger-button', 'Pixebuilder\Element\hamburger_button_style');

    function hamburger_button_script(){
?>
Pixe.ready(function(){
        document.querySelectorAll('.pixe-hamburger-button').forEach(function(button){
            // a tap fires touchstart and then a compatibility click, act on the touch and drop that click
            var touchTime = 0;

            // Hover animation.
            if( button.classList.contains('pixe-hover-slide') ){
                button.addEventListener('mouseenter', function(){
                    if( (touchTime && Date.now() - touchTime < 1000) || button.classList.contains('pixe-active') || button.classList.contains('pixe-hover') ) return;
                    var delay = 0;
                    button.classList.add('pixe-hover');
                    Array.from(button.children).forEach(function(line){
                        setTimeout(function(){ line.classList.add('pixe-hover'); }, delay);
                        delay += 150;
                    });
                    setTimeout(function(){
                        button.classList.remove('pixe-hover');
                        Array.from(button.children).forEach(function(line){ line.classList.remove('pixe-hover'); });
                    }, delay + 300);
                });
            }

            // Restore the lines when the popup closes.
            function returnButton(){
                Array.from(button.children).forEach(function(line){
                    if( line.matches('span') ){
                        line.style.transform = '';
                        line.style.opacity = '';
                    }
                });
                setTimeout(function(){ button.classList.remove('pixe-active'); }, 400);
                document.body.removeEventListener('pixeclosepopup', returnButton);
            }

            function activate(e){
                if( e.type === 'touchstart' ){
                    touchTime = Date.now();
                }else if( touchTime && Date.now() - touchTime < 1000 ){
                    touchTime = 0;
                    e.preventDefault();
                    return;
                }else{
                    touchTime = 0;
                }

                if( !button.classList.contains('pixe-active') ){
                    button.classList.remove('pixe-hover');
                    button.classList.add('pixe-active');
                    var lines = Array.from(button.children);
                    lines.forEach(function(line){ line.classList.remove('pixe-hover'); });
                    var buttonRect = button.getBoundingClientRect();
                    // Measure all lines before transforming any of them.
                    var positions = lines.map(function(line){
                        var rect = line.getBoundingClientRect();
                        return buttonRect.top + buttonRect.height / 2 - rect.top - rect.height / 2;
                    });
                    lines.forEach(function(line, index){
                        var transform = 'translateY(' + positions[index] + 'px)';
                        if( index === 0 ){
                            transform += ' rotate(135deg)';
                        }else if( index === lines.length - 1 ){
                            transform += ' rotate(-135deg)';
                        }else{
                            line.style.opacity = '0';
                        }
                        line.style.transform = transform;
                    });
                }
                document.body.addEventListener('pixeclosepopup', returnButton);
            }

            if( button.classList.contains('pixe-active-morph') ){
                button.addEventListener('click', activate);
                button.addEventListener('touchstart', activate, {passive: true});
                button.addEventListener('touchend', function(){
                    if( touchTime ){ touchTime = Date.now(); }
                }, {passive: true});
            }
        });
});
<?php
    }
    \Pixe_Dependency::get()->register_script('hamburger-button', 'Pixebuilder\Element\hamburger_button_script');