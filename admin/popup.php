<?php
    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;
    
    // add popup to enqueue at footer
    function pixe_add_popup($popup_id){
        global $pixe_popup;
        if( empty($pixe_popup) ){
            $pixe_popup = array($popup_id);
        }else if( !in_array($popup_id, $pixe_popup) ){
            $pixe_popup[] = $popup_id;
        }
    }

    // Popup rules that depend on the current visitor must be evaluated in the
    // browser. Page caches store this data safely, but must not store the
    // result of evaluating it for the visitor that warmed the cache.
    function pixe_get_popup_data($popup_id, $template_settings){
        $data = array(
            'popup-id' => $popup_id
        );

        if( !empty($template_settings['trigger']) ){
            $trigger = $template_settings['trigger'];

            if( !empty($trigger['advance']) ){
                $client_rules = array();
                foreach( $trigger['advance'] as $rule ){
                    if( empty($rule[0]) || $rule[0] == 'hide-for' ) continue;
                    $client_rules[] = $rule;
                }

                if( !empty($client_rules) ){
                    $trigger['advance'] = $client_rules;
                }else{
                    unset($trigger['advance']);
                }
            }
            $data['trigger'] = $trigger;
        }

        $data['pixe-cookie-path'] = defined('COOKIEPATH') && COOKIEPATH ? COOKIEPATH : '/';
        if( defined('COOKIE_DOMAIN') && COOKIE_DOMAIN ){
            $data['pixe-cookie-domain'] = COOKIE_DOMAIN;
        }
        if( !empty($template_settings['popup']['page-scroll']) ){
            $data['scroll'] = 1;
        }
        if( empty($template_settings['popup']['overlay-close']) ){
            $data['overlay-close'] = 1;
        }
        if( !empty($template_settings['close']['delay-time']) ){
            $data['close-delay'] = $template_settings['close']['delay-time'];
        }

        return $data;
    }

    // Server-side popup rules. Only rules based on the logged-in user remain
    // here: all other advanced rules are evaluated per visitor in JavaScript.
    function pixe_check_popup_rules($popup_id, $template_settings){
        if( empty($template_settings['trigger']['advance']) ) return true;

        $display = true;
        $rules = $template_settings['trigger']['advance'];

        foreach( $rules as $rule ){
            if( empty($rule[0]) ) continue;

            switch($rule[0]){
                case 'hide-for':
                    $role = empty($rule[1])? '': $rule[1];
                    if( is_user_logged_in() && $role ){
                        $user = wp_get_current_user();
                        if( in_array($role, $user->roles) ){
                            $display &= false;
                        }
                    }
                    break;

            }
        }

        return $display;
    }

    // enqueue popup
    function pixe_print_popup_close($template_settings){
        if( empty($template_settings['close']['enable']) ){
            // a div ( not <button> ) so theme / editor button styles never restyle the close icon
            echo '<div class="pixe-close-popup" role="button" tabindex="0" aria-label="' . esc_attr__('Close', 'pixebuilder') . '" >';
            if( !empty($template_settings['close']['icon']) ){
                pixe_get_icon($template_settings['close']['icon'], array(), true);
            }else{
                pixe_icon_preset('close', array(), true);
            }
            echo '</div>';
        }
    }
    function pixe_get_popup(){
        global $pixe_popup;

        if( !empty($pixe_popup) ){
            foreach( $pixe_popup as $popup_id ){
                $template = pixe_get_template($popup_id, 'popup');
                $template_content = empty($template->content)? '': json_decode($template->content, true);
                $template_settings = empty($template->settings)? '': json_decode($template->settings, true);

                $rules = pixe_check_popup_rules($popup_id, $template_settings);
                if( !$rules ) continue; 

                if( !empty($template_content) ){
                    
                    $close_position = empty($template_settings['close']['position'])? 'inside': $template_settings['close']['position'];

                    // translate content
                    pixe_translate_multilingual_strings('popup', $popup_id, $template_content);

                    // print
                    pixe_print_div_open(array(
                        'class' => 'pixe-popup-lb pixe-popup-wrap',
                        'data-atts' => pixe_get_popup_data($popup_id, $template_settings)
                    ));
                    if( $close_position == 'outside' ) pixe_print_popup_close($template_settings);
                    
                    echo '<div class="pixe-popup-bg" ></div>';
                    echo '<div class="pixe-popup-container" >';
                    echo '<div class="pixe-editor pixe-box-sizing" >';
                    if( $close_position == 'inside' ) pixe_print_popup_close($template_settings);
                    pixe_get_builder_content($template_content, false, true);
                    echo '</div>'; // pixe editor
                    echo '</div>'; // popup container
                    echo '</div>'; // pixe-popup-lb
                }
            }
        }
    }

    // popup script
    function pixe_popup_script(){
?>
Pixe.ready(function(){
    var popupLb = Array.from(document.body.children).filter(function(node){ return node.matches('.pixe-popup-lb'); });

    function showPopupCloseButton(popup){
        var closeButton = popup.querySelectorAll('.pixe-close-popup');
        var delay = parseInt(popup.getAttribute('data-close-delay')) || 0;

        closeButton.forEach(function(button){ button.style.visibility = 'hidden'; });
        setTimeout(function(){
            closeButton.forEach(function(button){ button.style.visibility = ''; });
        }, delay);
    }

    function getPopupCookie(name){
        var cookies = document.cookie ? document.cookie.split(';') : [];

        for( var i = 0; i < cookies.length; i++ ){
            var cookie = cookies[i].replace(/^\s+/, '');
            var separator = cookie.indexOf('=');
            var cookieName = separator < 0 ? cookie : cookie.substring(0, separator);

            try{
                cookieName = decodeURIComponent(cookieName);
            }catch(e){}

            if( cookieName == name ){
                var value = separator < 0 ? '' : cookie.substring(separator + 1);
                try{
                    return decodeURIComponent(value);
                }catch(e){
                    return value;
                }
            }
        }

        return null;
    }

    function getPopupLocalDate(value){
        if( !value ) return null;

        var date = new Date(value + 'T00:00:00');
        return isNaN(date.getTime()) ? null : Math.floor(date.getTime() / 1000);
    }

    function getPopupToday(){
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        return Math.floor(today.getTime() / 1000);
    }

    function setPopupLastVisitCookie(popup, popupId, today){
        var expires = new Date((today + 31536000) * 1000);
        var cookie = 'pixe-last-visit-' + popupId + '=' + today + '; expires=' + expires.toUTCString();
        var path = popup.getAttribute('data-pixe-cookie-path') || '/';
        var domain = popup.getAttribute('data-pixe-cookie-domain');

        cookie += '; path=' + path;
        if( domain ) cookie += '; domain=' + domain;
        document.cookie = cookie;
    }

    function matchesPopupAdvancedRules(popup, popupId, rules){
        var display = true;
        var ua = navigator.userAgent || '';
        var today = getPopupToday();

        Object.values(rules).forEach(function(rule){
            if( !rule || !rule[0] ) return;

            switch(rule[0]){
                case 'arriving-from':
                    var pattern = rule[1] || '';
                    var status = rule[2] || 'show';
                    var match = false;

                    if( !document.referrer ){
                        match = !pattern;
                    }else if( pattern ){
                        try{
                            match = new RegExp(pattern).test(document.referrer);
                        }catch(e){}
                    }

                    if( (match && status == 'hide') || (!match && status == 'show') ) display = false;
                    break;

                case 'os':
                    var osStatus = rule[1] || 'is';
                    var os = rule[2] || '';
                    var osMatch = (os == 'android' && /android/i.test(ua)) ||
                        (os == 'ios' && /iphone|ipad|ipod/i.test(ua)) ||
                        (os == 'macos' && /macintosh|mac os x/i.test(ua)) ||
                        (os == 'window' && /windows/i.test(ua));

                    if( os && ((osMatch && osStatus == 'not') || (!osMatch && osStatus == 'is')) ) display = false;
                    break;

                case 'browser':
                    var browserStatus = rule[1] || 'is';
                    var browser = rule[2] || '';
                    var browserMatch = (browser == 'brave' && /brave/i.test(ua)) ||
                        (browser == 'edge' && /edg/i.test(ua)) ||
                        (browser == 'chrome' && /chrome/i.test(ua)) ||
                        (browser == 'firefox' && /firefox/i.test(ua)) ||
                        (browser == 'safari' && /safari/i.test(ua) && !/chrome/i.test(ua));

                    if( browser && ((browserMatch && browserStatus == 'not') || (!browserMatch && browserStatus == 'is')) ) display = false;
                    break;

                case 'last-visit':
                    var lastVisit = parseInt(getPopupCookie('pixe-last-visit-' + popupId), 10);
                    var visitStatus = rule[1] || '';
                    var visitDate = getPopupLocalDate(rule[2]);

                    if( !isNaN(lastVisit) && visitDate !== null &&
                        !((visitStatus == 'match' && visitDate == lastVisit) ||
                        (visitStatus == 'before' && lastVisit < visitDate) ||
                        (visitStatus == 'after' && lastVisit > visitDate)) ){
                        display = false;
                    }

                    setPopupLastVisitCookie(popup, popupId, today);
                    break;

                case 'current-date':
                    var dateStatus = rule[1] || '';
                    var targetDate = getPopupLocalDate(rule[2]);

                    if( targetDate !== null && !((dateStatus == 'match' && targetDate == today) ||
                        (dateStatus == 'before' && today < targetDate) ||
                        (dateStatus == 'after' && today > targetDate)) ){
                        display = false;
                    }
                    break;

                case 'cookie':
                    var cookieValue = getPopupCookie(rule[1] || '');
                    var compare = rule[2] || '';
                    var expected = rule[3] || '';
                    cookieValue = cookieValue === null ? '' : cookieValue;
                    var isMatch = cookieValue == expected;
                    var isContain = cookieValue.indexOf(expected) !== -1;

                    if( (compare == 'match' && !isMatch) ||
                        (compare == 'contain' && !isContain) ||
                        (compare == 'not-match' && isMatch) ||
                        (compare == 'not-contain' && isContain) ){
                        display = false;
                    }
                    break;
            }
        });

        return display;
    }

    function canOpenPopup(popup){
        return popup.pixeAdvanceMatch !== false;
    }

    // display popup, returns false when the popup is already open
    function displayPopup(popup){
        if( popup.pixePopupOpen ) return false;
        popup.pixePopupOpen = true;

        showPopupCloseButton(popup);
        if( popup.style.display !== 'flex' ){
            popup.style.display = 'flex';
            popup.style.opacity = '0';
        }
        Pixe.animate(popup, {opacity: 1}, 200);

        if( !popup.getAttribute('data-scroll') ){
            document.body.style.overflow = 'hidden';
        }
        return true;
    }

    popupLb.forEach(function(popup){
        var popupId = popup.getAttribute('data-popup-id');
        var trigger = {};
        try{
            trigger = JSON.parse(popup.getAttribute('data-trigger') || '{}') || {};
        }catch(e){
            console.error(e);
        }
        var advanceRules = trigger.advance || [];
        popup.pixeAdvanceMatch = matchesPopupAdvancedRules(popup, popupId, advanceRules);

        // show time hide day variables
        var sthd = false;
        var shownCount, lastShown;
        var shownCountKey = 'pixe-sthd-count' + popupId;
        var lastShownKey = 'pixe-sthd-last' + popupId;
        var currentTime = Date.now();

        function openTriggerPopup(popup, trigger){

            if( !canOpenPopup(popup) ) return;

            // do not display on specific device
            if( trigger && trigger['ignore-devices'] && trigger['ignore-devices'].indexOf(pixeDisplay) >= 0 ){
                return;
            }

            // display popup
            if( !displayPopup(popup) ) return;

            // increase show time hide day
            if( sthd ){
                shownCount++;
                localStorage.setItem(shownCountKey, shownCount);
                localStorage.setItem(lastShownKey, currentTime);
            }
        }
        
        // show time hide day
        if( trigger['show-time-hide-day'] ){
            sthd = true;

            var showTime = trigger['show-time-hide-day'][0]? parseInt(trigger['show-time-hide-day'][0]): 1;
            var hideDay = trigger['show-time-hide-day'][1]? parseInt(trigger['show-time-hide-day'][1]): 0;
                hideDay = hideDay * 24 * 60 * 60 * 1000;

            shownCount = parseInt(localStorage.getItem(shownCountKey) || '0');
            lastShown = parseInt(localStorage.getItem(lastShownKey) || '0');

            if( shownCount >= showTime ){
                if( currentTime - lastShown >= hideDay ){
                    shownCount = 0;
                    localStorage.setItem(shownCountKey, shownCount);
                    localStorage.setItem(lastShownKey, currentTime);
                }else{
                    return;
                }
            }
        }

        // on page load
        if( trigger['on-page-load'] ){
            var delay = parseFloat(trigger['on-page-load'][0]) * 1000 || 0;
            setTimeout(function(){
                openTriggerPopup(popup, trigger);
            }, delay);
        }

        // on scroll
        if( trigger['on-scroll'] ){
            var lastScroll = window.scrollY;

            function scrollTrigger(){
                var scrollTop = window.scrollY;
                var docHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);

                var triggerDirection = trigger['on-scroll'][0]? trigger['on-scroll'][0]: 'down';
                var triggerPoint = trigger['on-scroll'][1]? parseFloat(trigger['on-scroll'][1]): 0;

                var scrollDirection = lastScroll <= scrollTop? 'down': 'up'; 
                var scrollPercent = (scrollTop + (window.innerHeight / 2)) * 100 / docHeight;

                if( triggerDirection == scrollDirection && scrollPercent >= triggerPoint ){
                    openTriggerPopup(popup, trigger);
                    window.removeEventListener('scroll', scrollTrigger);
                }

                lastScroll = scrollTop;
            }
            window.addEventListener('scroll', scrollTrigger);
        }

        // on scroll to
        if( trigger['on-scroll-to'] && trigger['on-scroll-to'][0] ){
            var targetItem = document.getElementById(trigger['on-scroll-to'][0]);
            if( targetItem ){
                function scrollToTrigger(){
                    if( window.innerHeight > targetItem.getBoundingClientRect().top ){
                        openTriggerPopup(popup, trigger);
                        window.removeEventListener('scroll', scrollToTrigger);
                    }
                }
                window.addEventListener('scroll', scrollToTrigger);
            }
        }

        // on click
        if( trigger['on-click'] ){
            var clickAmount = trigger['on-click'][0]? parseInt(trigger['on-click'][0]): 1;
            var clickCount = 0;
            function clickTrigger(){
                clickCount++;
                if( clickCount >= clickAmount ){
                    openTriggerPopup(popup, trigger);
                    document.body.removeEventListener('click', clickTrigger);
                }
            }
            document.body.addEventListener('click', clickTrigger);
        }

        // inactivity
        if( trigger['after-inactivity'] && trigger['after-inactivity'][0] ){
            var duration = parseFloat(trigger['after-inactivity'][0]) * 1000;

            if( duration ){
                var inactivityTimeout;

                function inactivityPopup(){
                    clearTimeout(inactivityTimeout);
                    inactivityTimeout = setTimeout(function(){
                        openTriggerPopup(popup, trigger);
                    }, duration);
                }
                ['mousemove', 'keydown', 'scroll', 'click'].forEach(function(event){ document.addEventListener(event, inactivityPopup); });
                inactivityPopup();
            }
        }

        // page views
        if( trigger['after-page-view'] && trigger['after-page-view'][0] ){
            var pageViewAmount = parseInt(trigger['after-page-view'][0]);

            if( pageViewAmount > 0 ){
                var pageViews = parseInt(localStorage.getItem('pixe-page-views') || '0') + 1;
                localStorage.setItem('pixe-page-views', pageViews);
                if( pageViews > pageViewAmount ){
                    openTriggerPopup(popup, trigger);
                }
            }
        }

        // session amount
        if( trigger['after-session'] && trigger['after-session'][0] ){
            var sessionAmount = parseInt(trigger['after-session'][0]);
            
            if( sessionAmount > 0 ){
                if( !sessionStorage.getItem('pixe-session-count') ){
                    sessionStorage.setItem('pixe-session-count', 'true');

                    var sessions = parseInt(localStorage.getItem('pixe-session-count') || '0') + 1;
                    localStorage.setItem('pixe-session-count', sessions);
                    if( sessions > sessionAmount ){
                        openTriggerPopup(popup, trigger);
                    }
                }
            }
        }

        if( trigger['on-exit-intent'] ){
            document.body.addEventListener('mouseleave', function(){ openTriggerPopup(popup, trigger); }, {once: true});
        }
        
    });
    
    // display popup
    function openPopup(popup){
        if( !popup || !canOpenPopup(popup) ) return;

        displayPopup(popup);
    }
    
    function closePopup(popup){
        popup.pixePopupOpen = false;
        Pixe.animate(popup, {opacity: 0}, 200, function(){ popup.style.display = 'none'; });

        // keep the scroll lock while another popup is still open
        var locked = popupLb.some(function(node){ return node.pixePopupOpen && !node.getAttribute('data-scroll'); });
        if( !locked ){
            document.body.style.overflow = '';
        }
        document.body.dispatchEvent(new CustomEvent('pixeclosepopup', {bubbles: true, detail: {popup: popup}}));
    }

    // a tap fires touchstart and then a compatibility click, act on the touch and drop that click
    var touchTime = 0;
    function handle(e){
        if( !(e.target instanceof Element) ) return;
        var button = e.target.closest('.pixe-popup-button, .pixe-close-popup, .pixe-popup-bg');
        if( !button ) return;
        var popup = button.closest('.pixe-popup-lb');
        if( button.matches('.pixe-popup-button') ){
            popup = popupLb.find(function(node){ return node.getAttribute('data-popup-id') === button.getAttribute('data-popup-id'); });
        }else if( !popup ){
            return;
        }

        if( e.type === 'touchstart' ){
            touchTime = Date.now();
        }else if( touchTime && Date.now() - touchTime < 1000 ){
            touchTime = 0;
            e.preventDefault(); e.stopPropagation();
            return;
        }else{
            touchTime = 0;
        }

        if( button.matches('.pixe-popup-button') ){
            // the popup may be hidden by a rule or missing, never follow the "#" link
            if( popup ){ openPopup(popup); }
        }else{
            if( button.matches('.pixe-popup-bg') && !popup.getAttribute('data-overlay-close') ) return;
            closePopup(popup);
        }
        if( e.type === 'click' ){ e.preventDefault(); }
        e.stopPropagation();
    }
    document.addEventListener('click', handle);
    document.addEventListener('touchstart', handle, {passive: true});
    document.addEventListener('touchend', function(){
        if( touchTime ){ touchTime = Date.now(); }
    }, {passive: true});

    // escape closes the top-most open popup that can be closed ( close button or overlay close )
    document.addEventListener('keydown', function(e){
        // enter / space on the focused close control
        if( (e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.matches('.pixe-close-popup') ){
            var closeTarget = e.target.closest('.pixe-popup-lb');
            if( closeTarget ){
                e.preventDefault();
                closePopup(closeTarget);
            }
            return;
        }
        if( e.key !== 'Escape' && e.key !== 'Esc' ) return;
        var open = popupLb.filter(function(node){ return node.pixePopupOpen; });
        var popup = open[open.length - 1];
        if( !popup ) return;
        if( !popup.querySelector('.pixe-close-popup') && !popup.getAttribute('data-overlay-close') ) return;
        closePopup(popup);
    });

    // close the popup when an anchor link inside it is clicked
    document.addEventListener('click', function(e){
        if( !(e.target instanceof Element) ) return;
        var link = e.target.closest('.pixe-popup-lb a[href*="#"]:not(.pixe-popup-button):not(.pixe-close-popup)');
        if( link ){ closePopup(link.closest('.pixe-popup-lb')); }
    });

});
<?php
    }
    Pixe_Dependency::get()->register_script('popup', 'pixe_popup_script');
