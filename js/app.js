/* TC2 shell: user select, home, library, shop, settings, control center */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG,GEN=TC2_GENRES;
const app=$('#app');
TC2.byId=id=>CAT.find(g=>g.id===id);
TC2.owned=g=>g&&((g.price===0&&!g.inst)||!!(TC2.user&&TC2.user.owned[g.id]));
let screenLayer=null;TC2.screen=null;

/* ---------- background ---------- */
let bgA=null;
TC2.setBg=(art)=>{const bg=$('#bg');if(bgA===art)return;bgA=art;const old=$$('.art',bg);
  const d=document.createElement('div');d.className='art fade';d.innerHTML=art||'';bg.insertBefore(d,bg.querySelector('.veil'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove('fade')));old.forEach(o=>{o.classList.add('fade');setTimeout(()=>o.remove(),700)})};

function show(name,html,layer){
  if(screenLayer)TC2.popLayer(screenLayer);
  app.innerHTML=`<div class="screen" data-s="${name}">${html}</div>`;TC2.screen=name;
  screenLayer=TC2.pushLayer(Object.assign({root:app},layer||{}));
  return app.firstElementChild;
}
TC2._show=(...a)=>show(...a);TC2._topbar=a=>topbar(a);TC2._wireTop=r=>wireTop(r);
TC2.refresh=()=>{const s=TC2.screen;if(s==='home')home();else if(s==='library')library();else if(s==='shop')shop();else if(s==='settings')settings(curSet);else if(TC2.sysApps&&TC2.sysApps[s])TC2.sysApps[s].open()};

/* ---------- topbar ---------- */
function topbar(active){const u=TC2.user;
  return `<div class="topbar"><div class="brand">${LOGO('2.1rem')}</div>
  <div class="tabs">${[['home','ホーム','home'],['library','ライブラリ','grid'],['shop','ショップ','bag']].map(([k,t,ic])=>`<button class="nv tab ${active===k?'on':''}" data-go="${k}">${I(ic)}<span class="tl">${t}</span></button>`).join('')}</div>
  <div class="tbr"><span class="chipC glass">${I('coin')}<span data-coins>${TC2.fmt(u.coins)}</span></span>
   <button class="nv ibtn glass" data-full title="全画面">${I('full')}</button>
   <button class="nv ibtn glass ${TC2.upd&&TC2.upd.available?'badge':''}" data-go="settings" title="設定">${I('gear')}</button>
   <button class="nv me glass" data-cc>${AVA(u.avatar,'2.8rem')}<span>${esc(u.name)}</span>${u.link?`<span class="netdot ${TC2.cloudOK?'on':''}"></span>`:''}</button>
   <span class="clock">${TC2.timeStr()}</span></div></div>`}
function wireTop(root){
  $$('[data-go]',root).forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
  const cc=$('[data-cc]',root);if(cc)cc.addEventListener('click',()=>TC2.controlCenter());
  $$('[data-full]',root).forEach(b=>b.addEventListener('click',toggleFull));
}
function go(k){if(k==='home')home();else if(k==='library')library();else if(k==='shop')shop();else if(k==='settings')settings();else if(TC2.sysApps&&TC2.sysApps[k])TC2.sysApps[k].open()}
TC2.go=go;
document.addEventListener('tc2:coins',()=>$$('[data-coins]').forEach(e=>e.textContent=TC2.fmt(TC2.user.coins)));
const tabCycle=(dir)=>{const order=['home','library','shop'];const i=order.indexOf(TC2.screen);if(i<0)return;go(order[(i+dir+order.length)%order.length])};

/* ---------- tags ---------- */
function modeTags(g,cls='pill glass'){const t=[];
  if(g.m.includes('online'))t.push([`globe`,'オンライン対戦']);
  if(g.m.includes('npc'))t.push(['bot','NPCと対戦']);
  if(g.m.includes('local'))t.push(['users','ふたりで']);
  if(g.m.includes('solo'))t.push(['solo','ひとりで']);
  return t.map(([i,s])=>`<span class="${cls}">${I(i)}${s}</span>`).join('')}
function tileTag(g){if(g.m.includes('online'))return `<span class="tag">${I('globe')}オンライン</span>`;if(g.m.includes('npc'))return `<span class="tag">${I('bot')}NPC</span>`;return ''}
const ago=t=>{if(!t)return '';const m=(Date.now()-t)/60000|0;if(m<1)return 'たった今';if(m<60)return m+'分前';const h=m/60|0;if(h<24)return h+'時間前';return (h/24|0)+'日前'};

/* ================= USER SELECT ================= */
TC2.userSelect=function(){
  TC2.user=null;TC2.applySettings();TC2.setBg(TC2_ART.welcome);
  const us=TC2.users();
  const el=show('users',`<div class="usel">
   <div class="logoBig">${LOGO('4rem')}<div>TAI CONSOLE 2</div></div>
   <h1>${us.length?'だれが遊びますか？':'ようこそ。最初のユーザーを作りましょう'}</h1>
   <div class="users">${us.map((u,i)=>`<button class="nv uItem" data-u="${u.id}" ${u.id===TC2.index.last||(!TC2.index.last&&i===0)?'data-first':''}>${AVA(u.avatar,'9rem')}<span class="un">${esc(u.name)}</span>
     <span class="ul ${u.link?'link':''}">${u.link?I('link')+'たいアカウント連携':I('tablet')+'このデバイスのみ'}</span></button>`).join('')}
    <button class="nv uItem" data-add ${us.length?'':'data-first'}><span class="addCircle">${I('useradd')}</span><span class="un">ユーザーを追加</span><span class="ul">アカウントなしでOK</span></button>
    <button class="nv uItem" data-import><span class="addCircle">${I('cloud')}</span><span class="un">たいアカウント</span><span class="ul">から読み込む</span></button>
   </div>
   <div class="infoBar glass">${I('cloud')}<span>ユーザーはアカウントなしで作れます。あとで「たいアカウント」と連携すると、設定やセーブデータが別のデバイスでも同期されます</span></div>
  </div><button class="nv ibtn glass" data-full style="position:absolute;top:2rem;right:2.4rem;width:3.6rem;height:3.6rem;font-size:1.6rem" title="全画面">${I('full')}</button><div class="devs" id="devs"></div>`,{onBack:()=>{},onBtn:(b)=>{if(b==='x'){addUser();return true}if(b==='y'){const f=TC2.topLayer().focus;if(f&&f.dataset.u)userMenu(f.dataset.u);return true}}});
  $$('[data-u]',el).forEach(b=>b.addEventListener('click',()=>login(b.dataset.u)));
  $('[data-add]',el).addEventListener('click',addUser);
  $('[data-import]',el).addEventListener('click',importUser);$$('[data-full]',el).forEach(b=>b.addEventListener('click',toggleFull));
  TC2.hints([['a','決定'],['x','ユーザーを追加'],['y','ユーザーの操作']]);devs();
};
function devs(){const d=$('#devs');if(!d)return;const pad=Object.keys(TC2.pads).length>0;
  d.innerHTML=`<span class="${pad?'on':''}">${I('pad')}${pad?'コントローラー 接続中':'コントローラー'}</span><span class="${TC2.dev==='touch'?'on':''}">${I('touch')}タッチ</span><span class="${TC2.dev==='kb'?'on':''}">${I('kb')}キーボード</span>`}
document.addEventListener('tc2:dev',devs);
function login(id){const u=TC2.getUser(id);if(!u)return;
  u.settings=Object.assign(TC2.defSettings(),u.settings);u.settings.audio=Object.assign(TC2.defAudio(),u.settings.audio||{});if(u.settings.sfx===false){u.settings.audio.mute=true;delete u.settings.sfx}u.settings.sync=Object.assign(TC2.defSettings().sync,u.settings.sync||{});
  TC2.user=u;TC2.setLast(id);TC2.devAudio=null;TC2.applySettings();TC2.sfx('start');
  if(u.link)TC2.cloudInit().then(c=>c&&c.resume(u)).catch(()=>{});
  home();TC2.dailyBonus();}
TC2.dailyBonus=function(){const u=TC2.user;if(!u)return;const d=new Date(),today=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(u.daily===today)return;
  const y=new Date(Date.now()-864e5),yd=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();u.streak=u.daily===yd?(u.streak||1)+1:1;u.daily=today;
  const n=300+Math.min(6,u.streak-1)*100;setTimeout(()=>TC2.addCoins(n,`ログインボーナス（${u.streak}日目）`,true),900)};
TC2.buy=function(g){const u=TC2.user;if(TC2.owned(g))return true;const pr=TC2.priceOf?TC2.priceOf(g):g.price;if(u.coins<pr){TC2.sfx('err');TC2.toast(`${I('coin')} コインが ${TC2.fmt(pr-u.coins)} 足りません。ゲームで遊ぶと増えます`);return false}
  u.coins-=pr;u.owned[g.id]=Date.now();TC2.touch();TC2.sfx('coin');document.dispatchEvent(new CustomEvent('tc2:coins'));TC2.toast(`${I('check')} ${esc(g.t)} をライブラリに追加しました`);return true};
TC2.login=login;
async function userMenu(id){const u=TC2.getUser(id);if(!u)return;
  const v=await TC2.choose(esc(u.name),'このユーザーをどうしますか？',[{label:'遊ぶ',icon:'play',value:'play'},{label:'ユーザーを削除',icon:'trash',sub:'このデバイスから消します',value:'del'}],{cols:2,width:'44rem'});
  if(v==='play')login(id);
  if(v==='del'){if(await TC2.confirm('ユーザーを削除しますか？',`${esc(u.name)} のこのデバイスのデータが消えます。${u.link?'たいアカウントに同期したデータは残ります。':''}`,'削除する','やめる')){TC2.deleteUser(id);TC2.userSelect()}}}
function userForm(title,u,onDone){
  let av=u?u.avatar:Math.floor(Math.random()*AVATARS.length);
  const m=TC2.modal(`<h2>${title}</h2><div class="field"><label>なまえ（12文字まで）</label><input class="nv" data-osk="hira" maxlength="12" value="${esc(u?u.name:'')}" placeholder="なまえ"></div>
    <div class="field"><label>アイコン</label><div class="avGrid">${AVATARS.map((a,i)=>`<button class="nv ${i===av?'sel':''}" data-av="${i}" title="${a[2]}">${AVA(i,'100%')}</button>`).join('')}</div></div>
    <div class="msg" data-msg></div><div class="btns"><button class="nv btnP" data-ok>${I('check')}${u?'保存する':'つくる'}</button></div>`,{style:'width:min(52rem,94vw)'});
  const inp=$('input',m.box);
  $$('[data-av]',m.box).forEach(b=>b.addEventListener('click',()=>{av=+b.dataset.av;$$('[data-av]',m.box).forEach(x=>x.classList.toggle('sel',x===b))}));
  $('[data-ok]',m.box).addEventListener('click',()=>{const n=inp.value.trim();if(!n){$('[data-msg]',m.box).textContent='なまえを入れてね';TC2.sfx('err');return}m.close();onDone(n,av)});
  setTimeout(()=>{if(TC2.dev!=='pad')inp.focus()},50);
}
function addUser(){userForm('ユーザーをつくる',null,(n,av)=>{const u=TC2.newUser(n,av);TC2.saveUser(u,true);TC2.toast(`${I('useradd')} ${esc(n)} をつくりました`);login(u.id)})}
async function importUser(){
  const c=await TC2.cloudInit();if(!c){TC2.toast(`${I('info')} オンラインに接続できません`);return}
  TC2.signInDialog('たいアカウントから読み込む','サインインすると、そのアカウントに保存されたTC2のデータでユーザーを作ります。',async()=>{
    const au=c.current();const data=await c.pull(au.uid);
    const exist=TC2.users().find(x=>x.link&&x.link.uid===au.uid);
    if(exist){TC2.toast(`${I('link')} すでにこのデバイスにいます`);login(exist.id);return}
    let u;if(data){u=Object.assign(TC2.newUser(data.name||au.displayName||'ユーザー',data.avatar||0),data);u.id=TC2.uid()}
    else u=TC2.newUser(au.displayName||(au.email||'ユーザー').split('@')[0].slice(0,12),Math.floor(Math.random()*AVATARS.length));
    u.link={uid:au.uid,email:au.email,name:au.displayName||''};TC2.saveUser(u,true);
    TC2.toast(`${I('cloud')} ${data?'データを読み込みました':'新しいユーザーとして連携しました'}`);login(u.id);c.push(u);
  });
}

/* ================= HOME ================= */
let homeFocus=null;
function home(){
  const u=TC2.user;TC2.applySettings();
  const owned=CAT.filter(TC2.owned);
  const rec=(u.recent||[]).map(TC2.byId).filter(g=>g&&TC2.owned(g));
  const rest=owned.filter(g=>!rec.includes(g));
  const row=(TC2.groupSeries?TC2.groupSeries([...rec,...rest]):[...rec,...rest]).slice(0,12);
  const el=show('home',`${topbar('home')}
   <div class="row1 hscroll" id="row1">
     <div class="tw" data-sys="shop"><button class="nv tile sysTile lift" style="background:linear-gradient(145deg,#f3a54a,#e57818);color:#fff">${I('bag')}</button><div class="nm">ショップ</div></div>
     ${row.map(g=>`<div class="tw" data-g="${g.id}"><button class="nv tile" ${g.id===(homeFocus||row[0]&&row[0].id)?'data-first':''}>${g.art}</button><div class="nm">${esc(g.t)}</div></div>`).join('')}
     <div class="tw" data-sys="library"><button class="nv tile sysTile glass" style="color:var(--tx)">${I('grid')}</button><div class="nm">ライブラリ（${owned.length}）</div></div>
     ${(TC2.sysTiles?TC2.sysTiles():[]).map(a=>`<div class="tw" data-sys="${a.id}"><button class="nv tile sysTile" style="background:${a.bg};color:#fff;position:relative">${I(a.icon)}${a.dot&&a.dot()?'<span class="dotN" style="position:absolute;top:.6rem;right:.6rem"></span>':''}</button><div class="nm">${a.name}</div></div>`).join('')}
   </div>
   <div class="hero" id="hero"></div>
   <div class="cards" id="cards"></div>`,{
    onBack:()=>{},
    onFocus:el=>{const tw=el.closest('.tw');if(tw&&tw.id!=='resumeTw'){$$('.tw',app).forEach(t=>t.classList.toggle('cur',t===tw));heroFor(tw)}},
    onBtn:(b)=>{if(b==='l'){tabCycle(-1);return true}if(b==='r'){tabCycle(1);return true}if(b==='start'){const f=TC2.topLayer().focus;const tw=f&&f.closest('.tw');if(tw&&tw.dataset.g)TC2.detail(TC2.byId(tw.dataset.g));return true}
      if(b==='y'){const tw=$('.tw.cur',app);if(tw&&tw.dataset.g)toggleFav(tw.dataset.g);return true}}
  });
  wireTop(el);
  $$('.tw',el).forEach(tw=>{const t=$('.tile',tw);t.addEventListener('click',()=>{
    if(!tw.classList.contains('cur')){TC2.focus(t);return}
    if(tw.dataset.sys)go(tw.dataset.sys);else TC2.launch(tw.dataset.g)})});
  // initial
  const first=$('.nv[data-first]',el)||$('.tw .tile',el);
  setTimeout(()=>TC2.focus(first,true),0);
  cards();
  TC2.hints([['a','決定'],['y','お気に入り'],['start','くわしく'],['l','タブ'],['home','コントロールセンター']]);
}
function heroFor(tw){const h=$('#hero');if(!h)return;
  if(tw.dataset.sys==='shop'){TC2.setBg(TC2.byId('shooter').art);h.innerHTML=`<h1>ショップ</h1><div class="sub">SHOP</div><div class="desc">コインを使ってゲームを増やせます。コインはゲームで勝ったりクリアしたりすると手に入ります。</div>
    <div class="btns"><button class="nv btnP" data-hgo="shop">${I('bag')}ショップを開く</button></div>`;wireHero();return}
  if(TC2.sysApps&&TC2.sysApps[tw.dataset.sys]){const a=TC2.sysApps[tw.dataset.sys];TC2.setBg(TC2_ART.welcome);h.innerHTML=`<h1>${a.name}</h1><div class="sub">${a.en}</div><div class="desc">${a.desc}</div><div class="btns"><button class="nv btnP" data-hgo="${a.id}">${I(a.icon)}${a.name}を開く</button></div>`;wireHero();return}
  if(tw.dataset.sys==='library'){h.innerHTML=`<h1>ライブラリ</h1><div class="sub">LIBRARY</div><div class="desc">持っているゲームの一覧です。オンライン対戦、NPC対戦、ひとり用などで絞り込めます。</div>
    <div class="btns"><button class="nv btnP" data-hgo="library">${I('grid')}ライブラリを開く</button></div>`;wireHero();return}
  const g=TC2.byId(tw.dataset.g);homeFocus=g.id;TC2.setBg(g.art);const s=TC2.user.stats[g.id];const fav=TC2.user.fav[g.id];
  h.innerHTML=`<h1>${esc(g.t)}</h1><div class="sub">${GEN[g.g][0]}　${g.pl}</div>
   <div class="pills">${modeTags(g)}${s&&s.best!=null?`<span class="pill glass">${I('crown')}ベスト ${esc(s.best)}</span>`:''}${s&&s.wins?`<span class="pill glass">${I('trophy')}${s.wins}勝</span>`:''}</div>
   <div class="desc">${esc(g.d)}</div>
   <div class="btns"><button class="nv btnP" data-play>${I('play')}プレイ</button><button class="nv btnR glass ${fav?'on':''}" data-fav>${I(fav?'heartF':'heart')}</button><button class="nv btnR glass" data-info>${I('info')}</button></div>`;
  $('[data-play]',h).addEventListener('click',()=>TC2.launch(g.id));
  $('[data-fav]',h).addEventListener('click',()=>toggleFav(g.id));
  $('[data-info]',h).addEventListener('click',()=>TC2.detail(g));
}
function wireHero(){$$('[data-hgo]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.hgo)))}
function toggleFav(id){const u=TC2.user;if(u.fav[id])delete u.fav[id];else u.fav[id]=Date.now();TC2.touch();TC2.sfx('pop');
  TC2.toast(`${I(u.fav[id]?'heartF':'heart')} ${u.fav[id]?'お気に入りに追加':'お気に入りから外しました'}`,1500);
  const b=$('[data-fav]');if(b){b.classList.toggle('on',!!u.fav[id]);b.innerHTML=I(u.fav[id]?'heartF':'heart')}}
function cards(){const u=TC2.user;const c=$('#cards');if(!c)return;
  const last=(u.recent||[]).map(TC2.byId).find(Boolean);const ls=last&&u.stats[last.id];
  let lastT=null,lastN='';for(const gid in u.trophies)for(const k in u.trophies[gid]){const t=u.trophies[gid][k];if(!lastT||t.t>lastT){lastT=t.t;lastN=t.n}}
  const own=CAT.filter(TC2.owned).length;
  c.innerHTML=[
   [last?'play':'star','つづきから',last?last.t:'まだ遊んでいません',last?`${ago(ls&&ls.last)}　${ls?ls.plays:0}回プレイ`:'好きなゲームを選ぼう',last?()=>TC2.launch(last.id):null],
   ['trophy','トロフィー',`${TC2.trophyCount()} 個`,lastN?`最近: ${lastN}`:'ゲームで条件を達成すると手に入ります',null],
   ['coin','コイン',`${TC2.fmt(u.coins)} コイン`,`ゲーム ${own} / ${CAT.length} 本を持っています`,()=>go('shop')],
   [u.link?'cloud':'link','たいアカウント',u.link?'連携中':'未連携',u.link?(TC2.syncState||'同期の準備中'):'連携すると別のデバイスでも続きから',()=>settings('account')],
  ].map(([ic,k,v,d,fn],i)=>`<button class="nv card glass" data-c="${i}"><span class="ci">${I(ic)}</span><span style="min-width:0;text-align:left"><span class="k">${k}</span><div class="v">${esc(v)}</div><div class="d">${esc(d)}</div></span></button>`).join('');
  const fns=[last?()=>TC2.launch(last.id):null,()=>trophyList(),()=>go('shop'),()=>settings('account')];
  $$('[data-c]',c).forEach(b=>b.addEventListener('click',()=>{const f=fns[+b.dataset.c];f&&f()}));
}
TC2.homeCards=cards;
function trophyList(){const u=TC2.user;const items=[];for(const gid in u.trophies)for(const k in u.trophies[gid])items.push([TC2.byId(gid),u.trophies[gid][k]]);
  items.sort((a,b)=>b[1].t-a[1].t);
  TC2.modal(`<h2>トロフィー（${items.length}）</h2><div class="scroll" style="max-height:60vh;margin-top:1rem">${items.length?items.map(([g,t])=>`<div class="srow nv">${I('trophy','1.6rem','color:var(--ac)')}<span class="st"><b>${esc(t.n)}</b><small>${esc(g?g.t:'')}　${new Date(t.t).toLocaleDateString('ja-JP')}</small></span></div>`).join(''):'<div class="empty">まだありません。ゲームで勝ったりクリアすると手に入ります。</div>'}</div>`);
}

/* ================= LIBRARY ================= */
const FILT=[['all','すべて','grid',g=>true],['online','オンライン','globe',g=>g.m.includes('online')],['npc','NPCと対戦','bot',g=>g.m.includes('npc')],['local','ふたりで','users',g=>g.m.includes('local')],
  ['solo','ひとりで','solo',g=>g.m.includes('solo')||g.m.includes('npc')],['board','テーブル','board',g=>g.g==='board'],['card','カード','cards',g=>g.g==='card'],['puzzle','パズル','puzzle',g=>g.g==='puzzle'],['action','アクション','bolt',g=>g.g==='action'],['fav','お気に入り','heart',g=>!!TC2.user.fav[g.id]]];
let libF='all';
function library(){
  const owned=CAT.filter(TC2.owned);const f=FILT.find(x=>x[0]===libF);const list=TC2.groupSeries?TC2.groupSeries(owned.filter(f[3])):owned.filter(f[3]);
  const rec=TC2.user.recent||[];list.sort((a,b)=>{const ia=rec.indexOf(a.id),ib=rec.indexOf(b.id);return (ia<0?999:ia)-(ib<0?999:ib)});
  const el=show('library',`${topbar('library')}
   <div class="pageHead hscroll">${FILT.map(([k,t,ic,fn])=>`<button class="nv chip glass ${k===libF?'on':''}" data-f="${k}">${I(ic)}${t}<span class="n">${owned.filter(fn).length}</span></button>`).join('')}</div>
   <div class="grid scroll"><div class="gridIn">${list.map((g,i)=>`<div class="gi"><button class="nv tile lift" data-g="${g.id}" ${i===0?'data-first':''}>${g.art}${tileTag(g)}</button><div class="t">${esc(g.t)}</div><div class="s">${GEN[g.g][0]}・${g.pl}</div></div>`).join('')}</div>
   ${list.length?'':`<div class="empty">${libF==='fav'?'ホームやライブラリで ハート を押すとここに出ます':'このジャンルのゲームはまだ持っていません。ショップで探してみよう'}</div>`}</div>`,{
    onBack:()=>home(),onBtn:(b)=>{if(b==='l'||b==='r'){const i=FILT.findIndex(x=>x[0]===libF);libF=FILT[(i+(b==='r'?1:-1)+FILT.length)%FILT.length][0];library();TC2.sfx('move');return true}
      if(b==='y'){const f=TC2.topLayer().focus;if(f&&f.dataset.g){toggleFav(f.dataset.g)}return true}if(b==='start'){const f=TC2.topLayer().focus;if(f&&f.dataset.g)TC2.detail(TC2.byId(f.dataset.g));return true}}});
  wireTop(el);
  $$('[data-f]',el).forEach(b=>b.addEventListener('click',()=>{libF=b.dataset.f;library()}));
  $$('[data-g]',el).forEach(b=>b.addEventListener('click',()=>TC2.launch(b.dataset.g)));
  const fg=list[0];TC2.setBg(fg?fg.art:CAT[0].art);
  if(list.length)setTimeout(()=>TC2.focus($('[data-g]',el),true),0);else setTimeout(()=>TC2.focus($(`[data-f="${libF}"]`,el),true),0);
  TC2.hints([['a','プレイ'],['y','お気に入り'],['start','くわしく'],['l','絞り込み切替'],['b','ホーム']]);
}

/* ================= SHOP ================= */
let shopCat='all',shopHi=0,shopTimer=null;
function shop(){
  const feat=CAT.filter(g=>g.price>0);
  const list0=CAT.filter(g=>shopCat==='all'||(shopCat==='sale'?TC2.onSale(g):shopCat==='free'?g.inst:g.g===shopCat));const list=(shopCat==='sale'?list0:TC2.groupSeries(list0)).sort((a,b)=>(TC2.owned(a)-TC2.owned(b))||(b.price-a.price));
  const el=show('shop',`${topbar('shop')}
   <div class="grid scroll" style="top:6.4rem"><div id="sh" class="shopHero nv" data-first></div>
   <div class="cats">${[['all','すべて','grid'],['sale','今日のセール','gift'],['free','無料ゲーム','dl'],...Object.entries(GEN).map(([k,v])=>[k,v[0],v[1]])].map(([k,t,ic])=>`<button class="nv cat glass ${k===shopCat?'on':''}" data-c="${k}">${I(ic)}${t}</button>`).join('')}</div>
   <div class="secT">${I('bag')}${shopCat==='all'?'すべてのゲーム':shopCat==='sale'?'今日のセール（半額・毎日かわります）':shopCat==='free'?'無料ゲーム（入手するとライブラリに入ります）':GEN[shopCat][0]}<small>${list.length} タイトル</small></div>
   <div class="gridIn">${list.map(g=>`<div class="gi"><button class="nv tile lift" data-g="${g.id}">${g.art}${tileTag(g)}${TC2.owned(g)?`<span class="price">${I('check')}入手済み</span>`:`<span class="price">${g.price===0?'無料':I('coin')+(TC2.onSale(g)?`<s style="opacity:.6;margin-right:.3rem">${TC2.fmt(g.price)}</s><b style="color:#e2493f">${TC2.fmt(TC2.priceOf(g))}</b>`:TC2.fmt(g.price))}</span>`}</button><div class="t">${esc(g.t)}</div><div class="s">${GEN[g.g][0]}・${g.pl}</div></div>`).join('')}</div></div>`,{
    onBack:()=>home(),onBtn:(b)=>{if(b==='l'||b==='r'){shopHi=(shopHi+(b==='r'?1:-1)+feat.length)%feat.length;hero();return true}}});
  wireTop(el);
  function hero(){const g=feat[shopHi%feat.length];const h=$('#sh');if(!h)return;TC2.setBg(g.art);
    h.innerHTML=`<div class="bl">${g.art}</div><div class="ha">${g.art}</div><div class="in"><div class="kick">${TC2.owned(g)?'入手済み':'おすすめ'}</div><h2>${esc(g.t)}</h2><p>${esc(g.d)}</p>
     <div class="btns"><span class="btnP">${TC2.owned(g)?I('play')+'プレイ':I('coin')+TC2.fmt(TC2.priceOf(g))+' で入手'+(TC2.onSale(g)?'（セール中）':'')}</span></div></div>
     <div class="dots">${feat.map((x,i)=>`<i class="${i===shopHi%feat.length?'on':''}"></i>`).join('')}</div>`;
    h.onclick=()=>TC2.detail(g)}
  hero();clearInterval(shopTimer);shopTimer=setInterval(()=>{if(TC2.screen!=='shop'||TC2.topLayer()!==screenLayer){if(TC2.screen!=='shop')clearInterval(shopTimer);return}shopHi++;hero()},7000);
  $$('[data-c]',el).forEach(b=>b.addEventListener('click',()=>{shopCat=b.dataset.c;shop()}));
  $$('[data-g]',el).forEach(b=>b.addEventListener('click',()=>TC2.detail(TC2.byId(b.dataset.g))));
  TC2.hints([['a','くわしく'],['l','おすすめ切替'],['b','ホーム']]);
}

/* ================= DETAIL ================= */
TC2.detail=function(g){if(!g)return;const u=TC2.user;const own=TC2.owned(g);const s=u.stats[g.id];const tr=u.trophies[g.id]||{};
  const m=TC2.modal(`<div class="detailWrap"><div class="tile" style="flex:none">${g.art}</div><div style="flex:1;min-width:0">
    <h2>${esc(g.t)}</h2><div class="lead">${GEN[g.g][0]}　${g.pl}</div><div class="pills">${modeTags(g)}</div>
    <div class="desc" style="font-size:1.05rem">${esc(g.d)}</div>
    <div class="pills">${s?`<span class="pill glass">${I('play')}${s.plays}回</span><span class="pill glass">${I('trophy')}${s.wins}勝</span>${s.best!=null?`<span class="pill glass">${I('crown')}ベスト ${esc(s.best)}</span>`:''}`:''}<span class="pill glass">${I('star')}トロフィー ${Object.keys(tr).length}</span></div>
    <div class="btns">${own?`<button class="nv btnP" data-first data-play>${I('play')}プレイ</button>`:`<button class="nv btnP" data-first data-buy>${g.price===0?I('dl')+'無料で入手（インストール）':I('coin')+TC2.fmt(TC2.priceOf(g))+' コインで入手'}${TC2.onSale(g)?`（セール 半額・もとは ${TC2.fmt(g.price)}）`:''}</button><button class="nv btnS glass" data-trial>${I('play')}体験版（10秒）</button><span style="color:var(--tx2)">所持 ${TC2.fmt(u.coins)}</span>`}</div>
   </div></div>`,{style:'width:min(66rem,94vw)'});
  const p=$('[data-play]',m.box);if(p)p.addEventListener('click',()=>{m.close();TC2.launch(g.id)});
  const b=$('[data-buy]',m.box);if(b)b.addEventListener('click',()=>{if(!TC2.buy(g))return;m.close();TC2.refresh();setTimeout(()=>TC2.detail(g),50)});
  const tb=$('[data-trial]',m.box);if(tb)tb.addEventListener('click',()=>{m.close();TC2.launch(g.id,{trial:true})});
};

/* ================= LAUNCH ================= */
TC2.launch=async function(id,lo={}){const g=TC2.byId(id);if(!g)return;
  const trial=!!lo.trial&&!TC2.owned(g);
  if(!TC2.owned(g)&&!trial){TC2.detail(g);return}
  let opts={mode:'solo',trial};
  const ms=trial?g.m.filter(x=>x!=='online'):g.m;if(!ms.length)ms.push('npc');
  {
    const o=[];
    if(ms.includes('solo'))o.push({label:'ひとりで遊ぶ',icon:'solo',value:'solo'});
    if(ms.includes('solo')&&!trial)o.push({label:'こうたいで対戦',icon:'users',sub:'1Pと2Pが順番に遊んで、記録で勝負',value:'turns'});
    if(ms.includes('npc'))o.push({label:'NPCと対戦',icon:'bot',sub:'強さを選べます',value:'npc'});
    if(ms.includes('local'))o.push({label:'ふたりで対戦',icon:'users',sub:'この端末で交代 / コントローラー2台',value:'local'});
    if(ms.includes('online'))o.push({label:'オンライン対戦',icon:'globe',sub:'クイックマッチ・ルーム',value:'online'});
    const v=await TC2.choose(esc(g.t),'遊び方を選んでください',o);if(!v)return;opts.mode=v;
    if(v==='npc'){const lv=await TC2.choose('NPCの強さ','',[{label:'よわい',icon:'bot',sub:'はじめての人に',value:1},{label:'ふつう',icon:'bot',sub:'ちょうどいい相手',value:2},{label:'つよい',icon:'bot',sub:'本気で読んできます',value:3}],{cols:3,first:1});if(!lv)return;opts.level=lv}
    if(v==='online'){const r=await TC2.onlineLobby(g);if(!r)return;opts.online=r}
  }
  TC2.runGame(g,opts);
};
TC2.played=function(gid){const u=TC2.user;u.recent=[gid,...(u.recent||[]).filter(x=>x!==gid)].slice(0,20);TC2.stat(gid,s=>{s.plays++;s.last=Date.now()})};

/* ================= SETTINGS ================= */
let curSet='user';let slide=()=>{};
const SN=[['user','ユーザー','user'],['account','たいアカウント連携','link'],['display','画面','screen'],['sound','サウンド','vol'],['control','操作','pad'],['data','セーブデータ','save'],['access','見やすさ','screen'],['game','ゲーム','pad'],['notice','お知らせ','bell'],['clock','時計と日付','clock'],['home','ホーム','home'],['privacy','プライバシー','shield'],['update','ソフトウェアアップデート','dl'],['system','システム','chip']];
function settings(sec){curSet=sec||curSet;const u=TC2.user;
  const el=show('settings',`${topbar('')}<div class="setWrap"><div class="setNav">${SN.map(([k,t,ic])=>`<button class="nv sn ${k===curSet?'on':''}" data-sn="${k}" ${k===curSet?'data-first':''}>${I(ic)}${t}${k==='update'&&TC2.upd&&TC2.upd.available?'<span class="dotN"></span>':''}</button>`).join('')}</div>
    <div class="setBody glass scroll" id="sb"></div></div>`,{onBack:()=>home(),onDir:(d,el)=>{if(el&&el.dataset.sl&&(d==='left'||d==='right')){slide(el.dataset.sl,d==='right'?.1:-.1);return true}}});
  wireTop(el);
  $$('[data-sn]',el).forEach(b=>b.addEventListener('click',()=>{curSet=b.dataset.sn;settings()}));
  const sb=$('#sb');const row=(ic,t,sub,right,attr='')=>`<button class="nv srow" ${attr}><span class="si">${I(ic)}</span><span class="st"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><span class="sv">${right||''}</span></button>`;
  const tg=on=>`<span class="tg ${on?'on':''}"><i></i></span>`;const S=u.settings;
  if(curSet==='user'){sb.innerHTML=`<h2>ユーザー</h2><div class="acct glass">${AVA(u.avatar,'6rem')}<div><div style="font-size:1.6rem;font-weight:700">${esc(u.name)}</div><div style="color:var(--tx2);margin-top:.3rem">${u.link?'たいアカウント連携中':'このデバイスのみ'}・作成 ${new Date(u.created).toLocaleDateString('ja-JP')}</div></div></div>
    ${row('edit','なまえとアイコンを変える','','',`data-a="edit"`)}${row('swap','ユーザーを切り替える','','',`data-a="switch"`)}${row('trash','このユーザーを削除','このデバイスのデータを消します','',`data-a="del"`)}`;}
  if(curSet==='account'){
    if(!u.link){sb.innerHTML=`<h2>たいアカウント連携</h2><div class="lead" style="color:var(--tx2);line-height:1.8">連携すると、設定・セーブデータ・トロフィー・コインがクラウドに保存され、別のデバイスでも同じユーザーで続きから遊べます。連携しなくてもすべてのオフラインゲームは遊べます。</div>
      ${row('link','たいアカウントでサインインして連携','メールアドレスとパスワード、またはGoogle','',`data-a="link"`)}
      ${row('info','アカウントを持っていない','たいアカウントセンターで作れます','taiki-ikemenn.github.io/Tai-account-center','')}`}
    else{const sy=S.sync;sb.innerHTML=`<h2>たいアカウント連携</h2><div class="acct glass">${I('cloud','3rem','color:var(--ac)')}<div style="flex:1"><div style="font-size:1.3rem;font-weight:700">${esc(u.link.name||u.link.email)}</div><div style="color:var(--tx2)">${esc(u.link.email||'')}</div>
      <div class="stat ${TC2.cloudOK?'ok':TC2.cloudNeedLogin?'ng':''}"><i></i>${TC2.cloudOK?'同期中　'+esc(TC2.syncState||''):TC2.cloudNeedLogin?'もう一度サインインが必要です':'接続中…'}</div></div></div>
      ${TC2.cloudNeedLogin?row('link','サインインし直す','','',`data-a="relink"`):row('refresh','今すぐ同期','','',`data-a="sync"`)}
      ${TC2.cloud&&TC2.cloud.isGoogleOnly&&TC2.cloud.isGoogleOnly()?row('lock','パスワードを設定','Googleのアカウントに、メールアドレスで入るためのパスワードをつけます（ホーム画面のTC2用）','',`data-a="setpw"`):''}
      ${[['settings','設定・オプション','gear'],['saves','セーブデータ','save'],['trophies','トロフィー','trophy'],['coins','コインと購入したゲーム','coin'],['stats','記録（プレイ回数・ベスト）','crown']].map(([k,t,ic])=>row(ic,t+'を同期','',tg(sy[k]),`data-sync="${k}"`)).join('')}
      ${row('door','連携を解除','このデバイスのデータは残ります','',`data-a="unlink"`)}`}}
  if(curSet==='display'){sb.innerHTML=`<h2>画面</h2>${row(S.theme==='dark'?'moon':'sun','テーマ','明るい / 暗い',S.theme==='dark'?'暗い':'明るい',`data-a="theme"`)}
    ${row('screen','表示の大きさ','テレビや小さい画面に合わせる',{1:'ふつう',0.9:'小さめ',1.12:'大きめ'}[S.scale||1]||'ふつう',`data-a="scale"`)}${row('full','全画面表示','ブラウザのバーを消します','',`data-a="full"`)}`}
  const A=S.audio;const pct=v=>Math.round(v*100);
  const sl=(ic,t,sub,k,ind)=>`<div class="nv srow" data-sl="${k}" tabindex="0" style="${ind?'padding-left:3.2rem':''}"><span class="si">${I(ic)}</span><span class="st"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><span class="slw"><span class="slb"><i style="width:${pct(A[k])}%"></i></span><b>${pct(A[k])}</b></span></div>`;
  if(curSet==='sound'){sb.innerHTML=`<h2>サウンド</h2>
    ${row(A.mute?'mute':'vol','ミュート（すべての音を消す）','コントロールセンターからも切り替えられます',tg(A.mute),`data-a="mute"`)}
    ${sl('vol','マスター音量','すべての音の大きさ','master')}
    <div class="secT" style="margin:1.4rem 0 .4rem;font-size:1.1rem">${I('music')}BGM</div>
    ${sl('music','BGM 全体','BGMはゲーム中だけ流れます','bgm')}${sl('pad','ゲーム中のBGM','ゲームごとに曲が変わります','bgmGame',1)}
    <div class="secT" style="margin:1.4rem 0 .4rem;font-size:1.1rem">${I('sliders')}効果音（SE）</div>
    ${sl('sliders','効果音 全体','','se')}${sl('touch','操作音','カーソル移動・決定・もどる','seUi',1)}${sl('bolt','ゲームの効果音','石を置く音、ジャンプ、爆発など','seGame',1)}${sl('trophy','通知音','トロフィー・コイン・お知らせ','seNotify',1)}${sl('star','起動のサウンドロゴ','','seLogo',1)}
    ${row('star','起動時にサウンドロゴを鳴らす','',tg(A.logoOn),`data-a="logoOn"`)}${row('play','サウンドロゴを聞いてみる','','',`data-a="logoTry"`)}
    <div style="margin-top:1rem;color:var(--tx3);font-size:.9rem">コントローラーとキーボードは、えらんだ行で 左右 を押すと音量が変わります。</div>`}
  if(curSet==='update'){const U=TC2.upd;const r=U.remote;
    sb.innerHTML=`<h2>ソフトウェアアップデート</h2><div class="acct glass">${I(U.available?'dl':'check','3rem',`color:${U.available?'var(--ac)':'var(--ok)'}`)}<div style="flex:1">
      <div style="font-size:1.35rem;font-weight:700">${U.available?`新しいバージョン ${esc(r.version)} があります`:U.err?'確認できませんでした':r?'最新のバージョンです':'確認しています…'}</div>
      <div style="color:var(--tx2);margin-top:.3rem">いまのバージョン ${TC2.ver}${r?`　／　公開中 ${esc(r.version)}（${esc(r.date||'')}）`:''}</div>
      <div style="color:var(--tx3);margin-top:.2rem;font-size:.9rem">${U.lastCheck?'最後に確認: '+new Date(U.lastCheck).toLocaleTimeString('ja-JP'):''}　自動確認は1分ごと</div></div></div>
     ${row('refresh','アップデートを確認','いますぐ新しいバージョンがないか調べます','',`data-a="updCheck"`)}
     ${row('dl','最新にアップデート（再読み込み）',U.available?`バージョン ${esc(r.version)} に更新します`:'最新のファイルを読み込み直します','',`data-a="updApply"`)}
     ${row('clock','自動でアップデートを確認','ずっと新しいバージョンを見張ります',tg(S.autoUpd!==false),`data-a="autoUpd"`)}
     <div class="secT" style="margin:1.6rem 0 .6rem;font-size:1.15rem">${I('edit')}アップデートログ</div>
     ${(U.log||[]).map(e=>`<div class="nv srow" style="align-items:flex-start"><span class="si">${I(TC2.verCmp(e.v,TC2.ver)>0?'dl':'check')}</span><span class="st"><b>バージョン ${esc(e.v)}　<span style="color:var(--tx3);font-weight:400;font-size:.9rem">${esc(e.date||'')}</span></b><small style="line-height:1.8;font-size:.95rem;color:var(--tx2)">${(e.items||[]).map(x=>'・'+esc(x)).join('<br>')}</small></span></div>`).join('')||'<div class="empty">ログを読み込んでいます</div>'}`}
  if(curSet==='control'){sb.innerHTML=`<h2>操作</h2>${row('pad','ボタンの表示','A/B 式 か ○× 式',{auto:'自動',switch:'Switch',xbox:'Xbox',ps:'○ × △ □'}[S.glyph],`data-a="glyph"`)}
    ${row('swap','AとBを入れかえる','決定ともどるが逆になるときにONにします（Switchのコントローラーなど）',tg(!!S.swapAB),`data-a="swapAB"`)}
    ${row('touch','画面のタッチ操作パッド','アクションゲームで表示',{auto:'自動',on:'いつも表示',off:'表示しない'}[S.tpad],`data-a="tpad"`)}
    <div style="margin-top:1.4rem;line-height:2;color:var(--tx2);font-size:1rem"><b style="color:var(--tx)">コントローラー</b>　十字キー/スティック: 移動　${TC2.glyph('a')} 決定　${TC2.glyph('b')} もどる　${TC2.glyph('l')}${TC2.glyph('r')} タブ切替　−（SELECT）: コントロールセンター　L+R同時: スクリーンショット（ゲーム中）<br>
    <b style="color:var(--tx)">キーボード</b>　矢印 / WASD: 移動　Enter・Space・Z: 決定　Esc・X: もどる　C / V: X / Y ボタン　Q / E: L / R　H: コントロールセンター　P: ポーズ<br>
    <b style="color:var(--tx)">タッチ</b>　タップで選択、選ばれたものをもう一度タップで決定。右上のアイコンからコントロールセンター</div>`}
  if(curSet==='data'){const ids=Object.keys(u.stats);sb.innerHTML=`<h2>セーブデータ</h2>${ids.length?ids.map(id=>{const g=TC2.byId(id),s=u.stats[id];return g?row('save',esc(g.t),`${s.plays}回プレイ・${s.wins}勝${s.best!=null?'・ベスト '+esc(s.best):''}・${ago(s.last)}`,I('trash'),`data-del="${id}"`):''}).join(''):'<div class="empty">まだ記録がありません</div>'}`}
  if(TC2.OPTS&&TC2.OPTS[curSet]){const [tt,L]=TC2.OPTS[curSet];const x2=S.x2||{};sb.innerHTML=`<h2>${tt}</h2>`+L.map(([k,t,sub,ch])=>row('sliders',t,sub,ch[x2[k]||0],`data-a="o:${k}"`)).join('')}
  if(curSet==='system'){sb.innerHTML=`<h2>システム</h2>${row('chip','TC2 バージョン','',TC2.ver)}${row('grid','ゲーム数','',`${CAT.length} 本（オンライン ${CAT.filter(g=>g.m.includes('online')).length}）`)}
    ${row('signal','オンライン',TC2.cloudOK?'接続しています':'未接続',TC2.cloudOK?'OK':'—')}${row('tablet','このデバイスのユーザー','',TC2.users().length+' 人')}`}
  $$('[data-a]',sb).forEach(b=>b.addEventListener('click',()=>act(b.dataset.a)));
  $$('[data-sync]',sb).forEach(b=>b.addEventListener('click',()=>{S.sync[b.dataset.sync]=!S.sync[b.dataset.sync];TC2.touch();rerender()}));
  $$('[data-del]',sb).forEach(b=>b.addEventListener('click',async()=>{const g=TC2.byId(b.dataset.del);if(await TC2.confirm('記録を消しますか？',`${esc(g.t)} のセーブデータと記録を消します`,'消す','やめる')){delete u.stats[g.id];delete u.saves[g.id];TC2.touch();rerender()}}));
  $$('[data-sl]',sb).forEach(r=>{const bar=$('.slb',r);bar.addEventListener('pointerdown',e=>{const b=bar.getBoundingClientRect();const v=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));setSl(r.dataset.sl,Math.round(v*20)/20)})});
  function setSl(k,v){A[k]=Math.max(0,Math.min(1,Math.round(v*100)/100));TC2.touch();TC2.audioApply();const r=$(`[data-sl="${k}"]`,sb);if(r){$('.slb i',r).style.width=pct(A[k])+'%';$('.slw b',r).textContent=pct(A[k])}
    const demo={seUi:()=>TC2.sfx('ok'),seGame:()=>TC2.sfx('place'),seNotify:()=>TC2.sfx('coin'),seLogo:()=>TC2.tone(1047,.3,'sine',.2,0,0,'seLogo'),se:()=>TC2.sfx('place'),master:()=>TC2.sfx('ok')}[k];if(demo)demo()}
  slide=(k,d)=>setSl(k,(A[k]||0)+d);
  if(curSet==='update'&&!TC2.upd.remote)TC2.upd.check().then(()=>{if(TC2.screen==='settings'&&curSet==='update')rerender()});
  function rerender(){const f=TC2.topLayer().focus;const k=f&&(f.dataset.a||f.dataset.sync||f.dataset.del||f.dataset.sl);settings();const n=k&&$(`[data-a="${k}"],[data-sync="${k}"],[data-sl="${k}"]`,app);if(n)TC2.focus(n,true)}
  async function act(a){
    if(a==='edit')userForm('なまえとアイコン',u,(n,av)=>{u.name=n;u.avatar=av;TC2.touch();rerender()});
    if(a==='switch')TC2.userSelect();
    if(a==='del'){if(await TC2.confirm('このユーザーを削除しますか？','このデバイスのデータが消えます','削除する','やめる')){TC2.deleteUser(u.id);TC2.userSelect()}}
    if(a&&a.startsWith('o:')){const k=a.slice(2);const L=Object.values(TC2.OPTS).flatMap(x=>x[1]);const it=L.find(x=>x[0]===k);S.x2=S.x2||{};S.x2[k]=((S.x2[k]||0)+1)%it[3].length;TC2.touch();TC2.applySettings();TC2.sfx('ok');rerender();return}
    if(a==='theme'){S.theme=S.theme==='dark'?'light':'dark';TC2.touch();TC2.applySettings();rerender()}
    if(a==='scale'){const o=[1,1.12,0.9];S.scale=o[(o.indexOf(S.scale||1)+1)%3];TC2.touch();TC2.applySettings();rerender()}
    if(a==='full')toggleFull();
    if(a==='mute'){A.mute=!A.mute;TC2.touch();TC2.audioApply();rerender()}
    if(a==='logoOn'){A.logoOn=!A.logoOn;TC2.touch();TC2.audioApply();rerender()}
    if(a==='logoTry'){TC2.playLogo()}
    if(a==='updCheck'){await TC2.upd.check(true);rerender()}
    if(a==='updApply'){TC2.upd.apply()}
    if(a==='autoUpd'){S.autoUpd=S.autoUpd===false;TC2.touch();rerender()}
    if(a==='glyph'){const o=['auto','switch','xbox','ps'];S.glyph=o[(o.indexOf(S.glyph)+1)%3];TC2.touch();rerender()}
    if(a==='swapAB'){S.swapAB=!S.swapAB;TC2.touch();rerender()}
    if(a==='tpad'){const o=['auto','on','off'];S.tpad=o[(o.indexOf(S.tpad)+1)%3];TC2.touch();rerender()}
    if(a==='link'||a==='relink')TC2.linkFlow();
    if(a==='setpw')TC2.setPasswordFlow();
    if(a==='sync'){const c=await TC2.cloudInit();if(c){await c.syncNow(u);rerender()}}
    if(a==='unlink'){if(await TC2.confirm('連携を解除しますか？','このデバイスのデータはそのまま残ります。クラウドのデータも消えません。','解除する','やめる')){const c=await TC2.cloudInit();u.link=null;TC2.touch();c&&c.signOut();TC2.cloudOK=false;rerender()}}
  }
  TC2.hints([['a','決定'],['b','ホーム']]);
}
TC2.settings=settings;
function toggleFull(){const d=document,el=d.documentElement;const on=d.fullscreenElement||d.webkitFullscreenElement;
  if(on){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return}
  const req=el.requestFullscreen||el.webkitRequestFullscreen;
  if(req&&(d.fullscreenEnabled||d.webkitFullscreenEnabled)){try{const r=req.call(el);r&&r.catch&&r.catch(()=>fsHelp())}catch(e){fsHelp()}}else fsHelp()}
function fsHelp(){if(navigator.standalone){TC2.toast(`${I('full')} すでに全画面で動いています`);return}
  TC2.modal(`<h2>${I('full','1.6rem')} 全画面で使うには</h2><div class="lead" style="line-height:2">このブラウザはボタンでの全画面に対応していません。<br>Safari の <b>共有ボタン</b> から <b>「ホーム画面に追加」</b> を選ぶと、ホーム画面の TC2 アイコンから全画面で起動できます。</div>`,{style:'width:min(44rem,92vw)'})}
TC2.toggleFull=toggleFull;

/* ================= CONTROL CENTER ================= */
TC2.controlCenter=function(){
  if(!TC2.user){return}
  if(document.querySelector('.ccBack'))return;
  const u=TC2.user,S=u.settings;const inGame=!!TC2.curGame;
  const back=document.createElement('div');back.className='ccBack';
  back.innerHTML=`<div class="ccTop"><div class="glass2">${AVA(u.avatar,'4.4rem')}<div style="flex:1"><div style="font-size:1.4rem;font-weight:700">${esc(u.name)}</div><div style="color:var(--tx2);margin-top:.2rem">${I('coin','1.1rem','color:var(--ac)')} ${TC2.fmt(u.coins)}　${I('trophy','1.1rem','color:var(--ac)')} ${TC2.trophyCount()}　${u.link?I('cloud','1.1rem','color:var(--ok)')+' 同期'+(TC2.cloudOK?'中':'待ち'):''}</div></div></div>
   ${inGame?`<div class="glass2"><div class="tile" style="width:5rem;height:5rem;border-radius:1rem">${TC2.curGame.g.art}</div><div style="flex:1"><div style="color:var(--tx2);font-size:.9rem">プレイ中</div><div style="font-size:1.3rem;font-weight:700">${esc(TC2.curGame.g.t)}</div></div><button class="nv btnP" data-cc="resume" data-first>${I('play')}ゲームにもどる</button></div>`:''}</div>
   <div class="ccRow">${[['home','ホーム','home'],['swap','ユーザー切替','switch'],['cloud','同期','sync'],[S.theme==='dark'?'sun':'moon',S.theme==='dark'?'明るく':'暗く','theme'],[S.audio.mute?'mute':'vol',S.audio.mute?'ミュート中':'音 ON','sfx'],['camera','スクショ','shot'],['full','全画面','full'],['gear','設定','settings'],['music','ミュージック','music'],['clock','時計','bigclock'],['moon','スリープ','sleep'],['power',inGame?'ゲーム終了':'電源','power']]
     .map(([ic,t,k],i)=>`<button class="nv ccB" data-cc="${k}" ${!inGame&&i===0?'data-first':''}><span class="c glass">${I(ic)}</span>${t}</button>`).join('')}</div>`;
  document.body.appendChild(back);const saved=TC2.getHints();
  const close=()=>{TC2.popLayer(layer);back.remove();if(TC2.curGame)TC2.curGame.resumeHints&&TC2.curGame.resumeHints();else TC2.hints(saved)};
  const layer=TC2.pushLayer({root:back,onBack:close,onBtn:b=>{if(b==='home'||b==='select'){close();return true}}});
  TC2.hints([['a','決定'],['b','とじる']]);
  back.addEventListener('click',async e=>{const b=e.target.closest('[data-cc]');if(!b){if(e.target===back)close();return}const k=b.dataset.cc;
    if(k==='resume'){close();return}
    if(k==='home'){close();if(TC2.curGame){if(TC2.curGame.opts&&(TC2.curGame.opts.mode==='online'||TC2.curGame.opts.trial||TC2.curGame.opts.demo)){if(await TC2.confirm('ゲームを終了してホームに戻りますか？','','終了する','つづける'))TC2.curGame.quit()}else TC2.curGame.suspend()}else home();return}
    if(k==='switch'){close();if(TC2.curGame)TC2.curGame.quit(true);TC2.userSelect();return}
    if(k==='sync'){const c=u.link?await TC2.cloudInit():null;if(!u.link){close();settings('account');return}if(c)c.syncNow(u);return}
    if(k==='theme'){S.theme=S.theme==='dark'?'light':'dark';TC2.touch();TC2.applySettings();close();TC2.controlCenter();return}
    if(k==='sfx'){S.audio.mute=!S.audio.mute;TC2.touch();TC2.audioApply();close();TC2.controlCenter();return}
    if(k==='full'){toggleFull();return}
    if(k==='shot'){close();setTimeout(()=>TC2.screenshot(),250);return}
    if(k==='settings'){close();if(TC2.curGame)TC2.curGame.quit(true);settings();return}
    if(k==='power'){close();if(TC2.curGame){TC2.curGame.quit()}else TC2.powerMenu();return}
    if(k==='music'){close();TC2.go('music');return}
    if(k==='bigclock'){close();TC2.sysApps.bigclock.open();return}
    if(k==='sleep'){close();setTimeout(()=>TC2.sleep(),150);return}
  });
};

/* ================= BOOT ================= */
TC2.boot=function(){
  const lu=TC2.index.last&&TC2.getUser(TC2.index.last);
  if(lu&&lu.settings){TC2.devSwap=!!lu.settings.swapAB;TC2.devAudio=Object.assign(TC2.defAudio(),lu.settings.audio||{});if(lu.settings.theme==='dark')document.documentElement.dataset.theme='dark'}
  const el=document.createElement('div');el.id='boot';el.innerHTML='<canvas></canvas><div class="bp">ボタンを押すか、画面をタップしてスタート</div>';document.body.appendChild(el);
  const cv=el.querySelector('canvas'),c=cv.getContext('2d');let t0=null,done=false,start=performance.now();
  const dark=document.documentElement.dataset.theme==='dark';
  function fr(){if(done)return;const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio||1);if(cv.width!==w*d){cv.width=w*d;cv.height=h*d}c.setTransform(d,0,0,d,0,0);
    const t=t0==null?2.6+(performance.now()-start)/1000*0:(performance.now()-t0)/1000;TC2LOGO.draw(c,w,h,t0==null?2.6:t,{dark});
    if(t0==null){try{for(const gp of navigator.getGamepads?navigator.getGamepads():[]){if(gp&&gp.buttons.some(b=>b&&(b.pressed||b.value>.5))){go();break}}}catch(e){}}
    if(t0!=null&&t>TC2LOGO.DUR){finish();return}requestAnimationFrame(fr)}
  requestAnimationFrame(fr);
  const layer=TC2.pushLayer({root:el,nav:false,onBtn:()=>{go();return true}});
  const go=()=>{if(t0!=null)return;t0=performance.now();const bp=el.querySelector('.bp');if(bp)bp.remove();try{TC2.audioInit();TC2.playLogo()}catch(e){}};
  el.addEventListener('pointerdown',go);const kd=e=>{go()};addEventListener('keydown',kd,{once:false});const gc=()=>go();addEventListener('gamepadconnected',gc);setTimeout(()=>{if(t0==null&&!done)go()},12000);
  function finish(){done=true;removeEventListener('keydown',kd);removeEventListener('gamepadconnected',gc);TC2.popLayer(layer);el.style.opacity=0;setTimeout(()=>el.remove(),650);TC2.ensureFocus()}
};
window.addEventListener('load',()=>{
  TC2.userSelect();if(!/noboot/.test(location.search))TC2.boot();
  setTimeout(()=>{const l=$('#loader');if(l){l.style.opacity=0;setTimeout(()=>l.remove(),500)}},300);
});
})();
