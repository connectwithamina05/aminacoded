'use strict';
(() => {
  const form = document.getElementById('quote-form');
  if(!form) return;
  const panels = [...form.querySelectorAll('.quote-step')];
  const progress = form.querySelector('.quote-progress-track');
  const label = document.getElementById('quote-step-label');
  const kicker = document.getElementById('quote-step-kicker');
  const feedback = document.getElementById('quote-feedback');
  const retry = document.getElementById('quote-retry');
  const back = document.getElementById('quote-back');
  const next = document.getElementById('quote-next');
  const nextLabel = document.getElementById('quote-next-label');
  const other = document.getElementById('other-website');
  const websiteDetails = document.getElementById('website-details');
  const custom = document.getElementById('custom-budget-field');
  const amount = document.getElementById('budget-amount');
  const detail = document.getElementById('quote-contact-detail');
  const detailLabel = document.getElementById('contact-detail-label');
  const message = document.getElementById('quote-message');
  const destination = document.getElementById('footer-whatsapp').href; // Existing portfolio's verified wa.me URL.
  const labels = ['THE WEBSITE','PROJECT SIZE','THE BUDGET','YOUR DETAILS'];
  const methodSettings = {
    WhatsApp: {label:'Your WhatsApp number',placeholder:'+92 300 1234567',type:'tel',autocomplete:'tel'},
    Instagram: {label:'Your Instagram username',placeholder:'@yourusername',type:'text',autocomplete:'off'},
    Email: {label:'Your email address',placeholder:'you@example.com',type:'email',autocomplete:'email'},
  };
  const detailsByMethod = {};
  let step = 0, method = '', busy = false;
  function selected(name){return form.querySelector(`input[name="${name}"]:checked`)?.value || '';}
  function status(text = '', kind = '') {
    feedback.hidden = !text;
    feedback.textContent = text;
    feedback.dataset.kind = kind;
  }
  function clearFeedback(){status();retry.hidden=true;}
  function syncConditional() {
    const isOther=selected('website_type')==='Something Else';
    other.hidden=!isOther;websiteDetails.required=isOther;
    const isCustom=selected('budget_choice')==='custom';
    custom.hidden=!isCustom;amount.required=isCustom;
    const newMethod=selected('contact_method');
    if(newMethod && newMethod!==method){
      if(method) detailsByMethod[method]=detail.value;
      method=newMethod;
      const config=methodSettings[method];
      detailLabel.textContent=config.label;detail.placeholder=config.placeholder;detail.type=config.type;detail.autocomplete=config.autocomplete;
      detail.value=detailsByMethod[method]||'';
    }
  }
  function show(index, focus = true) {
    step=index;
    panels.forEach((panel,i)=>{panel.hidden=i!==step;panel.classList.toggle('quote-step-active',i===step);});
    label.textContent=`Step ${step+1} of ${panels.length}`;
    kicker.textContent=`${String(step+1).padStart(2,'0')} / ${labels[step]}`;
    progress.setAttribute('aria-valuenow',String(step+1));
    [...progress.children].forEach((bar,i)=>bar.classList.toggle('is-filled',i<=step));
    nextLabel.textContent=step===panels.length-1?'Send My Quote':'Continue';
    back.hidden=step===0;
    clearFeedback();syncConditional();
    if(focus){
      const heading=panels[step].querySelector('h3');
      heading.focus({preventScroll:true});
      if(heading.getBoundingClientRect().top<0 || heading.getBoundingClientRect().bottom>innerHeight) {
        heading.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
    }
  }
  function fail(text,field) {
    status(text,'error');
    field?.focus();
    return false;
  }
  function validate(index) {
    if(index===0){
      if(!selected('website_type')) return fail('Pick a website type to continue.',form.querySelector('[name="website_type"]'));
      if(selected('website_type')==='Something Else'&&!websiteDetails.value.trim()) return fail('Tell me a little about the website you have in mind.',websiteDetails);
    }
    if(index===1&&!selected('project_size')) return fail('Choose the size that feels closest to your project.',form.querySelector('[name="project_size"]'));
    if(index===2){
      if(!selected('budget_choice')) return fail('Choose a suggested budget or enter your own.',form.querySelector('[name="budget_choice"]'));
      if(selected('budget_choice')==='custom'&&(!amount.validity.valid||!Number.isFinite(amount.valueAsNumber)||amount.valueAsNumber<=0)) return fail('Enter a positive budget in USD (for example, 450 or 450.50).',amount);
    }
    if(index===3){
      if(!selected('contact_method')) return fail('Choose how you would like me to contact you.',form.querySelector('[name="contact_method"]'));
      const value=detail.value.trim();
      if(!value) return fail('Please enter your contact details so I can reply.',detail);
      if(method==='Email'&&!detail.validity.valid) return fail('Please enter a valid email address.',detail);
      if(method==='WhatsApp'&&(!/^\+?[\d\s().-]+$/.test(value)||value.replace(/\D/g,'').length<7||value.replace(/\D/g,'').length>15)) return fail('Enter a valid WhatsApp number, including your country code if possible.',detail);
      if(method==='Instagram'&&!/^@?[a-zA-Z0-9._]{1,30}$/.test(value)) return fail('Enter your Instagram username, with or without the @.',detail);
    }
    return true;
  }
  function prepareURL() {
    const type=selected('website_type')==='Something Else'?`Something Else — ${websiteDetails.value.trim()}`:selected('website_type');
    const budget=selected('budget_choice')==='custom'?amount.valueAsNumber:Number(selected('budget_choice'));
    const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(budget);
    const lines=['NEW PROJECT INQUIRY',`Website Type: ${type}`,`Project Size: ${selected('project_size')}`,`Budget: ${usd} USD`,`Preferred Contact: ${selected('contact_method')}`,`Contact Details: ${detail.value.trim()}`];
    if(message.value.trim()) lines.push(`Additional Message: ${message.value.trim()}`);
    return destination+'?text='+encodeURIComponent(lines.join('\n\n'));
  }
  function handoff() {
    // Open during the intentional submit gesture, respecting popup restrictions.
    let chat=null, url;
    try {url=prepareURL();}
    catch (_) {status('I couldn’t prepare your inquiry. Please check your answers and try again.','error');return;}
    retry.href=url;retry.hidden=false;
    busy=true;next.disabled=true;back.disabled=true;form.setAttribute('aria-busy','true');
    nextLabel.textContent='Preparing…';status('Preparing your WhatsApp inquiry…');
    try {chat=window.open('about:blank','_blank');if(chat) chat.opener=null;} catch (_) {}
    setTimeout(()=>{
      try {
        if(!chat||chat.closed) throw new Error('Popup blocked');
        chat.location.href=url;
        status('Your inquiry is ready. Press Send in WhatsApp to deliver it to me.','success');
      } catch (_) {
        try {chat?.close();} catch (_) {}
        status('WhatsApp couldn’t open automatically. Use the link below to open your prepared message.','error');
      } finally {
        busy=false;next.disabled=false;back.disabled=false;form.removeAttribute('aria-busy');
        nextLabel.textContent='Send My Quote';
      }
    },220);
  }
  form.addEventListener('input',()=>{if(!busy){syncConditional();clearFeedback();}});
  form.addEventListener('change',()=>{if(!busy){syncConditional();clearFeedback();}});
  back.addEventListener('click',()=>{if(!busy&&step>0)show(step-1)});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(busy)return;
    if(!validate(step))return;
    if(step<3){show(step+1);return;}
    // Validate previous answers again; no step data is discarded when navigating.
    for(let i=0;i<3;i++){
      const prior=step;
      // Browser focus and feedback should land on the relevant card if an answer was altered.
      if((i===0&&(!selected('website_type')||(selected('website_type')==='Something Else'&&!websiteDetails.value.trim())))||
         (i===1&&!selected('project_size'))||
         (i===2&&(!selected('budget_choice')||(selected('budget_choice')==='custom'&&(!amount.validity.valid||!Number.isFinite(amount.valueAsNumber)||amount.valueAsNumber<=0))))){
        show(i);validate(i);return;
      }
      step=prior;
    }
    handoff();
  });
  show(0,false);
})();
