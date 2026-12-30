import { mkdir, cp, writeFile, readFile, rm } from 'node:fs/promises';
import { copy, projects } from './src/content.mjs';

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  device:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  github:'<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .2-2-1-2 4-.5 7-2 7-6a5 5 0 0 0-1.5-3.5A4.5 4.5 0 0 0 19 3s-1 0-3 1a13 13 0 0 0-7 0C7 3 6 3 6 3a4.5 4.5 0 0 0-.5 3.5A5 5 0 0 0 4 10c0 4 3 5.5 7 6-1 0-1 1-1 2v4"/>',
  linkedin:'<path d="M4 9v12M4 3v1M10 21V9h5v2c3-4 6-1 6 2v8M15 11v10"/>',
  check:'<path d="m5 12 4 4L20 5"/>',
};
const icon = (name, cls='') => `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.code}</svg>`;
function visual(p, t, base) {
  if(p.artwork) return `<div class="project-visual visual-feature-art">${mediaImage(p.artwork,t.locale,base)}</div>`;
  if(p.id==='aldar') return `<div class="project-visual visual-aldar"><div class="browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>Al Dar · Document Management</span></div><img src="${base}assets/${p.media[0].file}" alt="${esc(p.media[0][t.locale])}" width="1808" height="870" loading="lazy"></div>`;
  if(p.id==='step-by-step') return `<div class="project-visual visual-step"><span class="step-kicker" dir="ltr">ANDROID · OFFLINE</span><div class="step-screens">${p.media.map(m=>`<img src="${base}assets/${m.file}" alt="${esc(m[t.locale])}" width="${m.width}" height="${m.height}" loading="lazy">`).join('')}</div><span class="step-caption" lang="ar" dir="rtl">خطوة بخطوة</span></div>`;
  if(p.id==='course') return `<div class="project-visual visual-course-screen"><div class="browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>Course Spaces · Academic Workflows</span></div><img src="${base}assets/${p.media[0].file}" alt="${esc(p.media[0][t.locale])}" width="1280" height="720" loading="lazy"></div>`;
  if(p.id==='salayt') return `<div class="project-visual visual-step visual-salayt"><div class="step-screens">${p.media.slice(0,2).map(m=>`<img src="${base}assets/${m.file}" alt="${esc(m[t.locale])}" width="1080" height="1920" loading="lazy">`).join('')}</div><span class="step-caption" lang="ar" dir="rtl">صليت؟</span></div>`;
  if(p.id==='wamda') return `<div class="project-visual visual-wamda"><img class="wamda-art" src="${base}assets/wamda-feature.png" alt="${esc(p[t.locale].title)} — Think Faster. Calculate Smarter." width="1024" height="500" loading="lazy"><img class="wamda-phone" src="${base}assets/wamda-home.png" alt="${esc(t.gallery)}: ${esc(p[t.locale].title)}" width="1080" height="1920" loading="lazy"></div>`;
  if(p.id==='sahh') return `<div class="project-visual visual-sahh" dir="ltr"><span class="visual-label">${esc(t.interactive)}</span><div class="sahh-mark" aria-hidden="true">ص<span>ح</span></div><div class="keyboard-demo"><span class="wrong-text">hgsghl ugd;l</span><div class="keyboard-divider"><span>Ctrl</span><b>+</b><span>Alt</span><b>+</b><span>Space</span></div><strong lang="ar" dir="rtl">السلام عليكم</strong></div></div>`;
  if(p.id==='employee') return `<div class="project-visual visual-backend" dir="ltr"><span class="visual-label">${esc(t.architecture)}</span><div class="api-flow"><div class="code-caption"><span class="code-dot"></span> EmployeeController.java</div><pre><span class="code-muted">@RestController</span>\n<span class="code-purple">public class</span> EmployeeController {\n\n  <span class="code-green">@GetMapping</span>(<span class="code-sand">"/employee"</span>)\n  List&lt;EmployeeDTO&gt; <span class="code-blue">findAll</span>()\n\n}</pre><div class="api-pipeline"><span>REST API</span><i></i><span>Service</span><i></i><span>SQL</span></div></div></div>`;
  if(p.media?.length) return p.mediaLayout==='mobile'
    ? `<div class="project-visual visual-step visual-added-app"><div class="step-screens">${p.media.slice(0,2).map(m=>`<img src="${base}assets/${m.file}" alt="${esc(m[t.locale])}" width="${m.width}" height="${m.height}" loading="lazy">`).join('')}</div><span class="step-caption" lang="${t.locale}" dir="${t.locale==='ar'?'rtl':'ltr'}">${esc(p[t.locale].title)}</span></div>`
    : `<div class="project-visual visual-added-desktop"><img src="${base}assets/${p.media[0].file}" alt="${esc(p.media[0][t.locale])}" width="${p.media[0].width}" height="${p.media[0].height}" loading="lazy"></div>`;
  return `<div class="project-visual visual-course"><span class="visual-label">${esc(t.workflow)}</span><div class="course-paper"><div class="paper-icon">${icon('layers')}</div><span class="paper-overline">COURSE SPACES</span><strong>${esc(t.courseForm)}</strong><div class="paper-row"><span>${esc(t.courseOutcome)}</span><i></i></div><div class="paper-row"><span>${esc(t.courseTeaching)}</span><i></i></div><div class="paper-foot">${icon('download')} ${esc(t.courseExport)}</div></div><div class="language-stamp" aria-hidden="true">A<span>ع</span></div></div>`;
}
function render(locale) {
  const t = {...copy[locale], locale};
  const base = locale==='ar'?'../':'./';
  const alternate = locale==='ar'?'../':'./ar/';
  const projectCards=[...projects].sort((a,b)=>Number(b.url?.startsWith("https://play.google.com/") ?? false)-Number(a.url?.startsWith("https://play.google.com/") ?? false)).map(p => `<article class="project project-${p.id} reveal" data-project="${p.id}" data-categories="${p.categories.join(' ')}">
    <a class="project-image-button" href="./projects/${p.id}/" data-open-project="${p.id}" aria-label="${esc(t.details+': '+p[locale].title)}">${visual(p,t,base)}<span class="image-action" aria-hidden="true">${icon('plus')}</span></a>
    <div class="project-info"><div class="project-eyebrow"><span>${esc(t[p.label])}</span><span>${p.tech.slice(0,2).join(' / ')}</span></div><h3><a href="./projects/${p.id}/" data-open-project="${p.id}">${esc(p[locale].title)}</a></h3><p>${esc(p[locale].subtitle)}</p><a class="text-link" href="./projects/${p.id}/" data-open-project="${p.id}">${esc(t.details)} ↗</a>${p.url?.startsWith('https://play.google.com/') ? `<a class="store" href="${esc(p.url)}" target="_blank" rel="noopener" dir="ltr">Google Play ↗</a>` : ''}</div>
  </article>`).join('');
  return `<!DOCTYPE html>
<html lang="${locale}" dir="${locale==='ar'?'rtl':'ltr'}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.name)} | Java Backend & Flutter</title><meta name="description" content="${esc(t.meta)}">
  <meta name="theme-color" content="#10120f"><meta name="color-scheme" content="dark">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta property="og:type" content="website"><meta property="og:title" content="${esc(t.name+' — '+t.title)}"><meta property="og:description" content="${esc(t.meta)}"><meta property="og:image" content="https://omarsaidkamel.github.io/assets/social-preview.png"><meta property="og:locale" content="${locale==='ar'?'ar_EG':'en_US'}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="https://omarsaidkamel.github.io/${locale==='ar'?'ar/':''}">
  <link rel="alternate" hreflang="en" href="https://omarsaidkamel.github.io/"><link rel="alternate" hreflang="ar" href="https://omarsaidkamel.github.io/ar/"><link rel="alternate" hreflang="x-default" href="https://omarsaidkamel.github.io/">
  <link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${base}assets/${locale==='ar'?'noto-arabic.ttf':'space-grotesk.ttf'}" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="${base}style.css"><script type="module" src="${base}app.mjs"></script>
</head>
<body data-locale="${locale}" data-base="${base}">
  <a class="skip-link" href="#main">${esc(t.skip)}</a><div class="scroll-progress" aria-hidden="true"></div>
  <header class="site-header"><a class="wordmark" href="./" aria-label="${esc(t.name)}" dir="ltr">o<span>.</span></a>
    <nav class="desktop-nav" aria-label="${locale==='ar'?'التنقل الرئيسي':'Main navigation'}"><a href="#work">${esc(t.navWork)}</a><a href="#expertise">${esc(t.navExpertise)}</a><a href="#about">${esc(t.navAbout)}</a><a href="#contact">${esc(t.navContact)}</a></nav>
    <div class="nav-actions"><a class="language-switch" href="${alternate}" lang="${locale==='ar'?'en':'ar'}" hreflang="${locale==='ar'?'en':'ar'}">${icon('globe')}${esc(t.language)}</a><a class="nav-contact" href="mailto:osk09876@gmail.com">${esc(t.talk)}<span>${icon('mail')}</span></a><button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="${esc(t.menu)}"><span></span><span></span></button></div>
  </header>
  <nav class="mobile-nav" id="mobile-nav" hidden aria-label="${locale==='ar'?'قائمة الموبايل':'Mobile navigation'}"><a href="#work">${esc(t.navWork)}</a><a href="#expertise">${esc(t.navExpertise)}</a><a href="#about">${esc(t.navAbout)}</a><a href="#contact">${esc(t.navContact)}</a></nav>
  <main id="main">
    <section class="hero" aria-labelledby="hero-title"><div class="hero-grid"></div><div class="hero-inner shell">
      <div class="hero-copy"><p class="eyebrow hero-enter">${esc(t.eyebrow)}</p><h1 id="hero-title"><span class="hero-enter">${esc(t.firstName)}</span><span class="hero-enter name-last">${esc(t.lastName)}<i>.</i></span></h1><h2 class="hero-line hero-enter">${esc(t.heroLine)}</h2><p class="hero-description hero-enter">${esc(t.heroDescription)}</p><div class="hero-actions hero-enter"><a class="button primary" href="#work">${esc(t.explore)} ${icon('layers')}</a><details class="resumes"><summary class="button secondary">${esc(t.resume)} ${icon('download')}</summary><div><a href="${base}assets/Omar-Said-Kamel-Flutter-CV.pdf" dir="ltr" target="_blank" rel="noopener">Flutter CV ↗</a><a href="${base}assets/Omar-Said-Kamel-Java-Backend-CV.pdf" dir="ltr" target="_blank" rel="noopener">Java Backend CV ↗</a></div></details></div></div>
      <div class="portrait-composition hero-enter"><div class="orbit contour" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--n:${i}"></i>`).join('')}</div><div class="portrait-frame"><img src="${base}assets/omar-portrait-charcoal.jpg" alt="${esc(t.portraitAlt)}" width="800" height="800" fetchpriority="high"></div><span class="signature" dir="ltr" aria-hidden="true">&lt;os<span>k</span>/&gt;</span></div>
      <div class="hero-bottom"><span>${esc(t.opportunities)}</span><div class="social-links"><a href="https://github.com/omarsaidkamel" target="_blank" rel="noopener noreferrer">${icon('github')}GitHub</a><a href="https://www.linkedin.com/in/omar-said-kamel" target="_blank" rel="noopener noreferrer">${icon('linkedin')}LinkedIn</a></div><div class="hero-controls"><a class="scroll-cue" href="#work"><span class="mouse" aria-hidden="true"><i></i></span>${esc(t.scroll)}</a><button class="motion-toggle" aria-pressed="false" aria-label="${esc(t.pauseMotion)}"><span aria-hidden="true">Ⅱ</span></button></div></div>
    </div></section>
    <section class="work-section section shell" id="work" aria-labelledby="work-title"><div class="section-heading reveal"><div><p class="eyebrow">${esc(t.selected)}</p><h2 id="work-title">${esc(t.workTitle)}<br><span>${esc(t.workAccent)}</span></h2></div><p class="section-description">${esc(t.workDescription)}</p></div>
      <div class="filter-bar reveal"><div class="filters" role="group" aria-label="${esc(t.selected)}">${['all','backend','flutter','android','client'].map((c,i)=>`<button class="filter ${i===0?'active':''}" data-filter="${c}" aria-pressed="${i===0}">${esc(t[c])}</button>`).join('')}</div><span class="project-count" id="project-count" aria-live="polite">${projects.length} ${esc(t.shown)}</span></div><div class="project-grid">${projectCards}</div>
      <div class="more-work reveal"><div>${icon('code')}<div><h3>${esc(t.extraTitle)}</h3><p>${esc(t.extraDescription)}</p></div></div><a class="text-link" href="https://github.com/omarsaidkamel/restaurant-ordering-system" target="_blank" rel="noopener noreferrer">${esc(t.extraLink)}${icon('github')}</a></div>
    </section>
    <section class="expertise-section section" id="expertise" aria-labelledby="expertise-title"><div class="shell"><div class="section-heading reveal"><div><p class="eyebrow">${esc(t.expertise)}</p><h2 id="expertise-title">${esc(t.expertiseTitle)}<br><span>${esc(t.expertiseAccent)}</span></h2></div></div><div class="expertise-grid">${[['code','serviceBackend','Java · Spring Boot · JPA · SQL'],['device','serviceFlutter','Flutter · Dart · Riverpod · Bloc'],['layers','serviceWorkflow','Documents · Reporting · Approvals']].map(([i,key,tech])=>`<article class="expertise-item reveal"><div class="expertise-icon">${icon(i)}</div><h3>${esc(t[key])}</h3><p>${esc(t[key+'Text'])}</p><span class="expertise-tech" dir="ltr">${tech}</span></article>`).join('')}</div></div></section>
    <section class="about-section section shell" id="about" aria-labelledby="about-title"><div class="about-intro reveal"><p class="eyebrow">${esc(t.about)}</p><h2 id="about-title">${esc(t.aboutTitle)}<br><span>${esc(t.aboutAccent)}</span></h2><p>${esc(t.aboutText)}</p><p>${esc(t.aboutText2)}</p><a class="text-link" href="https://www.youtube.com/@omarsaidkamel74" target="_blank" rel="noopener noreferrer">${esc(t.learning)}${icon('code')}</a><div class="education"><p class="eyebrow">${esc(t.education)}</p><strong>${esc(t.educationText)}</strong><p>${esc(t.educationSub)}</p></div></div>
      <div class="experience"><p class="eyebrow reveal">${esc(t.experience)}</p>${[['bass','BASS'],['aldar','Al Dar Consultants'],['teaching',t.teachingOrg]].map(([key,org])=>`<article class="experience-item reveal"><span class="experience-date">${esc(t[key+'Date'])}</span><h3>${esc(t[key+'Role'])}</h3><h4>${esc(org)}</h4><p>${esc(t[key+'Text'])}</p></article>`).join('')}</div>
    </section>
    <section class="contact-section" id="contact" aria-labelledby="contact-title"><div class="shell"><div class="contact-top reveal"><p class="eyebrow">${esc(t.contact)}</p><span class="contact-spark" aria-hidden="true">✳</span></div><h2 class="reveal" id="contact-title">${esc(t.contactTitle)}<br><span>${esc(t.contactAccent)}</span></h2><div class="contact-bottom reveal"><div><p>${esc(t.contactText)}</p><div class="contact-email"><a href="mailto:osk09876@gmail.com" dir="ltr">osk09876@gmail.com</a><button class="copy-email" aria-label="${esc(t.copyEmail)}">${icon('copy')}</button></div><p id="copy-status" class="copy-status" role="status"></p></div><div class="contact-links"><a href="https://www.linkedin.com/in/omar-said-kamel" target="_blank" rel="noopener noreferrer">${icon('linkedin')}${esc(t.linkedin)}</a><a href="${base}assets/Omar-Said-Kamel-Java-Backend-CV.pdf" target="_blank" rel="noopener">${icon('download')}${esc(t.cvJava)}</a><a href="${base}assets/Omar-Said-Kamel-Flutter-CV.pdf" target="_blank" rel="noopener">${icon('download')}${esc(t.cvFlutter)}</a></div></div></div></section>
  </main><footer class="site-footer shell"><a class="footer-logo" href="./" dir="ltr">OMAR<span>.</span></a><span>© ${new Date().getUTCFullYear()} · ${esc(t.footer)}</span><a class="text-link" href="#main">${esc(t.top)} ${icon('plus')}</a></footer>
  <dialog class="project-dialog" id="project-dialog" aria-labelledby="dialog-title"><div class="dialog-toolbar"><span class="dialog-brand" dir="ltr">OMAR<span>.</span></span><button class="dialog-close" aria-label="${esc(t.close)}"><span aria-hidden="true">×</span></button></div><div id="dialog-content"></div></dialog>
  <noscript><style>.reveal,.hero-enter{opacity:1!important;transform:none!important}.filter-bar,.project-image-button .image-action,.menu-toggle,.motion-toggle,.copy-email{display:none}.project-image-button,.project-info h3 button{cursor:default}</style></noscript>
</body></html>`;
}

function mediaImage(media, locale, base, priority = false) {
  return `<img src="${base}assets/${media.file}" alt="${esc(media[locale])}" width="${media.width}" height="${media.height}" ${priority?'fetchpriority="high"':'loading="lazy"'}>`;
}

function renderFeatureGallery(project, locale, base) {
  const t = copy[locale];
  return `<section class="feature-gallery" aria-labelledby="feature-gallery-title">
    <h2 id="feature-gallery-title" class="eyebrow">${esc(t.gallery)}</h2>
    <div class="feature-gallery-grid">${project.media.map(media=>`<figure>
      <a href="${base}assets/${media.file}" target="_blank" rel="noopener" aria-label="${esc(t.imageOpen + ' · ' + media[locale])}">${mediaImage(media,locale,base)}</a>
      <figcaption>${esc(media[locale])}</figcaption>
    </figure>`).join('')}</div>
  </section>`;
}

function renderCase(project,locale) {
  const t=copy[locale],p=project[locale];
  const base=locale==='ar'?'../../../':'../../';
  const home=locale==='ar'?base+'ar/':base;
  const alternate=base+(locale==='ar'?'':'ar/')+'projects/'+project.id+'/';
  const action=project.url ? `<a class="button primary" href="${project.id==='sahh'?project.url+'/releases/latest':project.url}" target="_blank" rel="noopener noreferrer">${esc(project.label==='publishedLabel'?t.visit:project.id==='sahh'?t.download:t.source)}</a>` : `<a class="button primary" href="mailto:osk09876@gmail.com">${esc(t.getInTouch)}</a>`;
  const heading=`<p class="eyebrow">${esc(t[project.label])}</p><h1>${esc(p.title)}</h1><p class="case-subtitle">${esc(p.subtitle)}</p>`;
  const featureMeta=project.artwork ? `<meta property="og:title" content="${esc(p.title+' | '+t.name)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="https://omarsaidkamel.github.io/assets/${project.artwork.file}"><meta property="og:image:alt" content="${esc(project.artwork[locale])}"><meta name="twitter:card" content="summary_large_image">` : '';
  const featureIntro=project.artwork ? `<div class="case-feature">
    <div class="case-feature-copy">${heading}<p class="case-feature-description">${esc(p.description)}</p><div class="case-feature-actions">${action}<a class="text-link" href="#feature-gallery-title">${esc(t.gallery)} ↗</a>${p.url?.startsWith('https://play.google.com/') ? `<a class="store" href="${esc(p.url)}" target="_blank" rel="noopener" dir="ltr">Google Play ↗</a>` : ''}</div></div>
    ${mediaImage(project.artwork,locale,base,true)}
  </div>` : '';
  const cover=project.media ? `<figure class="case-media ${['step-by-step','salayt'].includes(project.id)||project.mediaLayout==='mobile'?'case-media-mobile':''}">${(project.id==='course'?project.media.slice(0,1):project.media).map(m=>`<img class="case-cover" src="${base}assets/${m.file}" alt="${esc(m[locale])}" width="${m.width}" height="${m.height}" loading="lazy">`).join('')}<figcaption>${esc(p.mediaNote)}</figcaption></figure>`:project.id==='wamda'?`<img class="case-cover" src="${base}assets/wamda-feature.png" alt="Wamda — Think Faster. Calculate Smarter." width="1024" height="500">`:'';
  const gallery=project.id==='course'?`<h2 class="eyebrow">${esc(t.gallery)}</h2><div class="desktop-gallery">${project.media.slice(1).map(m=>`<figure><a href="${base}assets/${m.file}" target="_blank" rel="noopener" aria-label="${esc(t.imageOpen+': '+m[locale])}"><img src="${base}assets/${m.file}" alt="${esc(m[locale])}" width="${m.width}" height="${m.height}" loading="lazy"></a><figcaption>${esc(m[locale])}</figcaption></figure>`).join('')}</div>`:project.id==='wamda'?`<h2 class="eyebrow">${esc(t.gallery)}</h2><div class="screenshot-gallery">${['wamda-home.png','wamda-strategies.png','wamda-games.png'].map(file=>`<img src="${base}assets/${file}" alt="${esc(t.gallery+' — '+p.title)}" width="1080" height="1920" loading="lazy">`).join('')}</div>`:'';
  const demo=project.id==='sahh'?`<section class="live-demo"><label for="layout-input">${esc(t.demoLabel)}</label><textarea id="layout-input" dir="ltr" rows="2" maxlength="2000" aria-describedby="demo-hint">hgsghl ugd;l</textarea><p class="demo-hint" id="demo-hint">${esc(t.demoHint)}</p><span class="eyebrow">${esc(t.demoResult)}</span><output class="demo-output" for="layout-input" dir="rtl" aria-live="polite">السلام عليكم</output></section>`:'';
  return `<!doctype html><html lang="${locale}" dir="${locale==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.title+' | '+t.name)}</title><meta name="description" content="${esc(p.description)}">${featureMeta}<meta name="theme-color" content="#10120f"><link rel="canonical" href="https://omarsaidkamel.github.io/${locale==='ar'?'ar/':''}projects/${project.id}/"><link rel="alternate" hreflang="${locale==='ar'?'en':'ar'}" href="https://omarsaidkamel.github.io/${locale==='ar'?'':'ar/'}projects/${project.id}/"><link rel="icon" href="${base}favicon.svg"><link rel="stylesheet" href="${base}style.css">${project.id==='sahh'?`<script type="module" src="${base}project.mjs"></script>`:''}</head><body><a class="skip-link" href="#case-content">${esc(t.skip)}</a><header class="site-header"><a class="wordmark" href="${home}" aria-label="${esc(t.name)}" dir="ltr">o<span>.</span></a><div class="nav-actions"><a class="language-switch" href="${alternate}" lang="${locale==='ar'?'en':'ar'}">${icon('globe')}${esc(t.language)}</a><a class="text-link" href="${home}#work">${esc(t.navWork)}</a></div></header><main class="case-page shell" id="case-content">${featureIntro || heading+cover}${project.artwork?renderFeatureGallery(project,locale,base):''}<div class="case-body">${project.artwork?'':`<p class="case-description">${esc(p.description)}</p>`}<h2 class="eyebrow">${esc(t.role)}</h2><p>${esc(p.role)}</p><h2 class="eyebrow">${esc(t.highlights)}</h2><ul class="highlight-list">${p.highlights.map(h=>`<li>${esc(h)}</li>`).join('')}</ul><h2 class="eyebrow">${esc(t.stack)}</h2><div class="tech-list">${project.tech.map(tech=>`<span>${esc(tech)}</span>`).join('')}</div>${gallery}${demo}<div class="dialog-actions">${action}${project.id==='sahh'?`<a class="button secondary" href="${project.url}" target="_blank" rel="noopener noreferrer">${esc(t.source)}</a>`:''}<a class="button secondary" href="${home}#work">${esc(t.navWork)}</a></div></div></main><footer class="site-footer shell"><a class="footer-logo" href="${home}" dir="ltr">OMAR<span>.</span></a><span>© 2026 · ${esc(t.footer)}</span><a class="text-link" href="mailto:osk09876@gmail.com">${esc(t.talk)}</a></footer></body></html>`;
}

await rm('dist',{recursive:true,force:true});
await mkdir('dist/ar',{recursive:true});
await cp('assets','dist/assets',{recursive:true});
for(const file of ['style.css','app.mjs']) await cp('src/'+file,'dist/'+file);
await cp('src/content.mjs','dist/content.mjs');
for(const locale of ['en','ar']) {
  await writeFile(`dist/${locale==='ar'?'ar/':''}index.html`,render(locale));
  for(const project of projects) {
    const path=`dist/${locale==='ar'?'ar/':''}projects/${project.id}`;
    await mkdir(path,{recursive:true});await writeFile(path+'/index.html',renderCase(project,locale));
  }
}
await cp('src/project.mjs','dist/project.mjs');
await writeFile('dist/favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#10120f"/><text x="10" y="45" font-family="Arial,sans-serif" font-size="53" font-weight="700" fill="#d5fa56">o.</text></svg>');
await writeFile('dist/.nojekyll','');
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: https://omarsaidkamel.github.io/sitemap.xml\n');
const sitePaths=['','ar/',...projects.flatMap(p=>[`projects/${p.id}/`,`ar/projects/${p.id}/`])];
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitePaths.map(path=>`<url><loc>https://omarsaidkamel.github.io/${path}</loc></url>`).join('')+'</urlset>');
await writeFile('dist/404.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Omar Said Kamel</title><link rel="stylesheet" href="/style.css"><body><main class="not-found"><span class="eyebrow">404</span><h1>This page took<br>a wrong turn.</h1><a class="button primary" href="/">Return to the portfolio</a><p lang="ar" dir="rtl">الصفحة غير موجودة. <a href="/ar/">عد إلى الموقع بالعربية</a></p></main></body></html>`);
console.log('Built English and Arabic portfolio in dist/');
