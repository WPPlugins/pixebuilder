/*
*   Getting Started : pro card + review request
*   - nothing is sent off the site, the choice is saved on this site ( user meta )
*   - pro card : × hides it for good
*   - review : "Maybe later" snoozes 30 days once, everything else hides it for good
*/
(function(){
    "use strict";

    if( typeof(pixeGettingStarted) == 'undefined' ) return;

    function save(box, state){
        var body = new URLSearchParams();
        body.append('action', 'pixe_getting_started_box');
        body.append('security', pixeGettingStarted.nonce);
        body.append('box', box);
        body.append('state', state);
        return fetch(pixeGettingStarted.ajaxUrl, {method: 'POST', credentials: 'same-origin', body: body}).catch(function(){});
    }

    function remove(item){
        if( item && item.parentNode ) item.parentNode.removeChild(item);
    }

    // pro card
    var card = document.querySelector('.pixe-getting-started-pro-card');
    if( card ){
        card.querySelector('.pixe-close').addEventListener('click', function(){
            remove(card);
            save('pro-card', 'dismissed');
        });
    }

    // review request
    var review = document.querySelector('.pixe-getting-started-review');
    if( review ){
        var ask = review.querySelector('.pixe-review-ask');
        var timer = 0;

        ask.querySelectorAll('[data-state]').forEach(function(button){
            button.addEventListener('click', function(){
                var state = button.getAttribute('data-state');
                var note = review.querySelector('.pixe-review-note[data-state="' + state + '"]');

                save('review', state);
                ask.hidden = true;
                note.hidden = false;
                timer = setTimeout(function(){ review.classList.add('pixe-fade'); }, 6000);
            });
        });

        review.querySelectorAll('.pixe-review-note .pixe-close').forEach(function(button){
            button.addEventListener('click', function(){
                clearTimeout(timer);
                remove(review);
            });
        });

        review.addEventListener('transitionend', function(){
            if( review.classList.contains('pixe-fade') ) remove(review);
        });
    }
})();
