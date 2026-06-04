<?php
    namespace Pixebuilder\Element;
    
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    class Paypal_Button extends Item{

        static function get_name(){
            return 'paypal-button';
        }

        static function item_class($settings){
            return 'pixe-type-button';
        }

        static function get_default(){
            return array(
                'icon' => array(
                    'icon' => array(
                        'type' => 'custom',
                        'value' => array(
                            'type' => 'svg',
                            'svg' => '<svg width="15" height="18" viewBox="0 0 15 18" ><path d="M4.19531 10.8594C4.04688 11.6016 3.56445 14.9043 3.37891 15.832C3.37891 15.9062 3.3418 15.9434 3.26758 15.9434H0.521484C0.224609 15.9434 0.0390625 15.6836 0.0761719 15.4238L2.22852 1.61914C2.30273 1.24805 2.59961 0.988281 2.9707 0.988281C8.64844 0.988281 9.09375 0.839844 10.541 1.43359C12.7676 2.28711 12.9902 4.36523 12.1738 6.62891C11.3945 8.92969 9.50195 9.93164 6.97852 9.96875C5.38281 10.0059 4.41797 9.70898 4.19531 10.8594ZM13.3242 5.51562C13.25 5.47852 13.2129 5.47852 13.2129 5.58984C13.1387 5.99805 13.0273 6.40625 12.8789 6.81445C11.3945 11.0449 7.27539 10.6738 5.27148 10.6738C5.04883 10.6738 4.90039 10.8223 4.86328 11.0449C4.04688 16.2402 3.86133 17.3164 3.86133 17.3164C3.82422 17.5762 4.00977 17.7988 4.26953 17.7988H6.60742C6.94141 17.7988 7.20117 17.5762 7.27539 17.2422C7.3125 17.0566 7.23828 17.4648 7.79492 13.8652C7.98047 13.0488 8.35156 13.123 8.9082 13.123C11.543 13.123 13.584 12.084 14.1777 8.9668C14.4375 7.66797 14.3633 6.33203 13.3242 5.51562Z" /></svg>'
                        )
                    )
                )
            );
        }

        static function get_title(){
            return esc_html__('Paypal Button', 'pixebuilder');
        }

        static function get_icon(){
            return 'paypal';
        }
        
        static function render_content($settings){

            // init variable
            $paypal = empty($settings['paypal'])? array(): $settings['paypal'];
            $currency = empty($paypal['currency'])? 'USD': $paypal['currency'];
            $action_url = '';
            if( empty($paypal['live']) ){
                $action_url = 'https://sandbox.paypal.com/cgi-bin/webscr';
            }else{
                $action_url = 'https://paypal.com/cgi-bin/webscr';
            }
            
            // prepare
            $icon = '';
            if( !empty($settings['icon']['icon']) ){
                $icon = pixe_get_icon($settings['icon']['icon']);
            }

            // print
            $ret  = '<form action="' . esc_attr($action_url) . '" method="post" target="_blank">';
            $ret .= '<input type="hidden" name="lc" value="US">';
            $ret .= '<input type="hidden" name="currency_code" value="' . esc_attr($currency) . '" />';

            if( !empty($paypal['account']) ){
                $ret .= '<input type="hidden" name="business" value="' . esc_attr($paypal['account']) . '" />';
            }
            if( !empty($paypal['name']) ){
                $ret .= '<input type="hidden" name="item_name" value="' . esc_attr($paypal['name']) . '" />';
            }
            if( !empty($paypal['sku']) ){
                $ret .= '<input type="hidden" name="item_number" value="' . esc_attr($paypal['sku']) . '" />';
            }

            // buy now button
            if( empty($paypal['payment-type']) ){
                $ret .= '<input type="hidden" name="cmd" value="_xclick">';
                if( !empty($paypal['price']) ){
                    $ret .= '<input type="hidden" name="amount" value="' . esc_attr($paypal['price']) . '">';
                }
                if( !empty($paypal['quantity']) ){
                    $ret .= '<input type="hidden" name="quantity" value="' . esc_attr($paypal['quantity']) . '">';
                }
                if( !empty($paypal['tax']) ){
                    $ret .= '<input type="hidden" name="tax_rate" value="' . esc_attr($paypal['tax']) . '">';
                }
                if( !empty($paypal['shipping-price']) ){
                    $ret .= '<input type="hidden" name="shipping" value="' . esc_attr($paypal['shipping-price']) . '">';
                }

            // donation
            }else if( $paypal['payment-type'] == 'donation' ){
                $ret .= '<input type="hidden" name="cmd" value="_donations">';
                if( empty($paypal['donation']) && !empty($paypal['amount']) ){
                    $ret .= '<input type="hidden" name="amount" value="' . esc_attr($paypal['amount']) . '">';
                }

            // subscription
            }else if( $paypal['payment-type'] == 'subscription' ){
                $billing_cycle = empty($paypal['billing-cycle'])? 'M': $paypal['billing-cycle'];
                $duration = empty($paypal['cycle-duration'])? '1': $paypal['cycle-duration'];
                $recurring = empty($paypal['renewal'])? '0': '1';

                $ret .= '<input type="hidden" name="cmd" value="_xclick-subscriptions">';
                if( !empty($paypal['price']) ){
                    $ret .= '<input type="hidden" name="a3" value="' . esc_attr($paypal['price']) . '">';
                }
                
                $ret .= '<input type="hidden" name="t3" value="' . esc_attr($billing_cycle) . '">'; // D W M Y
                $ret .= '<input type="hidden" name="p3" value="' . esc_attr($duration) . '">'; // Duration 
                $ret .= '<input type="hidden" name="src" value="' . esc_attr($recurring) . '">'; // 0 not recur 1 recur
                if( !empty($recurring) && !empty($paypal['cycles']) ){
                    $recurring_cycle = intval($paypal['cycles']);
                    if( $recurring_cycle > 1 ){
                        $ret .= '<input type="hidden" name="srt" value="' . esc_attr($paypal['cycles']) . '">'; // 2 - 52 recurring times
                    }
                }
            }


            if( !empty($settings['link']['link-to']) ){
                $link = '';
                if( $settings['link']['link-to'] == 'custom' ){
                    $link = empty($settings['link']['custom-url'])? '': $settings['link']['custom-url'];
                }else if( !empty($settings['link']['post-id']) ){
                    $link = get_the_ID($settings['link']['post-id']);
                }
                
                $ret .= '<input type="hidden" name="return" value="' . esc_attr($link) . '" />';
            }

            
            // button
            $ret .= '<button type="submit" class="pixe-button pixe-paypal-button" >';

            // left icon
            if( !empty($icon) && (empty($settings['icon']['position']) || $settings['icon']['position'] != 'right') ){
                $ret .= $icon;
            }

            // text
            $ret .= '<span>';
            $ret .= empty($settings['text'])? esc_html__('Paypal', 'pixebuilder'): $settings['text'];
            $ret .= '</span>';

            // right icon
            if( !empty($icon) && (!empty($settings['icon']['position']) && $settings['icon']['position'] == 'right') ){
                $ret .= $icon;
            }

            $ret .= '</button>';
            $ret .= '</form>';

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Paypal_Button');
