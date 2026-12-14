/* TC2 extra software 4: Search & picks, Folders, Parental mode, Notification center, Manual & demo, Home widget, Resume */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG,GEN=TC2_GENRES;
const screen=(id,body)=>{const el=TC2._show(id,`${TC2._topbar('')}${body}`,{onBack:()=>TC2.go('home')});TC2._wireTop(el);return el};
const ask=(title,lead,ph,osk='ja',type='text')=>new Promise(r=>{const m=TC2.modal(`<h2>${title}</h2>${lead?`<div class="lead">${lead}</div>`:''}<div class="field"><input class="nv" type="${type}" data-osk="${osk}" placeholder="${ph||''}" data-first></div><div class="btns"><button class="nv btnP" data-ok>${I('check')}OK</button><button class="nv btnS glass" data-no>やめる</button></div>`,{onClose:()=>r(null)});
  $('[data-ok]',m.box).addEventListener('click',()=>{const v=$('input',m.box).value;m.close();r(v)});$('[data-no]',m.box).addEventListener('click',()=>{m.close();r(null)})});
const row=g=>`<button class="nv srow" data-g="${g.id}"><span class="tile" style="width:3.2rem;height:3.2rem;border-radius:.7rem">${g.art}</span><span class="st"><b>${esc(g.t)}</b><small>${GEN[g.g]?GEN[g.g][0]:''}　${TC2.owned(g)?'持っている':g.price?TC2.fmt(TC2.priceOf(g))+' コイン':'無料'}</small></span></button>`;
const wireRows=el=>$$('[data-g]',el).forEach(b=>b.addEventListener('click',()=>TC2.detail(TC2.byId(b.dataset.g))));

const oM=TC2.modal;TC2.modal=(h,o)=>{const m=oM(h,o);TC2._modals=(TC2._modals||[]).filter(x=>!x.closed);TC2._modals.push(m);return m};TC2.closeModals=()=>{(TC2._modals||[]).slice().reverse().forEach(m=>m.close());TC2._modals=[]};
/* ---------- notifications ---------- */
const nkey=()=>'tc2_notes_'+(TC2.user?TC2.user.id:'x');let notes=[];const loadN=()=>{try{notes=JSON.parse(localStorage.getItem(nkey())||'[]')}catch(e){notes=[]}};
const oToast=TC2.toast;TC2.toast=(html,ms)=>{if(TC2.user){if(!notes.uid||notes.uid!==TC2.user.id){loadN();notes.uid=TC2.user.id}notes.unshift({h:String(html),t:Date.now()});notes.length=Math.min(notes.length,80);try{localStorage.setItem(nkey(),JSON.stringify(notes))}catch(e){}TC2.user.noteNew=(TC2.user.noteNew||0)+1}return oToast(html,ms)};
function noteApp(){loadN();if(TC2.user)TC2.user.noteNew=0;const el=screen('notes',`<div class="grid scroll"><div class="secT">${I('bell')}お知らせセンター<small>コイン・ミッション・プレゼント・アップデートなどのお知らせ</small></div><div style="max-width:64rem">${notes.map(n=>`<div class="srow"><span class="st">${n.h}</span><span class="sv" style="color:var(--tx3);font-size:.85rem">${new Date(n.t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</span></div>`).join('')||'<div class="lead">お知らせはありません</div>'}</div>
  ${notes.length?`<div class="btns"><button class="nv btnS glass" data-clr data-first>${I('trash')}ぜんぶ消す</button></div>`:''}</div>`);const c=$('[data-clr]',el);if(c)c.addEventListener('click',()=>{notes=[];localStorage.removeItem(nkey());noteApp()});TC2.hints([['b','ホーム']])}

/* ---------- search & recommendations ---------- */
function picks(){const u=TC2.user;const w={};Object.keys(u.stats).forEach(k=>{const g=TC2.byId(k);if(g)w[g.g]=(w[g.g]||0)+(u.stats[k].plays||0)});const tops=Object.keys(w).sort((a,b)=>w[b]-w[a]);
  const d=new Date();const r=TC2.rng(d.getDate()*97+d.getMonth()*31+(u.id||'').length);const pool=CAT.filter(g=>!(u.stats[g.id]&&u.stats[g.id].plays)&&(!tops.length||tops.slice(0,2).includes(g.g)));return TC2.shuffle(pool.slice(),r).slice(0,12)}
let lastQ='';
function searchApp(){const el=screen('search',`<div class="grid scroll"><div class="secT">${I('search')}さがす<small>${CAT.length}本のゲームから、名前でさがせます</small></div>
  <div class="field" style="max-width:40rem"><input class="nv" id="sq" data-osk="ja" placeholder="ゲームの名前（例：オセロ、3D、ブロック）" value="${esc(lastQ)}" data-first></div><div id="sr" style="max-width:64rem"></div></div>`);
  const sq=$('#sq',el),sr=$('#sr',el);const draw=()=>{const q=sq.value.trim();lastQ=q;if(!q){const p=picks();sr.innerHTML=`<div class="secT" style="font-size:1.1rem">${I('star')}あなたへのおすすめ<small>よく遊ぶジャンルから、まだ遊んでいないゲーム</small></div>${p.map(row).join('')}`;wireRows(sr);return}
    const qs=q.toLowerCase().split(/\s+/);const res=CAT.filter(g=>qs.every(x=>(g.t+' '+(g.en||'')+' '+(GEN[g.g]?GEN[g.g][0]:'')).toLowerCase().includes(x)));sr.innerHTML=`<div class="lead">${res.length} 本みつかりました</div>`+res.slice(0,80).map(row).join('');wireRows(sr)};
  sq.addEventListener('input',draw);sq.addEventListener('change',draw);draw();TC2.hints([['a','えらぶ'],['b','ホーム']])}

/* ---------- folders ---------- */
function folderApp(open){const u=TC2.user;u.folders=u.folders||{};const names=Object.keys(u.folders);
  if(open&&u.folders[open]){const gs=u.folders[open].map(TC2.byId).filter(Boolean);const el=screen('folders',`<div class="grid scroll"><div class="secT">${I('grid')}${esc(open)}<small>${gs.length} 本</small></div><div class="btns"><button class="nv btnS glass" data-back data-first>${I('back')}フォルダ一覧</button><button class="nv btnS glass" data-ren>${I('edit')}名前を変える</button><button class="nv btnR glass" data-delf>${I('trash')}フォルダを消す</button></div><div style="max-width:64rem">${gs.map(row).join('')||'<div class="lead">まだゲームがありません。ゲームの説明画面の「フォルダに入れる」から追加できます。</div>'}</div></div>`);
    wireRows(el);$('[data-back]',el).addEventListener('click',()=>folderApp());$('[data-ren]',el).addEventListener('click',async()=>{const n=await ask('フォルダの名前','',open);if(n&&n.trim()&&!u.folders[n]){u.folders[n.trim()]=u.folders[open];delete u.folders[open];TC2.touch();folderApp(n.trim())}});
    $('[data-delf]',el).addEventListener('click',async()=>{if(await TC2.confirm(`「${esc(open)}」を消しますか？`,'中のゲームは消えません','消す','やめる')){delete u.folders[open];TC2.touch();folderApp()}});TC2.hints([['a','えらぶ'],['b','ホーム']]);return}
  const el=screen('folders',`<div class="grid scroll"><div class="secT">${I('grid')}フォルダ<small>ゲームを「よく遊ぶ」「家族用」などに分けて整理できます</small></div><div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(16rem,1fr))">
    <button class="nv card glass" data-new data-first style="height:7rem;justify-content:center;font-weight:800">${I('plus')}新しいフォルダ</button>${names.map(n=>`<button class="nv card glass" data-f="${esc(n)}" style="height:7rem"><span class="ic2" style="font-size:2rem;color:var(--ac)">${I('grid')}</span><span><b style="font-size:1.2rem">${esc(n)}</b><div style="color:var(--tx2)">${u.folders[n].length} 本</div></span></button>`).join('')}</div></div>`);
  $('[data-new]',el).addEventListener('click',async()=>{const n=await ask('新しいフォルダ','名前を入れてください','よく遊ぶ');if(n&&n.trim()){u.folders[n.trim()]=u.folders[n.trim()]||[];TC2.touch();folderApp()}});
  $$('[data-f]',el).forEach(b=>b.addEventListener('click',()=>folderApp(b.dataset.f)));TC2.hints([['a','ひらく'],['b','ホーム']])}
async function addToFolder(g){const u=TC2.user;u.folders=u.folders||{};const names=Object.keys(u.folders);
  const v=await TC2.choose('フォルダに入れる',esc(g.t),[...names.map(n=>({label:n,icon:u.folders[n].includes(g.id)?'check':'grid',sub:u.folders[n].includes(g.id)?'入っています（えらぶと出す）':'',value:n})),{label:'新しいフォルダ',icon:'plus',value:'__new'}],{cols:2});if(!v)return;
  let n=v;if(v==='__new'){n=await ask('新しいフォルダ','名前を入れてください','よく遊ぶ');if(!n||!n.trim())return;n=n.trim();u.folders[n]=u.folders[n]||[]}
  const a=u.folders[n];const i=a.indexOf(g.id);if(i>=0){a.splice(i,1);TC2.toast(`「${esc(n)}」から出しました`)}else{a.push(g.id);TC2.toast(`${I('grid')} 「${esc(n)}」に入れました`)}TC2.touch()}

/* ---------- manual & demo ---------- */
async function manual(g){try{await TC2.ensureGame(g)}catch(e){}const def=TC2.games[g.id]||{};const help=String(def.help||'').replace(/\{(\w+)\}/g,(m,k)=>`<b class="kbd" style="padding:.05rem .5rem;border-radius:.4rem;background:var(--glass2)">${k==='dir'?'十字キー':k.toUpperCase()}</b>`);
  const m=TC2.modal(`<div style="display:flex;gap:1.6rem;align-items:flex-start;flex-wrap:wrap"><div class="tile" style="width:16rem;aspect-ratio:1;border-radius:1.4rem;flex:none">${g.art}</div><div style="flex:1;min-width:18rem"><div style="color:var(--tx2);letter-spacing:.2em;font-size:.9rem">説明書</div><h2 style="margin:.2rem 0 .8rem">${esc(g.t)}</h2><div class="lead" style="line-height:1.9">${help||esc(g.d||'')}</div>
    <div class="lead">遊び方：${g.m.map(x=>({solo:'ひとり',npc:'NPC対戦',local:'ふたりで対戦',online:'オンライン対戦'}[x])).join('・')}・こうたいで対戦</div><div class="btns"><button class="nv btnP" data-demo data-first>${I('play')}デモを見る（見本プレイ）</button><button class="nv btnS glass" data-x>とじる</button></div></div></div>`,{style:'width:min(70rem,96vw)'});
  $('[data-demo]',m.box).addEventListener('click',()=>{m.close();demo(g)});$('[data-x]',m.box).addEventListener('click',()=>m.close())}
function demo(g){TC2.closeModals();const md=g.m.includes('solo')?'solo':g.m.includes('npc')?'npc':'local';TC2.runGame(g,{mode:md,level:1,demo:true})}
TC2.manual=manual;
const oDetail=TC2.detail;TC2.detail=function(g){const r=oDetail.apply(this,arguments);setTimeout(()=>{const boxes=$$('.modal');const box=boxes[boxes.length-1];if(!box||box.querySelector('[data-man]'))return;const b=box.querySelector('.btns');if(!b)return;
  b.insertAdjacentHTML('beforeend',`<button class="nv btnS glass" data-man>${I('info')}説明書・デモ</button><button class="nv btnS glass" data-fold>${I('grid')}フォルダに入れる</button>`);b.querySelector('[data-man]').addEventListener('click',()=>manual(g));b.querySelector('[data-fold]').addEventListener('click',()=>addToFolder(g))},60);return r};

/* ---------- parental mode ---------- */
const kid=()=>{const u=TC2.user;return u&&u.kid&&u.kid.on?u.kid:null};
async function pinOK(why){const k=kid();if(!k)return true;const v=await ask('保護者のパスワード',why,'4けたの数字','num','password');if(v===k.pin)return true;if(v!=null){TC2.sfx('err');TC2.toast('パスワードがちがいます')}return false}
const oBuy=TC2.buy;TC2.buy=function(g){const k=kid();if(k&&k.noShop&&!TC2._pinPass&&TC2.priceOf(g)>0){pinOK('ゲームを買うには保護者のパスワードが必要です').then(ok=>{if(ok){TC2._pinPass=true;const r=oBuy(g);TC2._pinPass=false;if(r){TC2.refresh&&TC2.refresh()}}});return false}return oBuy(g)};
const oLobby=TC2.onlineLobby;TC2.onlineLobby=async function(g){const k=kid();if(k&&k.noOnline&&!(await pinOK('オンライン対戦には保護者のパスワードが必要です')))return null;return oLobby.apply(this,arguments)};
const over=()=>{const u=TC2.user,k=kid();if(!k||!k.limit)return false;const d=new Date();const day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();return u.timerDay===day&&(u.timerUsed||0)>=k.limit};
const oLaunch=TC2.launch;TC2.launch=async function(id,lo){if(over()&&!(await pinOK('今日あそべる時間をこえました。続けるには保護者のパスワードが必要です')))return;return oLaunch.apply(this,arguments)};
setInterval(()=>{if(over()&&TC2.curGame&&!TC2._kidWarned){TC2._kidWarned=true;TC2.toast(`${I('clock')} 今日あそべる時間になりました。ゲームを終わります`,4000);setTimeout(()=>{TC2.curGame&&TC2.curGame.quit();TC2._kidWarned=false},4000)}},5000);
async function kidApp(){const u=TC2.user;u.kid=u.kid||{on:false,pin:'',noShop:true,noOnline:true,limit:60};const k=u.kid;
  if(k.on&&!(await pinOK('保護者モードの設定を変えるにはパスワードが必要です'))){TC2.go('home');return}
  const el=screen('kid',`<div class="setWrap"><div class="setBody glass scroll"><h2>${I('shield')}保護者モード（${esc(u.name)}）</h2><div class="lead">このユーザーが遊べる時間や、ショップ・オンライン対戦を制限します。制限をこえるときは保護者のパスワードが必要になります。</div>
    ${[['on','保護者モード',k.on?'オン':'オフ'],['pin','保護者のパスワード',k.pin?'設定ずみ（変える）':'まだ（設定する）'],['noShop','ショップでの購入',k.noShop?'パスワードが必要':'自由'],['noOnline','オンライン対戦',k.noOnline?'パスワードが必要':'自由'],['limit','1日にあそべる時間',k.limit?k.limit+' 分':'制限なし']].map(([a,t,v],i)=>`<button class="nv srow" data-k="${a}" ${i===0?'data-first':''}><span class="si">${I('shield')}</span><span class="st"><b>${t}</b></span><span class="sv">${v}</span></button>`).join('')}</div></div>`);
  $$('[data-k]',el).forEach(b=>b.addEventListener('click',async()=>{const a=b.dataset.k;
    if(a==='on'){if(!k.on&&!k.pin){const p=await ask('保護者のパスワードを決める','4けたの数字','1234','num','password');if(!p||!/^\d{4}$/.test(p)){TC2.toast('4けたの数字にしてください');return}k.pin=p}k.on=!k.on;if(k.on&&k.limit)u.timer=k.limit}
    if(a==='pin'){const p=await ask('新しいパスワード','4けたの数字','1234','num','password');if(!p||!/^\d{4}$/.test(p)){TC2.toast('4けたの数字にしてください');return}k.pin=p;TC2.toast('パスワードを変えました')}
    if(a==='noShop')k.noShop=!k.noShop;if(a==='noOnline')k.noOnline=!k.noOnline;
    if(a==='limit'){const L=[0,30,45,60,90,120];k.limit=L[(L.indexOf(k.limit)+1)%L.length];if(k.on)u.timer=k.limit}
    TC2.touch();TC2.sfx('ok');kidApp()}));TC2.hints([['a','変える'],['b','ホーム']])}

/* ---------- home widget & resume ---------- */
let wx=null,wxT=0;async function weather(){if(Date.now()-wxT<30*60e3)return wx;wxT=Date.now();let lat=35.68,lon=139.76;const s=TC2.user&&TC2.user.wxLoc;if(s){lat=s[0];lon=s[1]}
  try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`);const j=await r.json();const c=j.current.weather_code;wx={t:Math.round(j.current.temperature_2m),w:c<=1?'はれ':c<=3?'くもり':c<=48?'きり':c<=67?'あめ':c<=77?'ゆき':c<=82?'にわか雨':'かみなり'}}catch(e){wx=null}return wx}
function widget(){const h=document.querySelector('.screen[data-s="home"]');if(!h)return;const u=TC2.user;if(!u)return;
  let w=$('#wdg',h);if(!w){w=document.createElement('div');w.id='wdg';w.className='glass2';w.style.cssText='position:absolute;left:2.2rem;bottom:1.4rem;z-index:5;display:flex;gap:1.4rem;align-items:center;padding:.6rem 1.2rem;border-radius:1.4rem;font-size:.95rem';h.appendChild(w)}
  const m=u.missions;const md=m&&m.list?m.list.filter(x=>x.done).length:0;const d=new Date();
  const html=`<b style="font-size:1.3rem">${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}</b><span>${d.getMonth()+1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）</span>${wx?`<button class="nv chip glass" data-wx title="場所を今の位置にする">${wx.w} ${wx.t}℃</button>`:''}<button class="nv chip glass" data-wm>${I('flag')}ミッション ${md}/3</button><button class="nv chip glass" data-wn>${I('bell')}お知らせ${u.noteNew?` <b style="color:#e2493f">${u.noteNew}</b>`:''}</button>`;
  if(w.dataset.h!==html){w.dataset.h=html;w.innerHTML=html;$('[data-wm]',w).addEventListener('click',()=>TC2.go('missions'));$('[data-wn]',w).addEventListener('click',()=>TC2.go('notes'));const x=$('[data-wx]',w);if(x)x.addEventListener('click',()=>{navigator.geolocation&&navigator.geolocation.getCurrentPosition(p=>{u.wxLoc=[+p.coords.latitude.toFixed(2),+p.coords.longitude.toFixed(2)];TC2.touch();wxT=0;weather().then(widget)},()=>TC2.toast('位置情報が使えませんでした'))})}
  const r1=$('#row1',h);const sp=TC2.suspended;let rt=$('#resumeTw',h);if(sp&&r1&&!rt){r1.insertAdjacentHTML('afterbegin',`<div class="tw" id="resumeTw"><button class="nv tile lift" style="position:relative;outline:3px solid var(--ac)">${sp.g.art}<span style="position:absolute;left:.5rem;bottom:.5rem;background:var(--ac);color:#fff;font-weight:800;font-size:.8rem;padding:.15rem .6rem;border-radius:1rem">つづきから</span></button><div class="nm">${esc(sp.g.t)}</div></div>`);$('#resumeTw button',h).addEventListener('click',()=>{TC2.suspended&&TC2.suspended.resume()})}
  else if(!sp&&rt)rt.remove()}
setInterval(widget,1000);setInterval(()=>{if(TC2.screen==='home')weather().then(widget)},60000);setTimeout(()=>weather().then(widget),3000);

Object.assign(TC2.sysApps,{
  search:{id:'search',name:'さがす',en:'SEARCH',icon:'search',bg:'linear-gradient(145deg,#7ab8f0,#3a7ad0)',desc:'ゲームを名前でさがせます。あなたへのおすすめも出ます。',open:()=>searchApp()},
  folders:{id:'folders',name:'フォルダ',en:'FOLDERS',icon:'grid',bg:'linear-gradient(145deg,#f0c86a,#d99a2a)',desc:'ゲームをフォルダに分けて整理します。',open:()=>folderApp()},
  notes:{id:'notes',name:'お知らせ',en:'NOTICES',icon:'bell',bg:'linear-gradient(145deg,#f09a8a,#d95a4a)',desc:'これまでのお知らせをまとめて見られます。',open:()=>noteApp(),dot:()=>TC2.user&&TC2.user.noteNew>0},
  kid:{id:'kid',name:'保護者モード',en:'PARENTAL',icon:'shield',bg:'linear-gradient(145deg,#8ad0a0,#3a9a6a)',desc:'遊べる時間・ショップ・オンライン対戦を、保護者のパスワードで制限します。',open:()=>kidApp()},
});
const oT=TC2.sysTiles;TC2.sysTiles=()=>{const o=oT();if(!o.length)return o;const a=TC2.sysApps;o.splice(1,0,a.search,a.folders,a.notes);o.push(a.kid);return o};
})();
