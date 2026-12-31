(() => {
  const root=document.documentElement;
  const themeButton=document.getElementById('theme-toggle');
  const menuButton=document.querySelector('.menu-toggle');
  const nav=document.querySelector('.nav-links');
  const compactHeader=document.getElementById('scroll-header');
  const compactCta=compactHeader.querySelector('.scroll-header-cta');
  const contactSection=document.getElementById('contact');
  const appearanceDialog=document.getElementById('appearance-dialog');
  const appearanceClose=appearanceDialog.querySelector('.appearance-close');
  const appearanceOptions=[...appearanceDialog.querySelectorAll('[data-theme-choice]')];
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
    'electric-cobalt':{name:'Electric Cobalt',background:'#1460B3'}
  };
  let storedTheme=null;
  try{storedTheme=localStorage.getItem('mhanik-theme-v3')||localStorage.getItem('mhanik-theme-v2')}catch(_){storedTheme=null}
  if(storedTheme==='light')storedTheme='classic-executive';
  if(storedTheme==='dark')storedTheme='nocturne-tech';
  root.dataset.theme=Object.hasOwn(themes,storedTheme)?storedTheme:'nocturne-tech';
  updateThemeLabel();
  syncAppearanceOptions();

  themeButton.addEventListener('click',()=>{
    appearanceDialog.showModal();
    themeButton.setAttribute('aria-expanded','true');
    const active=appearanceOptions.find(option=>option.dataset.themeChoice===root.dataset.theme);
    (active||appearanceClose).focus();
  });
  appearanceClose.addEventListener('click',()=>appearanceDialog.close());
  appearanceDialog.addEventListener('close',()=>themeButton.setAttribute('aria-expanded','false'));
  appearanceDialog.addEventListener('click',event=>{if(event.target===appearanceDialog)appearanceDialog.close()});
  appearanceOptions.forEach(option=>option.addEventListener('click',()=>{
    const theme=option.dataset.themeChoice;
    if(!Object.hasOwn(themes,theme))return;
    root.dataset.theme=theme;
    try{localStorage.setItem('mhanik-theme-v3',theme)}catch(_){}
    updateThemeLabel();syncAppearanceOptions();appearanceDialog.close();
  }));

  function syncAppearanceOptions(){appearanceOptions.forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.themeChoice===root.dataset.theme)))}
  function updateThemeLabel(){
    const theme=themes[root.dataset.theme]||themes['nocturne-tech'];
    themeButton.setAttribute('aria-label','Theme: '+theme.name+'. Change theme');
    themeButton.title='Theme · '+theme.name;
    document.querySelector('meta[name="theme-color"]').content=theme.background;
  }

  // Font switcher: the choice is saved in the visitor's browser and set early in the page head
  const fontButton=document.getElementById('font-toggle');
  const fontDialog=document.getElementById('font-dialog');
  const fontOptions=[...fontDialog.querySelectorAll('[data-font-choice]')];
  applyFont(root.dataset.font);
  fontButton.addEventListener('click',()=>{
    fontDialog.showModal();
    fontButton.setAttribute('aria-expanded','true');
    fontOptions.find(option=>option.dataset.fontChoice===root.dataset.font).focus();
  });
  fontDialog.querySelector('.appearance-close').addEventListener('click',()=>fontDialog.close());
  fontDialog.addEventListener('close',()=>fontButton.setAttribute('aria-expanded','false'));
  fontDialog.addEventListener('click',event=>{if(event.target===fontDialog)fontDialog.close()});
  fontOptions.forEach(option=>option.addEventListener('click',()=>{
    applyFont(option.dataset.fontChoice);
    try{localStorage.setItem('mhanik-font-v1',option.dataset.fontChoice)}catch(_){}
    fontDialog.close();
  }));
  function applyFont(choice){
    const current=fontOptions.find(option=>option.dataset.fontChoice===choice)||fontOptions[0];
    const name=current.querySelector('b').textContent;
    root.dataset.font=current.dataset.fontChoice;
    fontOptions.forEach(option=>option.setAttribute('aria-pressed',String(option===current)));
    fontButton.setAttribute('aria-label','Font: '+name+'. Change font');
    fontButton.title='Font · '+name;
  }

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
  const welcomeGuide=document.getElementById('welcome-guide');
  const welcomeForm=document.getElementById('welcome-guide-form');
  const welcomeName=document.getElementById('welcome-guide-name');
  let guideTimer=0;
  let guideDismissed=false;
  function scheduleWelcomeGuide(){
    clearTimeout(guideTimer);
    if(guideDismissed)return;
    if(!welcomeGuide.contains(document.activeElement))welcomeGuide.hidden=true;
    guideTimer=setTimeout(()=>{
      const current=findEntryAtReadingLine();
      if(document.documentElement.classList.contains('ny')){scheduleWelcomeGuide();return;}
      if(!current||current.target.id==='contact')return;
      scrollCue.hidden=true;
      welcomeGuide.hidden=false;
    },5000);
  }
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
  });
  let cueTimer=0;
  function scheduleScrollCue(){
    clearTimeout(cueTimer);
    scrollCue.hidden=true;
    if(!welcomeGuide.hidden)return;
    cueTimer=setTimeout(()=>{
      const current=findEntryAtReadingLine();
      const next=sectionEntries[sectionEntries.indexOf(current)+1];
      if(document.documentElement.classList.contains('ny')){scheduleScrollCue();return;}
      if(!next)return;
      scrollCue.href='#'+next.target.id;
      scrollCue.setAttribute('aria-label','Scroll to '+next.link.textContent.replace(/↗/g,'').trim());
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

  function syncCompactHeader(){
    // The bar's button leads to the contact section, so it steps aside there and leaves room for the form
    const visible=window.scrollY>96&&contactSection.getBoundingClientRect().top>180;
    compactHeader.classList.toggle('is-visible',visible);
    compactHeader.setAttribute('aria-hidden',String(!visible));
    compactCta.tabIndex=visible?0:-1;
  }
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
  scrollCue.addEventListener('click',()=>{scrollCue.hidden=true;clearTimeout(cueTimer);});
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
    {kicker:'TEAM PROJECT',title:'Digital Lending Platform',copy:'Next.js portal, Spring Boot backend, PostgreSQL. Rules live in configuration.',a:'Web portal',b:'Business services',c:'Data & integrations',url:'https://github.com/mhanikbd/Digital_Lending_Platform'},
    {kicker:'PERSONAL PROJECT',title:'Transcribe Studio',copy:'Whisper turns audio into text. You review, then export.',a:'Audio input',b:'Transcribe & review',c:'Document export',url:'https://github.com/mhanikbd/Transcribe-Studio---Extract-Audio-To-Text-in-Word-Excel-txt-PDF'},
    {kicker:'PERSONAL PROJECT',title:'ReelsMaker',copy:'Edit on a timeline, export with WebCodecs. Depends on browser support.',a:'Media assets',b:'Browser timeline',c:'Video export',url:'https://github.com/mhanikbd/ReelsMaker'}
  ];
  const benchTabs=[...document.querySelectorAll('[data-bench]')];
  benchTabs.forEach((button,index)=>button.tabIndex=index===0?0:-1);
  benchTabs.forEach((button,index)=>button.addEventListener('click',()=>{const item=workbench[index];if(!item)return;benchTabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});document.getElementById('bench-panel').setAttribute('aria-labelledby',`bench-tab-${index}`);for(const [id,value] of [['bench-kicker',item.kicker],['bench-title',item.title],['bench-copy',item.copy],['bench-node-a',item.a],['bench-node-b',item.b],['bench-node-c',item.c]])document.getElementById(id).textContent=value;document.getElementById('bench-link').href=item.url;}));
  benchTabs.forEach((button,index)=>button.addEventListener('keydown',event=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?benchTabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+benchTabs.length)%benchTabs.length;benchTabs[next].focus();benchTabs[next].click();}));

  const consultationForm=document.getElementById('consultation-form');
  const formStatus=document.getElementById('form-status');
  const scheduleOpen=document.getElementById('schedule-open');
  const schedulePanel=document.getElementById('schedule-panel');
  const scheduleDate=consultationForm.elements.meetingDate;
  const scheduleLocation=schedulePanel.querySelector('.schedule-location');
  const scheduleZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Local time';
  const today=new Date();
  scheduleDate.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  document.getElementById('schedule-zone').textContent='Time zone · '+scheduleZone.replace(/_/g,' ');
  function openSchedule(){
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
  consultationForm.addEventListener('submit',event=>{
    event.preventDefault();
    if(schedulePanel.hidden){openSchedule();return;}
    if(!consultationForm.reportValidity())return;
    const data=new FormData(consultationForm);
    const interests=data.getAll('interest');
    const recipient=consultationForm.dataset.responseEmail||'';
    const whatsappBase=consultationForm.dataset.whatsappUrl||'';
    const subject=encodeURIComponent('Consultation request from '+String(data.get('name')).trim());
    const message=[
      'Consultation request',
      'Name: '+String(data.get('name')).trim(),
      'Email: '+String(data.get('email')).trim(),
      'WhatsApp: '+(String(data.get('whatsapp')||'').trim()||'Not provided'),
      'Company: '+(String(data.get('company')||'').trim()||'Not provided'),
      'Consultation areas: '+(interests.join(', ')||'Not selected'),
      'Meeting type: '+String(data.get('meetingType')||''),
      'Preferred date: '+String(data.get('meetingDate')||''),
      'Preferred time: '+String(data.get('meetingTime')||'')+' ('+scheduleZone+')',
      'Suggested location: '+(String(data.get('meetingLocation')||'').trim()||'Not provided'),
      '',String(data.get('message')||'').trim()
    ].join('\n');
    const body=encodeURIComponent(message);
    if(whatsappBase)window.open(whatsappBase+(whatsappBase.includes('?')?'&':'?')+'text='+body,'_blank','noopener,noreferrer');
    if(recipient){
      formStatus.textContent='WhatsApp is opening and an email draft is ready. Review each message and press Send to deliver it.';
      window.location.href='mailto:'+encodeURIComponent(recipient)+'?subject='+subject+'&body='+body;
    }else{
      formStatus.textContent='WhatsApp is opening with your request. An email address is not configured yet.';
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
