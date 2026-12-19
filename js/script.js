'use strict';
// Edit your social links in index.html.
const root=document.body;
const themeToggle=document.getElementById('theme-toggle');
function updateTheme(isDark){root.classList.toggle('dark',isDark);themeToggle.setAttribute('aria-label',isDark?'Switch to light theme':'Switch to dark theme');themeToggle.setAttribute('aria-pressed',String(isDark));document.querySelector('meta[name="theme-color"]').setAttribute('content',isDark?'#0c0c0c':'#fffefb');}
let savedTheme=null;try{savedTheme=localStorage.getItem('amina-theme')}catch(e){}
updateTheme(savedTheme==='dark');themeToggle.addEventListener('click',()=>{const next=!root.classList.contains('dark');updateTheme(next);try{localStorage.setItem('amina-theme',next?'dark':'light')}catch(e){}});
const menuToggle=document.getElementById('menu-toggle'),navLinks=document.getElementById('nav-links');
menuToggle.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close menu':'Open menu');});
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open menu');}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navLinks.classList.contains('open')){navLinks.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open menu');menuToggle.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.nav')&&navLinks.classList.contains('open')){navLinks.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open menu');}});
// One responsive liquid-glass lens, rather than separate backgrounds on menu links.
(() => {
  const links = [...navLinks.querySelectorAll('a')];
  if (!links.length) return;
  let selected = links.find(link => link.getAttribute('href') === window.location.hash) || links[0];
  let preview = null;
  const place = link => {
    if (!link || !link.offsetWidth || !link.offsetHeight) return;
    navLinks.style.setProperty('--bubble-x', link.offsetLeft + 'px');
    navLinks.style.setProperty('--bubble-y', link.offsetTop + 'px');
    navLinks.style.setProperty('--bubble-w', link.offsetWidth + 'px');
    navLinks.style.setProperty('--bubble-h', link.offsetHeight + 'px');
    navLinks.classList.add('has-bubble');
  };
  const select = link => {
    selected = link;
    links.forEach(item => {
      if (item === link) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    });
    preview = null;
    place(selected);
  };
  const restore = () => { preview = null; place(selected); };
  links.forEach(link => {
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      preview = link;
      place(link);
    });
    link.addEventListener('focus', () => { preview = link; place(link); });
    link.addEventListener('click', () => select(link));
  });
  navLinks.addEventListener('pointerleave', restore);
  navLinks.addEventListener('focusout', event => {
    if (!navLinks.contains(event.relatedTarget)) restore();
  });
  window.addEventListener('hashchange', () => {
    const link = links.find(item => item.getAttribute('href') === window.location.hash);
    if (link) select(link);
    else if (!window.location.hash) select(links[0]);
  });
  menuToggle.addEventListener('click', () => requestAnimationFrame(() => place(preview || selected)));
  window.addEventListener('resize', () => place(preview || selected));
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => place(preview || selected)).observe(navLinks);
  }
  if (document.fonts) document.fonts.ready.then(() => place(preview || selected));
  select(selected);
})();
document.getElementById('year').textContent=new Date().getFullYear();
const dialog=document.getElementById('lightbox'),dialogImage=document.getElementById('lightbox-image'),dialogCaption=document.getElementById('lightbox-caption');
let lastGalleryTrigger=null;
document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{lastGalleryTrigger=button;dialogImage.src=button.dataset.image;dialogImage.alt=button.querySelector('img')?.alt||'Gallery preview';dialogCaption.textContent=button.dataset.caption||'';dialog.showModal();}));
document.getElementById('lightbox-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{lastGalleryTrigger?.focus();});
