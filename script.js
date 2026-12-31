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
  const progressCount=nav.querySelector('.nav-progress-count');
  const progressCurrent=nav.querySelector('.nav-progress-current');
  const progressTrack=nav.querySelector('.nav-progress-track i');
  const navIndicator=nav.querySelector('.nav-active-indicator');
  let clickedTargetId=null;
  let scrollFrame=0;
  let releaseClickTimer=0;

  function setCurrentNavigation(entry){
    if(!entry)return;
    sectionLinks.forEach(link=>{
      if(link===entry.link)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const count=String(entry.index+1).padStart(2,'0')+' / '+String(sectionEntries.length).padStart(2,'0');
    if(progressCount)progressCount.textContent=count;
    if(progressCurrent)progressCurrent.textContent=entry.link.dataset.navLabel||entry.link.textContent.replace(/↗/g,'').trim();
    if(progressTrack)progressTrack.style.width=((entry.index+1)/sectionEntries.length*100)+'%';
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
  consultationForm.addEventListener('submit',event=>{
    event.preventDefault();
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

  document.getElementById('year').textContent = new Date().getFullYear();

  // Latest LinkedIn posts, added through the form described in the README
  const postFeed=document.getElementById('linkedin-posts');
  fetch('data/linkedin-posts.json',{cache:'no-cache'}).then(response=>response.ok?response.json():[]).then(posts=>{
    if(!posts.length)return;
    postFeed.querySelector('.post-grid').append(...posts.slice(0,3).map(postCard));
    postFeed.hidden=false;
    // Keep links to this section and the one below it in place when the cards appear
    if(performance.now()<4000&&['#contact','#linkedin-posts'].includes(location.hash))document.querySelector(location.hash).scrollIntoView();
  }).catch(()=>{});
  function postCard(post){
    const date=new Date(post.date);
    const show=options=>date.toLocaleString('en-GB',{timeZone:'Asia/Dhaka',...options});
    const card=document.createElement('article');
    card.className='post-card';
    card.innerHTML='<time></time><h4></h4><p></p><a class="text-link" target="_blank" rel="noopener noreferrer">Read more <span aria-hidden="true">↗</span></a>';
    const time=card.querySelector('time');
    time.dateTime=post.date;
    time.textContent=show({day:'numeric',month:'short',year:'numeric'})+' · '+show({hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
    card.querySelector('h4').textContent=post.title;
    card.querySelector('p').textContent=post.line;
    const link=card.querySelector('a');
    link.href=/^https:\/\//.test(post.url)?post.url:'#';
    link.setAttribute('aria-label','Read more on LinkedIn: '+post.title);
    return card;
  }


})();
