(() => {
 const plan = document.querySelector('#plan');
 if (!plan) return;
 const options = {
  review: 'Google Review Management ($29/month)',
  profile: 'Google Business Profile Management ($49/month)',
  growth: 'Google Growth Package ($69/month)'
 };
 const slug = new URLSearchParams(location.search).get('plan');
 if (Object.prototype.hasOwnProperty.call(options, slug)) {
   plan.value = options[slug];
   const badge = document.querySelector('#selected-plan');
   badge.textContent = 'Selected plan: ' + options[slug];
   badge.hidden = false;
 }
 const form=document.querySelector('#onboarding-form');const btn=form.querySelector('button[type="submit"]');const status=document.querySelector('#form-status');let sending=false;let timer;
 form.addEventListener('submit',e=>{
  if(sending){e.preventDefault();return;}
  if(e.defaultPrevented||!form.reportValidity())return;
  sending=true;btn.disabled=true;btn.textContent='Sending…';form.setAttribute('aria-busy','true');status.textContent='Submitting your setup details…';
  timer=setTimeout(()=>{status.textContent='Still sending. Please keep this page open and do not resend.'},9000);
 });
 addEventListener('pageshow',e=>{if(e.persisted){sending=false;btn.disabled=false;btn.textContent='Submit setup details';status.textContent='';form.removeAttribute('aria-busy');clearTimeout(timer);}});
})();
