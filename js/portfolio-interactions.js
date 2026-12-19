'use strict';
// Coffee: one automatic reveal on entry, plus the existing hover, tap and keyboard controls.
(() => {
  const stage = document.querySelector('#about-interactive.about-coffee');
  if (!stage) return;
  const character = stage.querySelector('.about-coffee-character');
  const bubble = stage.querySelector('.about-coffee-bubble');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let hovered = false, pinned = false, auto = false, discovered = false, dismissed = false, timer;
  function render() {
    const active = (hovered || pinned || auto) && !dismissed;
    stage.classList.toggle('is-coffee-active', active);
    character.setAttribute('aria-expanded', String(active));
    bubble.setAttribute('aria-hidden', String(!active));
  }
  function resetTilt() {
    for (const name of ['--coffee-rx','--coffee-ry','--coffee-x','--coffee-y']) stage.style.removeProperty(name);
  }
  function stopAuto() {clearTimeout(timer); auto = false;}
  function discover() {
    if (discovered) return;
    discovered = true; auto = true; dismissed = false; render();
    timer = setTimeout(() => {auto = false; render();}, 6500);
  }
  character.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      hovered = true; dismissed = false; render();
    }
  });
  character.addEventListener('pointermove', e => {
    if (!hovered || reduced.matches || dismissed) return;
    const rect = character.getBoundingClientRect();
    const x=Math.max(-1, Math.min(1,(e.clientX-rect.left)/rect.width*2-1));
    const y=Math.max(-1, Math.min(1,(e.clientY-rect.top)/rect.height*2-1));
    stage.style.setProperty('--coffee-rx',(-y*5).toFixed(2)+'deg');
    stage.style.setProperty('--coffee-ry',(x*6).toFixed(2)+'deg');
    stage.style.setProperty('--coffee-x',(x*5).toFixed(2)+'px');
    stage.style.setProperty('--coffee-y',(y*4).toFixed(2)+'px');
  });
  character.addEventListener('pointerleave', () => {hovered=false; dismissed=false; resetTilt(); render();});
  character.addEventListener('pointercancel', () => {hovered=false; resetTilt(); render();});
  character.addEventListener('click', e => {
    if (hovered && e.detail !== 0) return;
    const wasActive = auto || pinned;
    stopAuto(); pinned = !wasActive; dismissed=false; render();
  });
  document.addEventListener('pointerdown', e => {
    if (!character.contains(e.target) && pinned) {pinned=false; resetTilt(); render();}
  });
  character.addEventListener('keydown', e => {
    if (e.key === 'Escape') {stopAuto(); pinned=false; dismissed=true; resetTilt(); render();}
  });
  character.addEventListener('blur', () => {pinned=false; render();});
  reduced.addEventListener('change', resetTilt);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      stage.classList.toggle('is-offscreen', !entry.isIntersecting);
      if (entry.isIntersecting && entry.intersectionRatio >= .3) discover();
      if (!entry.isIntersecting) {stopAuto(); hovered=pinned=false; resetTilt(); render();}
    }, {threshold:[0,.3]}).observe(stage);
  } else discover();
})();

// Only animate demonstrations and the process line while in view.
(() => {
  const zones=[...document.querySelectorAll('.live-demo,.motion-zone')];
  if(!('IntersectionObserver' in window)){zones.forEach(zone=>zone.classList.add('is-in-view','has-started'));return;}
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('has-started');entry.target.classList.toggle('is-in-view',entry.isIntersecting);});
  },{threshold:.05});
  zones.forEach(zone=>observer.observe(zone));
})();
