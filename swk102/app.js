const D=window.DATA,SL=window.SLIDES||{},AVA=window.AVATAR||'';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('swk102ig-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('swk102ig-'+k,JSON.stringify(v))}catch(e){}}};
let liked=new Set(store.get('liked',[])),saved=new Set(store.get('saved',[])),known=store.get('known',{}),mcqAns=store.get('mcq',{}),flipped=new Set(),openAns=new Set(),expanded=new Set();
const saveAll=()=>{store.set('liked',[...liked]);store.set('saved',[...saved]);store.set('known',known);store.set('mcq',mcqAns)};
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
 if(p.type==='slide')return `<div class="media wide"><img class="slide" loading="lazy" src="${p.img}" alt="${esc(p.title)}" data-zoom="${p.id}"></div>`;
 if(p.type==='card'){const f=flipped.has(p.id);return `<div class="media" data-flip="${p.id}">${f?`<div class="face back"><div class="cat">${esc(p.cat)} · 答案</div><p>${esc(p.body)}</p><div class="tap">撳多次翻返正面</div></div>`:`<div class="face" style="background:${grad(seq+ p.title.length)}"><div class="cat">${esc(p.cat)} · 學習卡</div><h2>${esc(p.title)}</h2><div class="tap">諗好先撳卡面翻答案 👆</div></div>`}</div>`}
 if(p.type==='mcq'){const m=p.mcq,ans=mcqAns[m.id];return `<div class="media"><div class="face" style="background:${grad(p.title.length+3)};justify-content:flex-start;padding-top:26px"><div class="cat">MCQ · ${esc(m.cat)}</div><h2 style="font-size:21px">${esc(m.q)}</h2><div class="opts">${m.options.map((o,i)=>`<button class="opt ${ans!==undefined?(i===m.answer?'right':(i===ans?'wrong':'')):''}" data-mcq="${p.id}" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div></div></div>`}
 return `<div class="media"><div class="face" style="background:${grad(p.title.length+p.cat.length)}"><div class="cat">${esc(p.cat)}</div><h2>${esc(p.title)}</h2><p>${esc(p.body.length>260?p.body.slice(0,260)+'…':p.body)}</p></div></div>`}
function postHTML(p){
 const isL=liked.has(p.id),isS=saved.has(p.id),exp=expanded.has(p.id);
 const cap=p.caption+'\n'+tags(p);
 const capShow=exp?cap:cap.slice(0,90);
 let ans='';
 if(p.type==='mcq'&&mcqAns[p.mcq.id]!==undefined)ans=`<div class="ansbox">${mcqAns[p.mcq.id]===p.mcq.answer?'✅ 啱晒！':'❌ 唔啱，答案係 '+'ABCD'[p.mcq.answer]}\n${esc(p.mcq.explain||'')}</div>`;
 if(openAns.has(p.id)&&p.type!=='mcq')ans=`<div class="ansbox"><b>淺淺留言：</b>${esc(p.body||p.caption)}</div>`;
 const knownRow=p.type==='card'?`<div class="knownrow"><button data-known="${p.id}" data-v="1" class="${known[p.id]==1?'on':''}">識 ✓</button><button data-known="${p.id}" data-v="0" class="${known[p.id]==0?'on':''}">唔識，標起佢</button></div>`:'';
 return `<article class="post" id="post-${p.id}">
 <div class="phead"><div class="ava"><img src="${AVA}" alt="淺淺"></div><div><div class="pname">qianqian.study</div><div class="ploc">${esc(p.loc||('SWK102 · '+p.cat))}</div></div><button class="dots" data-dots="${p.id}">···</button></div>
 ${mediaHTML(p)}
 <div class="actions"><button data-like="${p.id}" class="${isL?'liked':''}" aria-label="like">${I.heart}</button><button data-comment="${p.id}" aria-label="comment">${I.comment}</button><button data-share="${p.id}" aria-label="share">${I.share}</button><button data-save="${p.id}" class="saved ${isS?'saved':''}" aria-label="save">${I.save}</button></div>
 <div class="likes">${(p.likes+(isL?1:0)).toLocaleString()} 個讚</div>
 <div class="caption"><b>qianqian.study</b> ${esc(capShow)}${!exp&&cap.length>90?` <button class="more" data-expand="${p.id}">…更多</button>`:''}</div>
 ${ans}<button class="comments" data-comment="${p.id}">查看全部留言</button>${knownRow}
 <div class="time">${p.time} · 仲有 ${daysLeft} 日考試</div></article>`}
function storiesHTML(){
 const items=[['全部','淺淺',AVA],['slide','真Slide',null],['card','學習卡',null],['mcq','MCQ',null],['星級重點','星級',null],['七大原則','七原則',null],['GIM','GIM',null],['L1','L1',null],['L2','L2',null],['L3','L3',null],['L4','L4',null],['L5','L5',null],['L6','L6',null],['L7a','L7a',null],['L7b','L7b',null],['L8','L8',null],['L9','L9',null],['TUT','Tutorial',null]];
 return `<div class="stories">${items.map((s,i)=>`<button class="story ${filter===s[0]?'on':''}" data-filter="${s[0]}"><div class="ring">${s[2]?`<img src="${s[2]}" alt="">`:`<div class="tile" style="background:${grad(i+2)}">${esc(s[1].slice(0,4))}</div>`}</div><span>${s[1]}</span></button>`).join('')}</div>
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
 else if(view==='profile'){
  const list=profTab==='saved'?POSTS.filter(p=>saved.has(p.id)):profTab==='liked'?POSTS.filter(p=>liked.has(p.id)):POSTS;
  app.innerHTML=`<div class="gridwrap"><div class="prof"><div class="prow"><div class="bigava"><img src="${AVA}" alt="淺淺"></div>
  <div class="pstats"><div><b>${POSTS.length}</b><span>帖子</span></div><div><b>${saved.size}</b><span>已儲存</span></div><div><b>${liked.size}</b><span>已讚好</span></div></div></div>
  <div class="bio"><b>淺淺 qianqian.study</b>SWK102 溫書陪跑 🐱
29 Dec 19:00 A320 考試，仲有 ${daysLeft} 日
真 slide · 學習卡 · MCQ · 星級重點，全部喺晒呢度
識嘅撳識，唔識標起佢，淺淺陪你溫到入場 💛</div>
  <div class="pbtns"><button class="primary" data-goto="cards">開始溫學習卡</button><button data-goto="mcq">做 MCQ</button><button data-goto="explore">搜尋</button></div></div>
  <div class="hl">${[['星級重點','星級'],['七大原則','七原則'],['GIM','GIM'],['考試地圖','地圖'],['逐日計劃','計劃'],['slide','Slide'],['card','學習卡'],['mcq','MCQ']].map((s,i)=>`<button class="story" data-hl="${s[0]}"><div class="ring"><div class="tile" style="background:${grad(i+4)}">${s[1].slice(0,3)}</div></div><span>${s[1]}</span></button>`).join('')}</div>
  <div class="ptabs"><button class="${profTab==='grid'?'on':''}" data-ptab="grid">▦</button><button class="${profTab==='saved'?'on':''}" data-ptab="saved">🔖</button><button class="${profTab==='liked'?'on':''}" data-ptab="liked">♥</button></div>
  <div class="grid">${list.slice(0,300).map(tileHTML).join('')||'<div class="loadmore">仲未有，喺 feed 撳儲存/讚好就會出現喺度</div>'}</div></div>`}
 renderNav();window.scrollTo(0,view==='home'&&keepScroll?keepScroll:0);keepScroll=0}
let keepScroll=0;function renderKeep(){keepScroll=window.scrollY;render()}
const NAV=[['home','主頁',I.home],['explore','搜尋',I.search],['cards','學習卡',I.reels],['mcq','MCQ',I.shop],['profile','淺淺',null]];
function renderNav(){
 $('#topbar').innerHTML=`<div class="logo">淺淺<small>SWK102 · ${daysLeft}日</small></div><div class="topicons"><button class="iconbtn" data-goto="cards" aria-label="新增">${I.plus}</button><button class="iconbtn" data-bell="1" aria-label="通知">${I.bell}<span class="badge">${daysLeft}</span></button><button class="iconbtn" data-msg="1" aria-label="訊息">${I.msg}<span class="badge">1</span></button></div>`;
 $('#bottomnav').innerHTML=NAV.map(n=>`<button data-goto="${n[0]}" class="${view===n[0]?'on':''}">${n[2]||`<img class="nava" src="${AVA}" alt="">`}<span>${n[1]}</span></button>`).join('');
 $('#sidebar').innerHTML=`<div class="logo">淺淺</div>`+NAV.map(n=>`<button data-goto="${n[0]}" class="${view===n[0]?'on':''}">${n[2]||`<img class="nava" src="${AVA}" alt="">`}${n[1]}</button>`).join('')+`<button data-bell="1">${I.bell}通知</button><button data-msg="1">${I.msg}訊息</button><div style="margin-top:auto;padding:12px;color:var(--mut);font-size:13px;line-height:1.6">qianqian.study<br>${POSTS.length} 條 post · 離線可用<br>29 Dec 19:00 A320</div>`}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-goto],[data-filter],[data-like],[data-save],[data-share],[data-comment],[data-expand],[data-flip],[data-mcq],[data-known],[data-open],[data-back],[data-cardnav],[data-cardshuffle],[data-mcqnav],[data-mcqshuffle],[data-ptab],[data-hl],[data-bell],[data-msg],[data-dots],[data-zoom]');
 if(!t)return;const d=t.dataset;
 if(d.goto){view=d.goto;singleId=null;render()}
 else if(d.filter!==undefined&&d.filter){filter=d.filter;feedShown=15;singleId=null;if(view!=='home'&&view!=='explore')view='home';render()}
 else if(d.hl){filter=d.hl;view='home';feedShown=15;render()}
 else if(d.like){liked.has(d.like)?liked.delete(d.like):liked.add(d.like);saveAll();renderKeep()}
 else if(d.save){saved.has(d.save)?saved.delete(d.save):(saved.add(d.save),toast('已儲存，喺淺淺 profile 睇返 🔖'));saveAll();renderKeep()}
 else if(d.share){const p=POSTS.find(x=>x.id===d.share);const txt='淺淺 SWK102：'+p.title+' https://tomchan212.github.io/money/swk102/';if(navigator.share)navigator.share({text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>toast('已複製連結'))}
 else if(d.comment){openAns.has(d.comment)?openAns.delete(d.comment):openAns.add(d.comment);renderKeep()}
 else if(d.expand){expanded.add(d.expand);renderKeep()}
 else if(d.flip){flipped.has(d.flip)?flipped.delete(d.flip):flipped.add(d.flip);renderKeep()}
 else if(d.mcq){const p=POSTS.find(x=>x.id===d.mcq);mcqAns[p.mcq.id]=+d.i;saveAll();renderKeep()}
 else if(d.known){known[d.known]=+d.v;saveAll();renderKeep()}
 else if(d.open){singleId=d.open;view='home';render()}
 else if(d.back){singleId=null;render()}
 else if(d.cardnav){cardIdx+=+d.cardnav;render()}
 else if(d.cardshuffle){cardIdx=Math.floor(Math.random()*137);render()}
 else if(d.mcqnav){mcqIdx+=+d.mcqnav;render()}
 else if(d.mcqshuffle){mcqIdx=Math.floor(Math.random()*74);render()}
 else if(d.ptab){profTab=d.ptab;renderKeep()}
 else if(d.bell){toast('仲有 '+daysLeft+' 日考試，今日溫星級重點 ⭐')}
 else if(d.msg){toast('淺淺：溫完記得休息，唔好捱夜 💛')}
 else if(d.dots){toast('qianqian.study · SWK102 溫書 post')}
 else if(d.zoom){const p=POSTS.find(x=>x.id===d.zoom);$('#lightbox').innerHTML=`<button class="x" onclick="document.querySelector('#lightbox').classList.add('hide')">✕</button><img src="${p.img}" alt="">`;$('#lightbox').classList.remove('hide')}
});
$('#lightbox').addEventListener('click',()=>$('#lightbox').classList.add('hide'));
render();
