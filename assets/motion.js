(() => {
  'use strict';
  const root = document.documentElement;
  const button = document.querySelector('.motion-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'edudare-motion';
  const cards = document.querySelectorAll('.services article, .posts article, .plans article');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  let enabled = !preference.matches;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'paused') enabled = false;
    else if (saved === 'playing' && !preference.matches) enabled = true;
  } catch { /* Local file viewers may restrict site storage. */ }

  function applyMotion(playing) {
    enabled = playing;
    root.classList.toggle('motion-off', !enabled);
    root.classList.toggle('motion-on', enabled);
    button.title = enabled ? 'Pause animations' : 'Play animations';
    button.setAttribute('aria-label',button.title);
    if (!playing) {
      cards.forEach(clearTilt);
      document.querySelectorAll('.enter').forEach(el=>el.classList.remove('enter'));
    }
    document.dispatchEvent(new CustomEvent('edudaremotion', {detail:enabled}));
  }
  button.hidden = false;
  applyMotion(enabled);
  if(enabled) {
    root.classList.add('arriving');
    setTimeout(()=>root.classList.remove('arriving'),1200);
  }
  button.addEventListener('click', () => {
    applyMotion(!enabled);
    try { localStorage.setItem(storageKey, enabled ? 'playing' : 'paused'); } catch {}
  });
  preference.addEventListener('change', e => {
    if (e.matches) applyMotion(false);
    else {
      let paused = false;
      try { paused = localStorage.getItem(storageKey) === 'paused'; } catch {}
      applyMotion(!paused);
    }
  });

  // Sections are fully readable before JS loads and after motion is paused.
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting})=>{
        if (!isIntersecting) return;
        reveal.unobserve(target);
        if (!enabled || target.getBoundingClientRect().top < 0) return;
        target.classList.add('enter');
        target.addEventListener('animationend',e=>{
          if(e.target === target) target.classList.remove('enter');
        });
      });
    },{threshold:.07});
    document.querySelectorAll('.intro,.console-shell,.highlight,.service-intro,.pair article,.center,.answers,.enquiry,.posts article,.story .figure,.post-cta').forEach(el=>{
      const parent = el.parentElement;
      const index = Array.from(parent.children).indexOf(el);
      const delay = parent.matches('.pair,.posts,.highlights .wrap') ? index % 3 * 65 : 0;
      el.style.setProperty('--wait',delay+'ms');
      reveal.observe(el);
    });
    const ambient=new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.target.classList.toggle('offstage',!entry.isIntersecting));
    });
    document.querySelectorAll('.hero,.services,.console').forEach(el=>ambient.observe(el));
  }

  // Tilt only non-form surfaces. Use a frame to group rapid pointer events.
  function clearTilt(card) {
    cancelAnimationFrame(card.frame);
    card.classList.remove('tilted');
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
    card.style.removeProperty('--light-x');
    card.style.removeProperty('--light-y');
  }
  cards.forEach(card=>{
    card.addEventListener('pointermove',e=>{
      if (!enabled || !finePointer.matches || e.pointerType === 'touch') return;
      cancelAnimationFrame(card.frame);
      card.frame=requestAnimationFrame(()=>{
        const rect=card.getBoundingClientRect();
        const x=(e.clientX-rect.left)/rect.width;
        const y=(e.clientY-rect.top)/rect.height;
        card.style.setProperty('--rx', ((.5-y)*6).toFixed(2)+'deg');
        card.style.setProperty('--ry', ((x-.5)*7).toFixed(2)+'deg');
        card.style.setProperty('--light-x',Math.round(x*100)+'%');
        card.style.setProperty('--light-y',Math.round(y*100)+'%');
        card.classList.add('tilted');
      });
    });
    ['pointerleave','pointercancel','focusin'].forEach(ev=>card.addEventListener(ev,()=>clearTilt(card)));
  });
  document.querySelectorAll('.filters button').forEach(btn=>btn.addEventListener('click',()=>{
    if(!enabled) return;
    document.querySelectorAll('.posts article:not([hidden])').forEach((card,index)=>{
      clearTilt(card);
      card.classList.remove('enter');
      card.style.setProperty('--wait',index%3*60+'ms');
      requestAnimationFrame(()=>{ if(enabled)card.classList.add('enter'); });
    });
  }));
})();
