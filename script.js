(() => {
  const root=document.documentElement;
  const themeButton=document.getElementById('theme-toggle');
  const menuButton=document.querySelector('.menu-toggle');
  const nav=document.querySelector('.nav-links');
  const compactHeader=document.getElementById('scroll-header');
  const compactCta=compactHeader.querySelector('.scroll-header-cta');
  const contactSection=document.getElementById('contact');

  const themes={
    'editorial-warmth':{name:'Editorial Warmth',background:'#EFE7DA'},
    'nocturne-tech':{name:'Nocturne Tech',background:'#0B1120'},
    'classic-executive':{name:'Classic Executive',background:'#F1F5F9'},
    'creative-studio':{name:'Creative Studio',background:'#FFFBF5'},
    'organic-minimal':{name:'Organic Minimal',background:'#F5F2EB'},
    'mono-editorial':{name:'Mono Editorial',background:'#F9F9FB'},
    'bauhaus-craft':{name:'Bauhaus Craft',background:'#FBFBF9'},
    'soft-atmosphere':{name:'Soft Atmosphere',background:'#FAF7F2'},
    'brutalist-modern':{name:'Brutalist Modern',background:'#0D0D0D'},
    'brutalist-nocturne':{name:'Brutalist Nocturne',background:'#0D0D0D'},
    'electric-cobalt':{name:'Electric Cobalt',background:'#176BC2'}
  };
  const fonts={
    jakarta:'Plus Jakarta Sans',manrope:'Manrope',inter:'Inter Tight',
    grotesk:'Space Grotesk',outfit:'Outfit',bricolage:'Bricolage Grotesque',
    fraunces:'Fraunces',sora:'Sora',unbounded:'Unbounded'
  };
  const fontButton=document.getElementById('font-toggle');
  function nextKey(options,current){
    const keys=Object.keys(options);
    return keys[(keys.indexOf(current)+1)%keys.length];
  }
  function saveChoice(key,value){try{localStorage.setItem(key,value)}catch(_){}}
  function updateSwitchLabels(){
    const theme=themes[root.dataset.theme];
    const font=fonts[root.dataset.font];
    themeButton.dataset.tooltip=theme.name;
    themeButton.setAttribute('aria-label','Theme: '+theme.name+'. Switch to next theme');
    fontButton.dataset.tooltip=font;
    fontButton.setAttribute('aria-label','Font: '+font+'. Switch to next font');
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=theme.background;
  }
  let storedTheme=null,storedFont=null;
  try{
    storedTheme=localStorage.getItem('mhanik-theme-v3')||localStorage.getItem('mhanik-theme-v2');
    storedFont=localStorage.getItem('mhanik-font-v1');
  }catch(_){}
  if(storedTheme==='light')storedTheme='classic-executive';
  if(storedTheme==='dark')storedTheme='nocturne-tech';
  root.dataset.theme=Object.hasOwn(themes,storedTheme)?storedTheme:'nocturne-tech';
  root.dataset.font=Object.hasOwn(fonts,storedFont)?storedFont:'jakarta';
  updateSwitchLabels();
  themeButton.addEventListener('click',()=>{
    root.dataset.theme=nextKey(themes,root.dataset.theme);
    saveChoice('mhanik-theme-v3',root.dataset.theme);
    updateSwitchLabels();
  });
  fontButton.addEventListener('click',()=>{
    root.dataset.font=nextKey(fonts,root.dataset.font);
    saveChoice('mhanik-font-v1',root.dataset.font);
    updateSwitchLabels();
  });

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('open', !isOpen);
    requestAnimationFrame(queueNavigationUpdate);
  });

  const sectionLinks=[...nav.querySelectorAll('a[href^="#"]')];
  const sectionEntries=sectionLinks.map((link,index)=>{
    const target=document.querySelector(link.getAttribute('href'));
    link.dataset.navNumber=String(index+1).padStart(2,'0');
    return target?{link,target,index}:null;
  }).filter(Boolean);
  const progressLine=document.querySelector('.page-progress-line');
  const progressTrack=progressLine.querySelector('i');
  const navIndicator=nav.querySelector('.nav-active-indicator');
  const scrollCue=document.getElementById('scroll-cue');
  const scrollAvatar=document.getElementById('scroll-header-avatar');
  let avatarGlowTimer=0,lastAvatarProgress=-1;
  const welcomeGuide=document.getElementById('welcome-guide');
  const welcomeForm=document.getElementById('welcome-guide-form');
  const welcomeName=document.getElementById('welcome-guide-name');
  let guideTimer=0;
  let guideDismissed=false;
  let guideSection=null;
  let heroEligible=window.scrollY<=2&&(!location.hash||location.hash==='#top');
  const guideShown=new Set();
  const guideDelays={top:10000,experience:4000,contact:2000};
  function scheduleWelcomeGuide(){
    if(window.scrollY>2)heroEligible=false;
    const section=findEntryAtReadingLine()?.target.id;
    if(section!==guideSection){
      clearTimeout(guideTimer);
      guideTimer=0;
      guideSection=section;
      welcomeGuide.hidden=true;
    }
    if(guideDismissed||document.hidden||!section||guideShown.has(section))return;
    if(!(section in guideDelays)||(section==='top'&&!heroEligible))return;
    if(guideTimer)return;
    guideTimer=setTimeout(function showWhenReady(){
      guideTimer=0;
      if(guideDismissed||document.hidden||findEntryAtReadingLine()?.target.id!==section)return;
      if(section==='top'&&!heroEligible)return;
      if(document.documentElement.classList.contains('ny')){
        guideTimer=setTimeout(showWhenReady,1000);
        return;
      }
      guideShown.add(section);
      welcomeGuide.hidden=false;
    },guideDelays[section]);
  }
  document.addEventListener('visibilitychange',()=>{
    clearTimeout(guideTimer);
    guideTimer=0;
    if(document.hidden)welcomeGuide.hidden=true;
    else scheduleWelcomeGuide();
  });
  welcomeGuide.querySelector('.welcome-guide-close').addEventListener('click',()=>{
    guideDismissed=true;
    clearTimeout(guideTimer);
    welcomeGuide.hidden=true;
    scheduleScrollCue();
  });
  welcomeForm.addEventListener('submit',event=>{
    event.preventDefault();
    const name=welcomeName.value.trim();
    if(!name){welcomeName.focus();return;}
    const contactName=document.querySelector('#consultation-form input[name="name"]');
    if(contactName&&!contactName.value.trim())contactName.value=name;
    guideDismissed=true;
    clearTimeout(guideTimer);
    welcomeGuide.hidden=true;
    window.location.hash='contact';
    document.querySelector('#consultation-form input[name=name]')?.focus({preventScroll:true});
  });
  let cueTimer=0;
  let mobilePortraitVisited=false;
  let scrollAnimation=0;
  const invitations={
    top:'Come explore with me',
    'professional-portrait':'Meet Mehedi',
    about:'Get to know me',
    experience:'Explore my career journey',
    work:'Discover my banking work',
    lifecycle:'Explore my delivery approach',
    'ai-lab':'Discover my AI experiments',
    products:'Explore products and solutions',
    workbench:'Explore my workbench',
    capabilities:'Explore my capabilities',
    insights:'Read my product insights',
    contact:'Let’s connect'
  };
  function setInvitation(id){
    const label=invitations[id]||'Continue exploring with me';
    scrollCue.href='#'+id;
    scrollCue.querySelector('span').textContent=label;
    scrollCue.setAttribute('aria-label',label);
  }
  function scheduleScrollCue(){
    clearTimeout(cueTimer);
    scrollCue.hidden=true;
    cueTimer=setTimeout(()=>{
      const current=findEntryAtReadingLine();
      const next=sectionEntries[sectionEntries.indexOf(current)+1];
      if(document.documentElement.classList.contains('ny')){scheduleScrollCue();return;}
      const portrait=document.getElementById('professional-portrait');
      if(portrait&&window.matchMedia('(max-width: 900px)').matches&&current?.target.id==='top'&&!mobilePortraitVisited){
        if(portrait.getBoundingClientRect().top>120){
          setInvitation('professional-portrait');
          scrollCue.hidden=false;
          return;
        }
        mobilePortraitVisited=true;
      }
      if(!next)return;
      if(current?.target.id==='top'){
        scrollCue.href='#'+next.target.id;
        scrollCue.querySelector('span').textContent=invitations.top;
        scrollCue.setAttribute('aria-label',invitations.top);
      }else setInvitation(next.target.id);
      scrollCue.hidden=false;
    },3000);
  }
  let clickedTargetId=null;
  let scrollFrame=0;
  let releaseClickTimer=0;

  function setCurrentNavigation(entry){
    if(!entry)return;
    sectionLinks.forEach(link=>{
      if(link===entry.link)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    if(navIndicator){const center=entry.link.offsetTop+entry.link.offsetHeight/2;navIndicator.style.transform='translate3d(0,'+(center-7)+'px,0)';navIndicator.style.opacity='1';}
  }

  function findEntryAtReadingLine(){
    const line=Math.max(96,Math.min(window.innerHeight*.36,window.innerHeight-80));
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3)return sectionEntries[sectionEntries.length-1];
    const rects=sectionEntries.map(entry=>({entry,rect:entry.target.getBoundingClientRect()}));
    const underLine=rects.find(item=>item.rect.top<=line&&item.rect.bottom>line);
    if(underLine)return underLine.entry;
    return rects.reduce((best,item)=>Math.abs(item.rect.top-line)<Math.abs(best.rect.top-line)?item:best,rects[0])?.entry;
  }

  function updateNavigationFromScroll(){
    scrollFrame=0;
    const scrollRange=document.documentElement.scrollHeight-window.innerHeight;
    const progress=scrollRange>0?Math.min(1,Math.max(0,window.scrollY/scrollRange)):0;
    compactHeader.style.setProperty('--header-progress',(progress*100)+'%');
    if(scrollAvatar&&progress!==lastAvatarProgress){
      scrollAvatar.style.setProperty('--avatar-progress',(progress*360)+'deg');
      if(lastAvatarProgress>=0){
        scrollAvatar.classList.add('is-glowing');
        clearTimeout(avatarGlowTimer);
        avatarGlowTimer=setTimeout(()=>scrollAvatar.classList.remove('is-glowing'),260);
      }
      lastAvatarProgress=progress;
    }
    progressTrack.style.height=(progress*100)+'%';
    progressLine.setAttribute('aria-valuenow',String(Math.round(progress*100)));
    const current=findEntryAtReadingLine();
    if(clickedTargetId){
      const targetEntry=sectionEntries.find(entry=>entry.target.id===clickedTargetId);
      if(targetEntry){
        const line=Math.max(96,Math.min(window.innerHeight*.36,window.innerHeight-80));
        const rect=targetEntry.target.getBoundingClientRect();
        if(rect.top<=line&&rect.bottom>line){setCurrentNavigation(targetEntry);clickedTargetId=null;clearTimeout(releaseClickTimer);return;}
        setCurrentNavigation(targetEntry);return;
      }
    }
    setCurrentNavigation(current);
  }

  const compactMobile=matchMedia('(max-width: 900px)');
  function syncCompactHeader(){
    // The bar's button leads to the contact section, so it steps aside there and leaves room for the form
    const visible=compactMobile.matches||(window.scrollY>96&&contactSection.getBoundingClientRect().top>180);
    compactHeader.classList.toggle('is-visible',visible);
    compactHeader.setAttribute('aria-hidden',String(!visible));
    compactCta.tabIndex=visible?0:-1;
  }
  compactMobile.addEventListener('change',syncCompactHeader);
  function queueNavigationUpdate(){
    syncCompactHeader();
    if(scrollFrame)return;
    scrollFrame=requestAnimationFrame(updateNavigationFromScroll);
  }
  sectionLinks.forEach(link=>link.addEventListener('click',()=>{
    const entry=sectionEntries.find(item=>item.link===link);
    if(entry){clickedTargetId=entry.target.id;setCurrentNavigation(entry);clearTimeout(releaseClickTimer);releaseClickTimer=setTimeout(()=>{clickedTargetId=null;queueNavigationUpdate();},1800);}
    menuButton.setAttribute('aria-expanded','false');
    menuButton.setAttribute('aria-label','Open navigation');
    nav.classList.remove('open');
  }));
  window.addEventListener('scroll',scheduleWelcomeGuide,{passive:true});
  window.addEventListener('scroll',scheduleScrollCue,{passive:true});
  scrollCue.addEventListener('click',event=>{
    const target=document.getElementById(scrollCue.hash.slice(1));
    if(!target)return;
    event.preventDefault();
    if(scrollCue.hash==='#professional-portrait')mobilePortraitVisited=true;
    scrollCue.hidden=true;welcomeGuide.hidden=true;clearTimeout(cueTimer);
    cancelAnimationFrame(scrollAnimation);
    const start=window.scrollY;
    const destination=Math.max(0,Math.min(document.documentElement.scrollHeight-window.innerHeight,target.getBoundingClientRect().top+start-92));
    const hash=scrollCue.hash;
    function completeScroll(){
      scrollAnimation=0;
      const previous=window.location.href;
      if(window.location.hash!==hash){
        history.pushState(null,'',hash);
        window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL:previous,newURL:window.location.href}));
      }
      scheduleScrollCue();
    }
    if(reducedMotion.matches){window.scrollTo(0,destination);completeScroll();return;}
    const duration=Math.min(1400,Math.max(650,Math.abs(destination-start)*.55));
    let started;
    function frame(time){
      if(started===undefined)started=time;
      const t=Math.min(1,(time-started)/duration);
      const ease=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      window.scrollTo(0,start+(destination-start)*ease);
      if(t<1)scrollAnimation=requestAnimationFrame(frame);
      else completeScroll();
    }
    scrollAnimation=requestAnimationFrame(frame);
  });
  function interruptCueScroll(){if(scrollAnimation){cancelAnimationFrame(scrollAnimation);scrollAnimation=0;scheduleScrollCue();}}
  window.addEventListener('wheel',interruptCueScroll,{passive:true});
  window.addEventListener('touchstart',interruptCueScroll,{passive:true});
  window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))interruptCueScroll();});
  scheduleScrollCue();
  scheduleWelcomeGuide();
  window.addEventListener('scroll',queueNavigationUpdate,{passive:true});
  window.addEventListener('resize',queueNavigationUpdate,{passive:true});
  window.addEventListener('hashchange',()=>{
    const entry=sectionEntries.find(item=>item.link.hash===window.location.hash);
    if(entry){clickedTargetId=entry.target.id;setCurrentNavigation(entry);clearTimeout(releaseClickTimer);releaseClickTimer=setTimeout(()=>{clickedTargetId=null;queueNavigationUpdate();},1800);}
    queueNavigationUpdate();
  });
  syncCompactHeader();
  requestAnimationFrame(queueNavigationUpdate);

  const lendingStages = [
    'Onboarding and e-KYC.',
    'Credit scoring and screening.',
    'Product rules and approvals.',
    'Disbursement, repayment, collections.'
  ];
  const lendingDetail = document.getElementById('loan-stage-detail');
  document.querySelectorAll('[data-loan-stage]').forEach(button => {
    button.addEventListener('click', () => {
      const selected = Number(button.dataset.loanStage);
      document.querySelectorAll('[data-loan-stage]').forEach(stage => {
        const active = stage === button;
        stage.classList.toggle('is-active', active);
        stage.setAttribute('aria-pressed', String(active));
      });
      lendingDetail.textContent = lendingStages[selected];
    });
  });

  const lifecycle = [
    {title:'Frame it',copy:'Need, scope, feasibility.',work:['Customer discussions','Scope','Estimation']},
    {title:'Shape it',copy:'Needs and constraints into one solution.',work:['Workshops','Process analysis','Integration planning']},
    {title:'Build it',copy:'Product and engineering, aligned.',work:['Backlog','Change coordination','Design discussion']},
    {title:'Prove it',copy:'Tested, accepted, ready to release.',work:['QA','UAT','Release readiness']},
    {title:'Grow it',copy:'Feedback into the next decision.',work:['Training','Feedback','Improvement']}
  ];
  const lifeButtons=[...document.querySelectorAll('[data-life-stage]')];
  lifeButtons.forEach((button,index)=>button.tabIndex=index===0?0:-1);
  lifeButtons.forEach((button,index)=>button.addEventListener('click',()=>{
    const phase=lifecycle[index]; if(!phase)return;
    lifeButtons.forEach((item,i)=>{const active=i===index;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;});
    document.getElementById('life-panel').setAttribute('aria-labelledby',`life-tab-${index}`);
    document.getElementById('life-kicker').textContent=String(index+1).padStart(2,'0')+' / '+['OPPORTUNITY','DISCOVERY','ENGINEERING','QUALITY','GROWTH'][index];
    document.getElementById('life-title').textContent=phase.title;document.getElementById('life-copy').textContent=phase.copy;
    document.getElementById('life-work').replaceChildren(...phase.work.map(label=>{const span=document.createElement('span');span.textContent=label;return span;}));
  }));
  lifeButtons.forEach((button,index)=>button.addEventListener('keydown',event=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?lifeButtons.length-1:(index+(event.key==='ArrowRight'?1:-1)+lifeButtons.length)%lifeButtons.length;lifeButtons[next].focus();lifeButtons[next].click();}));

  // Preview the lifecycle while its tabs are in view. Manual selection takes priority.
  const lifecycleMap=document.querySelector('.lifecycle-map');
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let lifecycleTimer=0;
  let lifecycleInView=false;
  let lifecycleManual=false;
  function stopLifecyclePreview(){clearInterval(lifecycleTimer);lifecycleTimer=0;}
  function startLifecyclePreview(){
    stopLifecyclePreview();
    if(!lifecycleInView||lifecycleManual||reducedMotion.matches||document.hidden)return;
    lifeButtons[0].click();
    let index=0;
    lifecycleTimer=setInterval(()=>{
      index=(index+1)%lifeButtons.length;
      lifeButtons[index].click();
    },1000);
  }
  if(lifecycleMap&&lifeButtons.length&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=0.5;
      if(visible===lifecycleInView)return;
      lifecycleInView=visible;
      if(visible)startLifecyclePreview();
      else{stopLifecyclePreview();lifecycleManual=false;}
    },{threshold:0.5});
    observer.observe(lifecycleMap);
    const takeControl=()=>{lifecycleManual=true;stopLifecyclePreview();};
    lifecycleMap.addEventListener('pointerdown',takeControl);
    lifecycleMap.addEventListener('keydown',takeControl);
    lifecycleMap.addEventListener('focusin',takeControl);
    document.addEventListener('visibilitychange',()=>document.hidden?stopLifecyclePreview():startLifecyclePreview());
    reducedMotion.addEventListener('change',startLifecyclePreview);
  }

  const workbench=[
    {kicker:'ILLUSTRATIVE WORKFLOW',title:'eKYC',copy:'A high-level view of identity information collection, review and an onboarding decision. Project details can be added when available.',a:'Identity details',b:'Review',c:'Decision',url:null},
    {kicker:'ILLUSTRATIVE WORKFLOW',title:'Digital Onboarding',copy:'A conceptual customer journey from application and document review to account activation.',a:'Application',b:'Review',c:'Activation',url:null},
    {kicker:'TEAM PROJECT',title:'Digital Lending Platform',copy:'Next.js portal, Spring Boot backend, PostgreSQL. Rules live in configuration.',a:'Web portal',b:'Business services',c:'Data & integrations',url:'https://github.com/mhanikbd/Digital_Lending_Platform'},
    {kicker:'ILLUSTRATIVE WORKFLOW',title:'AML & CFT',copy:'A high-level view of screening, case review and follow-up in financial crime compliance.',a:'Screening',b:'Case review',c:'Follow-up',url:null},
    {kicker:'CONCEPT TO DEFINE',title:'AI-PARK',copy:'An area reserved for the AI-PARK concept. Add its scope and supporting material when ready.',a:'Scope',b:'Use case',c:'Review',url:null},
    {kicker:'PERSONAL PROJECT',title:'Transcribe Studio',copy:'Whisper turns audio into text. You review, then export.',a:'Audio input',b:'Transcribe & review',c:'Document export',url:'https://github.com/mhanikbd/Transcribe-Studio---Extract-Audio-To-Text-in-Word-Excel-txt-PDF'},
    {kicker:'PERSONAL PROJECT',title:'ReelsMaker',copy:'Edit on a timeline, export with WebCodecs. Depends on browser support.',a:'Media assets',b:'Browser timeline',c:'Video export',url:'https://github.com/mhanikbd/ReelsMaker'}
  ,
{"kicker": "ILLUSTRATIVE WORKFLOW", "title": "Laundry Service for SMEs", "copy": "A service workflow for receiving laundry orders, tracking progress and coordinating collection or delivery.", "a": "Order intake", "b": "Service tracking", "c": "Handover", "url": null},
{"kicker": "ILLUSTRATIVE WORKFLOW", "title": "E-Commerce Website", "copy": "A digital storefront connecting product discovery, cart and checkout with order management.", "a": "Product catalog", "b": "Checkout", "c": "Order management", "url": null},
{"kicker": "ILLUSTRATIVE WORKFLOW", "title": "Portfolios & Rebranding", "copy": "A digital identity workflow spanning discovery, brand direction and a responsive portfolio or business website.", "a": "Discovery", "b": "Brand direction", "c": "Website launch", "url": null},
{"kicker": "ILLUSTRATIVE WORKFLOW", "title": "Project Governance & Delivery", "copy": "A workflow for project governance, delivery monitoring, status reporting and management follow-through.", "a": "Project plan", "b": "Delivery tracking", "c": "Status reporting", "url": null}
,
{kicker:'ILLUSTRATIVE WORKFLOW',title:'AI Discovery for Document Analysis & Reporting',copy:'An AI-assisted workflow for reviewing documents, extracting relevant information and preparing structured reports for human review.',a:'Document intake',b:'AI analysis',c:'Report review',url:null}
,
{kicker:'PRODUCT CONCEPT',title:'AI Meeting Intelligence',copy:'Turn meeting transcripts into reviewed summaries, decisions and action items for delivery teams.',a:'Meeting transcript',b:'AI summary',c:'Action review',url:null},
{kicker:'PRODUCT CONCEPT',title:'AI Content Studio',copy:'Explore AI-assisted captions and content drafts for short videos and digital brand campaigns.',a:'Media input',b:'Draft content',c:'Editor review',url:null},
{kicker:'PRODUCT CONCEPT',title:'AI Knowledge Assistant',copy:'Help teams find answers across internal documents with source references and human review.',a:'Knowledge sources',b:'Question & answer',c:'Source review',url:null}
,
{kicker:'SAAS PROTOTYPE',title:'Bus Ticketing System',copy:'A multi-role SaaS concept connecting travelers, bus companies, partners and counter operators for ticket booking and operations.',a:'Traveler booking',b:'Company & partner operations',c:'Counter management',url:null}
];
  const benchTabs=[...document.querySelectorAll('[data-bench]')];
  benchTabs.forEach((button,index)=>button.tabIndex=index===0?0:-1);
  benchTabs.forEach((button,index)=>button.addEventListener('click',()=>{const item=workbench[index];if(!item)return;benchTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});document.getElementById('bench-panel').setAttribute('aria-labelledby',`bench-tab-${index}`);for(const [id,value] of [['bench-kicker',item.kicker],['bench-title',item.title],['bench-copy',item.copy],['bench-node-a',item.a],['bench-node-b',item.b],['bench-node-c',item.c]])document.getElementById(id).textContent=value;const link=document.getElementById('bench-link');link.hidden=!item.url;if(item.url)link.href=item.url;else link.removeAttribute('href');}));
  benchTabs.forEach((button,index)=>button.addEventListener('keydown',event=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?benchTabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+benchTabs.length)%benchTabs.length;benchTabs[next].focus();benchTabs[next].click();}));
  document.querySelectorAll('[data-open-bench]').forEach(link=>link.addEventListener('click',()=>benchTabs[Number(link.dataset.openBench)]?.click()));
  benchTabs[0]?.click();

  const consultationForm=document.getElementById('consultation-form');
  const formStatus=document.getElementById('form-status');
  const currentYears=document.querySelectorAll('[data-current-year]');
  const scheduleToday=document.getElementById('schedule-today');
  let dateTimer=0;
  function updateScheduleDate(){
    clearTimeout(dateTimer);
    const now=new Date();
    currentYears.forEach(year=>{year.textContent=String(now.getFullYear());year.dateTime=String(now.getFullYear());});
    const localDate=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    if(scheduleToday){
      scheduleToday.dateTime=localDate;
      scheduleToday.textContent='Today, '+new Intl.DateTimeFormat(undefined,{weekday:'long',month:'short',day:'numeric',year:'numeric'}).format(now);
    }
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    dateTimer=setTimeout(updateScheduleDate,Math.max(1000,midnight-now+100));
  }
  updateScheduleDate();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateScheduleDate();});
  const scheduleOpen=document.getElementById('schedule-open');
  const schedulePanel=document.getElementById('schedule-panel');
  const scheduleDate=consultationForm.elements.meetingDate;
  const scheduleLocation=schedulePanel.querySelector('.schedule-location');
  const scheduleZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Local time';
  const today=new Date();
  scheduleDate.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  document.getElementById('schedule-zone').textContent='Time zone · '+scheduleZone.replace(/_/g,' ');
  document.getElementById('meeting-time-zone').value=scheduleZone;
  const confirmation=document.getElementById('request-confirmation');
  let requestPending=false;
  function clearPreviousResponse(){
    if(requestPending)return;
    confirmation.hidden=true;
    if(formStatus.dataset.state==='success'||formStatus.dataset.state==='error'){
      formStatus.textContent='';
      delete formStatus.dataset.state;
    }
  }
  consultationForm.addEventListener('input',clearPreviousResponse);
  function openSchedule(){
    clearPreviousResponse();
    schedulePanel.hidden=false;
    scheduleOpen.setAttribute('aria-expanded','true');
    document.getElementById('schedule-title').focus();
  }
  scheduleOpen.addEventListener('click',openSchedule);
  schedulePanel.querySelector('.schedule-back').addEventListener('click',()=>{
    schedulePanel.hidden=true;
    scheduleOpen.setAttribute('aria-expanded','false');
    scheduleOpen.focus();
  });
  schedulePanel.querySelectorAll('[name="meetingType"]').forEach(radio=>radio.addEventListener('change',()=>{
    scheduleLocation.hidden=radio.value!=='In person';
    scheduleLocation.querySelector('input').disabled=scheduleLocation.hidden;
  }));
  scheduleLocation.querySelector('input').disabled=true;
  consultationForm.addEventListener('submit',async event=>{
    event.preventDefault();
    if(schedulePanel.hidden){openSchedule();return;}
    if(requestPending||!consultationForm.reportValidity())return;
    confirmation.hidden=true;
    const data=new FormData(consultationForm);
    const visitorName=String(data.get('name')||'').trim();
    const visitorEmail=String(data.get('email')||'').trim();
    data.append('_subject','Conversation request from '+String(data.get('name')||'').trim());
    const submitButton=schedulePanel.querySelector('.schedule-submit');
    requestPending=true;
    submitButton.disabled=true;
    formStatus.dataset.state='pending';
    formStatus.textContent='Sending your request…';
    try{
      const response=await fetch(consultationForm.action,{
        method:'POST',body:data,headers:{Accept:'application/json'}
      });
      if(!response.ok)throw new Error('Submission failed');
      consultationForm.reset();
      scheduleLocation.hidden=true;
      scheduleLocation.querySelector('input').disabled=true;
      schedulePanel.hidden=true;
      scheduleOpen.setAttribute('aria-expanded','false');
      formStatus.dataset.state='success';
      formStatus.textContent='Request sent successfully.';
      document.getElementById('confirmation-title').textContent=visitorName?'Thank you, '+visitorName+'.':'Thank you for reaching out.';
      document.getElementById('confirmation-email').textContent='Contact email: '+visitorEmail;
      confirmation.hidden=false;
      confirmation.focus();
    }catch(error){
      formStatus.dataset.state='error';
      formStatus.textContent='Your request could not be sent. Please try again or use the contact links above.';
    }finally{
      requestPending=false;
      submitButton.disabled=false;
    }
  });

  const footerStream=document.getElementById('footer-stream-text');
  const footerMessages=[
    'Turning ideas into technology. Transforming technology into impact.',
    'My vision is to make complex work feel simple.',
    'My mission is to make your work easier than ever.',
    'Unlock AI powered solutions built around your needs.',
    'Your goals. Your workflow. A custom solution for you.'
  ];
  if(footerStream&&'IntersectionObserver' in window&&!reducedMotion.matches){
    let messageIndex=0,character=footerMessages[0].length,deleting=false,streamTimer=0,footerVisible=false;
    function streamStep(){
      if(!footerVisible||document.hidden||reducedMotion.matches)return;
      const message=footerMessages[messageIndex];
      character+=deleting?-1:1;
      footerStream.textContent=message.slice(0,character);
      let delay=deleting?18:36;
      if(deleting&&character===0){deleting=false;messageIndex=(messageIndex+1)%footerMessages.length;delay=180;}
      else if(!deleting&&character===message.length){deleting=true;delay=2600;}
      streamTimer=setTimeout(streamStep,delay);
    }
    function syncFooterStream(){
      clearTimeout(streamTimer);
      if(reducedMotion.matches){
        messageIndex=0;character=footerMessages[0].length;deleting=false;
        footerStream.textContent=footerMessages[0];
      }
      if(footerVisible&&!document.hidden&&!reducedMotion.matches){
        footerStream.classList.add('is-streaming');
        streamTimer=setTimeout(streamStep,2600);
      }else footerStream.classList.remove('is-streaming');
    }
    const footerObserver=new IntersectionObserver(entries=>{footerVisible=entries[0].isIntersecting;syncFooterStream();});
    footerObserver.observe(footerStream);
    document.addEventListener('visibilitychange',syncFooterStream);
    reducedMotion.addEventListener('change',syncFooterStream);
  }

  document.getElementById('year').textContent = new Date().getFullYear();


})();
