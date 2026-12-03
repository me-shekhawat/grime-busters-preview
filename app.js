// Progressive enhancement only: pages, links, metadata and content are static HTML.
const menuButton=document.querySelector('.menu-toggle');
const navigation=document.getElementById('main-nav');
const serviceGroup=document.querySelector('.nav-group');
const dropdown=document.querySelector('.dropdown-toggle');
function closeDropdown(){serviceGroup.classList.remove('open');dropdown.setAttribute('aria-expanded','false')}
function closeMenu(){navigation.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Open menu');closeDropdown()}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';navigation.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');if(!open)closeDropdown()});
dropdown.addEventListener('click',()=>{const open=dropdown.getAttribute('aria-expanded')!=='true';dropdown.setAttribute('aria-expanded',String(open));serviceGroup.classList.toggle('open',open)});
document.addEventListener('click',e=>{if(!serviceGroup.contains(e.target))closeDropdown();if(navigation.classList.contains('is-open')&&!navigation.contains(e.target)&&!menuButton.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const hadMenu=navigation.classList.contains('is-open');const hadDropdown=serviceGroup.classList.contains('open');closeMenu();if(hadMenu)menuButton.focus();else if(hadDropdown)dropdown.focus()}});
navigation.addEventListener('focusout',()=>{setTimeout(()=>{if(!navigation.contains(document.activeElement))closeDropdown()},0)});
window.matchMedia('(min-width:761px)').addEventListener('change',closeMenu);
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window&&!reduceMotion.matches&&!document.querySelector('.hero')){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}})},{threshold:0.08,rootMargin:'0px 0px 180px 0px'});document.querySelectorAll('[data-reveal]').forEach((el,i)=>{el.style.setProperty('--reveal-delay',`${(i%3)*65}ms`);el.classList.add('reveal-ready');observer.observe(el)});reduceMotion.addEventListener('change',e=>{if(e.matches){document.querySelectorAll('.reveal-ready').forEach(el=>el.classList.add('in-view'));observer.disconnect()}});}
const header=document.querySelector('.header');
const topButton=document.querySelector('.back-top');
let framePending=false;
function updateScroll(){header.classList.toggle('scrolled',window.scrollY>20);topButton.classList.toggle('visible',window.scrollY>700);framePending=false}
window.addEventListener('scroll',()=>{if(!framePending){framePending=true;requestAnimationFrame(updateScroll)}},{passive:true});updateScroll();
topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'}));
document.querySelectorAll('[data-comparison]').forEach(compare=>{const input=compare.querySelector('input[type=range]');input.addEventListener('input',()=>{compare.style.setProperty('--position',input.value+'%');input.setAttribute('aria-valuetext',`${input.value} percent before view`)})});
function setupFilters(buttonSelector,cardSelector,buttonKey,cardKey){document.querySelectorAll(buttonSelector).forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll(buttonSelector).forEach(other=>{other.classList.toggle('active',other===button);other.setAttribute('aria-pressed',String(other===button))});document.querySelectorAll(cardSelector).forEach(card=>{card.hidden=button.dataset[buttonKey]!=='all'&&button.dataset[buttonKey]!==card.dataset[cardKey]})}))}
setupFilters('[data-filter]','[data-category]','filter','category');
setupFilters('[data-service-filter]','[data-service-category]','serviceFilter','serviceCategory');
const galleryDialog=document.getElementById('gallery-dialog');
if(galleryDialog){document.querySelectorAll('.gallery-open').forEach(button=>button.addEventListener('click',()=>{const img=document.getElementById('gallery-large');img.src=button.dataset.image;img.alt=`${button.dataset.title} cleaning illustration`;document.getElementById('gallery-caption').textContent=button.dataset.title+' · Illustrative imagery; individual results vary.';galleryDialog.showModal()}));galleryDialog.querySelector('.dialog-close').addEventListener('click',()=>galleryDialog.close());galleryDialog.addEventListener('click',e=>{if(e.target===galleryDialog){const r=galleryDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)galleryDialog.close()}})}
const form=document.getElementById('quote-form');
if(form){const params=new URLSearchParams(location.search);const selected=params.get('service');if(Array.from(form.elements.service.options).some(o=>o.value===selected))form.elements.service.value=selected;const city=params.get('city');if(city)form.elements.city.value=city.slice(0,100);form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=new FormData(form);const body=`Hello Grime Busters,\n\nI'd like to request an exterior cleaning estimate and confirm availability.\n\nName: ${d.get('name')}\nPhone: ${d.get('phone')}\nEmail: ${d.get('email')}\nProperty: ${d.get('address')}\nCity: ${d.get('city')}\nService: ${d.get('service')}\n\nDetails:\n${d.get('message')||'None'}\n\nThank you!`;window.location.href=`mailto:grimebusterssoftwashllc@gmail.com?subject=${encodeURIComponent('Exterior cleaning estimate — '+d.get('service'))}&body=${encodeURIComponent(body)}`;document.getElementById('form-status').textContent='Your email draft is ready to open. Review and send it from your email app. If nothing opens, use the direct online form or call (615) 987-9820. This page has not sent a request.'})}

// Homepage choreography: native scrolling, one scheduled frame, no scroll interception.
if(document.querySelector('.hero')){
 document.body.classList.add('home-motion');
 const scene=document.querySelector('#the-difference .results-section');
 const comparison=scene.querySelector('[data-comparison]');
 const range=comparison.querySelector('input');
 const hint=comparison.querySelector('.compare-hint');
 const originalHint=hint.innerHTML;
 const hero=document.querySelector('.hero');
 const cards=[...document.querySelectorAll('.service-bento>*')];
 let manualComparison=false,scheduled=false;
 const clamp=n=>Math.max(0,Math.min(1,n));
 range.addEventListener('input',()=>{manualComparison=true;hint.innerHTML=originalHint});
 function renderMotion(){
  scheduled=false;
  if(reduceMotion.matches)return;
  const vh=innerHeight;
  const r=scene.getBoundingClientRect();
  const progress=clamp((vh*.8-r.top)/Math.max(1,r.height*.8));
  scene.style.setProperty('--scene-progress',progress);
  if(!manualComparison){
   const before=Math.round(100*(1-clamp((progress-.08)/.78)));
   comparison.style.setProperty('--position',before+'%');range.value=before;
   range.setAttribute('aria-valuetext',before+' percent before view');
  }
  const h=hero.getBoundingClientRect();
  hero.style.setProperty('--hero-drift',Math.min(110,Math.max(0,-h.top)*.18)+'px');
  cards.forEach((card,i)=>{
   const next=cards[i+1];
   const amount=next?clamp((vh*.72-next.getBoundingClientRect().top)/(vh*.5)):0;
   card.style.setProperty('--stack-scale',1-amount*.045);
  });
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(renderMotion)}}
 function configureMotion(){
  document.body.classList.toggle('scroll-scenes',!reduceMotion.matches);
  hint.innerHTML=reduceMotion.matches||manualComparison?originalHint:'SCROLL TO REVEAL THE SHINE / OR DRAG TO COMPARE';
  if(reduceMotion.matches){hero.style.removeProperty('--hero-drift');cards.forEach(c=>c.style.removeProperty('--stack-scale'));comparison.style.setProperty('--position',range.value+'%')}
  else schedule();
 }
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 reduceMotion.addEventListener('change',configureMotion);
 configureMotion();
 // Check vertical bounds per item; horizontal offscreen travel must not affect triggering.
 const entranceItems=[];
 document.querySelectorAll('main section:not(.hero)').forEach(section=>{
  const selector='.center-section-heading,.review-carousel,.coverage-map,.coverage-directory-title,.coverage-city,.coverage-help,.testimonial-card,.pricing-card,.pricing-note,.review-layout>*,.property-path,.project-preview-card,.project-disclosure,.care-layout>div:first-child,.care-checklist article,.estimate-layout>*,.section-head>*,.why-title,.why-cards article,.results-heading>*,.results-story,.results-media,.results-bottom>*,.google-map-panel,.city-list>a,.process-grid article,.guide-card,.section-intro,.faq-list details,.cta>div,.service-bento>.service-card,.service-menu-card';
  const candidates=[...section.querySelectorAll(selector)];
  candidates.filter(el=>!candidates.some(other=>other!==el&&other.contains(el))).forEach((el,i)=>{
   const right=el.matches('.results-media,.faq-list details,.city-list>a')||i%2===1;
   el.classList.add('edge-item',right?'edge-from-right':'edge-from-left');
   el.style.setProperty('--edge-delay',((i%2)*80)+'ms');entranceItems.push(el);
  });
 });
 let entrancePending=false;
 function updateEntrances(){
  entrancePending=false;
  const viewport=innerHeight;
  entranceItems.forEach(el=>{
   const rect=el.getBoundingClientRect();
   if(reduceMotion.matches||(rect.top<viewport+Math.min(220,viewport*.3)))el.classList.add('edge-entered');

  });
 }
 function queueEntrances(){if(!entrancePending){entrancePending=true;requestAnimationFrame(updateEntrances)}}
 window.addEventListener('scroll',queueEntrances,{passive:true});window.addEventListener('resize',queueEntrances,{passive:true});
 reduceMotion.addEventListener('change',queueEntrances);
 document.addEventListener('focusin',event=>event.target.closest('.edge-item')?.classList.add('edge-entered'));
 document.fonts.ready.then(queueEntrances);window.addEventListener('load',queueEntrances);queueEntrances();
}

// Decorative hero video: retain the image until playback actually starts.
const heroVideoElement=document.querySelector('.hero-video');
if(heroVideoElement){
 const toggle=document.querySelector('.hero-video-toggle');
 let userPaused=false;
 const syncVideo=()=>{toggle.textContent=heroVideoElement.paused?'Play video':'Pause video';toggle.setAttribute('aria-label',heroVideoElement.paused?'Play background video':'Pause background video')};
 const startVideo=async()=>{
  if(!heroVideoElement.getAttribute('src'))heroVideoElement.src=heroVideoElement.dataset.videoSrc;
  try{heroVideoElement.muted=true;await heroVideoElement.play()}catch{syncVideo()}
 };
 toggle.hidden=false;
 heroVideoElement.addEventListener('playing',()=>{heroVideoElement.classList.add('is-playing');syncVideo()});
 heroVideoElement.addEventListener('pause',syncVideo);
 heroVideoElement.addEventListener('error',()=>{heroVideoElement.classList.remove('is-playing');toggle.hidden=true});
 toggle.addEventListener('click',()=>{if(heroVideoElement.paused){userPaused=false;startVideo()}else{userPaused=true;heroVideoElement.pause()}});
 if(!reduceMotion.matches&&!navigator.connection?.saveData)startVideo();
 reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches){heroVideoElement.pause();heroVideoElement.classList.remove('is-playing')}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)heroVideoElement.pause();else if(!userPaused&&!reduceMotion.matches&&!navigator.connection?.saveData)startVideo()});
}

const quickEstimateForm=document.getElementById('quick-estimate-form');
if(quickEstimateForm)quickEstimateForm.addEventListener('submit',event=>{
 event.preventDefault();if(!quickEstimateForm.reportValidity())return;
 const data=new FormData(quickEstimateForm);
 const body=`Hello Grime Busters,\n\nPlease help me with an exterior cleaning estimate.\n\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nZIP: ${data.get('zip')}\nService: ${data.get('service')}\n\nPlease confirm availability and the details you need for a quote.`;
 location.href='mailto:grimebusterssoftwashllc@gmail.com?subject='+encodeURIComponent('Free exterior cleaning estimate')+'&body='+encodeURIComponent(body);
 document.getElementById('quick-estimate-status').textContent='Your email draft is ready. Send it from your email app to submit your request. This page has not sent a request.';
});

// Review rail: native touch scrolling and accessible previous/next controls.
document.querySelectorAll('.review-carousel').forEach(carousel=>{
 const track=carousel.querySelector('.review-track'),cards=[...track.children],prev=carousel.querySelector('[data-review-prev]'),next=carousel.querySelector('[data-review-next]');
 const update=()=>{const step=cards[0].offsetWidth+22;const index=Math.min(cards.length-1,Math.round(track.scrollLeft/step));carousel.querySelector('.review-position').textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;};
 const move=direction=>track.scrollBy({left:direction*(cards[0].offsetWidth+22),behavior:reduceMotion.matches?'instant':'smooth'});
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
});
