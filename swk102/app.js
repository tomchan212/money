const D=window.DATA,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('swk102-'+k))??d}catch{return d}},set(k,v){localStorage.setItem('swk102-'+k,JSON.stringify(v))}};
let tab=new URLSearchParams(location.search).get('tab')||'map',query='';if(!['map','stars','cards','mcq','lessons','sq','plan'].includes(tab))tab='map';
const tabs=[['map','考試地圖','⌂'],['stars','星級重點','★'],['cards','學習卡','▦'],['mcq','MCQ測驗','✎'],['lessons','L1-L9真Slide','▣'],['sq','SQ/LQ','☰'],['plan','逐日計劃','◷']];
$('#tabs').innerHTML=tabs.map(t=>`<button data-t="${t[0]}">${t[1]}</button>`).join('');
$('#bottomnav').innerHTML=tabs.map(t=>`<button data-t="${t[0]}" aria-label="${t[1]}"><span class="bicon">${t[2]}</span><span>${t[1].replace('真Slide','')}</span></button>`).join('');
document.querySelectorAll('#tabs button,#bottomnav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
$('#search').oninput=e=>{query=e.target.value.trim().toLowerCase();render()};
const match=s=>!query||JSON.stringify(s).toLowerCase().includes(query);
function cd(){const ms=new Date('2026-12-29T19:00:00+08:00')-Date.now();$('#cd').textContent=ms>0?`${Math.floor(ms/864e5)}日 ${Math.floor(ms/36e5)%24}小時`:'考試加油！'}
cd();setInterval(cd,60000);
function render(){document.querySelectorAll('#tabs button,#bottomnav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 ({map,stars,cards,mcq,lessons,sq,plan}[tab])();bindStories();bindSlides();window.scrollTo(0,0)}

const SL=window.SLIDES||{};
function storyRow(){const codes=Object.keys(SL);return `<div class="stories span">${codes.map(c=>`<button class="story" data-code="${c}"><span class="ring"><span class="avatar">${c}</span></span><span>${c==='TUT'?'Tutorial':c} 真Slide</span></button>`).join('')}</div>`}
function bindStories(){document.querySelectorAll('.story').forEach(b=>b.onclick=()=>{tab='lessons';render();const el=document.getElementById('slides-'+b.dataset.code);if(el)el.scrollIntoView({behavior:'smooth'})})}
function slidePosts(code){const items=SL[code]||[];if(!items.length)return'';
 return `<div class="slidegrid" id="slides-${code}">${items.map((s,i)=>`<figure class="post"><figcaption class="posthead"><span class="ring sm"><span class="avatar">${code}</span></span><span><b>${esc(s.title)}</b><small>真 Slide · ${esc(s.source)} · 第 ${s.page} 頁</small></span></figcaption><button class="postimg" data-code="${code}" data-i="${i}" aria-label="放大 ${esc(s.title)}"><img loading="lazy" src="${s.src}" alt="${esc(code)} 第${s.page}頁 ${esc(s.title)}"></button><figcaption class="postcap"><b>${code} p.${s.page}</b> ${esc(s.title)} <span>撳圖放大 · 左右碌</span></figcaption></figure>`).join('')}</div>`}
function bindSlides(){document.querySelectorAll('.postimg').forEach(b=>b.onclick=()=>openLB(b.dataset.code,+b.dataset.i))}
let lbCode='',lbI=0;
function openLB(code,i){lbCode=code;lbI=i;drawLB()}
function drawLB(){const items=SL[lbCode],s=items[lbI],lb=$('#lightbox');lb.classList.remove('hide');
 lb.innerHTML=`<div class="lbtop"><b>${lbCode} · p.${s.page}</b><span>${lbI+1} / ${items.length}</span><button id="lbclose" aria-label="關閉">✕</button></div><img src="${s.src}" alt="${esc(s.title)}"><div class="lbcap"><b>${esc(s.title)}</b><br>真 Slide · ${esc(s.source)} · 第 ${s.page} 頁</div><button class="lbnav prev" id="lbprev" aria-label="上一張">‹</button><button class="lbnav next" id="lbnext" aria-label="下一張">›</button>`;
 $('#lbclose').onclick=()=>lb.classList.add('hide');
 $('#lbprev').onclick=()=>{lbI=(lbI-1+items.length)%items.length;drawLB()};
 $('#lbnext').onclick=()=>{lbI=(lbI+1)%items.length;drawLB()};
 let x0=null;lb.ontouchstart=e=>x0=e.touches[0].clientX;lb.ontouchend=e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(dx>50)$('#lbprev').click();if(dx<-50)$('#lbnext').click();x0=null};}

function map(){$('#app').innerHTML=storyRow()+`<div class="hero"><h2>考試地圖</h2><p>MCQ 30% · SQ 30% · LQ 40% — 30 / 30 / 60 分鐘</p><div class="stats"><div class="stat"><b>${D.cards.length}</b><span>學習卡</span></div><div class="stat"><b>${D.mcqs.length}</b><span>MCQ</span></div><div class="stat"><b>${D.lessons.length}</b><span>課程</span></div><div class="stat"><b>${D.questions.length}</b><span>自測題</span></div></div></div>`+D.examMap.filter(match).map(p=>`<div class="card"><h2>${esc(p.part)}</h2><p>${esc(p.format)}</p><p><span class="hi">${esc(p.marks)}</span> · ${esc(p.minutes)}</p><ul>${p.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')
 +`<div class="card"><h2>考試規矩</h2><ul>${D.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`
 +`<div class="card"><h2>案主類型</h2>${D.clients.map(c=>`<h3>${esc(c.zh)} <span class="en">${esc(c.en)}</span></h3><ul>${c.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`).join('')}</div>`}
function stars(){$('#app').innerHTML=D.stars.filter(match).map(s=>`<div class="card"><h2><span class="star">${''.repeat(s.stars)}</span> ${esc(s.title)}</h2><p>${esc(s.detail)}</p><p class="en">${esc(s.source)}</p></div>`).join('')
 +`<div class="card span"><h2>unverified（逐字稿聽唔清）</h2><ul>${D.unverified.map(u=>`<li>${esc(u)}</li>`).join('')}</ul></div>`}
let ci=store.get('ci',0),flipped=false,known=store.get('known',{});
function cards(){const list=D.cards.filter(match);if(!list.length)return $('#app').innerHTML='<div class="card">搵唔到</div>';
 ci=Math.min(ci,list.length-1);const c=list[ci],kc=Object.values(known).filter(Boolean).length;
 $('#app').innerHTML=`<div class="span" style="max-width:760px;width:100%;margin:auto"><p style="margin:0"><span class="chip">${ci+1} / ${list.length}</span><span class="chip teal">識咗 ${kc} 張</span></p><div class="prog"><i style="width:${kc/D.cards.length*100}%"></i></div></div>
 <div class="flashwrap"><div class="flash ${flipped?'flipped':''}" id="flash">
 <div class="face"><p class="en">${esc(c.cat)}</p><div class="front">${esc(c.front)}</div><p class="tap">撳一下翻答案 </p></div>
 <div class="face back"><p class="en">${esc(c.cat)} · 答案</p><div class="backtext">${esc(c.back)}</div><p class="tap">撳一下翻返正面</p></div>
 </div></div>
 <div class="controls"><button class="act ghost" id="prev">上一張</button><button class="act" id="next">下一張 </button>
 <button class="act ghost" id="shuffle">洗牌</button>
 <button class="act" id="know">${known[c.front]?'識咗':'標記識'}</button></div>`;
 $('#flash').onclick=()=>{flipped=!flipped;$('#flash').classList.toggle('flipped',flipped)};
 $('#prev').onclick=()=>{ci=(ci-1+list.length)%list.length;flipped=false;store.set('ci',ci);cards()};
 $('#next').onclick=()=>{ci=(ci+1)%list.length;flipped=false;store.set('ci',ci);cards()};
 $('#shuffle').onclick=()=>{ci=Math.floor(Math.random()*list.length);flipped=false;cards()};
 $('#know').onclick=()=>{known[c.front]=!known[c.front];store.set('known',known);cards()};}
let answered=store.get('mcq',{});
function mcq(){const cats=['全部',...new Set(D.mcqs.map(m=>m.cat))];const sel=store.get('cat','全部');
 const list=D.mcqs.filter(m=>(sel==='全部'||m.cat===sel)&&match(m));
 const done=D.mcqs.filter(m=>answered[m.id]!==undefined),right=done.filter(m=>answered[m.id]===m.answer).length;
 $('#app').innerHTML=`<div class="card span"><h2>MCQ ${D.mcqs.length} 題</h2><p>已答 ${done.length} · 答啱 ${right} ${done.length?'('+Math.round(right/done.length*100)+'%)':''}</p>
 <div class="prog"><i style="width:${done.length/D.mcqs.length*100}%"></i></div>
 <button class="act ghost" id="reset">重做全部</button></div>
 <div class="span"><select id="cat">${cats.map(c=>`<option ${c===sel?'selected':''}>${esc(c)}</option>`).join('')}</select></div>`
 +list.map((m,i)=>`<div class="card"><p class="en">${esc(m.cat)}</p><h3>${i+1}. ${esc(m.q)}</h3>
 ${m.options.map((o,j)=>{const a=answered[m.id];const cls=a===undefined?'':j===m.answer?'right':j===a?'wrong':'';
 return `<button class="opt ${cls}" data-id="${m.id}" data-j="${j}"><span class="k">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`}).join('')}
 ${answered[m.id]!==undefined?`<div class="explain"><p>${answered[m.id]===m.answer?'啱！':'唔啱，答案係 '+'ABCD'[m.answer]}</p><p>${esc(m.explain)}</p></div>`:''}</div>`).join('');
 $('#cat').onchange=e=>{store.set('cat',e.target.value);mcq()};
 $('#reset').onclick=()=>{answered={};store.set('mcq',answered);mcq()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{answered[b.dataset.id]=+b.dataset.j;store.set('mcq',answered);mcq()});}
function lessons(){$('#app').innerHTML=D.lessons.filter(match).map(l=>`<div class="card"><h2>${esc(l.code)} ${esc(l.titleZh)} <span class="star">${''.repeat(l.stars||0)}</span></h2>
 <p class="en">${esc(l.titleEn)}</p>${l.concepts.map(c=>`<h3>${esc(c.en)}</h3><p>${esc(c.zh)}</p>`).join('')}
 <p>例：${esc(l.example)}</p><p><span class="hi">高分句：${esc(l.highScore)}</span></p><p class="en">${esc(l.source)}</p><h3>真 Slide（${(SL[l.code]||[]).length} 張）</h3>${slidePosts(l.code)}</div>`).join('')
 +`<div class="card span"><h2>Tutorial 真圖</h2><p class="en">Genogram / Problem Categories / Assessment Questions</p>${slidePosts('TUT')}</div>`
 +`<div class="card span"><h2>GIM 六步</h2>${D.gim.map(g=>`<h3>${esc(g.stage)} ${esc(g.zh)}</h3><p><b>Definition</b> ${esc(g.definition)}</p><p><b>Purpose</b> ${esc(g.purpose)}</p><p><b>Task</b> ${esc(g.task)}</p><p><b>Skill</b> ${esc(g.skill)}</p>`).join('')}</div>`
 +`<div class="card span"><h2>七大原則</h2>${D.principles.map(p=>`<h3>${esc(p.zh)} <span class="en">${esc(p.en)}</span></h3><p>${esc(p.focus)}</p><ul>${p.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>例：${esc(p.example)}</p>`).join('')}</div>`}
function sq(){$('#app').innerHTML=D.lessons.filter(match).map(l=>`<div class="card"><h2>${esc(l.code)} SQ</h2><h3>${esc(l.sq.question)}</h3>
 <button class="act ghost" onclick="this.nextElementSibling.classList.toggle('hide')">遮/睇答案</button>
 <ul class="hide">${l.sq.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>
 <h2>${esc(l.code)} LQ 個案大綱</h2><h3>${esc(l.lq.question)}</h3>
 <button class="act ghost" onclick="this.nextElementSibling.classList.toggle('hide')">遮/睇大綱</button>
 <ol class="hide">${l.lq.outline.map(p=>`<li>${esc(p)}</li>`).join('')}</ol></div>`).join('')
 +`<div class="card span"><h2>64 題自測（遮答案）</h2>${D.questions.filter(match).map(q=>`<h3>${esc(q.topic)}：${esc(q.question)}</h3>
 <button class="act ghost" onclick="this.nextElementSibling.classList.toggle('hide')">遮/睇要點</button>
 <ul class="hide">${q.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`).join('')}</div>`}
let dayDone=store.get('days',{});
function plan(){$('#app').innerHTML=D.plan.map((p,i)=>`<div class="card"><h2>${dayDone[i]?'':'○'} ${esc(p.date)}</h2>
 <p><span class="hi">${esc(p.load)}</span></p><p>${esc(p.detail)}</p>
 <button class="act" data-i="${i}">${dayDone[i]?'取消完成':'完成'}</button></div>`).join('')
 +`<div class="card"><h2>考前清單</h2><ul>${D.checklist.map(c=>`<li>${esc(c.label||c)}</li>`).join('')}</ul></div>`;
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{dayDone[b.dataset.i]=!dayDone[b.dataset.i];store.set('days',dayDone);plan()});}
render();
