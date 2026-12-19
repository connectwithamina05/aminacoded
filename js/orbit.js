'use strict';
// Preserve all 15 artwork assets; rotate their projected circle, not the character.
(() => {
  const stage = document.querySelector('#hero-interactive');
  const character = stage?.querySelector('.hero-character');
  const icons = [...(stage?.querySelectorAll('.hero-orbit-icon') || [])];
  if (!stage || !character || !icons.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fullTurn = Math.PI * 2, interval = fullTurn / icons.length;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let angle = 0, reveal = 0, target = 0, manual = true, visible = true;
  let dragging = null, velocity = 0, frame = 0, previousTime = 0;
  let introStart = null, introOffset = 0, introDone = false;
  let context = null, lastSound = -Infinity, tickAngle = 0;
  let rect = stage.getBoundingClientRect();
  const refreshRect = () => {rect = stage.getBoundingClientRect()};
  // Sound is enabled only by an intentional pointer or keyboard gesture.
  // An unsupported or blocked AudioContext never interrupts the orbit.
  async function unlockAudio() {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context ||= new Audio();
      if (context.state !== 'running') await context.resume();
    } catch (_) {}
  }
  function tick() {
    if (context?.state !== 'running' || performance.now()-lastSound < 105) return false;
    try {
      const start = context.currentTime;
      const source = context.createOscillator(), volume = context.createGain();
      source.type = 'triangle';
      source.frequency.setValueAtTime(780,start);
      source.frequency.exponentialRampToValueAtTime(290,start+.045);
      volume.gain.setValueAtTime(.001,start);
      volume.gain.exponentialRampToValueAtTime(.045,start+.004);
      volume.gain.exponentialRampToValueAtTime(.001,start+.055);
      source.connect(volume).connect(context.destination);
      source.start(start);source.stop(start+.06);
      source.onended=()=>{source.disconnect();volume.disconnect()};
      lastSound = performance.now();
      return true;
    } catch (_) { return false; }
  }
  // Freeze the nudge at its current angle if the visitor starts moving the ring.
  function cancelIntro() {
    angle += introOffset;
    introOffset=0;introStart=null;introDone=true;
  }
  function updateTarget() {
    // Collapse during the initial hero scroll, even before the portrait leaves the viewport.
    const section = stage.closest('.hero');
    const start = section.getBoundingClientRect().top + window.scrollY - 76;
    const travel = Math.max(180, stage.clientHeight * .9);
    const progress = clamp((window.scrollY - Math.max(0,start))/travel,0,1);
    target = visible && manual ? 1-progress : 0;
    if (reduced.matches) {reveal = target;cancelIntro();}
    else if (introStart!==null && target<.65) cancelIntro();
    schedule();
  }
  function render() {
    const spread = .12 + .88*reveal;
    const opacity = clamp(reveal * 1.8-.2,0,1);
    icons.forEach((icon,index) => {
      const theta = angle + introOffset - Math.PI/2 + index*interval;
      const depth = Math.sin(theta);
      const x = 50 + Math.cos(theta)*42*spread;
      const y = 50 + depth*42*spread;
      const scale = (.35+.65*reveal)*(.93+.13*depth);
      icon.style.left = x+'%';
      icon.style.top = y+'%';
      icon.style.opacity = opacity;
      icon.style.transform = `translate(-50%,-50%) rotate(${Math.cos(theta)*10}deg) scale(${scale})`;
      // Near half stacks above the girl, far half behind; collapse fully behind her.
      icon.style.zIndex = reveal > .58 && depth > .05 ? String(4+Math.round(depth*10)) : '1';
      icon.style.pointerEvents = opacity>.55 && reveal>.45 ? 'auto' : 'none';
    });
    character.setAttribute('aria-pressed',String(manual && target > .12));
    stage.classList.toggle('orbit-open',reveal>.3);
  }
  function schedule() {if (!frame) frame = requestAnimationFrame(animate);}
  function animate(now) {
    frame = 0;
    const dt = previousTime ? Math.min(32,now-previousTime) : 16;
    previousTime=now;
    if (reduced.matches) {reveal=target;velocity=0;}
    else {
      reveal += (target-reveal)*(1-Math.exp(-dt/115));
      if (Math.abs(target-reveal)<.002) reveal=target;
      if (!dragging && Math.abs(velocity)>.00002) {
        angle += velocity*dt;
        velocity *= Math.pow(.89,dt/16);
      } else if(!dragging) velocity=0;
    }
    // Once, after the icons emerge, give the ring a silent 12-degree nudge
    // and settle back into its original composition.
    if (!introDone && !dragging && visible && target>.65 && reveal>.65 && !reduced.matches) {
      if (introStart===null) introStart=now;
      const progress=clamp((now-introStart)/1400,0,1);
      introOffset=(Math.PI/15)*Math.sin(Math.PI*progress)**2;
      if (progress===1) {introOffset=0;introStart=null;introDone=true;}
    }
    render();
    if (Math.abs(target-reveal)>.002 || Math.abs(velocity)>.00002 && !dragging || introStart!==null) schedule();
    else previousTime=0;
  }
  function pointAngle(e) {
    return Math.atan2((e.clientY-rect.top-rect.height/2)/rect.height,(e.clientX-rect.left-rect.width/2)/rect.width);
  }
  function delta(a,b) {return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
  function rotateBy(value, intentional=false) {
    angle += value;
    if (intentional && Math.abs(angle-tickAngle)>=interval*.55) {
      tickAngle=angle;
      if (tick() && dragging) dragging.played=true;
    }
    schedule();
  }
  stage.addEventListener('pointerdown',e=>{
    if (e.button!==0 || e.target.closest('.hero-character') || reveal<.44) return;
    // Touch rotation starts on an icon, leaving the rest of the hero free for page scrolling.
    if (e.pointerType==='touch' && !e.target.closest('.hero-orbit-icon')) return;
    refreshRect();resetTilt();cancelIntro();velocity=0;tickAngle=angle;
    dragging={id:e.pointerId,theta:pointAngle(e),time:performance.now(),moved:false,played:false,startX:e.clientX,startY:e.clientY};
    void unlockAudio();
    stage.setPointerCapture(e.pointerId);stage.classList.add('orbit-dragging');
    if(e.pointerType!=='touch') e.preventDefault();
  });
  function resetTilt() {stage.style.setProperty('--hero-rx','0deg');stage.style.setProperty('--hero-ry','0deg');}
  stage.addEventListener('pointerleave',resetTilt);
  stage.addEventListener('pointermove',e=>{
    if (!dragging) {
      if (e.pointerType==='mouse' && !reduced.matches) {
        refreshRect();
        stage.style.setProperty('--hero-rx',`${-((e.clientY-rect.top)/rect.height-.5)*10}deg`);
        stage.style.setProperty('--hero-ry',`${((e.clientX-rect.left)/rect.width-.5)*10}deg`);
      }
      return;
    }
    if (dragging.id!==e.pointerId) return;
    if (!dragging.moved && Math.hypot(e.clientX-dragging.startX,e.clientY-dragging.startY)<4) return;
    const now=performance.now(), theta=pointAngle(e), difference=delta(theta,dragging.theta);
    dragging.moved=true;
    velocity=clamp(difference/Math.max(10,now-dragging.time),-.012,.012);
    dragging.theta=theta;dragging.time=now;
    rotateBy(difference,true);
  });
  function finish(e, cancelled=false) {
    if (!dragging || dragging.id!==e.pointerId) return;
    if (!dragging.moved || cancelled || reduced.matches || performance.now()-dragging.time>90) velocity=0;
    // Touch browsers may allow audio only at pointerup. Play one quiet tick
    // after a real drag if playback wasn't available earlier in that gesture.
    if (!cancelled && dragging.moved && !dragging.played)
      void unlockAudio().then(()=>tick());
    dragging=null;stage.classList.remove('orbit-dragging');
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    schedule();
  }
  stage.addEventListener('pointerup',e=>finish(e));
  stage.addEventListener('pointercancel',e=>finish(e,true));
  stage.addEventListener('lostpointercapture',e=>finish(e,true));
  character.addEventListener('click',()=>{cancelIntro();manual=!manual; velocity=0;updateTarget()});
  character.addEventListener('keydown',e=>{
    if (['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)) {
      e.preventDefault();cancelIntro();manual=true;updateTarget();
      rotateBy((e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)*interval);
      void unlockAudio().then(()=>tick());
    } else if(e.key==='Escape') {cancelIntro();manual=false;updateTarget();}
  });
  window.addEventListener('scroll',updateTarget,{passive:true});
  window.addEventListener('resize',()=>{refreshRect();updateTarget()},{passive:true});
  reduced.addEventListener('change',()=>{resetTilt();updateTarget()});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible){velocity=0;manual=true;}
      updateTarget();
    },{rootMargin:'0px 0px 75px 0px'}).observe(stage);
  }
  stage.classList.add('orbit-ready');
  updateTarget();
})();
