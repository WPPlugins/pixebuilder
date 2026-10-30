/*
*   Plugins screen : optional deactivation question
*   - opens only from the Deactivate link on the PixeBuilder row
*   - Skip & Deactivate ( default focus ) sends nothing
*   - Submit & Deactivate sends once, then deactivates after the answer or 3 seconds, whichever comes first
*   - Esc, × and Cancel close the question, the plugin stays active
*/
(function(){
    "use strict";

    if( typeof(pixeDeactivate) == 'undefined' ) return;

    var link = document.querySelector('tr[data-plugin="' + pixeDeactivate.plugin + '"] .deactivate a');
    var overlay = document.querySelector('.pixe-deactivate-overlay');
    if( !link || !overlay ) return;

    var modal = overlay.querySelector('.pixe-deactivate-modal');
    var form = overlay.querySelector('.pixe-deactivate-form');
    var note = form.querySelector('textarea[name="note"]');
    var noteTitle = form.querySelector('.pixe-note-title');
    var submit = form.querySelector('button[type="submit"]');
    var skip = form.querySelector('[data-action="skip"]');
    var leaving = false;

    function selectedReason(){
        var checked = form.querySelector('input[name="reason"]:checked');
        return checked? checked.value: '';
    }

    function update(){
        var reason = selectedReason();
        submit.disabled = leaving || (!reason && !note.value.trim());
        noteTitle.textContent = (reason == 'missing-feature')? pixeDeactivate.i18n.feature: pixeDeactivate.i18n.note;
        form.querySelectorAll('.pixe-reason').forEach(function(label){
            label.classList.toggle('pixe-active', label.querySelector('input').checked);
        });
    }

    function open(){
        overlay.hidden = false;
        document.body.classList.add('pixe-deactivate-open');
        skip.focus();
    }

    function close(){
        if( leaving ) return;
        overlay.hidden = true;
        document.body.classList.remove('pixe-deactivate-open');
        link.focus();
    }

    function deactivate(){
        window.location.href = link.href;
    }

    link.addEventListener('click', function(e){
        e.preventDefault();
        open();
    });

    form.addEventListener('change', update);
    note.addEventListener('input', update);

    overlay.querySelectorAll('[data-action="cancel"]').forEach(function(button){
        button.addEventListener('click', close);
    });

    // click on the dark area outside the box = cancel
    overlay.addEventListener('click', function(e){
        if( e.target === overlay ) close();
    });

    skip.addEventListener('click', function(){
        leaving = true;
        update();
        deactivate();
    });

    form.addEventListener('submit', function(e){
        e.preventDefault();
        if( leaving || submit.disabled ) return;
        leaving = true;
        update();
        submit.classList.add('pixe-loading');

        var done = false;
        var finish = function(){
            if( done ) return;
            done = true;
            deactivate();
        };
        setTimeout(finish, 3000);

        var body = new URLSearchParams();
        body.append('action', 'pixe_deactivation_feedback');
        body.append('security', pixeDeactivate.nonce);
        body.append('reason', selectedReason());
        body.append('note', note.value.trim());
        if( form.querySelector('input[name="site_url"]').checked ){
            body.append('site_url', '1');
        }
        fetch(pixeDeactivate.ajaxUrl, {method: 'POST', credentials: 'same-origin', body: body}).then(finish, finish);
    });

    // Esc closes, Tab stays inside the box
    modal.addEventListener('keydown', function(e){
        if( e.key == 'Escape' || e.key == 'Esc' ){
            e.preventDefault();
            close();
        }else if( e.key == 'Tab' ){
            var items = Array.prototype.filter.call(modal.querySelectorAll('button, a[href], input, textarea'), function(item){
                return !item.disabled && item.offsetParent !== null;
            });
            if( !items.length ) return;

            var first = items[0];
            var last = items[items.length - 1];
            if( e.shiftKey && document.activeElement === first ){
                e.preventDefault();
                last.focus();
            }else if( !e.shiftKey && document.activeElement === last ){
                e.preventDefault();
                first.focus();
            }
        }
    });
})();
