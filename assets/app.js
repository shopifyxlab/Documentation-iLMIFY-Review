(() => {
  const $ = (id) => document.getElementById(id);
  const sidebar=$('sidebar'), overlay=$('sidebarOverlay'), menu=$('menuButton'), theme=$('themeButton');
  function setMenu(open){sidebar.classList.toggle('open',open);overlay.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')}
  menu.addEventListener('click',()=>setMenu(!sidebar.classList.contains('open')));
  overlay.addEventListener('click',()=>setMenu(false));
  sidebar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  const active=sidebar.querySelector('[aria-current="page"]');
  document.querySelectorAll('.navtitle').forEach(b=>{
    const section=b.nextElementSibling;
    const key='ilmify-nav-'+b.textContent.trim();
    try{if(!section.contains(active)&&localStorage.getItem(key)==='closed'){b.setAttribute('aria-expanded','false');section.hidden=true}}catch{}
    b.addEventListener('click',()=>{let open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));section.hidden=open;try{localStorage.setItem(key,open?'closed':'open')}catch{}});
  });
  if(active){const scroll=sidebar.querySelector('.sidebar-scroll');if(active.offsetTop>scroll.clientHeight-80)scroll.scrollTop=active.offsetTop-120}
  function renderTheme(){const dark=document.documentElement.dataset.theme==='dark';$('themeMode').textContent=dark?'Dark':'Light';theme.setAttribute('aria-checked',String(dark));theme.title=dark?'Switch to light appearance':'Switch to dark appearance'}
  renderTheme();
  theme.addEventListener('click',()=>{let mode=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=mode;try{localStorage.setItem('ilmify-docs-theme',mode)}catch{};renderTheme()});
  window.addEventListener('storage',event=>{if(event.key==='ilmify-docs-theme'&&(event.newValue==='dark'||event.newValue==='light')){document.documentElement.dataset.theme=event.newValue;renderTheme()}});
  $('printButton').addEventListener('click',()=>window.print());
  document.querySelectorAll('article table').forEach(t=>{let wrapper=document.createElement('div');wrapper.className='table-wrap';t.replaceWith(wrapper);wrapper.append(t)});
  document.querySelectorAll('pre').forEach(pre=>{let button=document.createElement('button');button.type='button';button.className='copy-btn';button.textContent='Copy';button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(pre.querySelector('code').textContent);button.textContent='Copied';setTimeout(()=>button.textContent='Copy',1600)}catch{let r=document.createRange();r.selectNodeContents(pre.querySelector('code'));let s=window.getSelection();s.removeAllRanges();s.addRange(r);button.textContent='Selected';setTimeout(()=>button.textContent='Copy',1600)}});pre.append(button)});
  const tocLinks=[...document.querySelectorAll('.toc a')], headings=[...document.querySelectorAll('article h2[id]')];
  function syncTOC(){let current=headings.filter(h=>h.getBoundingClientRect().top<=130).pop()||headings[0];tocLinks.forEach(a=>a.classList.toggle('active',!!current&&a.hash==='#'+current.id))}
  addEventListener('scroll',syncTOC,{passive:true});syncTOC();
  const modal=$('searchModal'), input=$('searchInput'), results=$('searchResults'), summary=$('searchSummary');let selected=0, lastFocus=null;
  const data=window.ILMIFY_SEARCH||[];
  function search(q){let terms=q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if(!terms.length){const popular=data.filter(d=>['quick-start.html','manage-reviews.html','widgets-overview.html','email-automation.html','troubleshooting.html','developer-overview.html','developer-setup.html','release-checklist.html'].includes(d.url));return (popular.length?popular:data.slice(0,5)).map(d=>({...d,label:d.title}))}
    return data.flatMap(d=>{
      let title=d.title.toLowerCase(),desc=d.description.toLowerCase(),text=d.text.toLowerCase(),group=d.group.toLowerCase(),hs=d.sections||[];
      let combined=[title,desc,text,group].join(' ');if(!terms.every(t=>combined.includes(t)))return [];
      let section=hs.find(h=>terms.every(t=>h.title.toLowerCase().includes(t)));
      let score=terms.reduce((s,t)=>s+(title.includes(t)?14:0)+(group.includes(t)?6:0)+(desc.includes(t)?5:0)+(text.includes(t)?1:0),0)+(section?8:0);
      return [{...d,score,label:section&&!terms.every(t=>title.includes(t))?d.title+' — '+section.title:d.title,url:section&&!terms.every(t=>title.includes(t))?d.url+'#'+section.id:d.url}]
    }).sort((a,b)=>b.score-a.score).slice(0,14)
  }
  function render(){let q=input.value,items=search(q);results.replaceChildren();summary.textContent=q.trim()?(items.length?items.length+' matching pages':'No matching pages. Try a different term.'):'Popular guides';selected=0;
    for(let i=0;i<items.length;i++){let d=items[i],a=document.createElement('a');a.href=d.url;a.className='result-item'+(i===0?' selected':'');let s=document.createElement('small'), b=document.createElement('b'),p=document.createElement('p');s.textContent=d.group;b.textContent=d.label;p.textContent=d.description;a.append(s,b,p);results.append(a);a.addEventListener('click',()=>close());}
  }
  function open(){lastFocus=document.activeElement;modal.hidden=false;document.body.style.overflow='hidden';input.value='';render();input.focus()}
  function close(){if(modal.hidden)return;modal.hidden=true;document.body.style.overflow='';if(lastFocus)lastFocus.focus()}
  $('searchButton').addEventListener('click',open);$('closeSearch').addEventListener('click',close);modal.querySelector('.modal-backdrop').addEventListener('click',close);input.addEventListener('input',render);
  input.addEventListener('keydown',ev=>{let links=[...results.querySelectorAll('a')];if(!links.length)return;if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();selected=(selected+(ev.key==='ArrowDown'?1:-1)+links.length)%links.length;links.forEach((a,i)=>a.classList.toggle('selected',i===selected));links[selected].scrollIntoView({block:'nearest'})}else if(ev.key==='Enter'){ev.preventDefault();links[selected].click()}});
  document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();modal.hidden?open():close()}else if(ev.key==='Escape'){close();setMenu(false)}else if(ev.key==='Tab'&&!modal.hidden){let elements=[input,$('closeSearch'),...results.querySelectorAll('a')];let i=elements.indexOf(document.activeElement);if(ev.shiftKey&&i===0){ev.preventDefault();elements.at(-1).focus()}else if(!ev.shiftKey&&i===elements.length-1){ev.preventDefault();input.focus()}}});
})();
