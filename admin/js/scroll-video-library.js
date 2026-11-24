(function($){
    "use strict";

    // Scroll Video Library : ready-made scroll clips for a container's Scroll background
    // the list comes from the manifest on our CDN ( admin/scroll-video-library.php )

    var svlLibrary = null;
    var svlWaiting = [];
    var svlContext = null;

    var SVL_PLAY = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" ><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>';
    var SVL_PAUSE = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" ><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>';

    function svlIsPro(){
        return typeof(pixePP) !== 'undefined' && pixePP.active;
    }
    function svlEsc(text){
        return $.pixeEscHtml(text === undefined || text === null? '': String(text));
    }

    // load once per editor session ( the server caches the manifest too )
    function svlGetLibrary(callback){
        if( svlLibrary ){ callback(svlLibrary); return; }

        svlWaiting.push(callback);
        if( svlWaiting.length > 1 ) return;

        var done = function(library){
            if( library && !library.error ){ svlLibrary = library; }
            var waiting = svlWaiting;
            svlWaiting = [];
            for( var i in waiting ){ waiting[i](library); }
        };
        $.pixeAjax({
            ajaxData: $.pixeGetAjaxData({ action: 'pixe_scroll_video_library' }),
            defaultErrorAction: false,
            onSuccess: function(data){
                done((data && data.library)? data.library: { categories: [], clips: [], error: true });
            },
            onError: function(){
                done({ categories: [], clips: [], error: true });
            }
        });
    }

    // the values a clip writes into the Scroll background ( one undo step )
    function svlClipValues(clip){
        var files = clip.files || {}, posters = clip.posters || {};
        var timeline = null;
        if( clip.timeline && clip.timeline.length ){
            timeline = [];
            for( var i = 0; i < clip.timeline.length; i++ ){
                timeline.push($.extend({}, clip.timeline[i], { seg: i + 1 }));
            }
        }
        return {
            'video': null, 'tablet-video': null, 'mobile-video': null,
            'video-url': files.desktop,
            'tablet-video-url': files.tablet || null,
            'mobile-video-url': files.mobile || null,
            'poster': posters.desktop? { url: posters.desktop }: null,
            'tablet-poster': posters.tablet? { url: posters.tablet }: null,
            'mobile-poster': posters.mobile? { url: posters.mobile }: null,
            'duration': clip.duration || null,
            'timeline': timeline,
            'library': { id: clip.id, name: clip.name, src: files.desktop }
        };
    }

    // Pro clip : the manifest only has watermarked previews, the clean files are imported into the Media Library
    // ( admin/scroll-video-library.php pixe_ajax_scroll_video_library_clip ) and used as attachments
    function svlProClipValues(clip, data){
        var values = svlClipValues(clip), files = data.files || {}, posters = data.posters || {};
        var media = function(item){ return (item && item.id)? { id: item.id, url: item.url }: null; };
        values['video-url'] = null;
        values['tablet-video-url'] = null;
        values['mobile-video-url'] = null;
        values['video'] = media(files.desktop);
        values['tablet-video'] = media(files.tablet);
        values['mobile-video'] = media(files.mobile);
        values['poster'] = media(posters.desktop);
        values['tablet-poster'] = media(posters.tablet);
        values['mobile-poster'] = media(posters.mobile);
        values['library'] = { id: clip.id, name: clip.name, src: files.desktop.url };
        return values;
    }

    // Scroll tab : the clip in use ( only while its video is still the library one )
    $.pixeScrollVideoLibraryCard = function(){
        var bg = ($.pixeScrollVideoContext && $.pixeScrollVideoContext.source) || {};
        var library = bg.library;
        if( !library || !library.src ) return '';
        var video = bg.video || {};
        var fromUrl = bg['video-url'] == library.src && !video.id && !video.url;
        if( !fromUrl && video.url != library.src ) return '';

        var html  = '<div class="pixe-sv-library-card" >';
            html += '<div class="pixe-sv-library-card-title" >' + svlEsc(library.name) + '</div>';
            html += '<div class="pixe-sv-library-card-meta" >Library · ' + svlEsc(library.id) + ' · AI-generated</div>';
            html += '</div>';
        return html;
    }

    // Scroll tab button
    var svlOpening = false;
    $.pixeCallback['scroll-video-library'] = function(button, value, item){

        // the Scroll tab runs a button callback twice for one click ( style-selector binds .pixe-button-callback
        // in two places ), open the library once
        if( svlOpening ) return;
        svlOpening = true;
        setTimeout(function(){ svlOpening = false; }, 300);

        svlContext = $.pixeScrollVideoContext;
        new $.pixeStyleSelector({
            target: button,
            targetArea: button,
            popupPosition: 'left',
            ignoreParentPos: true,
            type: 'scroll-video-library',
            class: 'pixe-svl-popup',
            obj: {'': {}},
            callbackItem: item
        });
    }

    $.pixeStyleSelectorOption['scroll-video-library'] = {
        'title': 'Scroll Video Library',
        'options': {
            'library': {
                'type': 'html',
                'class': 'pixe-svl',
                'html': '<div class="pixe-svl-message" >Loading clips…</div>',
                'event': function(input){
                    // the popup content is built before the popup is added to the page, and from the 2nd open on the
                    // library is cached ( callback runs at once ) : render after the popup is in the page so the grid
                    // can measure its rows
                    svlGetLibrary(function(library){
                        setTimeout(function(){ svlRender(input, library); }, 0);
                    });
                }
            }
        }
    }

    function svlRender(input, library){
        input.empty();

        var clips = (library && library.clips) || [];
        if( !clips.length ){
            input.append('<div class="pixe-svl-message" >' + (library && library.error?
                'The library could not be loaded right now. Please try again later.':
                'New clips are on the way. Check back soon.') + '</div>');
            return;
        }

        var state = { search: '', sel: clips[0].id };

        // no category pills while the library is small ( owner 2026-11-17 ) : search also matches the category name
        var catNames = {};
        for( var i in (library.categories || []) ){ catNames[library.categories[i].id] = library.categories[i].name; }

        // preview stays on top, only the clip grid scrolls under it ( owner 2026-11-17 )
        var html  = '<div class="pixe-svl-top" >';
            html += '<div class="pixe-svl-search" ><input type="text" placeholder="Search clips: pizza, spa, kitchen…" aria-label="Search clips" ></div>';
            html += '<div class="pixe-svl-preview" >';
            html += '<video muted playsinline preload="auto" disablepictureinpicture ></video>';
            html += '<span class="pixe-svl-ai" >AI-generated</span>';
            html += '<div class="pixe-svl-lock" >' + $.pixeGetAdminIcon('lock') + 'Pro clip</div>';
            html += '</div>';
            html += '<div class="pixe-svl-scrub" ><div class="pixe-svl-scrub-head" ><span>Drag to preview how it plays on scroll</span>';
            html += '<button type="button" class="pixe-svl-play" aria-label="Play preview" ><span class="pixe-svl-play-icon" >' + SVL_PLAY + '</span><span class="pixe-svl-play-text" >Play</span></button></div>';
            html += '<input class="pixe-range-selector" type="range" min="0" max="1000" value="0" aria-label="Preview position" ></div>';
            html += '<div class="pixe-svl-info" ><span class="pixe-svl-name" ></span><span class="pixe-svl-badge" ></span><span class="pixe-svl-meta" ></span></div>';
            html += '</div>';
            html += '<div class="pixe-svl-grid-wrap" ><div class="pixe-svl-grid pixe-scrollbar" ></div></div>';
            html += '<div class="pixe-svl-foot" >';
            html += '<div class="pixe-svl-notice" ></div>';
            html += '<div class="pixe-ss-button pixe-full pixe-svl-use" >Use this clip</div>';
            html += '<div class="pixe-svl-note" >Ready-made clips, AI-generated, for illustration only. Don\'t present them as your actual product, place or people.</div>';
            html += '</div>';
        input.append(html);

        var video = input.find('.pixe-svl-preview video');
        var scrub = input.find('.pixe-svl-scrub input');

        function getClip(id){
            for( var i in clips ){ if( clips[i].id == id ) return clips[i]; }
            return clips[0];
        }
        function visibleClips(){
            var search = state.search.toLowerCase();
            return clips.filter(function(clip){
                if( search && (clip.name + ' ' + clip.keywords + ' ' + clip.category + ' ' + (catNames[clip.category] || '')).toLowerCase().indexOf(search) < 0 ) return false;
                return true;
            });
        }

        function renderGrid(){
            var grid = input.find('.pixe-svl-grid').empty();
            var list = visibleClips();
            if( !list.length ){
                grid.append('<div class="pixe-svl-message" >No clips match your search.</div>');
            }
            for( var i in list ){
                var clip = list[i];
                var thumb = clip.thumb || (clip.posters && (clip.posters.desktop || clip.posters.tablet)) || '';
                var card = $('<div class="pixe-svl-card" role="button" tabindex="0" ></div>').attr('data-id', clip.id).attr('aria-label', clip.name);
                var image = $('<div class="pixe-svl-thumb" ></div>');
                // no loading="lazy" : the thumbs are small, and a lazy image inside the scrolling grid could stay unloaded
                if( thumb ){ image.append($('<img alt="" decoding="async" >').attr('src', thumb)); }
                image.append('<span class="pixe-svl-badge pixe-' + clip.tier + '" >' + (clip.tier == 'pro'? 'PRO': 'FREE') + '</span>');
                card.append(image).append($('<span class="pixe-svl-card-name" ></span>').text(clip.name).attr('title', clip.name));
                if( clip.id == state.sel ) card.addClass('pixe-active');
                grid.append(card);
            }

            fitGrid();
            grid.find('img').one('load error', fitGrid);
        }

        // up to 3 rows in full, a scrollbar only from the 4th row
        // only measured while the grid is laid out ( a hidden / detached grid gives 0 and would shrink it to 6px )
        function fitGrid(){
            var grid = input.find('.pixe-svl-grid');
            var cards = grid.children('.pixe-svl-card');
            if( cards.length <= 12 ){ grid.css('max-height', ''); return; }
            var last = cards.eq(11)[0];
            if( !last.offsetHeight ) return;
            grid.css('max-height', (last.offsetTop + last.offsetHeight + 6) + 'px');
        }

        function renderSelected(){
            var clip = getClip(state.sel);
            var locked = clip.tier == 'pro' && !svlIsPro();
            var files = clip.files || {};
            var src = files.tablet || files.desktop;

            if( video.attr('src') != src ){
                video[0].pause();
                video.attr('poster', clip.thumb || (clip.posters && clip.posters.desktop) || '');
                video.attr('src', src);
                scrub.val(0)[0].style.setProperty('--pixe--progress', '0%');
            }
            input.find('.pixe-svl-preview').toggleClass('pixe-locked', locked);
            input.find('.pixe-svl-name').text(clip.name);
            input.find('.pixe-svl-info .pixe-svl-badge').attr('class', 'pixe-svl-badge pixe-' + clip.tier).text(clip.tier == 'pro'? 'PRO': 'FREE');

            var sizes = [];
            if( files.desktop ) sizes.push('desktop');
            if( files.tablet ) sizes.push('tablet');
            if( files.mobile ) sizes.push('mobile');
            input.find('.pixe-svl-meta').text((clip.duration? Math.round(clip.duration * 10) / 10 + ' s · ': '') + sizes.join(', '));

            var notice = input.find('.pixe-svl-notice').empty();
            if( locked ){
                notice.append('<div class="pixe-svl-pro" >' + $.pixeGetAdminIcon('lock') +
                    '<span>This clip comes with PixeBuilder Pro.</span>' +
                    $.pixeProUpgradeButton('', '?source=scroll-video-library') + '</div>');
            }
            input.find('.pixe-svl-use').toggleClass('pixe-disabled', locked).text(locked? 'Available in Pro': 'Use this clip');
        }

        // "Scroll for more" pill + white fade over the clip grid ( the same helper as the other popups )
        function svlMore(){
            // with a scrollbar the grid gives back its width on the right, so the cards line up with the preview above
            fitGrid();
            var grid = input.find('.pixe-svl-grid')[0];
            if( grid ){
                $(grid).toggleClass('pixe-has-scroll', grid.scrollHeight > grid.clientHeight + 1)[0].style.setProperty('--pixe-svl-sb', (grid.offsetWidth - grid.clientWidth) + 'px');
            }
            input.find('.pixe-svl-grid-wrap').pixeScrollNotice();
        }

        // events
        input.on('input', '.pixe-svl-search input', function(){
            state.search = $(this).val();
            renderGrid(); svlMore();
        });
        input.on('click keydown', '.pixe-svl-card', function(e){
            if( e.type == 'keydown' && e.which != 13 && e.which != 32 ) return;
            e.preventDefault();
            state.sel = $(this).attr('data-id');
            renderGrid(); svlMore();
            renderSelected();
        });
        // play / pause : plays the clip at normal speed, the bar follows ( owner 2026-11-17 )
        var playButton = input.find('.pixe-svl-play');
        function setPlaying(playing){
            playButton.toggleClass('pixe-active', playing).attr('aria-label', playing? 'Pause preview': 'Play preview');
            playButton.find('.pixe-svl-play-icon').html(playing? SVL_PAUSE: SVL_PLAY);
            playButton.find('.pixe-svl-play-text').text(playing? 'Pause': 'Play');
        }
        playButton.on('click', function(e){
            e.preventDefault();
            var element = video[0];
            if( !element.paused ){ element.pause(); return; }
            if( element.duration && element.currentTime >= element.duration - 0.05 ) element.currentTime = 0;
            var played = element.play();
            if( played && played.catch ) played.catch(function(){ setPlaying(false); });
        });
        video.on('play', function(){ setPlaying(true); });
        video.on('pause ended emptied', function(){ setPlaying(false); });
        video.on('timeupdate', function(){
            if( this.paused || !this.duration ) return;
            var value = Math.round(this.currentTime / this.duration * 1000);
            scrub.val(value)[0].style.setProperty('--pixe--progress', (value / 10) + '%');
        });
        scrub.on('pointerdown keydown', function(){ video[0].pause(); });
        scrub.on('input change', function(){
            this.style.setProperty('--pixe--progress', (parseFloat($(this).val()) / 10) + '%');
            var element = video[0];
            if( element.duration ){
                element.currentTime = element.duration * (parseFloat($(this).val()) / 1000);
            }
        });
        input.on('click', '.pixe-svl-use', function(){
            if( $(this).hasClass('pixe-disabled') ) return;
            if( !svlContext || typeof(svlContext.apply) != 'function' ) return;

            var button = $(this), clip = getClip(state.sel);
            var close = function(values){
                svlContext.apply(values);
                input.closest('.pixe-popup').find('.pixe-sselector-head .pixe-close').first().trigger('click');
            };
            if( clip.tier != 'pro' ){ close(svlClipValues(clip)); return; }

            // Pro : license check + download into the Media Library first ( can take a while on big clips )
            if( button.hasClass('pixe-loading') ) return;
            button.addClass('pixe-loading').text('Adding clip to Media Library…');
            $.pixeAjax({
                ajaxData: $.pixeGetAjaxData({ action: 'pixe_scroll_video_library_clip', id: clip.id }),
                onSuccess: function(data){
                    button.removeClass('pixe-loading').text('Use this clip');
                    if( data && data.files && data.files.desktop && data.files.desktop.url ){
                        close(svlProClipValues(clip, data));
                    }
                },
                onError: function(data){
                    button.removeClass('pixe-loading').text('Use this clip');

                    // license problem : keep a way to fix it next to the clip after the message box closes
                    if( data && data.license ){
                        input.find('.pixe-svl-notice').empty().append('<div class="pixe-svl-pro" >' + $.pixeGetAdminIcon('lock') +
                            '<span>Your Pro license needs attention.</span>' +
                            '<a class="pixe-pro-upgrade-now pixe-link" href="' + $.pixeEscAttr(data.license) + '" target="_blank" >Check license</a>' +
                            '<a class="pixe-link" href="https://pixebuilder.com/pricing?source=scroll-video-library" target="_blank" >Renew</a></div>');
                    }
                }
            });
        });

        renderGrid();
        renderSelected();
        setTimeout(svlMore, 50);
    }

})(jQuery);
