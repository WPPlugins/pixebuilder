/*
*   First-run checklist : Getting Started page + compact box ( Dashboard, Pages, Posts )
*   - hide / dismiss buttons
*   - refresh the progress when the tab regains focus ( step buttons open the builder in a new tab )
*/
(function(){
    "use strict";

    if( typeof(pixeOnboarding) == 'undefined' ) return;

    var busy = false;
    var lastRefresh = Date.now();

    function getTarget(){
        if( pixeOnboarding.context == 'hero' ){
            return document.querySelector('.pixe-onboarding-hero');
        }
        return document.querySelector('.pixe-onboarding-compact');
    }

    function request(task, onDone){
        var target = getTarget();
        if( !target || busy ) return;
        busy = true;

        var body = new URLSearchParams();
        body.append('action', 'pixe_onboarding');
        body.append('security', pixeOnboarding.nonce);
        body.append('task', task);
        body.append('context', pixeOnboarding.context);
        if( target.getAttribute('data-screen') ){
            body.append('screen', target.getAttribute('data-screen'));
        }

        fetch(pixeOnboarding.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            body: body
        }).then(function(response){
            return response.json();
        }).then(function(response){
            busy = false;
            lastRefresh = Date.now();
            if( !response || !response.success ) return;

            render(target, response.data.html);
            if( onDone ){ onDone(response.data); }
        }).catch(function(){
            busy = false;
        });
    }

    function render(target, html){
        if( typeof(html) != 'string' ) return;

        // nothing to show anymore ( compact box )
        if( html === '' ){
            target.parentNode.removeChild(target);
            return;
        }

        // keep the open / closed state of the compact box
        var expanded = target.classList.contains('pixe-expanded');

        var wrap = document.createElement('div');
        wrap.innerHTML = html;
        var newTarget = wrap.firstElementChild;
        if( !newTarget || newTarget.outerHTML == target.outerHTML ) return;

        if( pixeOnboarding.context == 'compact' ){
            setExpanded(newTarget, expanded);
        }
        target.parentNode.replaceChild(newTarget, target);
    }

    function setExpanded(box, expanded){
        box.classList.toggle('pixe-expanded', expanded);

        var toggle = box.querySelector('.pixe-onboarding-toggle');
        if( toggle ){
            toggle.setAttribute('aria-expanded', expanded? 'true': 'false');
        }
    }

    // button actions
    document.addEventListener('click', function(e){
        var button = e.target.closest('[data-pixe-onboarding]');
        if( button ){
            e.preventDefault();
            request(button.getAttribute('data-pixe-onboarding'));
            return;
        }

        var toggle = e.target.closest('.pixe-onboarding-toggle');
        if( toggle ){
            var box = toggle.closest('.pixe-onboarding-compact');
            setExpanded(box, !box.classList.contains('pixe-expanded'));
        }
    });

    // compact box goes below the screen title ( same place as WordPress notices )
    if( pixeOnboarding.context == 'compact' ){
        var box = getTarget();
        var headerEnd = document.querySelector('#wpbody-content .wp-header-end') || document.querySelector('#wpbody-content .wrap > h1');
        if( box && headerEnd ){
            headerEnd.parentNode.insertBefore(box, headerEnd.nextSibling);
        }
    }

    // refresh when the tab regains focus
    function refresh(){
        if( document.visibilityState == 'hidden' ) return;
        if( Date.now() - lastRefresh < 2000 ) return;
        request('state');
    }
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);

})();
