/*
*   First-run checklist inside the builder
*   - ticks "add a section from Blocks", "edit text or an image" ( reported by the editor iframe )
*     and "check mobile" ( device switch ), nothing leaves the site
*   - next-step bar at the bottom of the canvas
*   - toast when the checklist is complete after publishing
*/
(function(){
    "use strict";

    if( typeof(pixeOnboarding) == 'undefined' || !pixeOnboarding.state ) return;

    var state = pixeOnboarding.state;
    var i18n = pixeOnboarding.i18n;
    var marked = {};
    var bar, toast;
    var collapsed = false;
    var closed = false;
    var lastNext, nudgeTimer;

    function post(data, onDone, onFail){
        var body = new URLSearchParams();
        body.append('action', 'pixe_onboarding');
        body.append('security', pixeOnboarding.nonce);
        body.append('context', 'builder');
        for( var key in data ){
            body.append(key, data[key]);
        }

        fetch(pixeOnboarding.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            body: body
        }).then(function(response){
            return response.json();
        }).then(function(response){
            if( response && response.success ){
                update(response.data);
                if( onDone ){ onDone(response.data); }
            }else if( onFail ){
                onFail();
            }
        }).catch(function(){
            if( onFail ){ onFail(); }
        });
    }

    function mark(step){
        if( marked[step] ) return;
        if( step == 'block' && state.steps && state.steps.block ) return;
        if( step == 'edit' && state.edited ) return;
        if( step == 'mobile' && state.mobile ) return;

        marked[step] = true;
        post({ task: 'mark', step: step }, null, function(){
            marked[step] = false; // let the next attempt send it again
        });
    }

    function update(newState){
        var wasActive = (state.status == 'active');
        state = newState;

        if( wasActive && state.status == 'complete' ){
            removeBar();
            if( !state.hidden ){ showToast(); }
        }else{
            renderBar();
        }
    }

    function el(tag, className, text){
        var elem = document.createElement(tag);
        if( className ){ elem.className = className; }
        if( text ){ elem.textContent = text; }
        return elem;
    }

    function icon(type, color){
        var icons = {
            arrow: '<svg width="14" height="13" viewBox="0 0 14 13" fill="none" aria-hidden="true"><path d="M0.666016 6.49984H12.3327M7.33268 0.666504L13.166 6.49984L7.33268 12.3332" stroke="' + color + '" stroke-width="1.33333" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            chevron: '<svg class="pixe-icon-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1L5 5L9 1" stroke="' + color + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            close: '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M0.583984 0.583496L10.584 10.5835M10.584 0.583496L0.583984 10.5835" stroke="' + color + '" stroke-width="1.3" stroke-linecap="round"/></svg>',
            check: '<svg width="20" height="16" viewBox="0 0 9 7" fill="none" aria-hidden="true"><path d="M7.9056 0.572754L2.86393 5.61442L0.572266 3.32275" stroke="' + color + '" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            logo: '<svg width="12" height="17" viewBox="0 0 17 25" fill="none" aria-hidden="true"><path d="M4.841 0C7.2602 0 7.2602 0 7.2602 0V7.22356L2.11873 7.22364L0.00195312 7.22356C0.00195312 7.22356 0.00195312 7.22356 0.00195312 4.81571C0.00195312 3.47694e-07 4.17976 0 4.841 0Z" fill="#B2DF20"/><path d="M0 9.625H7.25458C7.25458 9.625 7.26066 16.8389 7.26066 21.6546C7.26066 24.0625 5.42579 24.0625 4.84147 24.0625C0.56381 24.0625 0.00241737 24.0625 0.00241737 24.0625L0 9.625Z" fill="#1F1BA5"/><path d="M9.67578 0C9.67578 0 12.0986 0 14.5166 0C16.9339 0 16.9339 1.31119 16.9339 2.40632C16.9339 7.21882 16.9339 10.7418 16.9339 14.4376C16.9339 16.886 15.3049 16.8553 14.5148 16.8553C12.095 16.8553 9.67578 16.8553 9.67578 16.8553V0Z" fill="#1F1BA5"/></svg>'
        };
        return icons[type];
    }

    function getContainer(){
        return document.querySelector('.pixe-builder-iframe-container') || document.body;
    }

    // the step the user is on and what to do next
    function getNext(){
        var next = state.next;
        if( next == 'edit' ){
            next = state.edited? 'mobile': 'edit';
        }
        return next;
    }

    function nextAction(next){
        var $ = window.jQuery;
        if( !$ ) return;

        if( next == 'block' && $.pixeBlockSettings ){
            $.pixeBlockSettings.init();
        }else if( next == 'mobile' && $.pixeBuilder ){
            $.pixeBuilder.changeViewport('mobile');
        }
    }

    // next-step bar
    function renderBar(){
        if( state.status != 'active' || state.hidden || closed ){
            removeBar();
            return;
        }

        var next = getNext();
        var order = ['install', 'page', 'block', 'edit', 'publish'];
        var stepNumber = order.indexOf(state.next) + 1 || Math.min(state.count + 1, 5);

        var isNew = !bar;
        if( !bar ){
            bar = el('div', 'pixe-onboarding-bar');
            bar.setAttribute('role', 'status');
            bar.addEventListener('animationend', function(e){ e.currentTarget.classList.remove('pixe-bounce'); });
            bar.addEventListener('click', function(){ clearTimeout(nudgeTimer); });
            getContainer().appendChild(bar);
        }
        bar.classList.toggle('pixe-collapsed', collapsed);
        bar.innerHTML = '';

        var logo = el('span', 'pixe-logo');
        logo.innerHTML = icon('logo');
        bar.appendChild(logo);

        var text = el('div', 'pixe-onboarding-bar-text');
        var head = el('div', 'pixe-onboarding-bar-step', i18n.stepOf.replace('%1$s', stepNumber).replace('%2$s', 5));
        var progress = el('span', 'pixe-onboarding-progress-bar');
        var fill = el('span');
        fill.style.width = (state.count * 20) + '%';
        progress.appendChild(fill);
        head.appendChild(progress);
        text.appendChild(head);

        var label = i18n.nextLabels[next] || '';
        var hasAction = (next == 'block' || next == 'mobile');
        var nextElem = el(hasAction? 'button': 'div', 'pixe-onboarding-bar-next', i18n.next + ' ' + label);
        if( hasAction ){
            nextElem.type = 'button';
            nextElem.insertAdjacentHTML('beforeend', icon('arrow', '#1F1BA5'));
            nextElem.addEventListener('click', function(){ nextAction(next); });
        }
        text.appendChild(nextElem);
        bar.appendChild(text);

        bar.appendChild(el('span', 'pixe-divider'));

        var toggle = el('button', 'pixe-onboarding-round-button pixe-onboarding-toggle');
        toggle.type = 'button';
        toggle.setAttribute('aria-label', collapsed? i18n.expand: i18n.collapse);
        toggle.setAttribute('aria-expanded', collapsed? 'false': 'true');
        toggle.innerHTML = icon('chevron', '#2A2942');
        toggle.addEventListener('click', function(){
            collapsed = !collapsed;
            renderBar();
        });
        bar.appendChild(toggle);

        var close = el('button', 'pixe-onboarding-round-button');
        close.type = 'button';
        close.setAttribute('aria-label', i18n.close);
        close.innerHTML = icon('close', '#2A2942');
        close.addEventListener('click', function(){
            closed = true;
            removeBar();
        });
        bar.appendChild(close);

        // bounce when the bar appears or the next step changes, once more if it is ignored
        if( isNew || next != lastNext ){
            lastNext = next;
            clearTimeout(nudgeTimer);
            setTimeout(bounceBar, 600);
            nudgeTimer = setTimeout(bounceBar, 8000);
        }
    }
    function bounceBar(){
        if( !bar || collapsed ) return;
        bar.classList.remove('pixe-bounce');
        void bar.offsetWidth; // restart the animation
        bar.classList.add('pixe-bounce');
    }
    function removeBar(){
        clearTimeout(nudgeTimer);
        if( bar && bar.parentNode ){
            bar.parentNode.removeChild(bar);
        }
        bar = undefined;
    }

    // checklist complete toast
    function showToast(){
        if( toast ) return;

        toast = el('div', 'pixe-onboarding-bar pixe-onboarding-toast');
        toast.setAttribute('role', 'status');

        var check = el('span', 'pixe-onboarding-complete-icon');
        check.innerHTML = icon('check', '#1F1BA5');
        toast.appendChild(check);

        var text = el('div', 'pixe-onboarding-bar-text');
        var title = el('div', 'pixe-onboarding-toast-title', i18n.liveTitle + ' ');
        title.insertAdjacentHTML('beforeend', '<span aria-hidden="true">&#127881;</span>');
        text.appendChild(title);
        text.appendChild(el('div', 'pixe-onboarding-toast-text', i18n.liveText));
        toast.appendChild(text);

        if( state.liveUrl ){
            var view = el('a', 'pixe-step-button pixe-primary', i18n.viewPage);
            view.href = state.liveUrl;
            view.target = '_blank';
            view.rel = 'noopener';
            view.insertAdjacentHTML('beforeend', icon('arrow', '#B2DF20'));
            toast.appendChild(view);
        }

        var back = el('a', 'pixe-onboarding-toast-link');
        back.href = pixeOnboarding.gettingStartedUrl;
        back.innerHTML = icon('arrow', '#B2DF20');
        back.appendChild(document.createTextNode(i18n.backToGettingStarted));
        toast.appendChild(back);

        toast.appendChild(el('span', 'pixe-divider'));

        var close = el('button', 'pixe-onboarding-round-button');
        close.type = 'button';
        close.setAttribute('aria-label', i18n.close);
        close.innerHTML = icon('close', '#2A2942');
        close.addEventListener('click', function(){
            if( toast.parentNode ){ toast.parentNode.removeChild(toast); }
        });
        toast.appendChild(close);

        getContainer().appendChild(toast);
    }

    // events reported by the editor iframe and the builder
    window.addEventListener('message', function(e){
        if( e.origin != window.location.origin || !e.data || e.data.host != 'pixe' ) return;

        if( e.data.event == 'onboarding' ){
            if( e.data.action == 'block' ){
                mark('block');
            }else if( e.data.action == 'edit' ){
                mark('edit');
            }

        // saved / published : the server ticks "create" and "publish" itself, refresh the state
        }else if( e.data.event == 'publish' && e.data.action == 'success' && e.data.status != 'autosave' ){
            post({ task: 'state' });
        }
    });

    // mobile preview
    var observer = new MutationObserver(function(){
        if( document.body.getAttribute('data-device') == 'mobile' ){
            mark('mobile');
        }
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-device'] });

    // init
    function init(){
        renderBar();

        // "Open Blocks" from the checklist
        if( pixeOnboarding.openBlocks ){
            var tries = 0;
            var timer = setInterval(function(){
                tries++;
                var $ = window.jQuery;
                if( $ && $.pixeBlockSettings && $.pixeBuilder && $.pixeBuilder.iframe ){
                    clearInterval(timer);
                    $.pixeBlockSettings.init();
                }else if( tries > 40 ){
                    clearInterval(timer);
                }
            }, 250);
        }
    }
    if( document.readyState == 'loading' ){
        document.addEventListener('DOMContentLoaded', init);
    }else{
        init();
    }

})();
