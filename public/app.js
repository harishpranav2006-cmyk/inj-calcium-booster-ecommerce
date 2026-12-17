const main=document.querySelector('main'), $=s=>document.querySelector(s), h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n/100);
let me=null,product=null,staff=null,basket=[];try{basket=JSON.parse(localStorage.getItem('inj-guest-items')||'null')||[{key:'base',qty:Number(localStorage.getItem('inj-guest-cart')||0)}]}catch{}basket=basket.filter(i=>i&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=20);let cart=basket.reduce((n,i)=>n+i.qty,0);let selectedPack='base';
const api=async(path,data)=>{const r=await fetch('/api/'+path,data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json();if(!r.ok)throw Error(j.error||'Request failed.');return j};
const toast=msg=>{const t=$('#toast');t.textContent=msg;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',5500)};
let heroActionFrame=0;
function syncHeroActions(){
 const hero=document.querySelector('.nutrition-film-hero'),action=hero?.querySelector('.nutrition-film-action'),stage=hero?.querySelector('.film-click-stage');
 if(!hero||!action||!stage)return;
 const h=hero.getBoundingClientRect(),v=stage.getBoundingClientRect(),topInset=Number.parseFloat(getComputedStyle(action).top)||0;
 const siteHeader=document.querySelector('body>header'),headerBottom=siteHeader?Math.max(0,Math.min(siteHeader.getBoundingClientRect().bottom,innerHeight)):0;
 const desired=headerBottom+topInset;
 const maximum=Math.max(0,v.bottom-h.top-topInset-action.offsetHeight-topInset);
 const offset=Math.max(0,Math.min(maximum,desired-h.top-topInset));
 action.style.transform='translate3d(0,'+offset+'px,0)';
}
function scheduleHeroActions(){if(heroActionFrame)return;heroActionFrame=requestAnimationFrame(()=>{heroActionFrame=0;syncHeroActions()})}
window.addEventListener('scroll',scheduleHeroActions,{passive:true});
window.addEventListener('resize',scheduleHeroActions,{passive:true});
const namedRoutes={home:'/',divisions:'/divisions','division-1':'/divisions/inj-apparels','division-2':'/divisions/inj-education','division-3':'/divisions/inj-leadership',product:'/products/inj-calcium-booster'};
const routeFromPath=input=>{const path=input.replace(/\/+$/,'')||'/';return Object.entries(namedRoutes).find(([,url])=>url===path)?.[0]||(path==='/divisions/inj-calcium-booster'?'product':path.replace(/^\/+|\/+$/g,'')||'home');};
const routeState=()=>location.hash.slice(1)||routeFromPath(location.pathname)+location.search;
function routeUrl(value){const raw=String(value).replace(/^#/,'');const q=raw.indexOf('?');const base=q<0?raw:raw.slice(0,q),query=q<0?'':raw.slice(q);const logical=base.startsWith('/')?routeFromPath(base):base;return (namedRoutes[logical]||'/'+logical)+query;}
function knownRoute(path){const logical=routeFromPath(path);return ['home','divisions','division-1','division-2','division-3','product','about','contact','cart','checkout','confirmation','founder','faq','policies','login','register','forgot-password','reset-password','verify','account','admin'].includes(logical)||/^(account|admin)\/[a-z-]+$/.test(logical);}
function normalizeRouteLinks(){document.querySelectorAll('a[href^="#"]').forEach(link=>{const href=link.getAttribute('href');const target=routeUrl(href);if(knownRoute(new URL(target,location.origin).pathname))link.setAttribute('href',target)});}
const go=target=>{const url=routeUrl(target);if(url!==location.pathname+location.search||location.hash){history.pushState(null,'',url);window.dispatchEvent(new Event('routechange'));}render();}, btn=(label,to,kind='')=>`<a class="btn ${kind}" href="${routeUrl(to)}">${label} <span aria-hidden="true">→</span></a>`;
const head=(title,desc='')=>`<section class="page-head"><div class="wrap"><div class="crumb"><a href="#home">Home</a> / ${h(title)}</div><h1>${h(title)}</h1>${desc?'<p class="muted">'+h(desc)+'</p>':''}</div></section>`;
const section=(body,cl='')=>`<section class="section tight ${cl}"><div class="wrap">${body}</div></section>`;
const notice=msg=>`<div class="notice">${h(msg)}</div>`, demo=()=>notice('PRE-LAUNCH · Prices and stock are indicative. No real payments or deliveries are enabled.');
const icons=['<path d="M12 21s-9-5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 12-9 12z"/><path d="M3 12h5l2-4 3 8 2-4h6"/>','<path d="m8 3-5 3-2 6 5 2v8h12v-8l5-2-2-6-5-3c0 5-8 5-8 0z"/>','<path d="m2 9 10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6M22 9v7"/>','<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8m5 10v-3a7 7 0 0 0-4-6"/>'];
const divisions=[
['INJ Calcium Booster','Health & Nutrition','Food-based nutrition products and nutritional awareness.',['Natural food supplements','Herbal nutrition products','Calcium nutrition','Nutritional awareness']],
['INJ Apparels','Fashion & Textiles','Quality garment sourcing, trading and fashion business development.',['Men’s wear','Women’s wear','Kids wear','Casual & formal wear','Garment sourcing and trading','Apparel business development']],
['INJ Education','Education & Skills','Practical knowledge that bridges education and employment.',['Vocational education','Professional skills','Business education','Career development','Entrepreneurship training','Practical learning programs']],
['INJ Leadership','Leadership & Business','Confident individuals, responsible leaders and effective business teams.',['Leadership training','Team building','Business development','Communication skills','Entrepreneurial development','Professional networking']]];

// Single, accessible, media-led division carousel, used on Home and Divisions.
const divisionMedia=['Calcium-Booster','Apparels','Education','Leadership'].map(n=>'/images/divisions/INJ-'+n+'-Card');
const divisionCardCopy=[
['Explore our food-based nutrition product, pack choices and draft product information.','Calcium nutrition','Pack options','Product information'],
['Discover clothing categories and garment sourcing for everyday and professional needs.','Casual & formal wear','Garment sourcing','Fashion business'],
['Explore practical learning opportunities that connect education with career development.','Vocational learning','Professional skills','Career development'],
['Discover initiatives focused on communication, teamwork and entrepreneurial development.','Team building','Communication','Business development']
];
let divisionCarouselCleanup=()=>{};



function divisionShowcase(){
  return `<section class="division-slider" aria-label="Discover the four INJ divisions"><button class="division-slide-arrow division-prev" type="button" aria-label="Previous divisions" hidden>&#10094;</button><div class="division-discovery-grid" tabindex="0" aria-label="Division cards">${divisions.map((d,i)=>`<article class="division-discovery-card division-discovery-card-${i}" tabindex="0" aria-label="${h(d[0])}">
    <video class="division-discovery-video" muted loop playsinline preload="metadata" poster="${divisionMedia[i]}.webp" aria-hidden="true"><source src="${divisionMedia[i]}.mp4" type="video/mp4"></video>
    <div class="division-discovery-shade" aria-hidden="true"></div>
    <div class="division-discovery-copy"><p class="division-discovery-category">${h(d[1])}</p><h3>${h(d[0])}</h3><div class="division-discovery-reveal"><p>${h(divisionCardCopy[i][0])}</p><div class="division-discovery-focus">${divisionCardCopy[i].slice(1).map(item=>'<span>'+h(item)+'</span>').join('')}</div><a class="division-discovery-link" href="${routeUrl(i===0?'product':'division-'+i)}">View details <span aria-hidden="true">&#8594;</span></a></div></div>
  </article>`).join('')}</div><button class="division-slide-arrow division-next" type="button" aria-label="Next divisions">&#10095;</button></section>`;
}
function initDivisionShowcase(){
  const root=main.querySelector('.division-discovery-grid');if(!root)return;
  const videos=[...root.querySelectorAll('.division-discovery-video')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const slider=root.closest('.division-slider'),prev=slider.querySelector('.division-prev'),next=slider.querySelector('.division-next');
  const cards=[...root.querySelectorAll('.division-discovery-card')];
  const step=()=>cards[1].offsetLeft-cards[0].offsetLeft;
  const sync=()=>{prev.hidden=root.scrollLeft<3;next.hidden=root.scrollLeft+root.clientWidth>=root.scrollWidth-3;};
  const move=direction=>root.scrollBy({left:direction*step(),behavior:reduced.matches?'instant':'smooth'});
  prev.onclick=()=>move(-1);next.onclick=()=>move(1);
  root.addEventListener('scroll',sync,{passive:true});
  const resize=new ResizeObserver(sync);resize.observe(root);sync();
  let observer;const play=playVisible;
  if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)play(e.target);else e.target.pause()}),{threshold:.12});videos.forEach(v=>observer.observe(v))}
  else videos.forEach(play);
  const visibility=()=>{if(document.hidden)videos.forEach(v=>v.pause());else videos.forEach(v=>{const r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)play(v)})};
  document.addEventListener('visibilitychange',visibility);
  
  let paused=reduced.matches;
  
  
  const timer=setInterval(()=>{
    if(paused||document.hidden||slider.matches(':hover,:focus-within')||slider.getBoundingClientRect().bottom<0)return;
    if(next.hidden)root.scrollTo({left:0,behavior:'smooth'});else move(1);
  },4200);
  divisionCarouselCleanup=()=>{clearInterval(timer);resize.disconnect();root.removeEventListener('scroll',sync);observer?.disconnect();document.removeEventListener('visibilitychange',visibility);videos.forEach(v=>v.pause())};
}
const divcard=(d,i)=>`<article class="division review-division dynamic-division" data-division-index="${i}"><div class="division-front"><span class="num">0${i+1} / ${d[1]}</span><div class="division-picture division-picture-${i}">${i===0?'<img src="/images/product-light.webp" alt="INJ Calcium Booster">':'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[i]+'</svg>'}</div><h3>${d[0]}</h3><p>${d[2]}</p></div><div class="division-back" aria-hidden="true"><span class="num">0${i+1} · ${h(d[1])}</span><div class="division-back-icon"><svg viewBox="0 0 24 24">${icons[i]}</svg></div><h3>${h(d[0])}</h3><ul>${d[3].slice(0,3).map(v=>'<li>'+h(v)+'</li>').join('')}</ul></div><button class="division-trigger" data-act="division-details" data-division="${i}" aria-label="Explore ${h(d[0])}"><span>Discover more</span><span aria-hidden="true">↗</span></button></article>`;

const invoiceLink=(id,token='')=>'<a class="btn outline invoice-download" href="/api/order-invoice/'+encodeURIComponent(id)+(token?'?token='+encodeURIComponent(token):'')+'" download>Download invoice PDF ↓</a>';
const productArt=(gallery=false)=>`<div class="review-product-media product-studio-media">
  <div class="feature-art product-photo-art product-studio-stage" data-view="light">
    <div class="product-studio-grid" aria-hidden="true"></div><div class="product-studio-ring ring-one" aria-hidden="true"></div><div class="product-studio-ring ring-two" aria-hidden="true"></div><div class="product-studio-orbit" aria-hidden="true"></div><div class="product-studio-pedestal" aria-hidden="true"></div>
    <div class="product-studio-brand" aria-hidden="true"><span>INJ EXPORTS</span><small>HEALTH & NUTRITION</small></div>
    <div class="product-studio-frame"><img ${gallery?'id="selectedProductPhoto"':''} src="/images/product-studio-light.webp" alt="INJ Calcium Booster packaging preview"></div>
    <span class="product-studio-corner" aria-hidden="true">CALCIUM<br>BOOSTER</span>
    <span class="art-label">Packaging preview - final label subject to approval</span>
  </div>
  ${gallery?`<div class="review-thumbs product-studio-thumbs" aria-label="Product photo gallery"><button type="button" class="photo-choice active" data-act="photo" data-photo="light" aria-label="Light product view" aria-pressed="true"><img src="/images/product-light.webp" alt="White background"><span>Studio</span></button><button type="button" class="photo-choice" data-act="photo" data-photo="dark" aria-label="Dark product view" aria-pressed="false"><img src="/images/product-dark.webp" alt="Black background"><span>Dark</span></button><button type="button" class="photo-choice" data-act="photo" data-photo="nutrition" aria-label="Draft preparation and nutrition artwork" aria-pressed="false"><img src="/images/product-nutrition.webp" alt="Draft preparation and nutrition artwork"><span>Nutrition</span></button><button type="button" class="photo-choice product-film-choice" data-act="watch-product-film" aria-label="Watch product video"><span class="product-film-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg></span><span>Video</span></button></div><a class="nutrition-full small" href="/images/product-nutrition.webp" target="_blank" rel="noopener" hidden>View full-size draft artwork</a><aside class="product-guide" aria-label="Explore product information"><div class="product-guide-head"><span class="product-guide-kicker">PRODUCT GUIDE</span><h3>Know your product.</h3><p>Take a closer look before choosing your pack.</p></div><div class="product-guide-options"><button type="button" data-product-guide="nutrition"><span class="product-guide-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg></span><span><strong>Nutrition artwork</strong><small>View the draft product label</small></span><span class="product-guide-arrow" aria-hidden="true">&#8599;</span></button><button type="button" data-product-guide="preparation"><span class="product-guide-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-2 13H7L5 8ZM12 3v8M8 5h8"/></svg></span><span><strong>Preparation concept</strong><small>See the illustrative process</small></span><span class="product-guide-arrow" aria-hidden="true">&#8599;</span></button><button type="button" data-product-guide="video"><span class="product-guide-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3V9Z"/></svg></span><span><strong>Product video</strong><small>Watch powder to product</small></span><span class="product-guide-arrow" aria-hidden="true">&#8599;</span></button></div></aside>`:''}
</div>`;

const founder=(showLink=true)=>`<div class="split"><img class="founder-img" src="/images/founder.webp" alt="Jaisankar S, founder of INJ Exports" loading="lazy"><div><p class="eyebrow">The founder's vision</p><h2>Build people.<br>Build business.<br>Build future.</h2><h3>Jaisankar S</h3><p class="muted">Founder – INJ Exports · Entrepreneur · Business builder</p><p>With 20 years of garment industry experience, 3 years in exports, 4 years in marketing and a Diploma in Apparel Manufacturing Technology, Jaisankar S brings practical industry knowledge and entrepreneurial vision to the group.</p><blockquote class="quote">“Success is not just about building a business. It is about building people who can build businesses and create a better future.”</blockquote>${showLink?btn('Meet our founder','founder','outline'):''}</div></div>`;
const faqs=[['Can I order today?','This is a pre-launch preview. Use Buy now to try the shopping bag and checkout. Test orders are unpaid and no deliveries are made.'],['Do I need an account?','You can explore all four divisions and send a test enquiry without signing in.'],['Where is INJ Exports based?','Vellore, Tamil Nadu, India.']];
const faqList=()=>faqs.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
const jar='/images/product-studio-light.webp';
function buyControl(p=product.packs.find(x=>x.enabled&&x.stock)){
 return `<button type="button" class="btn instant" data-act="featured-add" data-key="${h(p?.key||'')}" ${p?.enabled&&p.stock?'':'disabled'}>${p?.enabled&&p.stock?'Buy now':'Out of stock'} <span>→</span></button>`
}
function boneArt(strong){
 const id=strong?'mineral':'sparse';
 return `<svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
 <defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${strong?14:27}" height="${strong?14:27}" viewBox="0 0 24 24"><path d="M0 6L9 0M9 0L17 9 8 19 0 6M17 9L24 6M8 19L9 24" stroke="currentColor" stroke-width="${strong?4:1.5}" stroke-linejoin="round"/></pattern></defs>
 <circle cx="80" cy="80" r="74" stroke="currentColor" opacity=".4"/><circle cx="80" cy="80" r="66" stroke="currentColor" stroke-dasharray="1 5"/>
 <g transform="rotate(-43 80 80)"><path d="M49 63C36 39 9 61 26 80C9 99 36 121 49 97Q80 91 111 97C124 121 151 99 134 80C151 61 124 39 111 63Q80 69 49 63Z" fill="url(#${id})" stroke="currentColor" stroke-width="4"/></g>
 <path d="M120 26v18m-9-9h18M41 119v12m-6-6h12" stroke="currentColor" stroke-width="2"/></svg>`
}
function setupRetail(){
 window.retailCleanup?.()
 const abort=new AbortController(), options={signal:abort.signal}
 window.retailCleanup=()=>abort.abort()
 const jumps=main.querySelector('.divisionJump')
 if(jumps){
  const rows=[...main.querySelectorAll('.directory .story')]
  const header=document.querySelector('body>header')
  const buttons=[...jumps.children]
  const measure=()=>jumps.parentElement.style.setProperty('--navH',header.offsetHeight+'px')
  const update=()=>{
   const line=header.offsetHeight+jumps.offsetHeight+innerHeight*.25
   const index=Math.max(0,rows.findLastIndex(row=>row.getBoundingClientRect().top<=line))
   buttons.forEach((button,i)=>{
    const next=i===index?'true':'false'
    if(button.getAttribute('aria-current')!==next)button.setAttribute('aria-current',next)
   })
  }
  buttons.forEach((button,i)=>button.onclick=()=>rows[i].scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}))
  const sizing=new ResizeObserver(()=>{measure();update()})
  sizing.observe(header)
  abort.signal.addEventListener('abort',()=>sizing.disconnect())
  window.addEventListener('scroll',update,{...options,passive:true})
  measure();update()
 }
 const bar=main.querySelector('.quickBuy')
 if(bar){
  const actions=main.querySelector('.retailIntro .btns'),footer=document.querySelector('footer')
  function showBar(){
   bar.hidden=actions.getBoundingClientRect().bottom>0 || footer?.getBoundingClientRect().top<innerHeight
  }
  window.addEventListener('scroll',showBar,{...options,passive:true})
  window.addEventListener('resize',showBar,options)
  showBar()
 }
 const message=main.querySelector('.reach textarea')
 if(message&&message.maxLength>0){
  const counter=document.createElement('small')
  counter.className='letterCount'
  message.after(counter)
  message.oninput=()=>counter.textContent=message.value.length+' / '+message.maxLength
  message.oninput()
 }
 const questions=main.querySelectorAll('.questions details')
 if(questions.length>2){
  const search=document.createElement('input'),status=document.createElement('p')
  search.type='search'
  search.placeholder='Search questions'
  search.setAttribute('aria-label',search.placeholder)
  status.setAttribute('role','status')
  questions[0].before(search,status)
  search.oninput=()=>{
   let count=0
   for(const q of questions){
    q.hidden=!q.textContent.toLowerCase().includes(search.value.trim().toLowerCase())
    if(!q.hidden)count++
   }
   status.textContent=count?'':'No matches. Try another keyword.'
  }
 }
}
const homeDivisionPhotos=[
 'https://images.pexels.com/photos/4127704/pexels-photo-4127704.jpeg?auto=compress&cs=tinysrgb&w=800',
 'https://images.pexels.com/photos/6634449/pexels-photo-6634449.jpeg?auto=compress&cs=tinysrgb&w=800',
 'https://images.pexels.com/photos/5940721/pexels-photo-5940721.jpeg?auto=compress&cs=tinysrgb&w=800',
 'https://images.pexels.com/photos/15953855/pexels-photo-15953855.jpeg?auto=compress&cs=tinysrgb&w=800'
];
const packPhotos=['/images/product-studio-light.webp','/images/product-light.webp','/images/product-dark.webp'];
function home(){
 const enabledPacks=(product?.packs||[]).filter(p=>p.enabled);
 const pack=enabledPacks.find(p=>p.stock)||enabledPacks[0];
 const cards=enabledPacks.length?enabledPacks:[pack].filter(Boolean);
 setTimeout(()=>{initSmoothMotion();initHeroSlider();},0);
 return `<section class="lk-slider" aria-label="Featured highlights">
  <div class="lk-slides" id="lkSlides">
   <div class="lk-slide lk-slide-burst is-active">
    <div class="wrap lk-burst-grid">
     <a class="lk-burst-jar" href="#product" aria-label="Shop INJ Calcium Booster">
      <img src="/images/product-studio-light.webp" alt="INJ Calcium Booster Jar">
     </a>
     <div class="lk-burst-copy">
      <h1>Weak Knees?<br>Daily Fatigue?</h1>
      <div class="lk-pill-outline">Food-based daily calcium powder</div>
      <div class="lk-pill-solid">Easy Warm-Milk Mix</div>
      <a class="lk-pill-cta" href="#product">Shop Now</a>
     </div>
    </div>
   </div>
   <div class="lk-slide lk-campaign-hero">
    <div class="wrap lk-campaign-inner">
     <h2 class="lk-campaign-title">Scoop. Stir. Sip.</h2>
     <div class="lk-campaign-stage">
      <div class="lk-campaign-side-photo">
       <img src="https://images.pexels.com/photos/4127704/pexels-photo-4127704.jpeg?auto=compress&cs=tinysrgb&w=700" alt="Fresh glass of warm milk">
      </div>
      <a class="lk-campaign-jar" href="#product" aria-label="Shop INJ Calcium Booster">
       <img src="/images/product-studio-light.webp" alt="INJ Calcium Booster Jar">
      </a>
      <div class="lk-campaign-seal">
       <div class="lk-seal-badge">
        <span>100% Food-Based</span>
        <strong>Daily<br>Calcium</strong>
        <small>${pack?money(pack.price):''}</small>
       </div>
       <a class="lk-btn lk-btn-black" href="#product">Shop Now →</a>
      </div>
     </div>
    </div>
   </div>
   <div class="lk-slide lk-hero-d2c">
    <div class="wrap lk-hero-d2c-grid">
     <div class="lk-hero-d2c-copy">
      <p class="lk-kicker-dark">INJ HEALTH &amp; NUTRITION · VELLORE, INDIA</p>
      <h2>Pure Food-Based<br>Daily Calcium.</h2>
      <p class="lk-hero-lead">Stir one scoop into warm milk or water for effortless daily bone and joint nourishment—crafted for adults, women, and active lifestyles.</p>
      <div class="lk-hero-actions">
       <a class="lk-btn lk-btn-black" href="#product">Shop INJ Calcium Booster</a>
       <a class="lk-btn lk-btn-outline" href="#about">How It Works</a>
      </div>
     </div>
     <div class="lk-hero-d2c-media">
      <img class="lk-hero-photo" src="https://images.pexels.com/photos/8004566/pexels-photo-8004566.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Natural food-based nutrition powder and wooden scoop">
     </div>
    </div>
   </div>
  </div>
  <div class="lk-slider-controls" aria-label="Hero slide controls">
   <button type="button" id="lkPrevSlide" class="lk-slide-arrow" aria-label="Previous slide">‹</button>
   <div class="lk-slide-dots" id="lkSlideDots">
    <button type="button" class="lk-dot is-active" data-slide="0" aria-label="Slide 1"></button>
    <button type="button" class="lk-dot" data-slide="1" aria-label="Slide 2"></button>
    <button type="button" class="lk-dot" data-slide="2" aria-label="Slide 3"></button>
   </div>
   <button type="button" id="lkNextSlide" class="lk-slide-arrow" aria-label="Next slide">›</button>
  </div>
 </section>
 <section class="lk-products lk-reveal" aria-labelledby="shopBestsellers"><div class="wrap">
  ${cards.length===1?`<div class="lk-single-product">
   <a class="lk-single-media" href="#product">
    <span class="lk-badge">${cards[0].stock>0?'PRE-LAUNCH':'OUT OF STOCK'}</span>
    <img src="/images/product-studio-light.webp" loading="lazy" alt="${h(cards[0].name)}">
   </a>
   <div class="lk-single-copy">
    <p class="lk-kicker-dark">FEATURED PRODUCT</p>
    <h2 id="shopBestsellers">INJ Calcium Booster — ${h(cards[0].name)}</h2>
    <p class="lk-single-desc">Formulated for adults and elders looking for a simple, reliable daily calcium habit without complicated pills or schedules.</p>
    <ul class="lk-single-list">
     <li>Clear nutrition panel &amp; serving directions on every jar</li>
     <li>Smooth texture for warm milk or water</li>
     <li>One-time purchase — no subscriptions</li>
    </ul>
    <div class="lk-single-price"><strong>${money(cards[0].price)}</strong><span>${cards[0].stock>0?cards[0].stock+' jars available':'Restocking'}</span></div>
    <div class="lk-single-actions">${buyControl(cards[0])}<a class="lk-btn lk-btn-outline" href="#product">Full Nutrition &amp; Gallery</a></div>
   </div>
  </div>`:`<div class="lk-head"><div><p class="lk-kicker-dark">FEATURED PRODUCT</p><h2 id="shopBestsellers">INJ Calcium Booster</h2></div><a href="#product">Full Nutrition &amp; Details →</a></div>
  <div class="lk-prod-grid" style="grid-template-columns:repeat(${Math.min(cards.length,3)},1fr)">${cards.map((p,i)=>`<article class="lk-prod-card">
   <a class="lk-prod-media" href="#product">
    <span class="lk-badge">${p.stock>0?'PRE-LAUNCH':'OUT OF STOCK'}</span>
    <img src="${packPhotos[i%packPhotos.length]}" loading="lazy" alt="${h(p.name)}">
   </a>
   <div class="lk-prod-body">
    <p class="lk-prod-cat">Food-Based Calcium Powder</p>
    <h3><a href="#product">${h(p.name)}</a></h3>
    <div class="lk-prod-price"><strong>${money(p.price)}</strong><span>${p.stock>0?p.stock+' jars available':'Restocking'}</span></div>
    <div class="lk-prod-buy">${buyControl(p)}</div>
   </div>
  </article>`).join('')}</div>`}
 </div></section>
 <section class="lk-split-banner lk-reveal" aria-labelledby="whyUseTitle"><div class="wrap lk-split-grid">
  <div class="lk-split-media"><img src="https://images.pexels.com/photos/11459334/pexels-photo-11459334.jpeg?auto=compress&cs=tinysrgb&w=900" loading="lazy" alt="Grandfather and grandson sharing a healthy morning meal"></div>
  <div class="lk-split-copy">
   <p class="lk-kicker-dark">WHY WE USE THIS PRODUCT</p>
   <h2 id="whyUseTitle">Why families choose INJ Calcium Booster every day</h2>
   <p class="lk-split-lead">Busy schedules and aging joints make it easy to miss daily calcium. One scoop in warm milk or water turns daily bone care into an effortless habit.</p>
   <ol class="lk-steps">
    <li><strong>Everyday Bone &amp; Joint Support:</strong> Helps fill daily calcium gaps with a food-based nutrition formula.</li>
    <li><strong>Gentle &amp; Easy to Mix:</strong> Stir smoothly into warm milk or water without heavy chalky aftertaste.</li>
    <li><strong>Made for Parents &amp; Elders:</strong> Wide-mouth resealable jar with clear serving guidance on the label.</li>
   </ol>
   <div class="lk-split-actions"><a class="lk-btn lk-btn-black" href="#product">Shop Now</a><a class="lk-link-inline" href="https://ods.od.nih.gov/factsheets/Calcium-Consumer/" target="_blank" rel="noopener">NIH Calcium Guide ↗</a></div>
  </div>
 </div></section>
 <section class="lk-audience lk-reveal" aria-labelledby="audienceTitle"><div class="wrap">
  <div class="lk-head"><div><p class="lk-kicker-dark">WHO IT IS MADE FOR</p><h2 id="audienceTitle">Built for every active stage of life</h2></div><a href="#product">Choose Your Pack →</a></div>
  <div class="lk-aud-grid">
   <article class="lk-aud-card">
    <div class="lk-aud-img"><img src="https://images.pexels.com/photos/5798516/pexels-photo-5798516.jpeg?auto=compress&cs=tinysrgb&w=800" loading="lazy" alt="Adults 30+ and parents in a bright kitchen"></div>
    <div class="lk-aud-body"><span class="lk-aud-tag">30+ Adults &amp; Parents</span><h3>Everyday bone strength</h3><p>Supports daily calcium intake as natural absorption slows down after 30, helping parents stay active and steady.</p></div>
   </article>
   <article class="lk-aud-card">
    <div class="lk-aud-img"><img src="https://images.pexels.com/photos/7897813/pexels-photo-7897813.jpeg?auto=compress&cs=tinysrgb&w=800" loading="lazy" alt="Smiling woman enjoying a warm morning drink"></div>
    <div class="lk-aud-body"><span class="lk-aud-tag">Women’s Wellness</span><h3>Simple daily nourishment</h3><p>An easy warm-milk or water habit designed to support women’s daily nutrition without chalky tablets.</p></div>
   </article>
   <article class="lk-aud-card">
    <div class="lk-aud-img"><img src="https://images.pexels.com/photos/15494488/pexels-photo-15494488.jpeg?auto=compress&cs=tinysrgb&w=800" loading="lazy" alt="Athlete jogging outdoors in a sunny park"></div>
    <div class="lk-aud-body"><span class="lk-aud-tag">Sports &amp; Athletes</span><h3>Active joint &amp; recovery care</h3><p>Clean, food-based nutrition that pairs naturally with regular training, running, and outdoor movement.</p></div>
   </article>
  </div>
 </div></section>
 <section class="lk-reviews-highlight lk-reveal" aria-labelledby="reviewsTitle"><div class="wrap">
  <div class="lk-rev-head"><div><p class="lk-kicker">CUSTOMER FEEDBACK</p><h2 id="reviewsTitle">What Families Say</h2></div><span class="lk-rev-pill">★★★★★ 4.9 / 5 · Customer Reviews</span></div>
  <div class="lk-rev-grid">
   <article class="lk-rev-card"><div class="lk-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“My mother used to feel knee stiffness every morning on the stairs. Mixing one scoop in warm milk has become her daily habit and she feels much more comfortable.”</blockquote><div class="lk-rev-meta"><strong>Kavitha Murugan</strong><span>Chennai · Verified Buyer (Family Pack)</span></div></article>
   <article class="lk-rev-card"><div class="lk-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“Clean taste with zero chalky aftertaste. Ordered two jars for my parents in Vellore—dissolves quickly in warm milk and the jar lid seals tightly.”</blockquote><div class="lk-rev-meta"><strong>Aravind Selvam</strong><span>Vellore · Verified Buyer (2 Jars)</span></div></article>
   <article class="lk-rev-card"><div class="lk-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“I take it after my morning run. Easy to digest, clear nutrition label on the pack, and much nicer than swallowing large calcium tablets.”</blockquote><div class="lk-rev-meta"><strong>Thenmozhi Natarajan</strong><span>Coimbatore · Verified Buyer (1 Jar)</span></div></article>
  </div>
  <div class="lk-rev-footer"><a class="lk-btn lk-btn-white" href="#contact?topic=review">Write a Review →</a></div>
 </div></section>`;
}
function divisionOverview(){
 return `<section class="wrap directory"><p class="eyebrow">Our divisions</p><h1>A brighter future beyond boundaries</h1>
 <div class="divisionJump" role="group" aria-label="Jump to division">${['Nutrition','Apparels','Education','Leadership'].map((label,i)=>`<button type="button" aria-controls="divisionRow${i}"><span>0${i+1}</span>${label}</button>`).join('')}</div>
 ${divisions.map(([name,category,desc,areas],i)=>`
 <article class="story" id="divisionRow${i}"><img src="${divisionMedia[i]}.webp" alt=""><div><p class="eyebrow">0${i+1} · ${category}</p><h2>${name}</h2><p>${desc}</p><ul class="areaList">${areas.slice(0,3).map(area=>`<li>${h(area)}</li>`).join('')}</ul>${btn(i?'Explore division':'View product',i?'division-'+i:'product','outline')}</div></article>`).join('')}</section>`
}
function aboutStory(){
 const parts=[
 ['Lid','A jar you can close again','The wide lid gives you room to reach the powder with a spoon. After measuring, close the jar and follow the storage instructions on the pack.'],
 ['Label','The product at a glance','The green front panel puts the product name above a glass of milk. The nutrition panel is where you can check the listed nutrients and quantities.'],
 ['Powder','A drink you prepare yourself','Calcium Booster comes as a powder. The preparation illustration shows it mixed with milk. Check the approved label for serving amounts and directions.']
 ];
 return `<div class="packStory">
 <section class="packOpening"><video muted loop playsinline aria-hidden="true" src="/images/eco-loop.webm"></video>
 <div class="wrap packSpread"><div><p class="eyebrow">About INJ Exports</p><h1>The story behind<br><em>Calcium Booster</em></h1>
 <p>Our nutrition range begins with one product. INJ Calcium Booster is a food-based powder designed to be mixed with milk.</p>
 <button class="btn gold" id="tourStart">Explore the design <span aria-hidden="true">↓</span></button></div>
 <div class="packPortrait"><img src="/images/product-studio-light.webp" alt="INJ Calcium Booster jar with a silver lid and green label"><small>Packaging preview</small></div></div></section>
 <section class="wrap packBrief"><p class="eyebrow">The design idea</p><h2>What makes a product easy to use every day?</h2>
 <p>For Calcium Booster, the answer starts with three familiar actions. Open the jar, measure the powder and stir it into milk. The packaging brings those steps together in a single, resealable container.</p></section>
 <section class="wrap packSpread packTour" id="packTour" tabindex="-1" aria-label="Interactive packaging tour">
 <div class="packDiagram"><img loading="lazy" src="/images/product-studio-light.webp" alt="Select a numbered part of the jar to learn more">
 ${parts.map(([label],i)=>`<button type="button" data-part="${i}" aria-pressed="${i===0}" aria-controls="partCopy"><span>0${i+1}</span> ${label}</button>`).join('')}</div>
 <div><p class="eyebrow">Explore the pack</p><div id="partCopy" aria-live="polite">${parts.map(([,title,copy],i)=>`<article ${i?'hidden':''}><h2>${title}</h2><p>${copy}</p></article>`).join('')}</div>
 <div class="partNav"><button data-offset="-1" aria-label="Previous feature">←</button><span id="partCount">01 / 03</span><button data-offset="1" aria-label="Next feature">→</button></div></div>
 </section>
 <section class="wrap packSpread packUse"><div><p class="eyebrow">From jar to cup</p><h2>See how it’s prepared</h2><p>Watch the powder go from the jar into a cup. The animation illustrates the routine. Serving directions and nutrition values are pending final approval.</p>${btn('View product details','product','outline')}</div>
 <video muted loop playsinline poster="/images/ritual-before.webp" src="/images/ritual-v2.mp4" aria-label="Illustration of opening the jar, pouring the powder and drinking from a cup"></video></section>
 <section class="packCompany"><video class="companyWeave" muted loop playsinline preload="none" aria-hidden="true" poster="/images/emerald-weave.webp" src="/images/emerald-weave.mp4"></video><div class="wrap packSpread"><img src="/images/founder.webp" loading="lazy" alt="Jaisankar S, founder of INJ Exports"><div><p class="eyebrow">The company behind the product</p><h2>INJ Exports, Vellore</h2><p>Jaisankar S founded INJ Exports in Vellore, Tamil Nadu. His background includes two decades in the garment industry, along with experience in exports and marketing.</p><p>Calcium Booster is the focus of our Health &amp; Nutrition division. Our other teams work in apparel, practical education and leadership development.</p>${btn('Meet our divisions','divisions','gold')}</div></div></section>
 <section class="wrap packClose"><div><p class="eyebrow">INJ Calcium Booster</p><h2>Take a closer look</h2><p>Explore pack options or ask our team a question.</p></div><div class="btns">${buyControl()}${btn('Contact us','contact','outline')}</div></section></div>`
}
main.addEventListener('click',e=>{
 const tour=main.querySelector('#packTour');if(!tour)return;
 if(e.target.closest('#tourStart')){tour.focus({preventScroll:true});tour.scrollIntoView({block:'center',behavior:calm.matches?'instant':'smooth'});return}
 const choice=e.target.closest('[data-part],[data-offset]');if(!choice)return;
 const buttons=[...tour.querySelectorAll('[data-part]')],current=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
 const next=choice.dataset.part!==undefined?Number(choice.dataset.part):(current+Number(choice.dataset.offset)+buttons.length)%buttons.length;
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===next)));
 tour.querySelectorAll('article').forEach((a,i)=>a.hidden=i!==next);
 tour.querySelector('#partCount').textContent='0'+(next+1)+' / 03'
});
function contactPage(query){
 const params=new URLSearchParams(query),topic=params.get('topic'),review=topic==='review';
 return section(`<div class="two-cols reach"><aside><p class="eyebrow">INJ Exports</p><h1>Get in touch</h1>
 <p>For product questions, sourcing and training, choose a team on the enquiry form.</p>
 <dl><dt>Location</dt><dd>Vellore, Tamil Nadu, India</dd><dt>Email enquiries</dt><dd>Include your email in the form.</dd><dt>Phone & WhatsApp</dt><dd>Direct lines are not listed.</dd></dl>
 </aside>
 <div class="panel"><h2>${review?'Share a review':'Business enquiry'}</h2>
 ${form('contact',field('name','Full name','text',me?.name||'','required maxlength="120"')+field('company','Company (optional)','text','','maxlength="100"')+field('email','Email address','email',me?.email||'','required')+
 '<label>Division<select name="division">'+divisions.map((d,i)=>'<option '+(String(i)===params.get('division')?'selected':'')+'>'+h(d[0])+'</option>').join('')+'</select></label>'+
 '<input type="hidden" name="topic" value="'+(review?'Review':'Enquiry')+'"><label>Message<textarea name="message" required maxlength="1700"></textarea></label>',review?'Submit feedback':'Submit enquiry')}
 <p class="small" role="status">Preview only. Use test details. Messages are stored locally. No email is sent and reviews are not posted publicly.</p></div></div><div class="questions"><h2>Frequently asked questions</h2>${faqList()}</div>`)
}


const packByKey=k=>product.packs.find(p=>p.key===k),buyLines=()=>basket.map(i=>({...i,pack:packByKey(i.key)})),subtotal=()=>buyLines().reduce((n,i)=>n+(i.pack?.price||0)*i.qty,0);
const lineSummary=items=>items.map(i=>`<div class="row-item"><div><strong>INJ Calcium Booster</strong><p class="muted">${h(i.name||i.pack?.name||'Pack unavailable')} · Qty ${i.qty}</p></div><strong>${money((i.price??i.pack?.price??0)*i.qty)}</strong></div>`).join('');
function productPage(){const p=packByKey(selectedPack)||product.packs[0];selectedPack=p.key;return section(`<div class="split review-single-product premium-product-layout">${productArt(true)}<div class="product-purchase-card"><header class="purchase-intro"><div class="purchase-intro-mark" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="42" stroke="currentColor" stroke-width="1"/><circle cx="50" cy="50" r="34" stroke="currentColor" stroke-width=".7" stroke-dasharray="2 5"/><path d="M50 75V43M50 58C28 59 22 43 22 30c19-1 28 9 28 28ZM50 48c0-19 11-29 28-30 1 19-10 30-28 30Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><p class="eyebrow">INJ Health & Nutrition</p><h1>INJ <span>Calcium Booster</span></h1><div class="purchase-intro-rule" aria-hidden="true"></div><p>Food-based nutrition product. Final label and verified nutritional information are pending approval.</p></header>${demo()}<label class="pack-choice">Select pack<select id="packSelect">${product.packs.map(v=>`<option value="${h(v.key)}" ${v.key===p.key?'selected':''}>${h(v.name)} — ${money(v.price)}${!v.enabled||!v.stock?' (Unavailable)':''}</option>`).join('')}</select></label><div class="purchase-price-band"><div class="price">${money(p.price)} <span class="small muted">Indicative price</span></div><span class="pill">${p.enabled&&p.stock?'Available for testing':'Unavailable'}</span></div><div class="btns">${buyControl(p)}</div><div class="purchase-information-label">PRODUCT INFORMATION</div><details><summary>Ingredients & nutritional information</summary><p>Awaiting verified formulation, laboratory evidence and approved product label.</p></details><details><summary>Preparation, directions & warnings</summary><div class="prep-preview"><p class="small muted">Illustrative preparation concept only — not approved directions for use. Final quantities, preparation and suitability must be confirmed from the approved product label.</p><div class="prep-grid"><figure><svg viewBox="0 0 100 90" role="img" aria-label="Illustration of a scoop and powder jar"><rect x="16" y="44" width="38" height="35" rx="7" fill="#dce9ce" stroke="#1f5a3d" stroke-width="2"/><path d="M15 44h40v-9H15z" fill="#849d76"/><ellipse cx="67" cy="28" rx="18" ry="11" fill="#b6ca96" stroke="#1f5a3d" stroke-width="2"/><path d="m78 23 15-12" stroke="#1f5a3d" stroke-width="5" stroke-linecap="round"/></svg><figcaption>Measure powder</figcaption></figure><figure><svg viewBox="0 0 100 90" role="img" aria-label="Illustration of powder and a glass of milk"><path d="M30 30h40l-6 49H36z" fill="#fff" stroke="#1f5a3d" stroke-width="2"/><path d="M34 49h32l-4 27H38z" fill="#e8e7d8"/><g fill="#85a554"><circle cx="37" cy="21" r="3"/><circle cx="49" cy="25" r="3"/><circle cx="60" cy="17" r="3"/></g></svg><figcaption>Mix with milk</figcaption></figure><figure><svg viewBox="0 0 100 90" role="img" aria-label="Illustration of stirring a drink"><path d="M27 30h46l-7 49H34z" fill="#fff" stroke="#1f5a3d" stroke-width="2"/><path d="M32 46h36l-5 30H37z" fill="#c6d6a5"/><path d="m64 9-17 55" stroke="#53645a" stroke-width="5" stroke-linecap="round"/><path d="M18 22c4-10 17-14 27-6M18 22l-3-9M18 22l10-2" fill="none" stroke="#c7a35c" stroke-width="3"/></svg><figcaption>Stir thoroughly</figcaption></figure></div></div></details><details><summary>Shipping & delivery</summary><p>PIN code coverage, shipping fees and dispatch schedules are not confirmed.</p></details></div></div><section class="product-commercial" id="productCommercial" aria-labelledby="productCommercialTitle"><div class="product-commercial-head"><h2 id="productCommercialTitle">Powder to product</h2></div><div class="product-commercial-media"><video id="productCommercialVideo" class="product-commercial-video" autoplay muted loop playsinline preload="metadata" poster="/images/INJ-Calcium-Booster-Nutrition-Motion-Ad.webp" aria-label="INJ Calcium Booster product film with illustrative powder fill and draft nutrition information"><source src="/images/INJ-Calcium-Booster-Nutrition-Motion-Ad.mp4" type="video/mp4"></video><a class="film-explore-hotspot" data-film-explore="product" href="/products/inj-calcium-booster" aria-label="Explore product purchase options" hidden></a></div><p class="product-commercial-note">Illustrative animation, not manufacturing footage. The nutrition values shown come from supplied draft artwork; final label and serving basis remain subject to verification.</p></section>`)}
const field=(name,label,type='text',value='',extra='')=>`<label>${label}<input name="${name}" type="${type}" value="${h(value)}" ${extra}></label>`;
const form=(id,fields,label)=>`<form class="form" data-form="${id}">${fields}<p class="error" role="alert" hidden></p><button class="btn" type="submit">${label}</button></form>`;
const addrFields=(v={})=>field('recipient','Recipient name','text',v.recipient||me?.name||'','required')+field('phone','Mobile number','tel',v.phone||me?.phone||'','required')+field('line','Street / house number','text',v.line||'','required')+`<div class="form-grid">${field('city','City','text',v.city||'','required')}${field('state','State','text',v.state||'','required')}</div>`+field('pin','6-digit PIN code','text',v.pin||'','required pattern="[0-9]{6}" inputmode="numeric"');
function auth(mode){const register=mode==='register',forgot=mode==='forgot-password',reset=mode==='reset-password',admin=mode==='admin';let fields=register?field('name','Full name','text','','required')+field('displayName','What should we call you?','text','','required maxlength="40" placeholder="e.g. John Doe"') :'';
if(!reset)fields+=field('email','Email address','email','','required autocomplete="email"');
if(!forgot)fields+=field('password',reset?'New password':'Password','password','','required '+(register||reset?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"'));
if(register||reset)fields+=field('confirm','Confirm password','password','','required minlength="12" autocomplete="new-password"');
if(register)fields+='<label class="inline"><input type="checkbox" name="terms" required> <span>I agree to the <a class="link" href="#policies">privacy notice and terms</a>.</span></label>';
const title=admin?'Staff sign in':register?'Create your account':forgot?'Reset your password':reset?'Choose a new password':'Welcome back';
return `<section class="auth-section"><div class="wrap auth-layout"><aside class="auth-story"><div class="auth-brand"><img src="/images/logo.webp" alt="INJ Exports company logo"></div><p class="eyebrow">Global quality. Global trust.</p><h1>${admin?'Professional access.':'Welcome to INJ Exports.'}</h1><p>${admin?'Manage orders, inventory and customer enquiries securely from your staff dashboard.':'Your account brings together your shopping bag, delivery addresses and order history in one place.'}</p><div class="auth-benefits"><span>✦ ${admin?'Role-protected staff workspace':'Convenient shopping account'}</span><span>✦ ${admin?'Order and inventory management':'Saved addresses and order history'}</span><span>✦ Separate, secure sign-in</span></div><a href="#home" class="auth-back">← Back to INJ Exports</a></aside><div class="auth-card"><p class="eyebrow">${admin?'STAFF PORTAL':'CUSTOMER ACCOUNT'}</p><h2>${title}</h2><p class="muted">${admin?'Authorized staff only.':register?'Register to create your customer account.':forgot?'Enter your registered email address.':reset?'Choose a secure new password.':'Sign in with your registered email and password.'}</p>${form(mode,fields,admin?'Staff sign in':register?'Create account':forgot?'Send reset link':reset?'Update password':'Sign in')}${!forgot?'<button type="button" class="password-toggle" data-act="toggle-password" aria-pressed="false">Show passwords</button>':''}<div class="auth-links">${admin?'<a href="#login">Customer sign in</a>':register?'<a href="#login">Already registered? Sign in</a>':forgot||reset?'<a href="#login">Back to sign in</a>':'<a href="#forgot-password">Forgot password?</a><p>New to INJ? <a href="#register">Create an account</a></p>'}</div><p class="auth-note">Local preview · No real payments · Use test details only</p></div></div></section>`}

function cartPage(){return head('Your shopping bag')+section(cart?`<div class="two-cols"><div class="panel">${buyLines().map(i=>`<div class="row-item"><div><h3>INJ Calcium Booster</h3><p>${h(i.pack?.name||'Pack unavailable')} · ${i.pack?money(i.pack.price):'Unavailable'}</p></div><div><div class="qty"><button data-act="cart-minus" data-key="${h(i.key)}" aria-label="Decrease quantity">−</button><strong>${i.qty}</strong><button data-act="cart-plus" data-key="${h(i.key)}" aria-label="Increase quantity">+</button></div><button class="btn outline" data-act="remove" data-key="${h(i.key)}">Remove</button></div></div>`).join('')}</div><div class="panel"><h3>Order summary</h3>${demo()}<div class="row-item"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><p class="small muted">Shipping and taxes not configured.</p>${btn('View product','product')}</div></div>`:`<div class="panel narrow"><h3>Your bag is empty</h3><p>Explore INJ Calcium Booster.</p>${btn('Explore product','product')}</div>`)}

const checkoutQuantitySummary=()=>`<div class="checkout-quantity-items">${buyLines().map(i=>`<div class="checkout-product-row"><div><strong>INJ Calcium Booster</strong><p class="muted">${h(i.pack?.name||'Pack unavailable')} &middot; ${i.pack?money(i.pack.price)+' each':'Unavailable'}</p><div class="qty checkout-qty"><button type="button" data-act="checkout-qty-minus" data-key="${h(i.key)}" aria-label="Decrease quantity of ${h(i.pack?.name||'product')}" ${i.qty<=1?'disabled':''}>&minus;</button><strong class="checkout-qty-value" aria-live="polite">${i.qty}</strong><button type="button" data-act="checkout-qty-plus" data-key="${h(i.key)}" aria-label="Increase quantity of ${h(i.pack?.name||'product')}" ${!i.pack?.enabled||i.qty>=Math.min(20,i.pack?.stock||0)?'disabled':''}>+</button></div></div><strong>${money((i.pack?.price||0)*i.qty)}</strong></div>`).join('')}</div><div class="row-item checkout-subtotal"><strong>Subtotal</strong><strong aria-live="polite">${money(subtotal())}</strong></div>${demo()}`;
async function checkout(){if(!cart)return cartPage();const addresses=me?await api('addresses'):[];return head('Checkout','Guest and member checkout are supported.')+section(`<div class="two-cols"><div class="panel"><h3>Delivery information</h3>${!me?'<p>Already registered? <a class="link" href="#login?next=checkout">Sign in</a> or continue as guest below.</p>':''}${form('checkout',field('email','Email address','email',me?.email||'','required')+addrFields(addresses.find(x=>x.is_default)||addresses[0]||{})+'<label class="inline"><input name="confirmPreview" type="checkbox" required> I understand this is a test order and no payment will be taken.</label>','Place order')}</div><div class="panel checkout-order-panel"><div class="checkout-order-heading"><h3>Items in your order</h3><button type="button" class="clear-cart-button" data-act="checkout-clear">Clear cart</button></div><div id="checkoutQuantitySummary">${checkoutQuantitySummary()}</div></div></div>`)}
const portal=(kind,name,items,base,tab,body,logout)=>`<section class="portal-shell"><aside class="portal-sidebar"><a class="portal-brand" href="#home"><img src="/images/logo.webp" alt="INJ Exports"><span>INJ EXPORTS<small>${kind}</small></span></a><div class="portal-user"><span class="portal-avatar">${h(name[0]?.toUpperCase()||'I')}</span><div><strong>${h(name)}</strong><small>Signed in · Pre-launch</small></div></div><nav aria-label="${kind} navigation">${items.map(([id,label,icon])=>`<a href="#${base}/${id}" class="${tab===id?'selected':''}" ${tab===id?'aria-current="page"':''}><span aria-hidden="true">${icon}</span>${label}</a>`).join('')}</nav><div class="portal-side-bottom"><a href="#home">← Return to storefront</a><button data-act="${logout}">↪ Sign out</button></div></aside><div class="portal-content"><div class="portal-top"><div><p class="eyebrow">${kind}</p><h1>${h(items.find(x=>x[0]===tab)?.[1]||'Overview')}</h1></div><button class="btn outline" data-act="${logout}">Sign out</button></div><p class="muted portal-greeting">Welcome, ${h(name)}. Manage your INJ workspace here.</p><div class="portal-body">${body}</div></div></section>`;
async function account(tab){if(!me)return auth('login');let content='';if(tab==='dashboard'){const [o,a]=await Promise.all([api('orders'),api('addresses')]);content=`<div class="portal-metrics"><div><span>Orders placed</span><strong>${o.length}</strong></div><div><span>Saved addresses</span><strong>${a.length}</strong></div><div><span>Account status</span><strong class="status-small">Active</strong></div></div><div class="portal-card"><h3>Account details</h3><dl class="profile-details"><dt>Full name</dt><dd>${h(me.name)}</dd><dt>Email address</dt><dd>${h(me.email)}</dd><dt>Phone</dt><dd>${h(me.phone||'Not added')}</dd><dt>Membership</dt><dd>Customer</dd></dl><a class="btn outline" href="#account/profile">Edit my profile</a></div><div class="portal-card"><h3>Recent orders</h3>${o.length?o.slice(0,3).map(x=>`<div class="row-item"><strong>${h(x.id)}</strong><span>${h(x.status)}</span><span>${money(x.total)}</span></div>`).join(''):'<p>No orders yet. Explore our product.</p>'}<a class="link" href="#account/orders">View all orders →</a></div>`}else if(tab==='security'){content=form('security',field('current','Current password','password','','required')+field('password','New password','password','','required minlength="12"')+field('confirm','Confirm new password','password','','required minlength="12"'),'Change password')+'<p class="muted">Changing your password signs out existing sessions.</p>'}else if(tab==='orders'){const o=await api('orders');content=o.length?o.map(x=>`<div class="row-item"><div><strong>${h(x.id)}</strong><p>${h(x.created.slice(0,10))} · ${money(x.total)}</p>${lineSummary(x.items)}<span class="pill">${h(x.payment)}</span> ${h(x.status)}<p>${h(x.tracking)}</p>${invoiceLink(x.id)}</div></div>`).join(''):'<p>No orders yet.</p>'}else if(tab==='addresses'){const a=await api('addresses');content=a.map(x=>`<div class="row-item"><div><strong>${h(x.recipient)}</strong><p>${h(x.line)}, ${h(x.city)}, ${h(x.state)} ${h(x.pin)}</p></div><button class="btn outline" data-address="${x.id}">Edit</button><button class="btn outline" data-default="${x.id}">${x.is_default?'Default address':'Set as default'}</button><button class="btn outline" data-delete="${x.id}">Remove</button></div>`).join('')+'<h3>Add / edit address</h3>'+form('address','<input type="hidden" name="id" value="">'+addrFields(),'Save address')}else{const editing=new URLSearchParams(routeState().split('?')[1]||'').get('edit')==='1';content='<div class="profile-toolbar"><div><h3>Personal information</h3><p class="muted small">'+(editing?'Update your name and phone number.':'View your saved account details.')+'</p></div>'+(editing?'<a class="btn outline" href="#account/profile">Cancel</a>':'<a class="btn outline" href="#account/profile?edit=1" aria-label="Edit personal details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 3 5 5-12 12-6 1 1-6zM14 5l5 5"/></svg> Edit</a>')+'</div>'+(editing?form('profile',field('name','Full name','text',me.name,'required')+field('displayName','Preferred display name','text',me.displayName||me.name,'required maxlength="40"')+field('phone','Phone','tel',me.phone)+field('email','Email address','email',me.email,'disabled'),'Save changes'):'<div class="form profile-readonly">'+'<div class="profile-static"><label>Full name</label><div>'+h(me.name||'Not provided')+'</div><label>Preferred display name</label><div>'+h(me.displayName||me.name)+'</div><label>Phone</label><div>'+h(me.phone||'Not provided')+'</div><label>Email address</label><div>'+h(me.email)+'</div></div>'+'</div>')+'<p><a class="link" href="#forgot-password">Reset password</a></p>'};
const nav=[['dashboard','Overview'],['profile','Personal details'],['orders','My orders'],['addresses','Saved addresses'],['security','Account security']];const label=nav.find(x=>x[0]===tab)?.[1]||'My account';return head(label,'Welcome, '+me.name)+section(`<div class="customer-account"><nav class="customer-tabs" aria-label="My account navigation">${nav.map(([id,label])=>`<a href="#account/${id}" class="${tab===id?'active':''}" ${tab===id?'aria-current="page"':''}>${label}</a>`).join('')}<a href="#product" class="shop-link">Continue shopping →</a></nav><div class="customer-content"><div class="panel">${content}</div></div></div>`) }
const packForm=(v={})=>form('pack','<input type="hidden" name="id" value="'+h(v.id||'')+'">'+field('name','Pack name / size','text',v.name||'','required')+field('price','Price (paise)','number',v.price||0,'required min="0"')+field('stock','Stock quantity','number',v.stock||0,'required min="0"')+field('reason','Reason for change','text','','required')+'<label class="inline"><input type="checkbox" name="enabled" '+(v.enabled?'checked':'')+'> Publish pack to storefront preview</label>',v.id?'Save pack':'Add pack');
async function adminPage(tab='dashboard'){staff=(await api('admin/me')).user;if(!staff)return auth('admin');const d=await api('admin/dashboard'),orders=d.orders,a=staff.role==='admin';let nav=[['dashboard','Dashboard','▦'],['orders','Orders','▤'],['fulfilment','Fulfilment','↗']];if(a)nav.push(['inventory','Inventory','▣'],['products','Products & media','◇'],['customers','Customers','◉'],['refunds','Cancellations & refunds','↶'],['reports','Reports','▥'],['enquiries','Enquiries','✉'],['staff','Staff & roles','♙'],['audit','Audit history','☷'],['settings','Settings','⚙']);if(!nav.some(x=>x[0]===tab))tab='dashboard';
const stats=`<div class="portal-metrics">${[['Confirmed revenue','₹0'],['orders',orders.length],['Pending fulfilment',orders.filter(x=>x.status==='pending').length],['stock',d.product.stock]].map(([k,v])=>`<div><span>${k}</span><strong>${v}</strong></div>`).join('')}</div>`;
const table=(rows)=>`<div class="portal-card"><div class="portal-filter"><label>Search orders<input id="orderSearch" placeholder="Order ID, customer, status"></label></div><div class="tablewrap"><table id="portalOrders"><thead><tr><th>Order / customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status & action</th></tr></thead><tbody>${rows.map(o=>`<tr><td>${h(o.id)}<br>${h(o.name)}<br>${h(o.email)}<br>${h(o.address)}<div class="spacer"></div>${invoiceLink(o.id)}</td><td>${o.items.map(i=>`<div><strong>INJ Calcium Booster</strong><br>${h(i.name)} × ${i.qty}<br>${money(i.price*i.qty)}</div>`).join('')}</td><td>${money(o.total)}</td><td><span class="pill">${h(o.payment)}</span></td><td>${h(o.status)} ${({pending:['packed','cancelled'],packed:['shipped','cancelled'],shipped:['delivered']}[o.status])?form('order','<input type="hidden" name="id" value="'+h(o.id)+'"><label>Next status<select name="status">'+({pending:['packed','cancelled'],packed:['shipped','cancelled'],shipped:['delivered']}[o.status]).map(s=>'<option>'+s+'</option>').join('')+'</select></label>'+field('tracking','Courier tracking','text',o.tracking),'Update'):''}</td></tr>`).join('')||'<tr><td colspan="5">No orders yet.</td></tr>'}</tbody></table></div></div>`;
let body='';if(tab==='dashboard')body=stats+demo()+`<div class="portal-card"><h3>Recent activity</h3>${orders.length?orders.slice(0,5).map(o=>`<div class="row-item"><strong>${h(o.id)}</strong><span>${h(o.status)}</span><span>${money(o.total)}</span></div>`).join(''):'<p>No orders yet.</p>'}<a class="btn outline" href="#admin/orders">Manage orders</a></div>`;
else if(tab==='orders'||tab==='fulfilment')body=table(tab==='fulfilment'?orders.filter(o=>['pending','packed','shipped'].includes(o.status)):orders);
else if(tab==='inventory')body=`<div class="portal-metrics"><div><span>Available stock</span><strong>${d.product.stock}</strong></div><div><span>Stock status</span><strong class="status-small">${d.product.stock<=10?'Low stock':'Available'}</strong></div></div><div class="portal-card"><h3>Adjust inventory & price</h3>${form('inventory',field('price','price (paise)','number',d.product.price,'required min="0"')+field('stock','stock','number',d.product.stock,'required min="0"')+field('reason','Adjustment reason','text','','required')+'<label class="inline"><input type="checkbox" name="enabled" '+(d.product.enabled?'checked':'')+'> listing enabled</label>','Save configuration')}</div>`;
else if(tab==='products')body=`<div class="portal-card"><h3>INJ Calcium Booster</h3>${demo()}<p>Final package, label and verified claims are pending approval.</p><a class="btn outline" href="#admin/inventory">Edit price & inventory</a><h3>Pack options</h3><p class="muted">Add or edit pack sizes for the single Calcium Booster product. Draft packs are hidden from customers.</p><div class="pack-list">${d.packs.map(v=>v.key==='base'?'<div class="row-item"><strong>Standard pack</strong><a class="link" href="#admin/inventory">Edit stock and price</a></div>':`<details><summary>${h(v.name)} · ${money(v.price)} · ${v.enabled?'Published':'Draft'}</summary>${packForm(v)}</details>`).join('')}</div><h3>Add pack option</h3>${packForm()}<h3>Private draft media review</h3><p class="notice">Unapproved materials, for internal review only.</p><div class="review-gallery">${[['benefits','Benefits'],['nutrition-en','English nutrition'],['nutrition-ta','Tamil nutrition']].map(([f,l])=>`<figure><img src="/api/admin/review/${f}.webp" alt="${l} draft"><figcaption>${l} — unverified</figcaption></figure>`).join('')}</div></div>`;
else if(tab==='customers')body=`<div class="portal-card"><h3>Customer directory</h3>${d.customers.map(c=>`<div class="row-item"><strong>${h(c.name)}</strong><span>${h(c.email)}</span><span class="pill">${c.verified?'Verified':'Unverified'}</span></div>`).join('')||'<p>No customers.</p>'}</div>`;
else if(tab==='refunds')body=notice('No real money has been collected. Cancellation restores stock; financial refund integration is pending.')+table(orders.filter(o=>['pending','packed','cancelled'].includes(o.status)));
else if(tab==='reports')body=stats+`<div class="portal-card"><h3>reporting</h3><p>Confirmed revenue remains zero because no payment is collected.</p><button class="btn" data-act="export">Export orders CSV</button></div>`;
else if(tab==='enquiries')body=`<div class="portal-card"><h3>Business enquiries</h3>${d.inquiries.map(i=>`<div class="row-item"><div><strong>${h(i.name)}</strong><p>${h(i.email)} · ${h(i.division)}</p><p>${h(i.message)}</p></div></div>`).join('')||'<p>No enquiries.</p>'}</div>`;
else if(tab==='audit')body=`<div class="portal-card"><h3>Recent audit activity</h3>${d.audit.map(x=>`<div class="row-item"><span>${h(x.created)}</span><strong>${h(x.action.replace(/demo /gi,"test "))}</strong><span>${h(x.details)}</span></div>`).join('')||'<p>No activity.</p>'}</div>`;
else if(tab==='staff')body='<div class="portal-card"><h3>Roles & permissions</h3><p>Administrator: orders, inventory, customer information, reports and audit.</p><p>Operations: limited order and fulfilment access.</p><p class="notice">Staff onboarding, offboarding and MFA are not yet available in the web interface.</p></div>';
else if(tab==='settings')body='<div class="portal-card"><h3>Integration status</h3><p>Payment gateway: not connected</p><p>Transactional email: local terminal only</p><p>Shipping, tax and grievance details: pending business confirmation</p><p>Production hosting: not configured</p><a class="link" href="#policies">Review launch information</a></div>';
return portal('Management workspace',staff.name,nav,'admin',tab,body,'stafflogout')}

let confirmation=null, routeVersion=0;
let filmObserver,revealObserver;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function preparePage(html){
 const template=document.createElement('template');
 template.innerHTML=html;
 template.content.querySelectorAll('video').forEach(v=>{
  const src=v.getAttribute('src')||v.querySelector('source')?.getAttribute('src');
  if(!src)return;
  v.dataset.clip=src;v.removeAttribute('src');v.querySelectorAll('source').forEach(x=>x.remove());
  v.autoplay=false;v.preload='none'
 });
 main.replaceChildren(template.content)
}
function playVisible(v){
 if(!v.isConnected||document.hidden||calm.matches)return;
 if(v.dataset.clip&&!v.hasAttribute('src'))v.src=v.dataset.clip;
 v.muted=true;v.play().catch(()=>{})
}
function mountFilms(route){
 filmObserver?.disconnect();revealObserver?.disconnect();
 if(route.startsWith('admin')){document.querySelector('footer video')?.pause();return}
 const titles={divisions:['Our divisions','From nutrition to leadership',2],product:['Health & nutrition','Inside INJ Calcium Booster',0],contact:['Contact INJ','Let’s start a conversation',3],faq:['Customer care','Questions & answers',2],login:['Customer access','Welcome back',3],register:['Customer access','Join INJ',3],founder:['Our founder','Meet Jaisankar S',1],policies:['Customer care','Launch information',2],'forgot-password':['Customer access','Account recovery',2],'reset-password':['Customer access','Account security',2]};
 const info=['product','divisions','contact','login','register'].includes(route)?null:titles[route];
 if(info){
 main.insertAdjacentHTML('afterbegin',`<section class="screenBand"><div class="wrap"><p class="eyebrow">${info[0]}</p><h2>${info[1]}</h2></div></section>`);
 if(['faq','founder','policies'].includes(route))main.children[1]?.remove()
 }
 main.querySelectorAll('.directory article img').forEach((img,i)=>{img.outerHTML=`<video class="storyArt" muted loop playsinline aria-hidden="true" poster="${divisionMedia[i]}.webp" data-clip="${divisionMedia[i]}.mp4"></video>`});
 const scenes={screenBand:info?.[2],origins:1,'about-founder-compact':3,feedback:3,boneGuide:0,questions:2,'review-divisions-section':2,approachSteps:3,'division-detail-compact':Number(route.slice(-1)),morning:0};
 main.querySelectorAll('.screenBand,.origins,.about-founder-compact,.feedback,.boneGuide,.questions,.reach aside,.review-divisions-section,.purposePair article,.approachSteps,.morning,.division-detail-compact,.premium-product-layout,.auth-story').forEach((el,i)=>{
 const idx=scenes[Object.keys(scenes).find(c=>el.classList.contains(c))]??(i%4);
 el.classList.add('cinematic');
 el.insertAdjacentHTML('afterbegin',`<video class="ambient" preload="none" muted loop playsinline aria-hidden="true" poster="${divisionMedia[idx]}.webp" data-clip="${divisionMedia[idx]}.mp4"></video>`)
 });
 filmObserver=new IntersectionObserver(entries=>entries.forEach(({target:v,isIntersecting})=>{
 if(!isIntersecting||calm.matches||document.hidden)v.pause();else playVisible(v)
 }));
 document.querySelectorAll('main video:not(.division-discovery-video),footer video').forEach(v=>filmObserver.observe(v));
 if(calm.matches)return;
 revealObserver=new IntersectionObserver((entries,observer)=>entries.forEach(({target:el,isIntersecting})=>{
 if(!isIntersecting)return;
 el.classList.remove('arrivalPending');observer.unobserve(el)
 }),{rootMargin:'200px 0px 220px 0px'});
 main.querySelectorAll('.packBrief,.packTour,.packUse,.packCompany,.packClose,.origins>div,.about-founder-compact,.purposePair article,.approachSteps,.feedback,.boneGuide,.questions,.review-divisions-section,.directory article,.division-detail-compact,.premium-product-layout,#productCommercial,.reach,.voices figure').forEach(el=>{
 if(el.getBoundingClientRect().top+window.scrollY<innerHeight*.9)return;
 el.classList.add('arrival','arrivalPending');revealObserver.observe(el)
 })
}
function refreshMotion(){
 document.querySelectorAll('main video,footer video').forEach(v=>{
 const r=v.getBoundingClientRect();
 if(calm.matches||document.hidden||r.bottom<=0||r.top>=innerHeight||r.left>=innerWidth||r.right<=0||!r.width)v.pause();
 else playVisible(v)
 });
 if(calm.matches)document.querySelectorAll('.arrivalPending').forEach(x=>x.classList.remove('arrivalPending'))
}
calm.addEventListener('change',refreshMotion);
document.addEventListener('visibilitychange',refreshMotion);
main.addEventListener('focusin',e=>{for(let p=e.target;p&&p!==main;p=p.parentElement)p.classList.remove('arrivalPending')});
async function render(){const version=++routeVersion;const state=routeState();const canonical=routeUrl(state);if(knownRoute(new URL(canonical,location.origin).pathname)&&(location.pathname+location.search!==canonical||location.hash))history.replaceState(null,'',canonical);const [route,query='']=state.split('?');let output;try{
if(route==='home')output=home();
else if(route==='divisions')output=divisionOverview();
else if(/^division-[1-3]$/.test(route)){const i=Number(route.slice(-1)),d=divisions[i];output=section('<div class="division-editorial division-editorial-'+i+'"><div class="division-editorial-art"><video autoplay muted loop playsinline preload="metadata" poster="'+divisionMedia[i]+'.webp" aria-label="'+h(d[0])+' animated illustration"><source src="'+divisionMedia[i]+'.mp4" type="video/mp4"></video></div><div class="division-editorial-body"><div class="division-editorial-category">'+h(d[1])+'</div><h1>'+h(d[0])+'</h1><p class="division-editorial-description">'+h(d[2])+'</p><div class="division-editorial-focus"><p>AREAS OF FOCUS</p><ul>'+d[3].map(x=>'<li><span aria-hidden="true"></span>'+h(x)+'</li>').join('')+'</ul></div><div class="division-editorial-actions">'+btn('Make a business enquiry','contact?division='+i)+btn('All divisions','divisions','outline')+'</div></div></div>','division-detail-compact')}
else if(route==='product')output=productPage();
else if(route==='cart'||route==='checkout'){output=home();history.replaceState(null,'','/');setTimeout(openReviewCart,0)}

else if(route==='confirmation')output=head('Order confirmation')+section('<div class="panel narrow"><h3>Thank you.</h3>'+(confirmation?'<p>Reference: <strong>'+h(confirmation.id)+'</strong></p><p>total: '+money(confirmation.total)+'</p>'+lineSummary(confirmation.items)+invoiceLink(confirmation.id,confirmation.receiptToken)+'<p class="pill">NOT PAID · TEST ORDER</p>':'<p>No current confirmation.</p>')+'<p>No real payment or delivery has been initiated.</p>'+(me?btn('View my orders','account/orders')+' ': '')+btn('Continue shopping','home','outline')+'</div>');
else if(route==='founder')output=head('Meet our founder','Jaisankar S · Founder, INJ Exports')+section(founder(false))+section('<div class="panel"><h3>Industry experience</h3><div class="portal-metrics"><div><span>Garment industry</span><strong>20 years</strong></div><div><span>Export experience</span><strong>3 years</strong></div><div><span>Marketing experience</span><strong>4 years</strong></div></div><p>Diploma in Apparel Manufacturing Technology. His vision is to empower people through quality products, practical education, entrepreneurship and leadership.</p>'+btn('Explore our business divisions','divisions')+' '+btn('Back to About','about','outline')+'</div>');
else if(route==='about')output=aboutStory();
else if(route==='faq')output=head('Frequently asked questions')+section('<div class="panel narrow">'+faqList()+'</div>');
else if(route==='contact')output=contactPage(query);

else if(route==='policies')output=head('Policies & launch information')+section('<div class="panel"><h3>Pre-launch notice</h3><p>This site is not accepting real orders. Use synthetic test details only. The pre-launch preview stores account, address and order information in its local database; no external email or payment integration is enabled.</p><h3>Privacy, terms, shipping and returns</h3><p>Final privacy policy, terms of sale, refund/cancellation, shipping and grievance policy are pending business and professional review.</p><h3>Product and business verification</h3><p>Product classification, approved label, legal selling entity and applicable registrations must be confirmed before publication.</p></div>');
else if(['login','register','forgot-password','reset-password'].includes(route))output=auth(route);
else if(route==='verify'){const token=new URLSearchParams(query).get('token');output=head('Activate your account')+section('<div class="panel narrow">'+form('verify','<p>Activate your account for this local website review. Email delivery is not connected; this step does not verify ownership of your email address.</p><input type="hidden" name="token" value="'+h(token)+'">','Activate account')+'</div>')}
else if(route.startsWith('account'))output=await account(route.split('/')[1]||'dashboard');
else if(route==='admin'||route.startsWith('admin/'))output=await adminPage(route.split('/')[1]||'dashboard');else output=head('Page not found')+section(btn('Back to home','home'));
}catch(e){output=head('Something went wrong')+section('<div class="panel"><p class="error">'+h(e.message)+'</p>'+btn('Return to home','home')+'</div>')}
if(version!==routeVersion)return;divisionCarouselCleanup();preparePage(output);mountFilms(route);initDivisionShowcase();setupRetail();

if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('.morning video,.filmBand video,footer video').forEach(v=>v.pause());
scheduleHeroActions();const registration=main.querySelector('form[data-form=register]');if(registration){const terms=registration.elements.terms,submit=registration.querySelector('button[type=submit]');const sync=()=>{const f=registration.elements;submit.disabled=!(terms.checked&&f.name.value.trim()&&f.displayName.value.trim()&&f.email.validity.valid&&f.email.value.trim()&&f.password.value.length>=12&&f.password.value.length<=128&&f.password.value===f.confirm.value&&registration.checkValidity())};registration.addEventListener('input',sync);registration.addEventListener('change',sync);sync()}document.body.classList.toggle('portal-active',!!main.querySelector('.portal-shell'));const search=$('#orderSearch');if(search)search.addEventListener('input',()=>{main.querySelectorAll('#portalOrders tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(search.value.toLowerCase()))});main.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>{img.hidden=true;img.closest('.brand-showcase')?.classList.add('asset-missing')})});document.querySelector('.account-menu')?.removeAttribute('open');window.scrollTo({top:0,behavior:'instant'});$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('active',routeUrl(a.getAttribute('href'))===routeUrl(route)||(route.startsWith('division-')&&routeUrl(a.getAttribute('href'))==='/divisions')));updateHeader();normalizeRouteLinks();}
function updateHeader(){$('#bagCount').textContent=cart;const accountControl=document.querySelector('.account-menu summary');accountControl.onclick=e=>{if(!me){e.preventDefault();document.querySelector('.account-menu').removeAttribute('open');go('login')}};$('#customerOrdersNav').hidden=!me;const first=(me?.displayName||me?.name||'').trim();$('#accountLabel').textContent=me?'Hi, '+first:'Login / Sign Up';$('#accountLabel').title=me?'Hi, '+first:'Login / Sign Up';document.querySelector('.account-menu summary').setAttribute('aria-label',me?'Account menu for '+first:'Login or sign up');$('#accountMenu').innerHTML=me?'<a href="#account/dashboard">My Account</a><a href="#account/orders">My Orders</a><a href="#account/addresses">Addresses</a><a href="#account/security">Security</a><button id="headerLogout">Logout</button>':'';const l=$('#headerLogout');if(l)l.onclick=async()=>{await api('logout',{});me=null;clearBasket();go('login');render()};$('#accountMenu').querySelectorAll('a').forEach(a=>a.onclick=()=>document.querySelector('.account-menu').removeAttribute('open'))}
async function saveBasket(){cart=basket.reduce((n,i)=>n+i.qty,0);if(me)await api('cart',{items:basket});else localStorage.setItem('inj-guest-items',JSON.stringify(basket));updateHeader()}
const drawer=$('#cartPreview'),content=$('#cartPreviewBody');
let draft={},processing=false;
drawer.addEventListener('cancel',e=>{if(processing)e.preventDefault()});
drawer.addEventListener('close',()=>{if(!processing)draft={}});
function stage(title,body){
 $('#cartPreviewTitle').textContent=title;
 content.innerHTML=body;drawer.scrollTop=0;
 content.querySelector('input,button')?.focus({preventScroll:true})
}
function delivery(){
 stage('Delivery details',`<p class="tip">Pre-launch preview · Use test details only</p>${form('shipping',field('email','Email address','email',draft.email||me?.email||'','required')+addrFields(draft),'Review payment →')}<button class="backBag">← Edit shopping bag</button>`)
}
function payment(){
 stage('Review & payment',`<div class="shipSummary"><strong>${h(draft.recipient)}</strong><p>${h([draft.line,draft.city,draft.state,draft.pin].join(', '))}</p><button class="editAddress">Edit address</button></div>
 ${buyLines().map(l=>`<div class="row-item"><span>${h(l.pack.name)} × ${l.qty}</span><strong>${money(l.qty*l.pack.price)}</strong></div>`).join('')}
 <div class="row-item"><strong>Total</strong><strong>${money(subtotal())}</strong></div>
 <p class="tip">Test checkout only. No money will be collected or products delivered.</p>
 ${form('pay','<label class="inline"><input type="checkbox" required> I understand this is a test order.</label>',product.gateway?'Open Razorpay test checkout':'Place unpaid test order')}
 <button class="backBag">← Edit shopping bag</button>`)
}
drawer.addEventListener('click',async e=>{
 if(processing)return;
 const t=e.target;
 if(t.closest('.emptyBag')){basket=[];await saveBasket();openReviewCart()}
 if(t.closest('.proceed,.editAddress'))delivery();
 if(t.closest('.backBag')){
 const f=content.querySelector('[data-form=shipping]');if(f)draft=Object.fromEntries(new FormData(f));openReviewCart()
 }
});
async function gateway(){
 if(!window.Razorpay)await new Promise((resolve,reject)=>{
 const tag=document.createElement('script');tag.src='https://checkout.razorpay.com/v1/checkout.js';tag.onload=resolve;tag.onerror=()=>reject(Error('Could not load Razorpay. Please retry.'));document.head.append(tag)
 });
 const order=await api('payment/start',{...draft,items:basket});
 return new Promise((resolve,reject)=>{
 const widget=new window.Razorpay({key:order.key,order_id:order.id,currency:'INR',amount:order.amount,name:'INJ Exports',prefill:{name:draft.recipient,email:draft.email,contact:draft.phone},handler:resolve,modal:{ondismiss:()=>reject(Error('Payment cancelled. Your bag is saved.'))}});
 drawer.close();widget.open()
 })
}
drawer.addEventListener('submit',async e=>{
 e.preventDefault();if(processing)return;
 const f=e.target;
 if(f.dataset.form==='shipping'){draft=Object.fromEntries(new FormData(f));payment();return}
 if(f.dataset.form!=='pay')return;
 processing=true;$('#closeCartPreview').disabled=true;content.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
 const proof=product.gateway?await gateway():null;
 const result=await api('checkout',{...draft,items:basket,proof});
 clearBasket();updateHeader();draft={};
 if(!drawer.open)drawer.showModal();
 stage('Test order received',`<div class="receipt"><p>Reference · ${h(result.id)}</p><h2>${money(result.total)}</h2><p>No real payment or delivery. This invoice is for your records.</p>${invoiceLink(result.id,result.receiptToken)}<button class="done">Continue browsing</button></div>`);
 content.querySelector('.done').onclick=()=>drawer.close();
 api('product').then(p=>product=p).catch(()=>{})
 }catch(err){
 if(!drawer.open)drawer.showModal();
 const error=f.querySelector('.error');error.hidden=false;error.textContent=err.message;
 content.querySelectorAll('button').forEach(b=>b.disabled=false)
 }finally{processing=false;$('#closeCartPreview').disabled=false}
});

function openReviewCart(){$('#cartPreviewTitle').textContent='Shopping bag · '+cart;const d=$('#cartPreview'),lines=buyLines();$('#cartPreviewBody').innerHTML=lines.length?`<div class="review-cart-items">${lines.map(i=>`<div class="review-cart-item"><img src="/images/product-light.webp" alt="Calcium Booster"><div><strong>INJ Calcium Booster</strong><p>${h(i.pack?.name||'Pack unavailable')}</p><span>${money(i.pack?.price||0)}</span><div class="review-cart-qty"><button data-cart-act="minus" data-cart-key="${h(i.key)}" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button data-cart-act="plus" data-cart-key="${h(i.key)}" aria-label="Increase quantity" ${i.qty>=Math.min(20,i.pack?.stock||0)?'disabled':''}>+</button><button data-cart-act="remove" data-cart-key="${h(i.key)}">Remove</button></div></div><strong>${money((i.pack?.price||0)*i.qty)}</strong></div>`).join('')}</div><div class="review-cart-bottom"><div class="row-item"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><button class="btn proceed" type="button">Continue to checkout →</button><button class="emptyBag" type="button">Clear cart</button><p class="small muted">No real payment or delivery is enabled for this review.</p></div>`:`<div class="review-cart-empty"><h3>Your shopping bag is empty</h3>${btn('Shop now','product')}</div>`;if(!d.open)d.showModal();d.scrollTop=0}
$('#closeCartPreview').addEventListener('click',()=>$('#cartPreview').close());$('#closeDivisionDialog').addEventListener('click',()=>$('#divisionDialog').close());document.querySelector('.bag')?.addEventListener('click',e=>{e.preventDefault();openReviewCart()});
$('#cartPreview').addEventListener('click',async e=>{if(e.target.closest('a')){$('#cartPreview').close();return}const b=e.target.closest('button[data-cart-act]');if(!b)return;const k=b.dataset.cartKey,i=basket.find(x=>x.key===k);if(!i)return;const p=packByKey(k),n=b.dataset.cartAct==='remove'?0:i.qty+(b.dataset.cartAct==='plus'?1:-1);try{if(b.dataset.cartAct==='plus'&&n>Math.min(20,p?.stock||0))throw Error('Available stock reached.');await setPack(k,n);openReviewCart();if(['cart','checkout'].includes(routeState().split('?')[0]))render()}catch(err){toast(err.message)}});
$('#divisionDialog').addEventListener('close',()=>{const dialog=$('#divisionDialog');dialog.classList.remove('discover-product-modal');dialog.querySelector('video')?.pause()});$('#divisionDialog').addEventListener('click',e=>{if(e.target.closest('a'))$('#divisionDialog').close()});window.addEventListener('routechange',()=>{for(const id of ['cartPreview','divisionDialog']){const d=document.getElementById(id);if(d?.open)d.close()}});
async function setPack(key,n){basket=basket.filter(i=>i.key!==key);if(n>0)basket.push({key,qty:Math.min(20,n)});await saveBasket()}
const clearBasket=()=>{basket=[];cart=0;localStorage.removeItem('inj-guest-items');localStorage.removeItem('inj-guest-cart')};

main.addEventListener('change',e=>{if(e.target.id==='packSelect'){selectedPack=e.target.value;render()}});
$('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open)});
main.addEventListener('click',async e=>{const b=e.target.closest('button')||e.target.closest('.dynamic-division')?.querySelector('.division-trigger');if(!b)return;try{if(b.dataset.address){const a=(await api('addresses')).find(x=>x.id===Number(b.dataset.address)),f=main.querySelector('form[data-form="address"]');for(const k of ['id','recipient','phone','line','city','state','pin'])f.elements[k].value=a[k];f.scrollIntoView();return}
if(b.dataset.default){await api('addresses',{defaultId:Number(b.dataset.default)});toast('Default address selected.');render();return}if(b.dataset.delete){await api('addresses',{remove:Number(b.dataset.delete)});toast('Address removed.');render();return}
const act=b.dataset.act;if(!act)return;if(act==='discover-product'){
  const p=product.packs.find(v=>v.enabled&&v.stock)||product.packs[0],dialog=$('#divisionDialog');
  dialog.classList.add('discover-product-modal');$('#divisionDialogTitle').textContent='Discover INJ Calcium Booster';
  $('#divisionDialogBody').innerHTML=`<div class="discover-premium">
    <div class="discover-media"><video autoplay muted loop playsinline preload="metadata" poster="/images/hero-calcium-motion-4k-poster.webp" aria-label="Animated Calcium Booster packaging preview"><source src="/images/hero-calcium-motion-4k.mp4" type="video/mp4"></video><div class="discover-media-label"><span>INJ EXPORTS</span><small>Health & nutrition</small></div><span class="discover-media-note">Packaging preview</span></div>
    <div class="discover-copy"><p class="eyebrow">PRODUCT PREVIEW</p><h3>Discover nutrition.<br>Discover INJ.</h3><p class="discover-intro">Explore our food-based nutrition product, available pack options and product information.</p>
      <div class="discover-tags"><span>Pack options</span><span>Product information</span></div>
      <div class="discover-price"><span>Indicative price</span><strong>${money(p.price)}</strong><small>${h(p.name)}</small></div>
      <a href="#product" class="btn discover-primary">Explore product <span aria-hidden="true">&#8594;</span></a>
      <p class="discover-disclaimer">Final label and product claims are subject to approval.</p>
    </div></div>`;
  dialog.showModal();if(matchMedia('(prefers-reduced-motion: reduce)').matches){const v=dialog.querySelector('video');v.autoplay=false;v.pause()}return}
if(act==='watch-product-film'){const v=$('#productCommercialVideo');$('#productCommercial')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});if(v&&!matchMedia('(prefers-reduced-motion: reduce)').matches){v.currentTime=0;playVisible(v)}return}if(act==='photo'){const name=b.dataset.photo;if(!['light','dark','nutrition'].includes(name))return;const photo=$('#selectedProductPhoto'),art=photo.closest('.product-photo-art'),draft=name==='nutrition';photo.src=draft?'/images/product-nutrition.webp':'/images/product-studio-'+name+'.webp';art.dataset.view=name;photo.alt=draft?'Draft preparation and nutrition artwork':'INJ Calcium Booster packaging preview';art.classList.toggle('nutrition-art',draft);art.querySelector('.art-label').textContent=draft?'Draft artwork - not verified or approved; not for use as directions':'Packaging preview - final label subject to approval';const link=main.querySelector('.nutrition-full');if(link)link.hidden=!draft;main.querySelectorAll('.photo-choice').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});return}if(act==='division-details'){const i=Number(b.dataset.division),d=divisions[i];if(!d)return;$('#divisionDialogTitle').textContent=d[0];$('#divisionDialogBody').innerHTML='<p class="eyebrow">'+h(d[1])+'</p><p>'+h(d[2])+'</p><ul>'+d[3].map(v=>'<li>'+h(v)+'</li>').join('')+'</ul>'+btn('View more details',i===0?'product':'division-'+i);$('#divisionDialog').showModal();return}if(act==='featured-add'||act==='featured-buy'){const p=packByKey(b.dataset.key),q=1;if(!Number.isInteger(q)||q<1||q>20)throw Error('Choose a valid quantity.');const n=(basket.find(i=>i.key===b.dataset.key)?.qty||0)+q;if(n>Math.min(20,p?.stock||0)&&cart){openReviewCart();return}if(!p||!p.enabled||n>Math.min(20,p.stock))throw Error('Available stock reached.');await setPack(p.key,n);openReviewCart();return}if(act==='toggle-password'){const show=b.getAttribute('aria-pressed')!=='true';main.querySelectorAll('input[name=password],input[name=confirm]').forEach(i=>i.type=show?'text':'password');b.setAttribute('aria-pressed',String(show));b.textContent=show?'Hide passwords':'Show passwords';return}
if(act==='minus'||act==='plus'){const q=$('#quantity');q.value=Math.min(20,Math.max(1,(Number(q.value)||1)+(act==='plus'?1:-1)));return}
if(act==='add'||act==='buy'){let q=Number($('#quantity').value);if(!Number.isInteger(q)||q<1||q>20)throw Error('Choose a valid quantity.');const p=packByKey(selectedPack),n=(basket.find(i=>i.key===selectedPack)?.qty||0)+q;if(!p||!p.enabled||n>Math.min(20,p.stock))throw Error('Available stock reached.');await setPack(selectedPack,n);openReviewCart();return}
if(act==='checkout-clear'){if(!confirm('Remove all items from your cart?'))return;b.disabled=true;try{for(const item of [...basket])await setPack(item.key,0);go('cart');toast('Your cart is empty.')}finally{b.disabled=false}return}
if(act==='checkout-qty-minus'||act==='checkout-qty-plus'){
 const k=b.dataset.key,i=basket.find(x=>x.key===k),p=packByKey(k);if(!i)return;
 const n=i.qty+(act==='checkout-qty-plus'?1:-1);if(n<1)return;
 if(act==='checkout-qty-plus'&&(!p?.enabled||n>Math.min(20,p.stock)))throw Error('Available stock reached.');
 const panel=$('#checkoutQuantitySummary'),submit=main.querySelector('form[data-form="checkout"] button[type="submit"]'),prior=submit?.disabled;
 panel.querySelectorAll('button').forEach(x=>x.disabled=true);if(submit)submit.disabled=true;
 try{await setPack(k,n)}finally{if(panel.isConnected)panel.innerHTML=checkoutQuantitySummary();if(submit?.isConnected)submit.disabled=!!prior}
 return
}
if(['cart-minus','cart-plus','remove'].includes(act)){const k=b.dataset.key,p=packByKey(k),n=act==='remove'?0:Math.max(0,(basket.find(i=>i.key===k)?.qty||0)+(act==='cart-plus'?1:-1));if(act==='cart-plus'&&(!p?.enabled||n>Math.min(20,p.stock)))throw Error('Available stock reached.');await setPack(k,n);render();return}
if(act==='logout'){await api('logout',{});me=null;clearBasket();go('login');return}
if(act==='stafflogout'){await api('admin/logout',{});staff=null;render();return}
if(act==='export'){const d=await api('admin/dashboard'),csv='Order,Qty,Total paise,Payment,Status\n'+d.orders.map(o=>[o.id,o.qty,o.total,o.payment,o.status].join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='inj-orders.csv';a.click();URL.revokeObjectURL(a.href)}
}catch(e){toast(e.message)}});
main.addEventListener('submit',async e=>{const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();const b=Object.fromEntries(new FormData(f)),mode=f.dataset.form,err=f.querySelector('.error'),submit=f.querySelector('button[type=submit]');err.hidden=true;submit.disabled=true;try{let r;switch(mode){
case'register':if(!f.elements.terms.checked)throw Error('Please accept the privacy notice and terms.');r=await api('register',b);toast(r.message);go(r.activationUrl||'login');break;
case'login':r=await api('login',{...b,guestItems:basket});if(r.activationUrl){toast(r.message);go(r.activationUrl);break}me=r.user;basket=r.items||[];cart=basket.reduce((n,i)=>n+i.qty,0);localStorage.removeItem('inj-guest-cart');localStorage.removeItem('inj-guest-items');go(new URLSearchParams(routeState().split('?')[1]||'').get('next')==='checkout'&&cart?'checkout':'home');break;
case'admin':await api('admin/login',b);render();break;
case'forgot-password':r=await api('forgot',b);toast(r.message);break;
case'reset-password':r=await api('reset',{...b,token:new URLSearchParams(routeState().split('?')[1]).get('token')});toast(r.message);go('login');break;
case'verify':r=await api('verify',b);toast(r.message);go('login');break;
case'security':await api('security',b);me=null;clearBasket();go('login');toast('Password changed. Sign in again.');break;
case'profile':if(new URLSearchParams(routeState().split('?')[1]||'').get('edit')!=='1')throw Error('Select Edit before making changes.');r=await api('profile',b);me=r.user;toast('Profile saved.');go('account/profile');break;
case'address':await api('addresses',b);toast('Address saved.');render();break;
case'checkout':confirmation=await api('checkout',{...b,items:basket});clearBasket();product=await api('product');go('confirmation');break;
case'contact':r=await api('contact',b);f.reset();f.nextElementSibling.textContent=r.message;toast(r.message);break;
case'pack':await api('admin/pack',{...b,enabled:!!b.enabled});product=await api('product');toast('Pack saved.');render();break;
case'inventory':await api('admin/product',{...b,enabled:!!b.enabled});product=await api('product');toast('Configuration saved.');render();break;
case'order':await api('admin/order',b);product=await api('product');toast('Order status updated.');render();break;
}}catch(e){err.textContent=e.message;err.hidden=false}finally{if(mode==='register'){f.dispatchEvent(new Event('input',{bubbles:true}))}else submit.disabled=false}});
window.addEventListener('hashchange',()=>{window.dispatchEvent(new Event('routechange'));render()});
window.addEventListener('popstate',()=>{window.dispatchEvent(new Event('routechange'));render()});
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const link=event.target.closest('a[href]');if(!link||link.hasAttribute('download')||link.target==='_blank'||link.matches('[data-film-explore="product"]'))return;
 const href=link.getAttribute('href');const target=href.startsWith('#')?new URL(routeUrl(href),location.origin):new URL(link.href);
 if(target.origin!==location.origin||!knownRoute(target.pathname))return;
 event.preventDefault();go(target.pathname+target.search);
});

try{[product]=await Promise.all([api('product')]);const r=await api('me');me=r.user;if(me){basket=r.items||[];cart=basket.reduce((n,i)=>n+i.qty,0);localStorage.removeItem('inj-guest-cart');localStorage.removeItem('inj-guest-items')}render()}catch(e){main.innerHTML='<div class="wrap section"><h2>Unable to connect.</h2><p>'+h(e.message)+'</p></div>'}

function syncFilmExplore(event){
 const video=event.target;
 if(!(video instanceof HTMLVideoElement)||!['reviewHeroVideo','productCommercialVideo'].includes(video.id))return;
 const link=video.parentElement.querySelector('.film-explore-hotspot');
 if(!link)return;
 link.hidden=video.currentTime<17.15||video.currentTime>=video.duration||!Number.isFinite(video.duration);
}
['timeupdate','seeked','loadedmetadata','ended','emptied'].forEach(type=>document.addEventListener(type,syncFilmExplore,true));
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-film-explore="product"]');if(!link)return;
 event.preventDefault();
 const target=document.querySelector('.product-purchase-card');
 target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
});

document.addEventListener('click',event=>{
 const button=event.target.closest('[data-product-guide]');if(!button)return;
 const kind=button.dataset.productGuide;
 if(kind==='nutrition'){const thumb=document.querySelector('.photo-choice[data-photo="nutrition"]');thumb?.click();document.querySelector('.product-studio-stage')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'})}
 if(kind==='preparation'){const details=[...document.querySelectorAll('.product-purchase-card details')].find(x=>x.querySelector('summary')?.textContent.includes('Preparation'));if(details){details.open=true;details.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})}}
 if(kind==='video')document.querySelector('[data-act="watch-product-film"]')?.click();
});

document.addEventListener('ended',event=>{
 const video=event.target;
 if(!(video instanceof HTMLVideoElement)||!['reviewHeroVideo','productCommercialVideo'].includes(video.id)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 video.loop=true;video.muted=true;video.currentTime=0;video.play().catch(()=>{});
},true);

(function initAnnouncementBar(){
 const textEl=document.getElementById('announcementText');
 const linkEl=document.getElementById('announcementLink');
 const prevBtn=document.getElementById('announcementPrev');
 const nextBtn=document.getElementById('announcementNext');
 if(!textEl||!linkEl)return;
 const items=[
  {html:'We have launched INJ Calcium Booster !! Don’t miss out | <strong>Shop Now</strong>',href:'#product'},
  {html:'Questions about daily bone &amp; joint care? | <strong>Contact Our Vellore Team</strong>',href:'#contact'},
  {html:'100% Food-Based Calcium Formula · Easy Warm-Milk Mix | <strong>View Pack</strong>',href:'#product'},
  {html:'Explore INJ Exports · Health, Apparels, Education &amp; Leadership | <strong>Discover</strong>',href:'#divisions'}
 ];
 let idx=0;
 const show=nextIdx=>{
  idx=(nextIdx+items.length)%items.length;
  textEl.classList.add('is-fading');
  setTimeout(()=>{
   textEl.innerHTML=items[idx].html;
   linkEl.setAttribute('href',items[idx].href);
   textEl.classList.remove('is-fading');
  },180);
 };
 let timer=setInterval(()=>show(idx+1),2800);
 prevBtn?.addEventListener('click',()=>{clearInterval(timer);show(idx-1);timer=setInterval(()=>show(idx+1),2800);});
 nextBtn?.addEventListener('click',()=>{clearInterval(timer);show(idx+1);timer=setInterval(()=>show(idx+1),2800);});
})();

let heroSlideTimer=null;
function initHeroSlider(){
 const slides=[...document.querySelectorAll('#lkSlides .lk-slide')];
 const dots=[...document.querySelectorAll('#lkSlideDots .lk-dot')];
 const prev=document.getElementById('lkPrevSlide');
 const next=document.getElementById('lkNextSlide');
 if(!slides.length)return;
 let current=0;
 const go=idx=>{
  current=(idx+slides.length)%slides.length;
  slides.forEach((s,i)=>s.classList.toggle('is-active',i===current));
  dots.forEach((d,i)=>d.classList.toggle('is-active',i===current));
 };
 if(heroSlideTimer)clearInterval(heroSlideTimer);
 heroSlideTimer=setInterval(()=>go(current+1),5000);
 prev?.addEventListener('click',()=>{clearInterval(heroSlideTimer);go(current-1);heroSlideTimer=setInterval(()=>go(current+1),5000);});
 next?.addEventListener('click',()=>{clearInterval(heroSlideTimer);go(current+1);heroSlideTimer=setInterval(()=>go(current+1),5000);});
 dots.forEach(d=>d.addEventListener('click',()=>{clearInterval(heroSlideTimer);go(Number(d.dataset.slide));heroSlideTimer=setInterval(()=>go(current+1),5000);}));
}

let lenisInstance=null;
function initSmoothMotion(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(window.Lenis&&!lenisInstance){
  lenisInstance=new window.Lenis({duration:1.05,smoothWheel:true});
  const raf=t=>{lenisInstance.raf(t);requestAnimationFrame(raf);};
  requestAnimationFrame(raf);
 }
 if(window.gsap&&window.ScrollTrigger){
  window.gsap.registerPlugin(window.ScrollTrigger);
  window.ScrollTrigger.getAll().forEach(st=>st.kill());
  document.querySelectorAll('.lk-reveal').forEach(el=>{
   window.gsap.fromTo(el,{y:18,opacity:0},{y:0,opacity:1,duration:0.65,ease:'power2.out',clearProps:'transform',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
 }
}
