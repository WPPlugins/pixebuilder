<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // Simple contact form for the free plugin. PixeBuilder Pro registers its own
    // 'contact-form' element after this one and replaces it, with the same markup and
    // saved settings plus the Pro options (From / Cc / Bcc, HTML mail, reCAPTCHA,
    // apps, more field types).
    class Contact_Form_Free extends Item{

        static function is_pro(){
            return false;
        }

        static function get_name(){
            return 'contact-form';
        }

        static function get_default(){
            return array(
                'inputs' => array(
                    array('name' => 'name', 'label' => esc_html__('Name', 'pixebuilder'), 'width' => '1/2'),
                    array('name' => 'email', 'label' => esc_html__('Email', 'pixebuilder'), 'width' => '1/2', 'type' =>'email'),
                    array('name' => 'message', 'label' => esc_html__('Message', 'pixebuilder'), 'type' =>'textarea'),
                    array('name' => 'term-condition', 'label' => esc_html__('I have read and agree to the Terms and Conditions.', 'pixebuilder'), 'type' =>'acceptance'),
                ),
                'email-settings' => array(
                    /* translators: [name] is a form field shortcode, keep it as is */
                    'subject' => esc_html__('New message from [name]', 'pixebuilder'),
                    'reply-to' => '[email]'
                )
            );
        }

        static function get_title(){
            return esc_html__('Contact Form', 'pixebuilder');
        }

        static function get_icon(){
            return 'content';
        }

        static function save_contact_form_script_data($settings){
            $email_settings = empty($settings['email-settings']) || !is_array($settings['email-settings'])? array(): $settings['email-settings'];

            // only the free email options reach the submit handler
            $script_data = array(
                'id' => $settings['_id'],
                'email-settings' => array_intersect_key($email_settings, array_flip(array('subject', 'email-to', 'reply-to')))
            );

            $tkey = get_locale() . '-' . $settings['_id'];
            if( !empty($settings['location']['type']) && $settings['location']['type'] == 'post' ){
                if( !empty($settings['location']['id']) ){
                    $tkey = $settings['location']['id'] . '-' . $tkey;
                }
            }

            set_transient(self::get_script_data_key($tkey), $script_data, 43200);

            return $tkey;
        }

        // The browser sends the form key back, so only read transients from the plugin's own names.
        // A different prefix from Pro's, so a free submit can never use a Pro form's settings.
        static function get_script_data_key($tkey){
            return 'pixe_cff_' . md5($tkey);
        }

        static function get_contact_form_input($settings, $input, $index){
            $input_type = empty($input['type'])? 'text': $input['type'];

            $ret = '';
            $html = '';
            $extra_class = '';
            $display_label = empty($settings['input-style']['show-label'])? true: false;

            switch($input_type){
                case 'textarea':
                    $html  = '<textarea ';
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    if( !empty($input['placeholder']) ){
                        $html .= 'placeholder="' . esc_attr($input['placeholder']) . ((empty($input['asterisk']) || $display_label)? '': ' *') . '" ';
                    }
                    $html .= empty($input['required'])? '': 'required ';
                    $html .= '></textarea>';
                    break;
                case 'select':
                case 'select-multiple':
                    $html  = '<select ';
                    $html .= (!empty($input_type) && $input_type == 'select-multiple')? 'multiple ': '';
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    $html .= empty($input['required'])? '': 'required ';
                    $html .= '>';

                    if( $input_type == 'select' && !empty($input['placeholder']) ){
                        $html .= '<option value="" >' . esc_html($input['placeholder']) . ((empty($input['asterisk']) || $display_label)? '': ' *') . '</option>';
                    }

                    if( !empty($input['options']) ){
                        $lines = preg_split("/\r\n|\r|\n/", $input['options']);
                        if( sizeof($lines) == 1 && strpos($lines[0], 'custom:') === 0 ){
                            $custom_key = trim(str_replace('custom:', '', $lines[0]));
                            if( !empty($custom_key) ){
                                $lines = apply_filters('pixe_contact_form_custom_option/' . $custom_key, array());
                            }
                        }

                        foreach( $lines as $line ){
                            if( empty($line) ) continue;

                            $data = explode('||', $line);
                            if( sizeof($data) == 2 ){
                                $html .= '<option value="' . esc_attr(trim($data[0])) . '" >' . esc_html(trim($data[1])) . '</option>';
                            }else{
                                $html .= '<option>' . esc_html(trim($line)) . '</option>';
                            }
                        }
                    }
                    $html .= '</select>';
                    break;
                case 'acceptance':
                    $display_label = false;
                    $html  = '<label class="pixe-input-choice" >';
                    $html .= '<input type="checkbox" ';
                    $html .= pixe_get_data_atts(array(
                        'typo-preset' => empty($settings['typo']['choice']['preset'])? '': $settings['typo']['choice']['preset']
                    ));
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    $html .= empty($input['value'])? 'value="1" ': 'value="' . esc_attr($input['value']) . '" ';
                    $html .= ' >';
                    $html .= empty($input['label'])? '': wp_kses_post($input['label']);
                    $html .= '</label>';
                    break;
                case 'date':
                case 'time':
                    $html  = '<input type="' . esc_attr($input_type) . '" ';
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    $html .= ' ></input>';
                    break;
                case 'hidden':
                    $display_label = false;
                    $extra_class .= ' pixe-hidden';
                    $html  = '<input type="hidden" ';
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    $html .= empty($input['value'])? '': 'value="' . esc_attr($input['value']) . '" ';
                    $html .= ' />';
                    break;
                case 'checkbox':
                case 'radio':
                    $typo_slug = 'choice';
                    if( !empty($input['checkbox-style']) && $input['checkbox-style'] == 'pill' ){
                        $typo_slug = 'pill';
                        $extra_class .= ' pixe-style-pill';
                    }
                    $html .= '<div class="pixe-contact-input-group" >';
                    if( !empty($input['options']) ){
                        $lines = preg_split("/\r\n|\r|\n/", $input['options']);
                        foreach( $lines as $line ){
                            $html .= '<label class="pixe-input-choice" ' . pixe_get_data_atts(array(
                                'typo-preset' => empty($settings['typo'][$typo_slug]['preset'])? '': $settings['typo'][$typo_slug]['preset']
                            )) . ' >';
                            $html .= '<input type="' . esc_attr($input_type) . '" ';
                            $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                            $html .= 'value="' . esc_attr(trim($line)) . '" ';
                            $html .= '/>';
                            $html .= '<span>' . esc_html(trim($line)) . '</span>';
                            $html .= '</label>';
                        }
                    }
                    $html .= '</div>';
                    break;

                default:
                    if( !in_array($input_type, array('text', 'email', 'number', 'tel', 'url', 'password'), true) ) return '';
                    $html  = '<input type="' . esc_attr($input_type) . '" ';
                    $html .= empty($input['name'])? '': 'name="' . esc_attr($input['name']) . '" ';
                    if( !empty($input['placeholder']) ){
                        $html .= 'placeholder="' . esc_attr($input['placeholder']) . ((empty($input['asterisk']) || $display_label)? '': ' *') . '" ';
                    }
                    $html .= ' />';
                    break;
            }

            if( !empty($html) ){
                $atts = array(
                    'index' => $index,
                    'type' => $input_type,
                    'required' => empty($input['required'])? '': '1'
                );

                $asterisk = empty($input['asterisk'])? '': '<span class="pixe-asterisk">*</span>';
                $ret  = '<div class="pixe-contact-input' . esc_attr($extra_class) . '" ' . pixe_get_data_atts($atts) . ' >';
                if( !empty($input['label']) && $display_label ){
                    $ret .= '<label ' . pixe_get_data_atts(array(
                        'typo-preset' => empty($settings['typo']['label']['preset'])? '': $settings['typo']['label']['preset']
                    )) . ' >' . esc_html($input['label']) . $asterisk . '</label>';
                }
                $ret .= $html;
                $ret .= '</div>';
            }

            return $ret;
        }

        static function render_content($settings){

            $form_atts = array(
                'typo-preset' => empty($settings['typo']['input']['preset'])? '': $settings['typo']['input']['preset'],
                'tkey' => self::save_contact_form_script_data($settings),
                'nonce' => wp_create_nonce('pixe-contact-form-nonce'),
                'message-preset' => empty($settings['typo']['message']['preset'])? '': $settings['typo']['message']['preset']
            );

            $ret = '<form class="pixe-contact-form" novalidate ' . pixe_get_data_atts($form_atts) . ' >';

            // form fields
            if( !empty($settings['inputs']) ){
                $index = 0;
                foreach($settings['inputs'] as $input){
                    $index = intval($index);
                    $ret .= self::get_contact_form_input($settings, $input, $index);

                    $index++;
                }
            }

            // Spam trap: hidden from people and screen readers, bots that fill every field get dropped.
            $ret .= '<div class="pixe-contact-hp" aria-hidden="true" >';
            $ret .= '<input type="text" name="pixe_hp_url" value="" tabindex="-1" autocomplete="off" />';
            $ret .= '</div>';

            // icon
            $button_data = empty($settings['button-style'])? array(): $settings['button-style'];
            $icon_data = pixe_get_button_icon(
                empty($button_data['icon'])? array(): $button_data['icon'],
                empty($button_data['button-preset'])? '': $button_data['button-preset']
            );
            $button_icon = empty($icon_data['icon'])? '': pixe_get_icon($icon_data['icon']);

            // button atts
            $button_atts = array(
                'typo-preset' => empty($settings['typo']['button']['preset'])? '': $settings['typo']['button']['preset'],
                'button-preset' => empty($button_data['button-preset'])? '': $button_data['button-preset']
            );

            $button_text = esc_html__('Submit', 'pixebuilder');
            if( !empty($button_data['text']) ){
                if( $button_data['text'] == 'none' ){
                    $button_text = '';
                }else if( $button_data['text'] == 'custom' && !empty($button_data['title']) ){
                    $button_text = esc_html($button_data['title']);
                }
            }

            if( get_the_ID() ){
                $ret .= '<div class="pixe-contact-input pixe-hidden" >';
                $ret .= '<input type="hidden" name="post_id" value="' . esc_attr(get_the_ID()) . '" />';
                $ret .= '</div>';
            }

            $ret .= '<div class="pixe-submit-wrap" >';
            $ret .= '<button class="pixe-button" type="submit" ' . pixe_get_data_atts($button_atts);
            $ret .= empty($button_data['aria-label'])? '': ' aria-label="' . esc_attr($button_data['aria-label']) . '"';
            $ret .= ' >';
            $ret .= (!empty($button_icon) && (empty($icon_data['position']) || $icon_data['position'] != 'right'))? $button_icon: '';
            $ret .= $button_text;
            $ret .= (!empty($button_icon) && (!empty($icon_data['position']) && $icon_data['position'] == 'right'))? $button_icon: '';
            $ret .= '</button>';
            $ret .= '</div>';

            $ret .= '</form>';

            return $ret;
        }

    }

    \Pixe_Builder::register_element('Pixebuilder\Element\Contact_Form_Free');

    // register style
    function contact_form_free_style(){
?>
.pixe-contact-form{ display: flex; flex-wrap: wrap; margin-right: -15px; }
.pixe-contact-form label{ display: block; width: 100%; margin-bottom: 5px; }
.pixe-contact-form .pixe-contact-input{ position: relative; padding-right: 15px; margin-bottom: 15px; width: 100%; }
.pixe-contact-form .pixe-submit-wrap{ position: relative; width: 100%; padding-right: 15px; }
.pixe-contact-form .pixe-submit-wrap button.pixe-loading{ opacity: 0.5; }
.pixe-contact-form .pixe-asterisk{ margin: 0px 5px; color: #ee2222; }
.pixe-contact-form .pixe-error-message{ margin-top: 5px; }
.pixe-contact-form .pixe-contact-hp{ position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.pixe-contact-form  button{ display: flex; align-items: center; justify-content: center; gap: 10px; }
.pixe-contact-input select{ height: 45px; width: 100%; padding: 5px 12px; outline: none; }
.pixe-contact-input select[multiple]{ height: 120px; outline: none; }
.pixe-contact-input select[multiple] option{ padding: 3px 16px; }
.pixe-contact-input label.pixe-input-choice{ margin-bottom: 0; }
.pixe-item-contact-form .pixe-error-message{ width: 100%; font-size: 14px; margin-top: 15px; color: #e13434; order: 90; }
.pixe-item-contact-form .pixe-success-message{ width: 100%; font-size: 14px; margin-top: 15px; color: #477EB2; order: 90; }
.pixe-item-contact-form .pixe-contact-input select{ padding: 0px 12px; }
.pixe-item-contact-form .pixe-contact-input select[multiple]{ padding: 10px 0; }
.pixe-contact-input select,
.pixe-contact-input input[type="date"],
.pixe-contact-input input[type="time"]{ -webkit-appearance: none; appearance: none; background-color: #fff; min-width: 0; max-width: 100%; border-radius: 0; }
.pixe-contact-input input[type="date"]::-webkit-date-and-time-value,
.pixe-contact-input input[type="time"]::-webkit-date-and-time-value{ text-align: left; min-height: 1.5em; }
.pixe-contact-input.pixe-style-pill input{ display: none; }
.pixe-contact-input.pixe-style-pill label{ font-size: 14.2px; }
.pixe-contact-input.pixe-style-pill span{ display: block; padding: 10px 24px; border-width: 1px; border-style: solid;
    border-radius: 25px; transition: color 150ms, background 150ms, border 150ms; cursor: pointer;
    -webkit-user-select: none; -ms-user-select: none; user-select: none; }
.pixe-contact-input.pixe-style-pill input:checked + span{ background: #000; border-color: #000; color: #fff; }
.pixe-contact-input.pixe-style-pill .pixe-contact-input-group{ display: flex; gap: 10px; flex-wrap: wrap; }
.pixe-contact-input.pixe-style-pill .pixe-contact-input-group label{ width: auto; }

<?php
    }
    \Pixe_Dependency::get()->register_style('contact-form', 'Pixebuilder\Element\contact_form_free_style');

    // register script
    function contact_form_free_script(){
?>
window.pixeContactMessage = <?php echo wp_json_encode(array(
    'success' => esc_html__('Success! Your message was sent. We\'ll be in touch soon.', 'pixebuilder'),
    'wrong' => esc_html__('The format of this field is incorrect.', 'pixebuilder'),
    'blank' => esc_html__('This field cannot be left blank.', 'pixebuilder'),
    'acceptance' => esc_html__('Please accept the terms and conditions.', 'pixebuilder'),
    'error' => esc_html__('Unable to send your message due to a server issue. Please try again later.', 'pixebuilder'),
)); ?>;
Pixe.ready(function(){
document.querySelectorAll('.pixe-item-contact-form').forEach(function(item){
    if( Pixe.initSelectBox ){ item.querySelectorAll('select').forEach(Pixe.initSelectBox); }
    item.addEventListener('submit', async function(e){
        e.preventDefault(); e.stopPropagation();
        var button = item.querySelector('button[type="submit"]');
        if( button.classList.contains('pixe-loading') ) return;
        button.classList.add('pixe-loading');
        var form = item.querySelector('form');
        var data = new FormData();
        var firstError;
        item.querySelectorAll('.pixe-contact-input').forEach(function(input){ input.classList.remove('pixe-error'); });
        item.querySelectorAll('.pixe-error-message, .pixe-success-message').forEach(function(message){ message.remove(); });
        function error(input, type){
            var message = document.createElement('div'); message.className = 'pixe-error-message';
            message.textContent = pixeContactMessage[type]; input.classList.add('pixe-error'); input.append(message);
            if( !firstError ){ firstError = input; }
        }
        item.querySelectorAll('.pixe-contact-input').forEach(function(wrap){
            var type = wrap.getAttribute('data-type'), required = wrap.getAttribute('data-required');
            var input = wrap.querySelector('input, select, textarea');
            if( !input ) return;
            var name = input.name, value = input.value;
            if( type === 'checkbox' ){
                value = Array.from(wrap.querySelectorAll('input:checked')).map(function(node){ return node.value; });
                if( required && !value.length ){ error(wrap, 'blank'); }
            }else if( type === 'radio' ){
                var checked = wrap.querySelector('input:checked'); value = checked? checked.value: '';
                if( required && !value ){ error(wrap, 'blank'); }
            }else if( type === 'select-multiple' ){
                value = Array.from(input.selectedOptions).map(function(option){ return option.value; });
                if( required && !value.length ){ error(wrap, 'blank'); }
            }else if( type === 'acceptance' ){
                value = input.checked? input.value: '';
                if( required && !value ){ error(wrap, 'acceptance'); }
            }else if( required && !value ){ error(wrap, 'blank'); }
            else if( type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ){ error(wrap, 'wrong'); }
            if( name && value && (!Array.isArray(value) || value.length) ){ data.append(name, value); }
        });
        if( firstError ){
            button.classList.remove('pixe-loading');
            var top = firstError.getBoundingClientRect().top + window.scrollY - window.innerHeight / 5;
            if( window.scrollY > top ){ window.scrollTo({top: top}); }
            return;
        }
        var trap = item.querySelector('.pixe-contact-hp input');
        if( trap && trap.value ){ data.append(trap.name, trap.value); }
        data.append('form-object', JSON.stringify({security: form.getAttribute('data-nonce'), tkey: form.getAttribute('data-tkey')}));
        data.append('action', 'pixe_submit_contact_form_free');
        function message(success, text){
            var node = document.createElement('div'); node.className = success? 'pixe-success-message': 'pixe-error-message';
            node.setAttribute('data-typo-preset', item.getAttribute('data-message-preset') || '');
            node.textContent = new DOMParser().parseFromString(String(text), 'text/html').documentElement.textContent; item.append(node);
        }
        try{
            var result = await Pixe.ajax({url: pixeData.ajaxUrl, type: 'POST', data: data, dataType: 'json'});
            var success = result.status === 'success';
            message(success, success? pixeContactMessage.success: result.message || pixeContactMessage.error);
            if( success ){
                item.querySelectorAll('input, select, textarea').forEach(function(input){
                    if( input.matches('[type="checkbox"], [type="radio"]') ){ input.checked = false; }
                    else if( input.type !== 'hidden' ){
                        if( input.tagName === 'SELECT' && input.multiple ){ Array.from(input.options).forEach(function(option){ option.selected = false; }); }else{ input.value = ''; }
                        input.dispatchEvent(new Event('change', {bubbles: true}));
                    }
                });
            }
        }catch(error){ message(false, pixeContactMessage.error); console.error(error); }
        finally{ button.classList.remove('pixe-loading'); }
    });
});
});
<?php
    }
    \Pixe_Dependency::get()->register_script('contact-form', 'Pixebuilder\Element\contact_form_free_script');
    \Pixe_Dependency::get()->register_connected_script(array('contact-form' => array('ajax')));

    // register ajax request (Pro uses its own action, 'pixe_submit_contact_form'), only while this form is the one in use
    add_action('init', 'Pixebuilder\Element\contact_form_free_init');
    function contact_form_free_init(){
        if( \Pixe_Builder::get_element('contact-form') !== 'Pixebuilder\Element\Contact_Form_Free' ) return;

        add_action('wp_ajax_pixe_submit_contact_form_free', 'Pixebuilder\Element\contact_form_free_submit');
        add_action('wp_ajax_nopriv_pixe_submit_contact_form_free', 'Pixebuilder\Element\contact_form_free_submit');
    }
    function contact_form_free_submit(){

        $post = stripslashes_deep($_POST);
        $form_object = empty($post['form-object']) || !is_string($post['form-object'])? array(): json_decode($post['form-object'], true);

        // check nonce
        if( empty($form_object['security']) || !is_string($form_object['security']) || !wp_verify_nonce($form_object['security'], 'pixe-contact-form-nonce') ){
            wp_send_json(array('status' => 'failed', 'message' => pixe_get_error_message('nonce')));
        }

        // Anonymous endpoint: bound submissions per IP; the filter can change or disable (0) the limit.
        $rate_limit = intval(apply_filters('pixe_contact_form_rate_limit', 10));
        if( $rate_limit > 0 ){
            $rate_key = 'pixe_cf_rate_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
            $attempts = intval(get_transient($rate_key));
            if( $attempts >= $rate_limit ){
                wp_send_json(array('status' => 'failed', 'message' => esc_html__('Too many submissions. Please try again later.', 'pixebuilder')));
            }
            set_transient($rate_key, $attempts + 1, 10 * MINUTE_IN_SECONDS);
        }

        $form_settings = empty($form_object['tkey']) || !is_string($form_object['tkey'])? false: get_transient(Contact_Form_Free::get_script_data_key($form_object['tkey']));
        if( !is_array($form_settings) || empty($form_settings['id']) ){
            wp_send_json(array('status' => 'failed', 'message' => esc_html__('This form has expired. Please reload the page and try again.', 'pixebuilder')));
        }

        // a filled spam trap looks like a normal success to the bot, but nothing is sent
        if( !empty($post['pixe_hp_url']) ){
            wp_send_json(array('status' => 'success'));
        }

        $data = pixe_deep_sanitize_textarea_field($post);
        unset($data['action'], $data['form-object'], $data['pixe_hp_url']);

        // attach necessary info to data
        $data['system:random'] = str_pad(wp_rand(0, 99999), 5, '0', STR_PAD_LEFT);
        if( is_user_logged_in() ){
            $current_user = wp_get_current_user();
            $data['wp:user_email'] = $current_user->user_email;
        }

        // sending email
        $email_settings = empty($form_settings['email-settings']) || !is_array($form_settings['email-settings'])? array(): $form_settings['email-settings'];
        $status = contact_form_free_send_email($email_settings, $data);

        // do custom action
        do_action('pixe_contact_form_submit', $data, $form_settings);

        if( is_wp_error($status) ){
            wp_send_json(array('status' => 'failed', 'message' => $status->get_error_message()));
        }

        wp_send_json(array('status' => 'success'));
    }

    function contact_form_free_replace_shortcode($content, $data){
        if( !empty($data) ){
            foreach($data as $slug => $value){
                $text = is_array($value)? implode(', ', $value): $value;
                $content = str_replace('[' . $slug . ']', $text, $content);
            }
        }
        return $content;
    }

    // Header text is one line, so a value cannot add its own headers.
    function contact_form_free_header_text($text){
        return is_string($text)? trim(preg_replace('/[\r\n\t]+/', ' ', $text)): '';
    }

    // Keep valid addresses only (a "Name <email>" entry keeps the email); field tokens are not addresses.
    function contact_form_free_address_list($list, $limit = 0){
        $emails = array();
        foreach( explode(',', contact_form_free_header_text($list)) as $email ){
            if( preg_match('/<([^<>]*)>/', $email, $match) ) $email = $match[1];
            $email = trim($email);
            if( is_email($email) && !in_array($email, $emails, true) ) $emails[] = $email;
            if( $limit && count($emails) >= $limit ) break;
        }
        return implode(', ', $emails);
    }

    // Plain-text mail to the saved recipients. From, Cc, Bcc, custom body and HTML mail are Pro options.
    function contact_form_free_send_email($settings, $data){

        // the recipient comes from the saved settings only, never from a field; the site admin by default
        $recipient = contact_form_free_address_list(empty($settings['email-to'])? get_option('admin_email'): $settings['email-to']);
        if( empty($recipient) ) return new \WP_Error('missing-recipient', esc_html__('The form email recipient is not configured.', 'pixebuilder'));

        // Reply-To may use a field such as [email], but only as one valid address.
        $headers = array();
        if( !empty($settings['reply-to']) ){
            $reply_to = contact_form_free_address_list(contact_form_free_replace_shortcode($settings['reply-to'], $data), 1);
            if( !empty($reply_to) ) $headers[] = 'Reply-To: ' . $reply_to;
        }

        // title
        if( empty($settings['subject']) ){
            $subject = esc_html__('Email From', 'pixebuilder') . ' ' . get_bloginfo('name');
        }else{
            $subject = contact_form_free_header_text(contact_form_free_replace_shortcode($settings['subject'], $data));
        }
        $subject = preg_replace('/\[[a-zA-Z0-9-_:]+\]/', '', $subject);

        // body
        $content_data = array();
        foreach($data as $slug => $value){
            $content_data[] = $slug . ': ' . (is_array($value)? implode(',', $value): $value);
        }

        $body  = esc_html__('Form Data', 'pixebuilder') . "\n";
        $body .= implode("\n", $content_data) . "\n\n";
        $body .= esc_html__('Meta Data', 'pixebuilder') . "\n";
        $body .= esc_html__('Date:', 'pixebuilder') . ' ' . current_time('Y-m-d') . "\n";
        $body .= esc_html__('Time:', 'pixebuilder') . ' ' . current_time('H:i:s') . "\n";
        $body .= esc_html__('Page URL:', 'pixebuilder') . ' ' . (empty($_SERVER['HTTP_REFERER'])? 'N/A': sanitize_text_field(wp_unslash($_SERVER['HTTP_REFERER']))) . "\n";
        $body .= esc_html__('User Agent:', 'pixebuilder') . ' ' . (empty($_SERVER['HTTP_USER_AGENT'])? 'N/A': sanitize_text_field(wp_unslash($_SERVER['HTTP_USER_AGENT']))) . "\n";
        $body .= esc_html__('Remote IP:', 'pixebuilder') . ' ' . (empty($_SERVER['REMOTE_ADDR'])? 'N/A': sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])));

        if( wp_mail($recipient, $subject, $body, $headers) ){
            return true;
        }

        return new \WP_Error('send-failed', esc_html__('Unable to send your message due to a server issue. Please try again later.', 'pixebuilder'));
    }
