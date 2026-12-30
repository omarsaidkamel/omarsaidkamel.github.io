import { copy, projects, correctLayout } from './content.mjs';

const locale = document.body.dataset.locale === 'ar' ? 'ar' : 'en';
const t = copy[locale];
const base = document.body.dataset.base;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) document.documentElement.classList.add('js-motion');
const dialog = document.querySelector('#project-dialog');
const dialogContent = document.querySelector('#dialog-content');
let dialogTrigger;

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function addLink(parent, text, url, className='button primary') {
  const a = element('a', className, text); a.href = url;
  if (url.startsWith('https:')) { a.target='_blank'; a.rel='noopener noreferrer'; }
  parent.append(a);
}
function image(parent, file, alt, className='') {
  const img = element('img', className); img.src=base+'assets/'+file; img.alt=alt; img.loading='lazy'; parent.append(img);
}
function openProject(id, trigger) {
  const project = projects.find(p=>p.id===id); if(!project) return;
  dialogTrigger=trigger;
  const p=project[locale];
  dialogContent.replaceChildren();
  const head=element('div','dialog-heading');
  head.append(element('p','eyebrow',t[project.label]));
  const title=element('h2','',p.title); title.id='dialog-title'; head.append(title,element('p','dialog-subtitle',p.subtitle));
  dialogContent.append(head);
  if(project.artwork) {
    image(dialogContent,project.artwork.file,project.artwork[locale],'dialog-cover');
  } else if(project.media) {
    const figure=element('figure',['step-by-step','salayt'].includes(project.id)||project.mediaLayout==='mobile'?'case-media case-media-mobile':'case-media');
    for(const media of (id==='course'?project.media.slice(0,1):project.media)) image(figure,media.file,media[locale],'case-cover');
    figure.append(element('figcaption','',p.mediaNote));dialogContent.append(figure);
  }
  if(id==='wamda') image(dialogContent,'wamda-feature.png','Wamda — Think Faster. Calculate Smarter.','dialog-cover');
  const body=element('div','dialog-body');body.append(element('p','dialog-description',p.description));
  if(project.artwork) {
    const featureActions=element('div','dialog-actions');
    addLink(featureActions,t.visit,project.url);
    addLink(featureActions,t.gallery,'./projects/'+id+'/#feature-gallery-title','button secondary');
    body.append(featureActions);
  }
  body.append(element('h3','eyebrow',t.role),element('p','',p.role),element('h3','eyebrow',t.highlights));
  const ul=element('ul','highlight-list');for(const text of p.highlights) ul.append(element('li','',text));body.append(ul);
  body.append(element('h3','eyebrow',t.stack));const tech=element('div','tech-list');for(const text of project.tech) tech.append(element('span','',text));body.append(tech);
  if(id==='sahh') {
    const demo=element('section','live-demo');const label=element('label','',t.demoLabel);label.htmlFor='layout-input';
    const input=element('textarea');input.id='layout-input';input.value='hgsghl ugd;l';input.dir='ltr';input.rows=2;input.maxLength=2000;input.setAttribute('aria-describedby','demo-hint');
    const hint=element('p','demo-hint',t.demoHint);hint.id='demo-hint';
    const resultLabel=element('span','eyebrow',t.demoResult);const result=element('output','demo-output',correctLayout(input.value));result.htmlFor='layout-input';result.dir='auto';result.setAttribute('aria-live','polite');
    input.addEventListener('input',()=>result.textContent=correctLayout(input.value));
    demo.append(label,input,hint,resultLabel,result);body.append(demo);
  }
  if(id==='course') {
    body.append(element('h3','eyebrow',t.gallery));
    const gallery=element('div','desktop-gallery');
    for(const media of project.media.slice(1)) {
      const figure=element('figure');const link=element('a');link.href=base+'assets/'+media.file;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label',t.imageOpen+': '+media[locale]);
      image(link,media.file,media[locale]);figure.append(link,element('figcaption','',media[locale]));gallery.append(figure);
    }
    body.append(gallery);
  }
  if(id==='wamda') {
    body.append(element('h3','eyebrow',t.gallery));const gallery=element('div','screenshot-gallery');
    for(const file of ['wamda-home.png','wamda-strategies.png','wamda-games.png']) image(gallery,file,t.gallery+' — '+p.title);
    body.append(gallery);
  }
  const actions=element('div','dialog-actions');
  if(project.artwork) addLink(actions,t.details,'./projects/'+id+'/','button secondary');
  else if(project.label==='publishedLabel') addLink(actions,t.visit,project.url);
  else if(id==='sahh') {addLink(actions,t.download,project.url+'/releases/latest');addLink(actions,t.source,project.url,'button secondary');}
  else if(project.url) addLink(actions,t.source,project.url);
  else {body.append(element('p','private-note',project.label==='previewLabel'?t.noPublicPreview:t.noPublicDemo));addLink(actions,t.getInTouch,'mailto:osk09876@gmail.com?subject='+encodeURIComponent(p.title+' — '+t.getInTouch));}
  body.append(actions);dialogContent.append(body);dialog.showModal();document.body.classList.add('dialog-open');dialog.scrollTop=0;dialog.querySelector('.dialog-close').focus();
}
document.querySelectorAll('[data-open-project]').forEach(button=>button.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();openProject(button.dataset.openProject,button);}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');dialogTrigger?.focus();});

document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-filter]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  let count=0;
  document.querySelectorAll('[data-project]').forEach(card=>{const show=button.dataset.filter==='all'||card.dataset.categories.split(' ').includes(button.dataset.filter);card.hidden=!show;if(show){count++;card.classList.add('visible');if(!reducedMotion.matches)card.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'ease-out'});}});
  document.querySelector('#project-count').textContent=count+' '+t.shown;
}));

const menu=document.querySelector('.menu-toggle');const mobileNav=document.querySelector('#mobile-nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label',t.menu);mobileNav.hidden=true;}
menu.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!expanded));menu.setAttribute('aria-label',expanded?t.menu:t.closeMenu);mobileNav.hidden=expanded;});
mobileNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!mobileNav.hidden){closeMenu();menu.focus();}});
matchMedia('(min-width: 801px)').addEventListener('change',event=>{if(event.matches)closeMenu();});

const motionToggle=document.querySelector('.motion-toggle');
motionToggle.addEventListener('click',()=>{
  const paused=document.body.classList.toggle('motion-paused');
  motionToggle.setAttribute('aria-pressed',String(paused));
  motionToggle.setAttribute('aria-label',paused?t.resumeMotion:t.pauseMotion);
  motionToggle.querySelector('span').textContent=paused?'▶':'Ⅱ';
});

document.querySelector('.copy-email').addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try {await navigator.clipboard.writeText('osk09876@gmail.com');status.textContent=t.copied;}catch{status.textContent=t.copyFallback;}
});

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}},{threshold:.08});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  const heroObserver=new IntersectionObserver(entries=>document.querySelector('.portrait-composition').classList.toggle('offscreen',!entries[0].isIntersecting));heroObserver.observe(document.querySelector('.hero'));
}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));

let ticking=false;
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.scroll-progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;document.querySelector('.site-header').classList.toggle('scrolled',scrollY>40);ticking=false;}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});updateScroll();

const resumes = document.querySelector('.resumes');
if (resumes) {
  document.addEventListener('click', event => {
    if (!resumes.contains(event.target) || event.target.closest('a')) resumes.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && resumes.open) {
      resumes.open = false;
      resumes.querySelector('summary').focus();
    }
  });
}
