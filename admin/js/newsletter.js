/*
*   Getting Started : optional newsletter box
*   - nothing is sent until the user ticks the consent box and clicks Subscribe
*   - the × hides the box for good ( user meta )
*/
(function(){
    "use strict";

    if( typeof(pixeNewsletter) == 'undefined' ) return;

    var box = document.querySelector('.pixe-getting-started-newsletter');
    if( !box ) return;

    var form = box.querySelector('.pixe-newsletter-form');
    var email = form.querySelector('input[type="email"]');
    var consent = form.querySelector('input[name="consent"]');
    var button = form.querySelector('button[type="submit"]');
    var error = form.querySelector('.pixe-newsletter-error');

    // save the box state on this site ( dismissed / subscribed )
    function saveState(state){
        var body = new URLSearchParams();
        body.append('action', 'pixe_newsletter_box');
        body.append('security', pixeNewsletter.nonce);
        body.append('state', state);
        return fetch(pixeNewsletter.ajaxUrl, {method: 'POST', credentials: 'same-origin', body: body}).catch(function(){});
    }

    function showError(text, invalidEmail){
        error.textContent = text;
        error.hidden = false;
        email.classList.toggle('pixe-invalid', !!invalidEmail);
    }
    function clearError(){
        error.hidden = true;
        email.classList.remove('pixe-invalid');
    }

    consent.addEventListener('change', function(){
        button.disabled = !consent.checked;
        clearError();
    });
    email.addEventListener('input', clearError);

    form.addEventListener('submit', function(e){
        e.preventDefault();
        if( !consent.checked || button.classList.contains('pixe-loading') ) return;

        var value = email.value.trim();
        if( !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ){
            showError(pixeNewsletter.i18n.invalidEmail, true);
            email.focus();
            return;
        }
        clearError();
        button.classList.add('pixe-loading');

        var body = new URLSearchParams();
        body.append('email', value);
        body.append('consent', '1');
        body.append('source', 'plugin');

        fetch(pixeNewsletter.endpoint, {method: 'POST', credentials: 'omit', body: body}).then(function(response){
            return response.json().catch(function(){ return {}; }).then(function(data){ return {ok: response.ok, data: data}; });
        }).then(function(result){
            button.classList.remove('pixe-loading');
            if( result.ok && result.data && result.data.status == 'success' ){
                box.querySelector('.pixe-newsletter-email').textContent = value;
                box.querySelector('.pixe-newsletter-form-wrap').hidden = true;
                box.querySelector('.pixe-newsletter-done').hidden = false;
                saveState('subscribed');
            }else if( result.data && result.data.code == 'pixemain_invalid_email' ){
                showError(pixeNewsletter.i18n.invalidEmail, true);
            }else{
                showError(pixeNewsletter.i18n.error, false);
            }
        }).catch(function(){
            button.classList.remove('pixe-loading');
            showError(pixeNewsletter.i18n.error, false);
        });
    });

    box.querySelector('.pixe-close').addEventListener('click', function(){
        box.parentNode.removeChild(box);
        saveState('dismissed');
    });
})();
