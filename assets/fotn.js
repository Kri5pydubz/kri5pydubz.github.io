// Fight of the Night config. videoId = latest fight (plays first); playlistId = the Fight of the Night playlist.
window.DUBZ_FOTN = { videoId: 'WthTT_jlRwg', playlistId: 'PLQdDqm27zkIE' };
// Click-to-play: shows the thumbnail and a play button; the youtube-nocookie.com iframe only loads after a click.
(function(){
  function run(){
    var c=window.DUBZ_FOTN||{}, box=document.getElementById('fotn-player'); if(!box) return;
    var src='';
    if(c.videoId) src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(c.videoId)+'?autoplay=1&rel=0'+(c.playlistId?'&list='+encodeURIComponent(c.playlistId):'');
    else if(c.playlistId) src='https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(c.playlistId)+'&autoplay=1&rel=0';
    if(!src) return;
    var b=document.createElement('button');
    b.type='button';
    b.className='fotn-play';
    b.setAttribute('aria-label','Play Fight of the Night: Kri5py vs SAMURAI GOOSE');
    if(c.videoId) b.style.backgroundImage='url(https://i.ytimg.com/vi/'+encodeURIComponent(c.videoId)+'/hqdefault.jpg)';
    var icon=document.createElement('span'); icon.className='fotn-play-icon'; icon.setAttribute('aria-hidden','true'); icon.textContent='\u25B6';
    b.appendChild(icon);
    b.addEventListener('click', function(){
      var f=document.createElement('iframe');
      f.src=src;
      f.title='Fight of the Night';
      f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen=true;
      box.innerHTML='';
      box.appendChild(f);
      box.classList.add('has-video');
      f.focus();
    });
    box.innerHTML='';
    box.appendChild(b);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
