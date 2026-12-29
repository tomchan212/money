/* SWK102 350學習卡 (236學習 + 114MC) — offline, data in cards350-data.js */
let c350={topic:'全部',type:'全部',q:'',idx:0,flip:false,order:null};
let c350Known=store.get('c350known',{}),c350Mc=store.get('c350mc',{});
const C350TOPICS=['全部',...new Set((window.CARDS350||[]).map(c=>c.topic))];
function c350List(){
 let list=(window.CARDS350||[]).slice();
 if(c350.order)list=c350.order.map(i=>window.CARDS350[i]).filter(Boolean);
 if(c350.topic!=='全部')list=list.filter(c=>c.topic===c350.topic);
 if(c350.type==='學習卡')list=list.filter(c=>c.type==='learn');
 else if(c350.type==='MC')list=list.filter(c=>c.type==='mc');
 else if(c350.type==='未識')list=list.filter(c=>c350Known[c.no]===0||(c.type==='mc'&&c350Mc[c.no]!==undefined&&c350Mc[c.no]!==c.answer));
 if(c350.q){const q=c350.q.toLowerCase();list=list.filter(c=>(c.front+c.back+c.topic+c.tag+(c.options||[]).join(' ')).toLowerCase().includes(q))}
 return list;
}
function renderCards350(){
 const app=$('#app'),list=c350List();
 if(c350.idx>=list.length)c350.idx=0; if(c350.idx<0)c350.idx=Math.max(0,list.length-1);
 const c=list[c350.idx];
 const unknown=Object.values(c350Known).filter(v=>v===0).length;
 const mcDone=Object.keys(c350Mc).length;
 const mcOk=(window.CARDS350||[]).filter(x=>x.type==='mc'&&c350Mc[x.no]===x.answer).length;
 let card='';
 if(!c)card='<div class="c350card"><h2>冇符合嘅卡</h2><p>試下清除搜尋，或者轉課題／全部。</p></div>';
 else if(c.type==='mc'){
  const picked=c350Mc[c.no];
  card=`<div class="c350card mc"><div class="c350meta">#${c.no}/350 · ${esc(c.topic)} · MC · ${esc(c.tag)}</div><h2>${esc(c.front)}</h2><div class="c350opts">${c.options.map((o,i)=>`<button data-c350mc="${i}" class="${picked!==undefined?(i===c.answer?'right':(i===picked?'wrong':'')):''}"><b>${'ABCD'[i]}.</b> ${esc(o)}</button>`).join('')}</div>${picked!==undefined?`<div class="c350ans">${picked===c.answer?'✅ 啱晒！':'❌ 唔啱，正確答案係 '+'ABCD'[c.answer]}<br>${esc(c.back)}</div>`:''}</div>`;
 }else{
  card=`<div class="c350card" data-c350flip="1"><div class="c350meta">#${c.no}/350 · ${esc(c.topic)} · 學習卡 · ${esc(c.tag)}${c350.flip?' · 答案':''}</div>${c350.flip?`<p class="c350back">${esc(c.back)}</p><div class="c350tap">撳卡翻返正面</div>`:`<h2>${esc(c.front)}</h2><div class="c350tap">諗好先撳卡翻答案 👆</div>`}</div>`;
 }
 app.innerHTML=`<div class="c350wrap">
  <div class="c350head"><button data-goto="home">← 主頁</button><div><b>350張學習卡</b><span>236學習 + 114MC · 離線可用</span></div></div>
  <div class="c350search"><input id="c350q" placeholder="搜尋概念 / 題目 / 答案" value="${esc(c350.q)}">${c350.q?'<button data-c350clear="1">清除</button>':''}</div>
  <div class="c350chips">${C350TOPICS.map(t=>`<button data-c350topic="${esc(t)}" class="${c350.topic===t?'on':''}">${t==='全部'?'全部課題':esc(t.split('·')[0].trim())}</button>`).join('')}</div>
  <div class="c350chips">${['全部','學習卡','MC','未識'].map(t=>`<button data-c350type="${t}" class="${c350.type===t?'on':''}">${t}${t==='未識'?' ('+unknown+')':''}</button>`).join('')}<button data-c350shuffle="1">🔀 洗牌</button></div>
  <div class="c350prog">${list.length?`第 ${c350.idx+1} / ${list.length} 張`:'0 張'} · MC已答 ${mcDone}/114 · 啱 ${mcOk} · 未識 ${unknown}</div>
  ${card}
  ${c?`<div class="c350known"><button data-c350known="1" class="${c350Known[c.no]===1?'on':''}">識 ✓</button><button data-c350known="0" class="${c350Known[c.no]===0?'on':''}">未識，標起佢</button></div>
  <div class="c350nav"><button data-c350nav="-1">← 上一張</button><button data-c350nav="1">下一張 →</button></div>`:''}
 </div>`;
 const q=$('#c350q');
 q.addEventListener('input',()=>{c350.q=q.value;c350.idx=0;c350.flip=false;const pos=q.selectionStart;renderCards350();const nq=$('#c350q');nq.focus();try{nq.setSelectionRange(pos,pos)}catch(e){}});
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-c350topic],[data-c350type],[data-c350shuffle],[data-c350nav],[data-c350known],[data-c350mc],[data-c350flip],[data-c350clear]');
 if(!t||view!=='cards350')return;const d=t.dataset;
 if(d.c350topic!==undefined&&d.c350topic){c350.topic=d.c350topic;c350.idx=0;c350.flip=false}
 else if(d.c350type){c350.type=d.c350type;c350.idx=0;c350.flip=false}
 else if(d.c350shuffle){c350.order=(window.CARDS350||[]).map((_,i)=>i);for(let i=c350.order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c350.order[i],c350.order[j]]=[c350.order[j],c350.order[i]]}c350.idx=0;c350.flip=false;toast('已洗牌 🔀')}
 else if(d.c350nav){const n=c350List().length;if(n)c350.idx=(c350.idx+ +d.c350nav+n)%n;c350.flip=false}
 else if(d.c350known!==undefined&&d.c350known!==''){const c=c350List()[c350.idx];if(c){c350Known[c.no]=+d.c350known;store.set('c350known',c350Known)}}
 else if(d.c350mc!==undefined&&d.c350mc!==''){const c=c350List()[c350.idx];if(c&&c.type==='mc'){c350Mc[c.no]=+d.c350mc;store.set('c350mc',c350Mc)}}
 else if(d.c350clear){c350.q='';c350.idx=0;c350.flip=false}
 else if(d.c350flip){c350.flip=!c350.flip}
 else return;
 renderCards350();
});
if(view==='cards350')render();
