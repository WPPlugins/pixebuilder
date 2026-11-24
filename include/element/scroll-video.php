<?php
    namespace Pixebuilder\Element;

    // prevent direct file access
	if( !defined( 'ABSPATH' ) ) exit;

    // wrapper Background > Scroll ( bg-media.desktop.type == 'scroll' ) : markup + front end runtime of the scroll scrubbed video
    class Scroll_Video{

        // video url of each device ( empty = use the next size up )
        static function get_sources($source){
            $ret = array();
            foreach( array('desktop' => '', 'tablet' => 'tablet-', 'mobile' => 'mobile-') as $device => $prefix ){
                $url = '';
                if( !empty($source[$prefix . 'video']['id']) ){
                    $url = wp_get_attachment_url($source[$prefix . 'video']['id']);
                }
                if( empty($url) && !empty($source[$prefix . 'video']['url']) ){
                    $url = $source[$prefix . 'video']['url'];
                }
                if( empty($url) && !empty($source[$prefix . 'video-url']) ){
                    $url = $source[$prefix . 'video-url'];
                }
                if( !empty($url) ){
                    $ret[$device] = esc_url_raw($url);
                }
            }
            return $ret;
        }

        static function get_poster($image){
            if( !empty($image['id']) ){
                $url = wp_get_attachment_image_url($image['id'], 'full');
                if( !empty($url) ) return $url;
            }
            return empty($image['url'])? '': $image['url'];
        }

        // timeline rows -> [ start %, end %, row number ] of the scene ( same maths as Pixe.scrollVideoRows() / Pixe.scrollVideoSegments() )
        static function speed($speed, $custom){
            switch($speed){
                case 'slow': return 0.8;
                case 'fast': return 0.3;
                case 'custom': return floatval($custom) > 0? floatval($custom): 0.5;
            }
            return 0.5;
        }
        static function segments($settings){
            $rows = (!empty($settings['timeline']) && is_array($settings['timeline']))? array_values($settings['timeline']): array(array('type' => 'play'));
            $duration = empty($settings['duration'])? 0: floatval($settings['duration']);
            $custom = isset($settings['speed-custom'])? $settings['speed-custom']: '';
            $main_speed = self::speed(isset($settings['speed'])? $settings['speed']: '', $custom);
            $time = 0; $total = 0; $list = array();
            foreach( $rows as $i => $row ){
                $row = is_array($row)? $row: array();
                if( !empty($row['type']) && $row['type'] == 'hold' ){
                    $length = (isset($row['screens']) && is_numeric($row['screens']))? max(0, floatval($row['screens'])): 1;
                }else{
                    $from = (isset($row['from']) && is_numeric($row['from']))? floatval($row['from']): ($i? $time: 0);
                    $to = (isset($row['to']) && is_numeric($row['to']))? floatval($row['to']): $duration;
                    if( $duration ){
                        $from = min(max($from, 0), $duration);
                        $to = min(max($to, 0), $duration);
                    }
                    $length = abs($to - $from) * (empty($row['speed'])? $main_speed: self::speed($row['speed'], $custom));
                    $time = $to;
                }
                $list[] = array($total, $total + $length, self::seg_number($row, $i));
                $total += $length;
            }
            foreach( $list as $i => $edge ){
                $list[$i] = $total? array($edge[0] / $total * 100, $edge[1] / $total * 100, $edge[2]): array(0, 100, $edge[2]);
            }
            return $list;
        }

        // 'seg-N' = the row whose number is N : a row keeps its number when the rows are sorted ( new rows count up ),
        // a row saved without one ( older data ) is its position
        static function seg_number($row, $i){
            return (is_array($row) && !empty($row['seg']) && intval($row['seg']) > 0)? intval($row['seg']): $i + 1;
        }

        // [ start %, end %, number ] of the row a 'seg-N' reference points at, null when that row is gone
        static function segment($segments, $ref){
            if( empty($segments) || !preg_match('/^seg-(\d+)$/', (string) $ref, $match) ) return null;
            foreach( $segments as $edge ){
                if( $edge[2] == intval($match[1]) ) return $edge;
            }
            return null;
        }

        // the source keys ( videos, posters, alt ) and the playback keys live in the same bg-media object
        static function render_background($extra_class, $settings, $id = ''){
            if( empty(self::get_sources($settings)) ) return '';

            return '<div class="pixe-bg pixe-bg-scroll ' . esc_attr($extra_class) . '" >' . self::get_markup($settings, $id) . '</div>';
        }

        static function get_markup($settings, $id = ''){
            $source = $settings;
            $playback = $settings;
            $sources = self::get_sources($source);
            if( empty($sources['desktop']) ) return '';

            // timeline
            $timeline = array();
            if( !empty($playback['timeline']) && is_array($playback['timeline']) ){
                foreach( array_values($playback['timeline']) as $i => $segment ){
                    if( !is_array($segment) ) continue;
                    $timeline[] = array(
                        'seg' => self::seg_number($segment, $i),
                        'type' => (!empty($segment['type']) && $segment['type'] == 'hold')? 'hold': 'play',
                        'from' => isset($segment['from'])? $segment['from']: '',
                        'to' => isset($segment['to'])? $segment['to']: '',
                        'speed' => empty($segment['speed'])? '': $segment['speed'],
                        'screens' => isset($segment['screens'])? $segment['screens']: ''
                    );
                }
            }

            $config = array(
                'src' => $sources,
                'duration' => empty($source['duration'])? '': floatval($source['duration']),
                'timeline' => $timeline,
                'speed' => empty($playback['speed'])? 'normal': $playback['speed'],
                'speedCustom' => empty($playback['speed-custom'])? '': floatval($playback['speed-custom']),
                'easing' => empty($playback['easing'])? '': $playback['easing'],
                'smooth' => (isset($playback['smooth']) && $playback['smooth'] !== '')? floatval($playback['smooth']): 0.085,
                'breathe' => (isset($playback['breathe']) && $playback['breathe'] !== '')? floatval($playback['breathe']): 6,
                'preload' => empty($playback['preload'])? 'lazy': $playback['preload'],
                'reduced' => empty($playback['reduced-frame'])? 'poster': $playback['reduced-frame']
            );
            // poster ( per device )
            $posters = array();
            foreach( array('desktop' => '', 'tablet' => 'tablet-', 'mobile' => 'mobile-') as $device => $prefix ){
                if( !empty($source[$prefix . 'poster']) ){
                    $posters[$device] = self::get_poster($source[$prefix . 'poster']);
                }
            }
            $poster_html = '';
            if( !empty($posters) ){
                $alt = empty($source['alt'])? '': $source['alt'];
                $poster_html .= '<picture class="pixe-sv-poster" >';
                if( !empty($posters['mobile']) ){
                    $poster_html .= '<source media="(max-width: ' . esc_attr(pixe_device_width('mobile')) . 'px)" srcset="' . esc_url($posters['mobile']) . '" >';
                }
                if( !empty($posters['tablet']) ){
                    $poster_html .= '<source media="(max-width: ' . esc_attr(pixe_device_width('tablet')) . 'px)" srcset="' . esc_url($posters['tablet']) . '" >';
                }
                $fallback = empty($posters['desktop'])? (empty($posters['tablet'])? $posters['mobile']: $posters['tablet']): $posters['desktop'];
                $poster_html .= '<img src="' . esc_url($fallback) . '" alt="' . esc_attr($alt) . '" >';
                $poster_html .= '</picture>';
            }

            $ret  = '<div class="pixe-scroll-video" ' . pixe_get_data_atts(array(
                'placement' => 'media',
                'scroll-video' => $config
            )) . ' >';
            $ret .= '<div class="pixe-sv-track" >';
            $ret .= '<div class="pixe-sv-stage" ' . (empty($id)? '': 'data-sv="' . esc_attr($id) . '" ') . '>';
            $ret .= $poster_html;
            $ret .= '<video class="pixe-sv-video" muted playsinline preload="none" disablepictureinpicture disableremoteplayback ';
            $ret .= empty($source['alt'])? 'aria-hidden="true" ': 'role="img" aria-label="' . esc_attr($source['alt']) . '" ';
            $ret .= '></video>';
            $ret .= '<div class="pixe-sv-overlay" ></div>';
            $ret .= '</div>'; // pixe-sv-stage
            $ret .= '</div>'; // pixe-sv-track
            $ret .= '</div>'; // pixe-scroll-video

            return $ret;
        }

    }

    // style
    function scroll_video_style(){
?>
.pixe-scroll-video{ position: relative; width: 100%; }
.pixe-sv-track{ position: relative; height: 100%; }
.pixe-sv-stage{ position: sticky; top: 0; height: 100vh; overflow: hidden; }
.pixe-sv-stage .pixe-sv-poster,
.pixe-sv-stage .pixe-sv-poster img,
.pixe-sv-stage .pixe-sv-video{ position: absolute; top: 0; left: 0; display: block; width: 100%; height: 100%; max-width: none; object-fit: cover; object-position: 50% 50%; }
.pixe-sv-stage .pixe-sv-video{ opacity: 0; transition: opacity 300ms; will-change: transform; }
.pixe-sv-stage.pixe-sv-ready .pixe-sv-video{ opacity: 1; }
.pixe-sv-overlay{ position: absolute; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none; }
/* the stage pins inside the wrapper's background layer ( hidden would make it a scroll container ) */
.pixe-bg-style.pixe-has-scroll{ overflow: clip; }
.pixe-bg-scroll .pixe-scroll-video{ height: 100%; }
<?php
    }
    \Pixe_Dependency::get()->register_style('scroll-video', 'Pixebuilder\Element\scroll_video_style');

    // core script ( front end + editor )
    function scroll_video_core_script(){
?>
Pixe.scrollVideoSpeed = function(speed, custom){
    switch(speed){
        case 'slow': return 0.8;
        case 'fast': return 0.3;
        case 'custom': return parseFloat(custom) > 0? parseFloat(custom): 0.5;
    }
    return 0.5;
};

// the one place for the timeline maths ( front end, editor panel, Pro items that follow the timeline ) :
// every row with its from / to ( seconds, kept inside the video length ) and its scroll length ( screens )
Pixe.scrollVideoRows = function(config, duration){
    var mainSpeed = Pixe.scrollVideoSpeed(config.speed, config.speedCustom);
    var rows = (config.timeline && config.timeline.length)? config.timeline: [{ type: 'play' }];
    var num = function(value, fallback){
        value = parseFloat(value);
        return isNaN(value)? fallback: value;
    };
    var time = 0;

    duration = parseFloat(duration) || parseFloat(config.duration) || 0;
    return rows.map(function(row, i){
        row = row || {};
        // the number a 'seg-N' reference points at ( kept when the rows are sorted ), older rows = their position
        var seg = parseInt(row.seg) > 0? parseInt(row.seg): i + 1;
        if( row.type == 'hold' ){
            return { type: 'hold', seg: seg, from: time, to: time, length: Math.max(0, num(row.screens, 1)) };
        }
        var from = num(row.from, i? time: 0);
        var to = num(row.to, duration);
        if( duration ){
            from = Math.min(Math.max(from, 0), duration);
            to = Math.min(Math.max(to, 0), duration);
        }
        time = to;
        return { type: 'play', seg: seg, from: from, to: to, length: Math.abs(to - from) * (row.speed? Pixe.scrollVideoSpeed(row.speed, config.speedCustom): mainSpeed) };
    });
};

// timeline -> keyframe map [[progress 0-1, time sec], ...] + total scroll length ( screens )
Pixe.scrollVideoMap = function(config, duration){
    var points = [], length = 0, time = 0;

    Pixe.scrollVideoRows(config, duration).forEach(function(row){
        if( row.type == 'hold' ){
            if( !points.length ){ points.push([0, time]); }
            length += row.length;
            points.push([length, time]);
        }else{
            if( !points.length || row.from != time ){ points.push([length, row.from]); }
            length += row.length;
            points.push([length, row.to]);
            time = row.to;
        }
    });

    if( length > 0 ){
        points.forEach(function(point){ point[0] = point[0] / length; });
    }
    return { points: points, length: length };
};

// timeline rows -> [[start %, end %, row number], ...] of the scene ( same maths as the scene height ), used by
// Scroll Motion "Sync to timeline" and by Pro items that follow the timeline ( Scroll Counter )
Pixe.scrollVideoSegments = function(config, duration){
    var rows = Pixe.scrollVideoRows(config, duration);
    var total = 0, run = 0;
    rows.forEach(function(row){ total += row.length; });
    return rows.map(function(row){
        var edge = total? [run / total * 100, (run + row.length) / total * 100, row.seg]: [0, 100, row.seg];
        run += row.length;
        return edge;
    });
};

// the segment a 'seg-N' reference points at ( the row numbered N ), null when that row is gone
Pixe.scrollVideoSegment = function(segments, ref){
    var match = /^seg-(\d+)$/.exec(ref || '');
    if( !segments || !match ) return null;
    for( var i = 0; i < segments.length; i++ ){
        if( segments[i][2] == parseInt(match[1]) ) return segments[i];
    }
    return null;
};

// the segments of a container's own Scroll background ( the scroll track of the items inside it ), null without one
Pixe.getWrapperScrollTimeline = function(wrapper){
    var video = wrapper? wrapper.querySelector(':scope > .pixe-bg-style .pixe-bg-scroll .pixe-scroll-video[data-scroll-video]'): null;
    if( !video ) return null;
    try{ return Pixe.scrollVideoSegments(JSON.parse(video.dataset.scrollVideo || '{}')); }catch(e){ return null; }
};

Pixe.scrollVideoEase = function(easing, t){
    switch(easing){
        case 'easeIn': return t * t * t;
        case 'easeOut': return 1 - Math.pow(1 - t, 3);
        case 'easeInOut': return t < 0.5? 4 * t * t * t: 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    return t;
};

// progress -> { time, hold ( 0-1 inside a hold, otherwise -1 ) }
Pixe.scrollVideoTime = function(map, progress, easing){
    var points = map.points;
    if( !points.length ) return { time: 0, hold: -1 };
    if( progress <= points[0][0] ) return { time: points[0][1], hold: -1 };

    for( var i = 1; i < points.length; i++ ){
        var a = points[i - 1], b = points[i];
        if( progress <= b[0] ){
            var range = b[0] - a[0];
            var t = range > 0? (progress - a[0]) / range: 1;
            if( a[1] == b[1] ) return { time: a[1], hold: t };
            return { time: a[1] + (b[1] - a[1]) * Pixe.scrollVideoEase(easing, t), hold: -1 };
        }
    }
    return { time: points[points.length - 1][1], hold: -1 };
};

Pixe.initScrollVideo = function(element){
    if( !element || element.pixeScrollVideo ) return;
    element.pixeScrollVideo = true;

    var config = {};
    try{ config = JSON.parse(element.dataset.scrollVideo || '{}'); }catch(e){ return; }
    var src = config.src || {};
    var stage = element.querySelector('.pixe-sv-stage');
    var video = element.querySelector('.pixe-sv-video');
    if( !stage || !video || !src.desktop ) return;

    function getDevice(){
        var width = window.innerWidth;
        if( width <= (window.pixeMobileWidth || 767) ) return 'mobile';
        if( width <= (window.pixeTabletWidth || 999) ) return 'tablet';
        return 'desktop';
    }
    function getSource(device){
        if( device == 'mobile' ) return src.mobile || src.tablet || src.desktop;
        if( device == 'tablet' ) return src.tablet || src.desktop;
        return src.desktop;
    }

    // the stage sits in the wrapper's background layer, the wrapper is the scroll track
    var track = element.closest('.pixe-wrapper') || element.querySelector('.pixe-sv-track');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var state = {
        device: '', loading: '', soft: 0, hard: 0, seekAt: 0, stuck: 0, visible: false, snap: true,
        current: 0, map: Pixe.scrollVideoMap(config, config.duration),
        smooth: (config.smooth === 0 || config.smooth)? Math.min(Math.max(config.smooth, 0), 1): 0.085,
        breathe: (config.breathe === 0 || config.breathe)? config.breathe / 100: 0.06
    };

    function reveal(){ stage.classList.add('pixe-sv-ready'); }

    // ios only decodes frames once the file has played. play() + pause() in the same breath, on the first
    // touches / scrolls of the visitor and never while the page loads : a play() left pending at load,
    // with the frame loop seeking next to it, is what made ios play the file by itself or freeze it.
    // The same path in every browser, whatever its autoplay rule is.
    function kick(){
        if( !video.src || video.readyState < 1 ) return false;
        var promise = video.play();
        video.pause();
        if( promise && promise.catch ){ promise.catch(function(){}); }
        // nothing decoded yet ( ios ) : show the video once the kick had time to load a frame
        setTimeout(reveal, 1200);
        return true;
    }
    // a few tries of each kind : touchend / click count as a user gesture where autoplay is blocked,
    // the others ( soft ) are enough where it is not
    function arm(){ state.soft = 4; state.hard = 4; }
    var gestures = ['touchstart', 'touchend', 'click', 'pointerdown', 'wheel', 'keydown', 'scroll'];
    function onGesture(event){
        var hard = event.type == 'touchend' || event.type == 'click';
        if( (hard? state.hard: state.soft) <= 0 ) return;
        if( kick() ){
            if( hard ){ state.hard--; }else{ state.soft--; }
        }
    }
    gestures.forEach(function(type){ window.addEventListener(type, onGesture, { passive: true }); });
    // back on the page ( tab switch, app switch, back / forward cache ) : start on the right frame,
    // and ios may have dropped the decoder meanwhile
    function onResume(event){
        if( document.hidden || (event.type == 'pageshow' && !event.persisted) ) return;
        state.snap = true;
        arm();
    }
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('pageshow', onResume);
    var observers = [];

    video.addEventListener('loadedmetadata', function(){
        state.map = Pixe.scrollVideoMap(config, video.duration);
    });
    video.addEventListener('loadeddata', reveal);
    video.addEventListener('seeked', reveal);

    function setSource(url){
        if( state.loading == url ) return;
        state.loading = url;
        arm();

        var time = video.currentTime || 0;
        var apply = function(objectUrl){
            if( state.loading != url ) return;
            if( video.dataset.objectUrl ){ URL.revokeObjectURL(video.dataset.objectUrl); }
            video.dataset.objectUrl = objectUrl || '';
            video.preload = 'auto';
            video.src = objectUrl || url;
            video.load();
            video.addEventListener('loadedmetadata', function(){
                if( time ){ video.currentTime = Math.min(time, video.duration - 0.05); }
            }, { once: true });
        };

        // load the whole file first so seeking never waits for the network
        if( window.fetch && window.URL && URL.createObjectURL ){
            fetch(url).then(function(response){
                if( !response.ok ) throw new Error(response.status);
                return response.blob();
            }).then(function(blob){
                apply(URL.createObjectURL(blob));
            }).catch(function(){ apply(''); });
        }else{
            apply('');
        }
    }

    function load(){
        var device = getDevice();
        if( device == state.device ) return;
        state.device = device;
        setSource(getSource(device));
    }

    // reduced motion : still frame only
    if( reduced ){
        if( config.reduced != 'poster' || !stage.querySelector('.pixe-sv-poster') ){
            video.preload = 'metadata';
            video.src = getSource(getDevice());
            video.addEventListener('loadedmetadata', function(){
                video.currentTime = (config.reduced == 'last')? Math.max(0, video.duration - 0.05): 0;
            }, { once: true });
        }
        return;
    }

    // rootMargin is ignored for the implicit root inside an iframe ( e.g. a preview frame )
    function getObserverOptions(options){
        if( window.self !== window.top ){
            try{
                new IntersectionObserver(function(){}, { root: document });
                options.root = document;
            }catch(e){}
        }
        return options;
    }

    // lazy load
    if( config.preload == 'eager' || !('IntersectionObserver' in window) ){
        load();
    }
    if( 'IntersectionObserver' in window ){
        observers.push(new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                if( entry.isIntersecting ){ load(); }
            });
        }, getObserverOptions({ rootMargin: '150% 0px 150% 0px' })));

        observers.push(new IntersectionObserver(function(entries){
            entries.forEach(function(entry){
                // back in view ( or a page opened part way down ) : start on the right frame, no catching up
                if( entry.isIntersecting && !state.visible ){ state.snap = true; }
                state.visible = entry.isIntersecting;
            });
        }));
        observers.forEach(function(observer){ observer.observe(track); });
    }else{
        state.visible = true;
    }

    // swap the file when crossing a breakpoint, keep the position
    var resizeTimer;
    function onResize(){
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function(){
            if( state.device && getDevice() != state.device ){
                state.device = '';
                load();
            }
        }, 200);
    }
    window.addEventListener('resize', onResize);

    // the element left the page ( e.g. the editor Preview stage ) : free the file and the listeners
    function destroy(){
        state.loading = '';
        if( video.dataset.objectUrl ){ URL.revokeObjectURL(video.dataset.objectUrl); video.dataset.objectUrl = ''; }
        video.removeAttribute('src');
        gestures.forEach(function(type){ window.removeEventListener(type, onGesture); });
        document.removeEventListener('visibilitychange', onResume);
        window.removeEventListener('pageshow', onResume);
        window.removeEventListener('resize', onResize);
        clearTimeout(resizeTimer);
        observers.forEach(function(observer){ observer.disconnect(); });
    }

    Pixe.scrollVideoInstances = Pixe.scrollVideoInstances || [];
    Pixe.scrollVideoInstances.push(function(){
        if( !element.isConnected ){
            destroy();
            return false;
        }
        // the scroll position sets the frame, the file itself never plays
        if( !video.paused ){ video.pause(); }
        if( !state.visible ) return;

        var rect = track.getBoundingClientRect();
        var range = rect.height - window.innerHeight;
        var progress = range > 0? Math.min(Math.max(-rect.top / range, 0), 1): 0;

        // editor timeline : the container is frozen at the playhead %
        if( typeof track.pixeScrollMotionFreeze == 'number' ){
            progress = Math.min(Math.max(track.pixeScrollMotionFreeze / 100, 0), 1);
        }

        if( state.snap ){
            state.snap = false;
            state.current = progress;
        }else if( state.smooth > 0 && state.smooth < 1 ){
            state.current += (progress - state.current) * state.smooth;
            if( Math.abs(progress - state.current) < 0.0005 ){ state.current = progress; }
        }else{
            state.current = progress;
        }

        var frame = Pixe.scrollVideoTime(state.map, state.current, config.easing);
        video.style.transform = (frame.hold >= 0 && state.breathe)? 'scale(' + (1 + state.breathe * Math.sin(Math.PI * frame.hold)) + ')': '';

        if( video.readyState < 1 || !video.duration ) return;

        var time = Math.min(Math.max(frame.time, 0), video.duration - 0.05);
        if( !video.seeking ){
            state.seekAt = 0;
            state.stuck = 0;
            if( Math.abs(video.currentTime - time) > 0.01 ){ video.currentTime = time; }
        }else if( !state.seekAt ){
            state.seekAt = Date.now();
        }else if( Date.now() - state.seekAt > 400 ){
            // a seek that never ends freezes the scene : ask again, the third time wake the file again
            state.seekAt = 0;
            state.stuck++;
            if( state.stuck >= 3 ){
                state.stuck = 0;
                arm();
                kick();
            }else{
                video.currentTime = time;
            }
        }
    });

    // one frame loop for every instance, it stops when the last one is removed ( e.g. editor Preview off )
    if( !Pixe.scrollVideoTicking ){
        Pixe.scrollVideoTicking = true;
        var tick = function(){
            Pixe.scrollVideoInstances = Pixe.scrollVideoInstances.filter(function(update){ return update() !== false; });
            if( Pixe.scrollVideoInstances.length ){
                window.requestAnimationFrame(tick);
            }else{
                Pixe.scrollVideoTicking = false;
            }
        };
        window.requestAnimationFrame(tick);
    }
};
<?php
    }
    function scroll_video_script(){
?>
// Scroll Motion "Sync to timeline" : rewrite the synced triggers before the Pro runtime reads data-scroll-motion
// ( runs right away, Pixe.ready callbacks of the Scroll Motion runtime come later )
(function(){
    function round(value){ return Math.round(Math.min(Math.max(value, 0), 100) * 10) / 10; }

    document.querySelectorAll('.pixe-bg-scroll .pixe-scroll-video').forEach(function(element){
        var wrapper = element.closest('.pixe-wrapper');
        var edges = Pixe.getWrapperScrollTimeline(wrapper);
        if( !edges ) return;

        wrapper.querySelectorAll('[data-scroll-motion]').forEach(function(layer){
            if( layer.parentElement.closest('.pixe-wrapper') !== wrapper ) return;
            var data;
            try{ data = JSON.parse(layer.getAttribute('data-scroll-motion') || 'null'); }catch(e){ return; }
            if( !data || !data.d || !data.d.sync ) return;

            var triggers;
            if( data.d.sync == 'scene' ){
                triggers = { st: 0, et: 100 };
            }else{
                var edge = Pixe.scrollVideoSegment(edges, data.d.sync);
                if( !edge ) return;
                var leadIn = parseFloat(data.d['sync-in']), leadOut = parseFloat(data.d['sync-out']);
                if( isNaN(leadIn) ){ leadIn = 4; }
                if( isNaN(leadOut) ){ leadOut = 3; }
                triggers = { st: round(edge[0] - leadIn), pt: round(edge[1]), et: round(edge[1] + leadOut) };
            }

            // same triggers on every device map that exists
            ['d', 't', 'm'].forEach(function(device){
                if( !data[device] ) return;
                Object.keys(triggers).forEach(function(key){ data[device][key] = String(triggers[key]); });
            });
            layer.setAttribute('data-scroll-motion', JSON.stringify(data));
        });
    });
})();
Pixe.ready(function(){
    document.querySelectorAll('.pixe-bg-scroll .pixe-scroll-video').forEach(function(element){
        Pixe.initScrollVideo(element);
    });
});
<?php
    }
    \Pixe_Dependency::get()->register_core_script('scroll-video', 'Pixebuilder\Element\scroll_video_core_script');
    \Pixe_Dependency::get()->register_script('scroll-video', 'Pixebuilder\Element\scroll_video_script');
