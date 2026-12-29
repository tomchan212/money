const D=window.DATA,SL=window.SLIDES||{},AVA=window.AVATAR||'';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('swk102ig-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('swk102ig-'+k,JSON.stringify(v))}catch(e){}}};
let liked=new Set(store.get('liked',[])),saved=new Set(store.get('saved',[])),known=store.get('known',{}),mcqAns=store.get('mcq',{}),flipped=new Set(),openAns=new Set(),expanded=new Set();
let seenStories=new Set(store.get('seenStories',[])),storyReplies=store.get('storyReplies',[]),userComments=store.get('comments',{}),commentLikes=new Set(store.get('commentLikes',[]));
let dmMsgs=store.get('dm',null),notifRead=new Set(store.get('notifRead',[])),following=store.get('following',true),bioText=store.get('bio',null),userPosts=store.get('userPosts',[]),dmUnread=store.get('dmUnread',1),themePref=store.get('theme','auto');
const saveAll=()=>{store.set('liked',[...liked]);store.set('saved',[...saved]);store.set('known',known);store.set('mcq',mcqAns);store.set('seenStories',[...seenStories]);store.set('storyReplies',storyReplies);store.set('comments',userComments);store.set('commentLikes',[...commentLikes]);store.set('dm',dmMsgs);store.set('notifRead',[...notifRead]);store.set('following',following);store.set('bio',bioText);store.set('userPosts',userPosts);store.set('dmUnread',dmUnread);store.set('theme',themePref)};
const GRADS=['linear-gradient(135deg,#feda75,#fa7e1e)','linear-gradient(135deg,#fa7e1e,#d62976)','linear-gradient(135deg,#d62976,#962fbf)','linear-gradient(135deg,#962fbf,#4f5bd5)','linear-gradient(135deg,#0095f6,#00c6a7)','linear-gradient(135deg,#11998e,#38ef7d)','linear-gradient(135deg,#fc4a1a,#f7b733)','linear-gradient(135deg,#8e2de2,#ff6a00)','linear-gradient(135deg,#2193b0,#6dd5ed)','linear-gradient(135deg,#ee0979,#ff6a00)'];
const grad=i=>GRADS[Math.abs(i)%GRADS.length];
const I={
heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.7-10-9C.4 8.9 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.3 5 18.3 5 21.7 5 23.6 8.9 22 12c-2.5 4.3-10 9-10 9z" transform="scale(.92) translate(1,0)"/></svg>',
comment:'<svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 20l1.1-5A8.5 8.5 0 1 1 21 11.5z"/></svg>',
share:'<svg viewBox="0 0 24 24"><path d="M22 3L11 14M22 3l-7 19-4-8-8-4 19-7z"/></svg>',
save:'<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
home:'<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
reels:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5M10 12l5 3-5 3z"/></svg>',
shop:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2L5 8zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
bell:'<svg viewBox="0 0 24 24"><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 3h16l-2-3zM10 21a2.2 2.2 0 0 0 4 0"/></svg>',
msg:'<svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10.5h7M8.5 13.5h4"/></svg>',
plus:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>'};
/* ---- build posts ---- */
const POSTS=[];let seq=0;
function add(type,cat,title,body,caption,extra){POSTS.push(Object.assign({id:'p'+(++seq),type,cat,title,body:body||'',caption:caption||'',likes:120+((seq*137)%2400),time:['2小時前','5小時前','昨天','2天前','3天前'][seq%5]},extra||{}))}
Object.keys(SL).forEach(code=>SL[code].forEach(s=>add('slide',code,s.title,'真 lecture / tutorial slide · '+s.source+' p.'+s.page,'今日同你睇真 slide 📚 '+s.title+'\n來源：'+s.source+' 第 '+s.page+' 頁，撳圖放大睇清啲。記住呢頁重點，考試好易出！',{img:s.src,loc:code+' · p.'+s.page})));
D.cards.forEach(c=>add('card',c.cat,c.front,c.back,'學習卡時間 🃏 先諗一諗：'+c.front+'\n諗好先撳卡面翻答案，唔好偷睇呀。識就撳「識」，唔識標起佢之後再溫。'));
D.mcqs.forEach((m,i)=>add('mcq','MCQ',m.q,'','MCQ 練習 ✏️ 第 '+(i+1)+' 題 · '+m.cat+'\n揀一個答案，即刻知啱唔啱。考試 30 題 30 分鐘，練到 1 分鐘一題就穩陣。',{mcq:m}));
D.stars.forEach(s=>add('text','星級重點','★'.repeat(s.stars)+' '+s.title,s.detail+'\n來源：'+s.source,'老師星級重點 ⭐ 呢個要優先溫！\n'+s.detail));
D.principles.forEach(p=>add('text','七大原則',p.zh+' '+p.en,p.focus+'\n'+p.points.join('\n')+'\n例：'+p.example,'七大原則逐個嚟 💛 '+p.zh+'（'+p.en+'）\nSQ 好鍾意出 name + explain，記名加例子就攞足分。'));
D.gim.forEach(g=>add('text','GIM',g.stage+' '+g.zh,'Definition：'+g.definition+'\nPurpose：'+g.purpose+'\nTask：'+g.task+'\nSkill：'+g.skill,'GIM 六步唔好撈亂 🔁 '+g.stage+' '+g.zh+'\nDefinition / Purpose / Task / Skill 四樣都要識講。'));
D.clients.forEach(c=>add('text','案主類型',c.zh+' '+c.en,c.points.join('\n'),'案主類型分辨 👀 '+c.zh+'\n自願、非自願、被轉介點分，MCQ 同個案分析都用得著。'));
D.examMap.forEach(e=>add('text','考試地圖',e.part,e.format+'\n'+e.marks+' · '+e.minutes+'\n'+e.tips.join('\n'),'考試地圖 🗺️ '+e.part+'\n時間點分好重要，唔好喺一題卡死。'));
add('text','考試地圖','考試規矩清單',D.rules.join('\n'),'入場前睇一次 📋 學生證、座位、答題簿點寫，唔好臨場先慌。');
D.plan.forEach(p=>add('text','逐日計劃',p.date,p.load+'\n'+p.detail,'逐日計劃 📅 '+p.date+'\n跟住嚟就得，唔使一日溫晒全部。'));
D.lessons.forEach(l=>{l.concepts.forEach(c=>add('text',l.code,c.zh,c.en,l.code+' 概念 📖 '+l.titleZh+'\n中英對照記，中文答題嵌入英文 term 就最穩。'));
 if(l.sq)add('text',l.code,l.code+' SQ 練習',typeof l.sq==='string'?l.sq:JSON.stringify(l.sq),'SQ 練習 📝 '+l.code+' name + explain，5 個 point 寫滿。');
 if(l.lq)add('text',l.code,l.code+' LQ 大綱',typeof l.lq==='string'?l.lq:JSON.stringify(l.lq),'LQ 大綱 📝 '+l.code+' 個案分析次序唔好亂。');
 if(l.example)add('text',l.code,l.code+' 例子',l.example,l.code+' 例子 💡 有例子答案即刻生猛啲。');
 if(l.highScore)add('text',l.code,l.code+' 高分句',l.highScore,l.code+' 高分句 ✨ 背低佢，考試直接用。');});
D.checklist.forEach(c=>add('text','考前清單',c.label,c.detail,'考前清單 ✅ '+c.label));
userPosts.forEach(u=>POSTS.unshift(u));
const tags=p=>'#SWK102 #溫書 #社工 #'+p.cat.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g,'')+' #淺淺陪你溫';
/* interleave by type for feed variety */
function interleaved(list){const groups={};list.forEach(p=>{(groups[p.type]=groups[p.type]||[]).push(p)});const keys=Object.keys(groups),out=[];let more=true;while(more){more=false;keys.forEach(k=>{if(groups[k].length){out.push(groups[k].shift());more=true}})}return out}
const FEED=interleaved(POSTS.slice());
const CATS=['全部','slide','card','mcq','星級重點','七大原則','GIM','L1','L2','L3','L4','L5','L6','L7a','L7b','L8','L9','TUT','考試地圖','逐日計劃'];
const CATLABEL={slide:'真Slide',card:'學習卡',mcq:'MCQ'};
let view=new URLSearchParams(location.search).get('view')||'home',filter='全部',query='',feedShown=15,cardIdx=0,mcqIdx=0,profTab='grid',singleId=null;
const daysLeft=Math.max(0,Math.ceil((new Date('2026-12-29T19:00:00+08:00')-Date.now())/864e5));
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
function filtered(){let list=FEED;if(filter!=='全部')list=list.filter(p=>p.type===filter||p.cat===filter);if(query)list=list.filter(p=>(p.title+p.body+p.caption+p.cat).toLowerCase().includes(query.toLowerCase()));return list}
function mediaHTML(p){
 if(p.type==='slide')return `<div class="media wide" data-media="${p.id}"><img class="slide" loading="lazy" src="${p.img}" alt="${esc(p.title)}"></div>`;
 if(p.type==='user')return `<div class="media" data-media="${p.id}"><div class="face" style="background:${p.grad||grad(2)}"><div class="cat">CJ 筆記</div><h2>${esc(p.title)}</h2><p>${esc(p.body)}</p></div></div>`;
 if(p.type==='card'){const f=flipped.has(p.id);return `<div class="media" data-media="${p.id}" data-flip="${p.id}">${f?`<div class="face back"><div class="cat">${esc(p.cat)} · 答案</div><p>${esc(p.body)}</p><div class="tap">撳多次翻返正面</div></div>`:`<div class="face" style="background:${grad(seq+ p.title.length)}"><div class="cat">${esc(p.cat)} · 學習卡</div><h2>${esc(p.title)}</h2><div class="tap">諗好先撳卡面翻答案 👆</div></div>`}</div>`}
 if(p.type==='mcq'){const m=p.mcq,ans=mcqAns[m.id];return `<div class="media" data-media="${p.id}"><div class="face" style="background:${grad(p.title.length+3)};justify-content:flex-start;padding-top:26px"><div class="cat">MCQ · ${esc(m.cat)}</div><h2 style="font-size:21px">${esc(m.q)}</h2><div class="opts">${m.options.map((o,i)=>`<button class="opt ${ans!==undefined?(i===m.answer?'right':(i===ans?'wrong':'')):''}" data-mcq="${p.id}" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div></div></div>`}
 return `<div class="media" data-media="${p.id}"><div class="face" style="background:${grad(p.title.length+p.cat.length)}"><div class="cat">${esc(p.cat)}</div><h2>${esc(p.title)}</h2><p>${esc(p.body.length>260?p.body.slice(0,260)+'…':p.body)}</p></div></div>`}
function postHTML(p){
 const isL=liked.has(p.id),isS=saved.has(p.id),exp=expanded.has(p.id);
 const cap=p.caption+'\n'+tags(p);
 const capShow=exp?cap:cap.slice(0,90);
 let ans='';
 if(p.type==='mcq'&&mcqAns[p.mcq.id]!==undefined)ans=`<div class="ansbox">${mcqAns[p.mcq.id]===p.mcq.answer?'✅ 啱晒！':'❌ 唔啱，答案係 '+'ABCD'[p.mcq.answer]}\n${esc(p.mcq.explain||'')}</div>`;
 if(openAns.has(p.id)&&p.type!=='mcq')ans=`<div class="ansbox"><b>淺淺留言：</b>${esc(p.body||p.caption)}</div>`;
 const knownRow=p.type==='card'?`<div class="knownrow"><button data-known="${p.id}" data-v="1" class="${known[p.id]==1?'on':''}">識 ✓</button><button data-known="${p.id}" data-v="0" class="${known[p.id]==0?'on':''}">唔識，標起佢</button></div>`:'';
 return `<article class="post" id="post-${p.id}">
 <div class="phead"><div class="ava"><img src="${AVA}" alt="淺淺"></div><div><div class="pname">${esc(p.author||'qianqian.study')}</div><div class="ploc">${esc(p.loc||('SWK102 · '+p.cat))}</div></div><button class="dots" data-dots="${p.id}">···</button></div>
 ${mediaHTML(p)}
 <div class="actions"><button data-like="${p.id}" class="${isL?'liked':''}" aria-label="like">${I.heart}</button><button data-comment="${p.id}" aria-label="comment">${I.comment}</button><button data-share="${p.id}" aria-label="share">${I.share}</button><button data-save="${p.id}" class="saved ${isS?'saved':''}" aria-label="save">${I.save}</button></div>
 <div class="likes">${(p.likes+(isL?1:0)).toLocaleString()} 個讚</div>
 <div class="caption"><b>${esc(p.author||'qianqian.study')}</b> ${esc(capShow)}${!exp&&cap.length>90?` <button class="more" data-expand="${p.id}">…更多</button>`:''}</div>
 ${ans}<button class="comments" data-comment="${p.id}">查看全部 ${commentCount(p)} 條留言</button>${knownRow}
 <div class="time">${p.time} · 仲有 ${daysLeft} 日考試</div></article>`}
function storiesHTML(){
 const items=[['全部','淺淺',AVA],['slide','真Slide',null],['card','學習卡',null],['mcq','MCQ',null],['星級重點','星級',null],['七大原則','七原則',null],['GIM','GIM',null],['L1','L1',null],['L2','L2',null],['L3','L3',null],['L4','L4',null],['L5','L5',null],['L6','L6',null],['L7a','L7a',null],['L7b','L7b',null],['L8','L8',null],['L9','L9',null],['TUT','Tutorial',null]];
 return `<button class="c350entry" data-goto="cards350"><b>🃏 350張學習卡</b><span>236學習 + 114MC · 離線溫 · 撳入去</span></button><div class="stories">${items.map((s,i)=>`<button class="story ${filter===s[0]?'on':''} ${seenStories.has(s[0])?'seen':''}" data-story="${s[0]}"><div class="ring">${s[2]?`<img src="${s[2]}" alt="">`:`<div class="tile" style="background:${grad(i+2)}">${esc(s[1].slice(0,4))}</div>`}</div><span>${s[1]}</span></button>`).join('')}</div>
 <div class="chips">${CATS.map(c=>`<button class="chip ${filter===c?'on':''}" data-filter="${c}">${CATLABEL[c]||c}</button>`).join('')}</div>`}
function tileHTML(p){
 const kind=p.type==='slide'?'▦':p.type==='card'?'🃏':p.type==='mcq'?'✏️':'▣';
 const inner=p.type==='slide'?`<img loading="lazy" src="${p.img}" alt="">`:`<div class="gt" style="background:${grad(p.title.length+p.cat.length)}"><small>${esc(CATLABEL[p.type]||p.cat)}</small><b>${esc(p.title)}</b></div>`;
 return `<button class="gtile" data-open="${p.id}">${inner}<span class="kind">${kind}</span></button>`}
function render(){
 const app=$('#app');
 if(view==='home'){const list=singleId?POSTS.filter(p=>p.id===singleId):filtered();
  app.innerHTML=`<div class="feedwrap">${singleId?'<div class="scorebar"><button data-back="1">← 返 feed</button></div>':storiesHTML()}<div id="feed">${list.slice(0,singleId?1:feedShown).map(postHTML).join('')||'<div class="loadmore">冇符合嘅 post，試下其他分類</div>'}</div>${!singleId&&list.length>feedShown?'<div class="loadmore" id="sentinel">碌落去載入更多 post…（共 '+list.length+' 條）</div>':'<div class="loadmore">睇晒啦 · 共 '+list.length+' 條 post 💛</div>'}</div>`;
  const sen=$('#sentinel');if(sen){new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();feedShown+=15;renderKeep()}}).observe(sen)}}
 else if(view==='explore'){const list=filtered();
  app.innerHTML=`<div class="gridwrap"><div class="searchbar">${I.search}<input id="q" placeholder="搜尋概念 / 題目 / 課" value="${esc(query)}"></div>${storiesHTML()}<div class="grid">${list.slice(0,240).map(tileHTML).join('')}</div><div class="loadmore">Explore · ${list.length} 條 post，撳入去睇</div></div>`;
  const q=$('#q');q.addEventListener('input',()=>{query=q.value;const pos=q.selectionStart;render();const nq=$('#q');nq.focus();nq.setSelectionRange(pos,pos)})}
 else if(view==='cards'){const cards=POSTS.filter(p=>p.type==='card');const p=cards[cardIdx%cards.length];
  const done=Object.keys(known).length,ok=Object.values(known).filter(v=>v==1).length;
  app.innerHTML=`<div class="feedwrap"><div class="scorebar">學習卡 ${cardIdx%cards.length+1} / ${cards.length} · 已標 ${done} 張 · 識 ${ok} 張</div><div class="bigcard">${postHTML(p)}</div><div class="knownrow" style="padding:0 14px"><button data-cardnav="-1">← 上一張</button><button data-cardshuffle="1">洗牌</button><button data-cardnav="1">下一張 →</button></div></div>`}
 else if(view==='mcq'){const ms=POSTS.filter(p=>p.type==='mcq');const p=ms[mcqIdx%ms.length];
  const done=Object.keys(mcqAns).length,ok=ms.filter(x=>mcqAns[x.mcq.id]===x.mcq.answer).length;
  app.innerHTML=`<div class="feedwrap"><div class="scorebar">MCQ ${mcqIdx%ms.length+1} / ${ms.length} · 已答 ${done} 題 · 啱 ${ok} 題</div><div class="bigcard">${postHTML(p)}</div><div class="knownrow" style="padding:0 14px"><button data-mcqnav="-1">← 上一題</button><button data-mcqshuffle="1">洗牌</button><button data-mcqnav="1">下一題 →</button></div></div>`}
 else if(view==='cards350'){renderCards350()}
 else if(view==='reels'){app.innerHTML=reelsHTML();initReels()}
 else if(view==='profile'){
  const list=profTab==='saved'?POSTS.filter(p=>saved.has(p.id)):profTab==='liked'?POSTS.filter(p=>liked.has(p.id)):POSTS;
  app.innerHTML=`<div class="gridwrap"><div class="prof"><div class="prow"><div class="bigava"><img src="${AVA}" alt="淺淺"></div>
  <div class="pstats"><div><b>${POSTS.length}</b><span>帖子</span></div><div><b>${saved.size}</b><span>已儲存</span></div><div><b>${liked.size}</b><span>已讚好</span></div><div><b>${(12408+(following?1:0)).toLocaleString()}</b><span>粉絲</span></div></div></div>
  <div class="bio"><b>淺淺 qianqian.study</b>${esc(bioText||defaultBio())}</div>
  <div class="pbtns"><button class="primary ${following?'following':''}" data-follow="1">${following?'追蹤中 ✓':'追蹤'}</button><button data-editbio="1">編輯簡介</button><button data-theme="1">${(themePref==='dark'||(themePref==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))?'淺色模式':'深色模式'}</button></div>
  <div class="pbtns"><button data-goto="cards350">🃏 350學習卡</button><button data-goto="cards">學習卡</button><button data-goto="mcq">做 MCQ</button><button data-goto="reels">Reels 溫書</button></div></div>
  <div class="hl">${[['星級重點','星級'],['七大原則','七原則'],['GIM','GIM'],['考試地圖','地圖'],['逐日計劃','計劃'],['slide','Slide'],['card','學習卡'],['mcq','MCQ']].map((s,i)=>`<button class="story" data-story="${s[0]}"><div class="ring"><div class="tile" style="background:${grad(i+4)}">${s[1].slice(0,3)}</div></div><span>${s[1]}</span></button>`).join('')}</div>
  <div class="ptabs"><button class="${profTab==='grid'?'on':''}" data-ptab="grid">▦</button><button class="${profTab==='saved'?'on':''}" data-ptab="saved">🔖</button><button class="${profTab==='liked'?'on':''}" data-ptab="liked">♥</button></div>
  <div class="grid">${list.slice(0,300).map(tileHTML).join('')||'<div class="loadmore">仲未有，喺 feed 撳儲存/讚好就會出現喺度</div>'}</div></div>`}
 renderNav();window.scrollTo(0,view==='home'&&keepScroll?keepScroll:0);keepScroll=0}
let keepScroll=0;function renderKeep(){keepScroll=window.scrollY;render()}
const NAV=[['home','主頁',I.home],['explore','搜尋',I.search],['create','發佈',I.plus],['reels','Reels',I.reels],['profile','淺淺',null]];
function renderNav(){
 $('#topbar').innerHTML=`<div class="logo">淺淺<small>SWK102 · ${daysLeft}日</small></div><div class="topicons"><button class="iconbtn" data-create="1" aria-label="新增">${I.plus}</button><button class="iconbtn" data-bell="1" aria-label="通知">${I.bell}${unreadNotifs()?`<span class="badge">${unreadNotifs()}</span>`:''}</button><button class="iconbtn" data-msg="1" aria-label="訊息">${I.msg}${dmUnread?`<span class="badge">${dmUnread}</span>`:''}</button></div>`;
 $('#bottomnav').innerHTML=NAV.map(n=>`<button data-goto="${n[0]}" class="${view===n[0]?'on':''}">${n[2]||`<img class="nava" src="${AVA}" alt="">`}<span>${n[1]}</span></button>`).join('');
 $('#sidebar').innerHTML=`<div class="logo">淺淺</div>`+NAV.map(n=>`<button data-goto="${n[0]}" class="${view===n[0]?'on':''}">${n[2]||`<img class="nava" src="${AVA}" alt="">`}${n[1]}</button>`).join('')+`<button data-goto="cards350">${I.grid}350學習卡</button><button data-goto="cards">${I.grid}學習卡</button><button data-goto="mcq">${I.shop}MCQ</button><button data-bell="1">${I.bell}通知${unreadNotifs()?` (${unreadNotifs()})`:''}</button><button data-msg="1">${I.msg}訊息${dmUnread?` (${dmUnread})`:''}</button><div style="margin-top:auto;padding:12px;color:var(--mut);font-size:13px;line-height:1.6">qianqian.study<br>${POSTS.length} 條 post · 離線可用<br>29 Dec 19:00 A320</div>`}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-goto],[data-filter],[data-like],[data-save],[data-share],[data-comment],[data-expand],[data-mcq],[data-known],[data-open],[data-back],[data-cardnav],[data-cardshuffle],[data-mcqnav],[data-mcqshuffle],[data-ptab],[data-bell],[data-msg],[data-dots],[data-story],[data-create],[data-follow],[data-editbio],[data-theme]');
 if(!t)return;const d=t.dataset;
 if(d.goto==='create'){openCreate()}
 else if(d.goto){closeOverlay();view=d.goto;singleId=null;render()}
 else if(d.story!==undefined&&d.story){openStory(d.story)}
 else if(d.create){openCreate()}
 else if(d.follow){following=!following;saveAll();toast(following?'已追蹤 qianqian.study 💛':'已取消追蹤');renderKeep()}
 else if(d.editbio){openEditBio()}
 else if(d.theme==='1'){const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;themePref=(themePref==='dark'||(themePref==='auto'&&sysDark))?'light':'dark';applyTheme();saveAll();renderKeep()}
 else if(d.filter!==undefined&&d.filter){filter=d.filter;feedShown=15;singleId=null;if(view!=='home'&&view!=='explore')view='home';render()}
 else if(d.hl){filter=d.hl;view='home';feedShown=15;render()}
 else if(d.like){liked.has(d.like)?liked.delete(d.like):liked.add(d.like);saveAll();renderKeep()}
 else if(d.save){saved.has(d.save)?saved.delete(d.save):(saved.add(d.save),toast('已儲存，喺淺淺 profile 睇返 🔖'));saveAll();renderKeep()}
 else if(d.share){const p=POSTS.find(x=>x.id===d.share);const txt='淺淺 SWK102：'+p.title+' https://tomchan212.github.io/money/swk102/';if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>toast('已複製連結 🔗')).catch(()=>toast(txt));else toast(txt)}
 else if(d.comment){openComments(d.comment)}
 else if(d.expand){expanded.add(d.expand);renderKeep()}
 else if(d.mcq){const p=POSTS.find(x=>x.id===d.mcq);mcqAns[p.mcq.id]=+d.i;saveAll();renderKeep()}
 else if(d.known){known[d.known]=+d.v;saveAll();renderKeep()}
 else if(d.open){singleId=d.open;view='home';render()}
 else if(d.back){singleId=null;render()}
 else if(d.cardnav){cardIdx+=+d.cardnav;render()}
 else if(d.cardshuffle){cardIdx=Math.floor(Math.random()*137);render()}
 else if(d.mcqnav){mcqIdx+=+d.mcqnav;render()}
 else if(d.mcqshuffle){mcqIdx=Math.floor(Math.random()*74);render()}
 else if(d.ptab){profTab=d.ptab;renderKeep()}
 else if(d.bell){closeOverlay();openNotifs()}
 else if(d.msg){closeOverlay();openDMList()}
 else if(d.dots){toast('qianqian.study · SWK102 溫書 post')}
});
$('#lightbox').addEventListener('click',()=>$('#lightbox').classList.add('hide'));

/* ================= IG real features (local simulation + AI DM) ================= */
function defaultBio(){return `SWK102 溫書陪跑 🐱\n29 Dec 19:00 A320 考試，仲有 ${daysLeft} 日\n真 slide · 學習卡 · MCQ · 星級重點，全部喺晒呢度\n識嘅撳識，唔識標起佢，淺淺陪你溫到入場 💛`}
function applyTheme(){document.documentElement.dataset.apptheme=themePref}
applyTheme();
const CLASSMATES=[['ahming.sw','阿明'],['kiki.study','Kiki'],['tommy.hk','Tommy'],['suki.swk','Suki'],['kenji.hk','Kenji']];
function seedComments(p){
 const n=2+(p.title.length%3),out=[{id:p.id+'-c0',user:'qianqian.study',text:'呢條重點嚟㗎，記住：'+(p.body||p.caption).replace(/\n/g,' ').slice(0,80),likes:18+(p.title.length%40),time:'2小時'}];
 const pool=['呢個我之前都撈亂，睇完明晒 🙏','考試會唔會出呢個？','@qianqian.study 可唔可以舉多個例子？','已儲存，今晚再溫多次','呢頁 slide 好清楚，多謝淺淺 💛'];
 for(let i=0;i<n;i++){const c=CLASSMATES[(p.title.length+i)%CLASSMATES.length];out.push({id:p.id+'-c'+(i+1),user:c[0],text:pool[(p.title.length+i)%pool.length],likes:3+((p.title.length*(i+2))%25),time:(i+3)+'小時'})}
 return out}
function allComments(p){return seedComments(p).concat(userComments[p.id]||[])}
function commentCount(p){return allComments(p).length}
const mentionify=t=>esc(t).replace(/@([\w.]+)/g,'<span class="mention">@$1</span>');
/* overlay */
function openOverlay(html,cls){const o=$('#overlay');o.className='overlay '+(cls||'');o.innerHTML=html;o.classList.remove('hide');document.body.style.overflow='hidden'}
function closeOverlay(){stopStory();const o=$('#overlay');o.classList.add('hide');o.innerHTML='';document.body.style.overflow=''}
function ovHead(title,extra){return `<div class="ovhead"><button class="ovback" data-closeov="1" aria-label="返回">‹</button><b>${esc(title)}</b>${extra||''}</div>`}
/* ---------- Story viewer ---------- */
const STORY_CATS=['全部','slide','card','mcq','星級重點','七大原則','GIM','L1','L2','L3','L4','L5','L6','L7a','L7b','L8','L9','TUT','考試地圖','逐日計劃'];
let story={cat:null,items:[],i:0,timer:null,started:0,remain:5000,paused:false};
function storyItems(cat){let list=cat==='全部'?FEED.slice(0,30):POSTS.filter(p=>p.type===cat||p.cat===cat);return list.slice(0,30)}
function openStory(cat){story={cat,items:storyItems(cat),i:0,timer:null,started:0,remain:5000,paused:false};if(!story.items.length){toast('呢個分類未有 story');return}renderStory();startStoryTimer()}
function renderStory(){const p=story.items[story.i];seenStories.add(story.cat);saveAll();
 const bars=story.items.map((_,j)=>`<div class="sbar"><i style="width:${j<story.i?100:0}%" ${j===story.i?'id="sbarfill"':''}></i></div>`).join('');
 const media=p.type==='slide'?`<img class="storyimg" src="${p.img}" alt="">`:`<div class="storyface" style="background:${p.grad||grad(p.title.length+p.cat.length)}"><div class="cat">${esc(p.cat)}</div><h2>${esc(p.title)}</h2><p>${esc((p.body||p.caption).slice(0,420))}</p></div>`;
 openOverlay(`<div class="storyview"><div class="sbars">${bars}</div>
 <div class="storyhead"><img src="${AVA}" alt=""><b>qianqian.study</b><span>${esc(story.cat)} · ${story.i+1}/${story.items.length}</span><button data-closeov="1">✕</button></div>
 <div class="storybody" id="storybody">${media}<div class="tapzone left" data-storynav="-1"></div><div class="tapzone right" data-storynav="1"></div></div>
 <div class="storyreply"><input id="storyreply" placeholder="回覆 qianqian.study…"><button data-storysend="1">傳送</button><button data-storylike="1" aria-label="like">${I.heart}</button></div></div>`,'dark');
 const body=$('#storybody');
 body.addEventListener('pointerdown',()=>{story.holdT=setTimeout(()=>{story.paused=true;pauseStoryTimer();body.classList.add('paused')},220)});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>body.addEventListener(ev,()=>{clearTimeout(story.holdT);if(story.paused){story.paused=false;body.classList.remove('paused');startStoryTimer()}}));
 const inp=$('#storyreply');inp.addEventListener('focus',pauseStoryTimer);inp.addEventListener('blur',()=>{if(!story.paused)startStoryTimer()});
 inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendStoryReply()});
}
function startStoryTimer(){stopStoryTimerOnly();story.started=Date.now();const fill=$('#sbarfill');
 const tick=()=>{const el=Date.now()-story.started;const f=$('#sbarfill');if(f)f.style.width=Math.min(100,el/story.remain*100)+'%';if(el>=story.remain){storyNext(1);return}story.timer=setTimeout(tick,50)};tick()}
function pauseStoryTimer(){if(story.timer){story.remain=Math.max(300,story.remain-(Date.now()-story.started));stopStoryTimerOnly()}}
function stopStoryTimerOnly(){if(story.timer)clearTimeout(story.timer);story.timer=null}
function stopStory(){stopStoryTimerOnly()}
function storyNext(d){stopStoryTimerOnly();story.i+=d;story.remain=5000;
 if(story.i>=story.items.length){closeOverlay();renderKeep();toast('睇晒 '+story.cat+' story ✓');return}
 if(story.i<0)story.i=0;renderStory();startStoryTimer()}
function sendStoryReply(){const inp=$('#storyreply');const t=inp.value.trim();if(!t)return;const p=story.items[story.i];
 storyReplies.push({cat:story.cat,postId:p.id,text:t,at:Date.now()});ensureDM();dmMsgs.push({from:'me',text:'（回覆 story：'+p.title.slice(0,30)+'）'+t,time:nowTime(),read:true});saveAll();inp.value='';toast('已傳送俾淺淺 💛')}
/* ---------- Comments ---------- */
let commentPostId=null;
function openComments(id){commentPostId=id;const p=POSTS.find(x=>x.id===id);if(!p)return;
 const list=allComments(p).map(c=>{const likedC=commentLikes.has(c.id);
  return `<div class="crow"><div class="cava">${c.user==='qianqian.study'?`<img src="${AVA}" alt="">`:`<span>${esc(c.user[0].toUpperCase())}</span>`}</div>
  <div class="cbody"><b>${esc(c.user)}</b> ${mentionify(c.text)}<div class="cmeta">${c.time||'剛剛'} · ${c.likes+(likedC?1:0)} 個讚 · <button data-replyto="${esc(c.user)}">回覆</button></div></div>
  <button class="clike ${likedC?'liked':''}" data-clike="${c.id}" aria-label="like留言">${I.heart}</button></div>`}).join('');
 openOverlay(`${ovHead('留言')}<div class="ovscroll" id="clist">
 <div class="crow"><div class="cava"><img src="${AVA}" alt=""></div><div class="cbody"><b>${esc(p.author||'qianqian.study')}</b> ${mentionify(p.caption)}<div class="cmeta">${p.time}</div></div></div>${list}</div>
 <div class="ovinput"><span class="cava sm"><span>C</span></span><input id="cinput" placeholder="以 cj.chun 身份留言…"><button data-csend="1">發佈</button></div>`);
 const inp=$('#cinput');inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendComment()});}
function sendComment(){const inp=$('#cinput');const t=inp.value.trim();if(!t||!commentPostId)return;
 (userComments[commentPostId]=userComments[commentPostId]||[]).push({id:'u'+Date.now(),user:'cj.chun',text:t,likes:0,time:'剛剛'});saveAll();openComments(commentPostId);renderKeep();toast('留言已發佈')}
/* ---------- Reels ---------- */
function reelsHTML(){const list=interleaved(POSTS.filter(p=>p.type==='card'||p.type==='mcq'||p.type==='text')).slice(0,60);
 return `<div class="reels" id="reels">${list.map((p,i)=>{const isL=liked.has(p.id),isS=saved.has(p.id);
  let inner='';
  if(p.type==='mcq'){const m=p.mcq,ans=mcqAns[m.id];inner=`<div class="reelcat">MCQ · ${esc(m.cat)}</div><h2 class="reelline">${esc(m.q)}</h2><div class="opts">${m.options.map((o,j)=>`<button class="opt ${ans!==undefined?(j===m.answer?'right':(j===ans?'wrong':'')):''}" data-mcq="${p.id}" data-i="${j}">${'ABCD'[j]}. ${esc(o)}</button>`).join('')}</div>${ans!==undefined?`<p class="reelexplain">${ans===m.answer?'✅ 啱晒！':'❌ 答案係 '+'ABCD'[m.answer]} ${esc(m.explain||'')}</p>`:''}`}
  else inner=`<div class="reelcat">${esc(p.cat)}</div><h2 class="reelline">${esc(p.title)}</h2><p class="reelline d1">${esc((p.body||'').slice(0,300))}</p>`;
  return `<section class="reel" data-reel="${p.id}" style="background:${grad(p.title.length+p.cat.length+i)}">
  <div class="reelmain">${inner}</div>
  <div class="reelside"><button data-like="${p.id}" class="${isL?'liked':''}">${I.heart}<span>${(p.likes+(isL?1:0)).toLocaleString()}</span></button>
  <button data-comment="${p.id}">${I.comment}<span>${commentCount(p)}</span></button>
  <button data-save="${p.id}" class="${isS?'saved':''}">${I.save}<span>儲存</span></button>
  <button data-share="${p.id}">${I.share}<span>分享</span></button></div>
  <div class="reelcap"><b>qianqian.study</b> ${esc(p.caption.slice(0,110))}…<div class="reeltags">${esc(tags(p))}</div></div></section>`}).join('')}</div>`}
function initReels(){const box=$('#reels');if(!box)return;
 const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('active',e.isIntersecting&&e.intersectionRatio>0.6)),{root:box,threshold:[0.6]});
 box.querySelectorAll('.reel').forEach(r=>io.observe(r))}
/* ---------- DM + AI ---------- */
const AI_ENDPOINT='https://swk102-ai.a90698723.workers.dev/swk102';
function nowTime(){const d=new Date();return d.getHours().toString().padStart(2,'0')+':'+d.getMinutes().toString().padStart(2,'0')}
function ensureDM(){if(!dmMsgs)dmMsgs=[{from:'qian',text:'CJ 💛 我係淺淺，問書直接打俾我就得。七大原則、GIM、MCQ、考試安排，咩都問得。',time:'15:59',read:true}]}
function openDMList(){ensureDM();dmUnread=0;saveAll();renderNav();
 const last=dmMsgs[dmMsgs.length-1];
 const rows=[{user:'qianqian.study',name:'淺淺',ava:AVA,preview:(last.from==='me'?'你：':'')+last.text,time:last.time,main:true}]
  .concat(CLASSMATES.map((c,i)=>({user:c[0],name:c[1],preview:['今晚一齊溫 GIM？','MCQ 你做到第幾題','七大原則背到未','聽日去圖書館？','加油，29號考完食好啲'][i],time:['14:20','昨天','昨天','星期一','星期日'][i]})));
 openOverlay(`${ovHead('訊息')}<div class="searchbar" style="margin:12px 14px">${I.search}<input placeholder="搜尋" id="dmq"></div>
 <div class="ovscroll">${rows.map(r=>`<button class="dmrow" data-dmopen="${r.main?'1':''}" data-dmuser="${esc(r.user)}">
 <span class="dmava">${r.ava?`<img src="${r.ava}" alt="">`:`<span>${esc(r.user[0].toUpperCase())}</span>`}</span>
 <span class="dmmain"><b>${esc(r.user)}</b><small>${esc(r.preview.slice(0,42))}</small></span><span class="dmtime">${r.time}</span></button>`).join('')}</div>`)}
function openDMChat(){ensureDM();dmUnread=0;saveAll();renderNav();
 openOverlay(`${ovHead('qianqian.study',`<span class="ovsub">淺淺 · AI 問書</span>`)}
 <div class="ovscroll chat" id="chat">${dmMsgs.map(m=>bubbleHTML(m)).join('')}</div>
 <div class="ovinput"><input id="dminput" placeholder="問淺淺書…例如：七大原則點記？"><button data-dmsend="1">傳送</button></div>`);
 scrollChat();const inp=$('#dminput');inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendDM()});inp.focus()}
function bubbleHTML(m){return `<div class="bubble ${m.from==='me'?'me':'qian'}">${m.from!=='me'?`<img class="bava" src="${AVA}" alt="">`:''}<div class="btext">${esc(m.text).replace(/\n/g,'<br>')}${m.offline?'<div class="boffline">離線知識庫回覆 · 連網後真 AI</div>':''}<div class="bmeta">${m.time||''}${m.from==='me'?' ✓✓ 已讀':''}</div></div></div>`}
function scrollChat(){const c=$('#chat');if(c)c.scrollTop=c.scrollHeight}
function localKBAnswer(q){
 const clean=q.toLowerCase().replace(/[？?。，,、係咩點樣點解請問我想知]/g,'');
 const terms=new Set(clean.split(/\s+/).filter(t=>t.length>1));
 const zh=clean.replace(/[^\u4e00-\u9fff]/g,'');
 for(let i=0;i<zh.length-1;i++)terms.add(zh.slice(i,i+2));
 for(let i=0;i<zh.length-2;i++)terms.add(zh.slice(i,i+3));
 ['七大原則','gim','engagement','mcq','案主','保密','自決','接納','個別化','cbt','pct','評估','終結','考試'].forEach(k=>{if(q.toLowerCase().includes(k))terms.add(k)});
 const scored=POSTS.map(p=>{const hay=(p.title+' '+p.body+' '+p.caption+' '+p.cat).toLowerCase();let sc=0;
  terms.forEach(t=>{if(hay.includes(t))sc+=t.length*t.length;if(p.title.toLowerCase().includes(t))sc+=t.length*t.length*4;if(p.cat.toLowerCase().includes(t))sc+=t.length*3});if(hay.includes(q.toLowerCase().replace(/[？?]/g,'')))sc+=20;return{p,sc}}).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,3);
 if(!scored.length)return '呢個我喺溫書庫未搵到直接答案 💛 你試下問「七大原則」「GIM 六步」「Engagement」「MCQ 點做」或者打個概念名俾我，我即刻幫你搵。';
 return '幫你喺溫書庫搵到啦 📚\n\n'+scored.map(x=>'【'+x.p.title+'】\n'+(x.p.body||x.p.caption).slice(0,260)).join('\n\n')+'\n\n想我再講深啲，話我知邊個位唔明。'}
async function aiAnswer(q){
 const history=dmMsgs.slice(-8).map(m=>({role:m.from==='me'?'user':'assistant',content:m.text}));
 const ctx=localKBAnswer(q).slice(0,1500);
 const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),25000);
 try{const r=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,
  body:JSON.stringify({question:q,history,context:ctx})});
  clearTimeout(to);if(!r.ok)throw new Error('http '+r.status);const d=await r.json();
  if(!d.answer)throw new Error('empty');return{ text:d.answer,offline:false}}
 catch(e){clearTimeout(to);return{text:localKBAnswer(q),offline:true}}}
async function sendDM(){const inp=$('#dminput');if(!inp)return;const t=inp.value.trim();if(!t)return;inp.value='';
 ensureDM();dmMsgs.push({from:'me',text:t,time:nowTime(),read:true});saveAll();
 const chat=$('#chat');chat.insertAdjacentHTML('beforeend',bubbleHTML(dmMsgs[dmMsgs.length-1]));
 chat.insertAdjacentHTML('beforeend','<div class="bubble qian" id="typing"><img class="bava" src="'+AVA+'" alt=""><div class="btext typing"><i></i><i></i><i></i></div></div>');scrollChat();
 const t0=Date.now();const ans=await aiAnswer(t);const wait=Math.max(0,800-(Date.now()-t0));if(wait)await new Promise(r=>setTimeout(r,wait));const ty=$('#typing');if(ty)ty.remove();
 const msg={from:'qian',text:'',time:nowTime(),read:true,offline:ans.offline};dmMsgs.push(msg);
 chat.insertAdjacentHTML('beforeend',bubbleHTML(msg));scrollChat();
 const el=chat.lastElementChild.querySelector('.btext');const full=ans.text;let i=0;
 await new Promise(res=>{const iv=setInterval(()=>{i=Math.min(full.length,i+3);msg.text=full.slice(0,i);
  el.innerHTML=esc(msg.text).replace(/\n/g,'<br>')+(msg.offline?'<div class="boffline">離線知識庫回覆 · 連網後真 AI</div>':'')+'<div class="bmeta">'+msg.time+'</div>';scrollChat();
  if(i>=full.length){clearInterval(iv);res()}},18)});
 saveAll()}
/* ---------- Notifications ---------- */
function notifList(){const base=[];
 const picks=[POSTS[10],POSTS[80],POSTS[150],POSTS[220],POSTS[300],POSTS[5],POSTS[40],POSTS[400]].filter(Boolean);
 const kinds=[['like','讚好咗你嘅留言'],['comment','留言：「呢個重點我都標起咗」'],['follow','開始追蹤你'],['like','讚好咗淺淺嘅 post'],['comment','回覆你：@cj.chun 一齊溫啦'],['follow','開始追蹤你'],['like','讚好咗你嘅留言'],['comment','留言：「GIM 嗰步我明晒」']];
 picks.forEach((p,i)=>{const c=CLASSMATES[i%CLASSMATES.length];base.push({id:'n'+i,user:c[0],kind:kinds[i][0],text:kinds[i][1],postId:p.id,time:['5分鐘','32分鐘','1小時','3小時','昨天','昨天','2天','2天'][i]})});
 base.unshift({id:'nq',user:'qianqian.study',kind:'post',text:'出咗新 post，今日溫星級重點 ⭐',postId:POSTS.find(p=>p.cat==='星級重點')?.id,time:'10分鐘'});
 return base}
function unreadNotifs(){return notifList().filter(n=>!notifRead.has(n.id)).length}
function openNotifs(){const list=notifList();
 openOverlay(`${ovHead('通知',`<button class="ovaction" data-notifall="1">全部已讀</button>`)}<div class="ovscroll">
 ${list.map(n=>{const p=POSTS.find(x=>x.id===n.postId);return `<button class="nrow ${notifRead.has(n.id)?'':'unread'}" data-notif="${n.id}" data-notifpost="${n.postId||''}">
 <span class="dmava">${n.user==='qianqian.study'?`<img src="${AVA}" alt="">`:`<span>${esc(n.user[0].toUpperCase())}</span>`}</span>
 <span class="dmmain"><b>${esc(n.user)}</b> ${esc(n.text)} <small>${n.time}</small></span>
 ${p&&p.type==='slide'?`<img class="nth" src="${p.img}" alt="">`:`<span class="nth tile" style="background:${grad((p?p.title.length:3)+2)}">${esc(p?p.cat.slice(0,4):'')}</span>`}
 ${notifRead.has(n.id)?'':'<span class="udot"></span>'}</button>`}).join('')}</div>`)}
/* ---------- Create post ---------- */
let createGrad=GRADS[2];
function openCreate(){openOverlay(`${ovHead('新帖子')}<div class="ovscroll create">
 <div class="createprev" id="createprev" style="background:${createGrad}"><div class="cat">CJ 筆記</div><h2 id="createprevt">打你嘅筆記…</h2></div>
 <textarea id="createtext" rows="4" placeholder="寫低你嘅溫書筆記 / 問題 / 心得…"></textarea>
 <div class="swatches">${GRADS.map(g=>`<button class="swatch ${g===createGrad?'on':''}" data-swatch="${esc(g)}" style="background:${g}" aria-label="卡面顏色"></button>`).join('')}</div>
 <button class="bigbtn" data-publish="1">發佈到 feed</button></div>`);
 const ta=$('#createtext');ta.addEventListener('input',()=>{$('#createprevt').textContent=ta.value.trim()||'打你嘅筆記…'});ta.focus()}
function publishPost(){const ta=$('#createtext');const t=ta.value.trim();if(!t){toast('打啲嘢先發佈啦');return}
 const post={id:'u'+Date.now(),type:'user',cat:'CJ筆記',title:t.slice(0,60),body:t,caption:'CJ 自己嘅溫書筆記 ✍️ '+t,likes:0,time:'剛剛',author:'cj.chun',grad:createGrad,loc:'SWK102 · CJ筆記'};
 userPosts.unshift(post);POSTS.unshift(post);FEED.unshift(post);saveAll();closeOverlay();view='home';filter='全部';query='';singleId=null;feedShown=15;render();window.scrollTo(0,0);toast('已發佈 💛 喺 feed 最頂')}
/* ---------- Edit bio ---------- */
function openEditBio(){openOverlay(`${ovHead('編輯簡介')}<div class="ovscroll create">
 <label class="flabel">簡介</label><textarea id="biotext" rows="6">${esc(bioText||defaultBio())}</textarea>
 <button class="bigbtn" data-savebio="1">儲存</button></div>`)}
/* ---------- media double-tap like / single tap action ---------- */
let tapTimer=null,tapId=null;
document.addEventListener('click',e=>{
 const media=e.target.closest('[data-media]');if(!media)return;
 if(e.target.closest('[data-mcq]'))return;
 const id=media.dataset.media;
 if(tapId===id&&tapTimer){clearTimeout(tapTimer);tapTimer=null;tapId=null;
  if(!liked.has(id)){liked.add(id);saveAll()}
  const heart=document.createElement('div');heart.className='burst';heart.innerHTML=I.heart;media.appendChild(heart);
  setTimeout(()=>{heart.remove();renderKeep()},650);return}
 tapId=id;tapTimer=setTimeout(()=>{tapTimer=null;tapId=null;const p=POSTS.find(x=>x.id===id);if(!p)return;
  if(p.type==='slide'){openOverlay(`<div class="zoomview"><button class="x" data-closeov="1">✕</button><img src="${p.img}" alt=""><div class="zoomcap">${esc(p.title)} · ${esc(p.loc||'')}</div></div>`,'dark')}
  else if(p.type==='card'){flipped.has(id)?flipped.delete(id):flipped.add(id);renderKeep()}
 },280);
});
/* ---------- overlay actions ---------- */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-closeov],[data-storynav],[data-storysend],[data-storylike],[data-clike],[data-replyto],[data-csend],[data-dmopen],[data-dmsend],[data-notif],[data-notifall],[data-swatch],[data-publish],[data-savebio]');
 if(!t)return;const d=t.dataset;
 if(d.closeov){closeOverlay();renderKeep()}
 else if(d.storynav){storyNext(+d.storynav)}
 else if(d.storysend){sendStoryReply()}
 else if(d.storylike){const p=story.items[story.i];liked.add(p.id);saveAll();t.classList.add('liked');toast('已讚好 ❤️')}
 else if(d.clike){commentLikes.has(d.clike)?commentLikes.delete(d.clike):commentLikes.add(d.clike);saveAll();openComments(commentPostId)}
 else if(d.replyto){const inp=$('#cinput');inp.value='@'+d.replyto+' ';inp.focus()}
 else if(d.csend){sendComment()}
 else if(d.dmopen!==undefined&&t.dataset.dmuser){if(d.dmopen==='1')openDMChat();else toast(t.dataset.dmuser+'：溫書加油 💛（同淺淺傾就撳第一個）')}
 else if(d.dmsend){sendDM()}
 else if(d.notifall){notifList().forEach(n=>notifRead.add(n.id));saveAll();openNotifs();renderNav()}
 else if(d.notif){notifRead.add(d.notif);saveAll();closeOverlay();if(d.notifpost){singleId=d.notifpost;view='home';render()}renderNav()}
 else if(d.swatch){createGrad=d.swatch;$('#createprev').style.background=createGrad;document.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('on',x.dataset.swatch===createGrad))}
 else if(d.publish){publishPost()}
 else if(d.savebio){bioText=$('#biotext').value.trim()||null;saveAll();closeOverlay();view='profile';render();toast('簡介已儲存')}
});
/* pull to refresh (home) */
let pullY=null;const pullEl=document.createElement('div');pullEl.className='pull';pullEl.textContent='↓ 放手更新';document.body.appendChild(pullEl);
document.addEventListener('touchstart',e=>{if(view==='home'&&window.scrollY===0&&$('#overlay').classList.contains('hide'))pullY=e.touches[0].clientY},{passive:true});
document.addEventListener('touchmove',e=>{if(pullY===null)return;const dy=e.touches[0].clientY-pullY;
 pullEl.style.transform=`translate(-50%,${Math.min(70,dy)}px)`;pullEl.style.opacity=dy>20?1:0},{passive:true});
document.addEventListener('touchend',e=>{if(pullY===null)return;const dy=e.changedTouches[0].clientY-pullY;pullY=null;
 pullEl.style.transform='translate(-50%,-60px)';pullEl.style.opacity=0;
 if(dy>80){FEED.sort(()=>Math.random()-0.5);feedShown=15;render();toast('已更新 feed ✨')}});
window.__ig={POSTS,FEED,openStory,openComments,openDMChat,openNotifs,openCreate,storyNext,sendDM,localKBAnswer,
 state:()=>({liked:[...liked],saved:[...saved],seen:[...seenStories],following,view,dm:dmMsgs,userPosts:userPosts.length,unread:unreadNotifs()})};
render();
