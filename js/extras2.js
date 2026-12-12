/* TC2 extra software 2: Dress-up shop (きせかえ), Rankings, Friends, Coin gifts */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG;
const screen=(id,body,layer)=>{const el=TC2._show(id,`${TC2._topbar('')}${body}`,Object.assign({onBack:()=>TC2.go('home')},layer||{}));TC2._wireTop(el);return el};
const cloud=async()=>{const u=TC2.user;if(!u||!u.link)return null;const c=await TC2.cloudInit();if(!c)return null;await c.ready;return c.me()?c:null};
const needLink=(what)=>`<div class="card glass" style="height:auto;padding:2rem;max-width:56rem;flex-direction:column;align-items:flex-start;gap:.8rem"><b style="font-size:1.3rem">${I('link')} ${what}は、たいアカウントと連携すると使えます</b><span style="color:var(--tx2)">設定 › たいアカウント連携 から連携してください。連携ずみのときは、サインインし直すと使えるようになります。</span><button class="nv btnP" data-link data-first>${I('link')}連携の設定をひらく</button></div>`;
const wireLink=el=>{const b=$('[data-link]',el);if(b)b.addEventListener('click',()=>TC2.go('settings'))};

/* ================= きせかえ ================= */
const ACC=[['ac_orange','オレンジ','#e9821c',0],['ac_blue','ブルー','#2f6fd6',300],['ac_green','グリーン','#1f9d63',300],['ac_pink','ピンク','#d9467f',400],['ac_purple','パープル','#7a4fd0',400],['ac_teal','ティール','#13958c',500],['ac_red','レッド','#d2483c',500],['ac_gold','ゴールド','#b8860b',800],['ac_navy','ネイビー','#2a3f7a',600],['ac_mint','ミント','#2fae8f',600]];
const WALL=[['wl_none','ゲームの絵（ふつう）',null,0],['wl_sky','あおぞら','linear-gradient(160deg,#a8d8f5,#e8f4fb 55%,#fdf3e2)',300],['wl_sunset','ゆうやけ','linear-gradient(160deg,#ffb88a,#ffd9b0 45%,#c8a8e0)',400],['wl_mint','ミント','linear-gradient(160deg,#c8f0e0,#eefaf4 50%,#d8ecff)',300],
  ['wl_sakura','さくら','radial-gradient(circle at 20% 20%,#ffe0ee,transparent 40%),radial-gradient(circle at 80% 70%,#ffd0e4,transparent 45%),linear-gradient(160deg,#fff3f8,#fbe4ee)',500],['wl_night','よぞら','radial-gradient(circle at 70% 20%,#3a4a8a,transparent 50%),linear-gradient(160deg,#1a2040,#2a2a50)',600],
  ['wl_lemon','レモン','linear-gradient(160deg,#fff6c8,#fffbe8 50%,#e8f8d0)',300],['wl_ocean','うみ','linear-gradient(180deg,#8fd0f0,#4fa3e0 55%,#2f6fb0)',500],['wl_forest','もり','linear-gradient(160deg,#c8e8b0,#eaf5dc 50%,#a8d8a0)',400],['wl_dots','ドット','radial-gradient(#e9821c33 18%,transparent 20%) 0 0/48px 48px,linear-gradient(160deg,#fff8ee,#fdeede)',700],
  ['wl_stripe','ストライプ','repeating-linear-gradient(135deg,#eef3fa 0 40px,#e2eaf5 40px 80px)',600],['wl_aurora','オーロラ','radial-gradient(ellipse at 30% 30%,#8fe3c8aa,transparent 55%),radial-gradient(ellipse at 70% 60%,#a8a0f0aa,transparent 55%),linear-gradient(160deg,#1e2a48,#2a3a5a)',1000]];
function applyDress(){const u=TC2.user;const t=(u&&u.theme2)||{};const a=ACC.find(x=>x[0]===t.ac);document.documentElement.style.setProperty('--ac',a&&a[0]!=='ac_orange'?a[2]:'');
  const w=WALL.find(x=>x[0]===t.wall);let wl=$('#wallp');if(w&&w[2]){if(!wl){wl=document.createElement('div');wl.id='wallp';wl.style.cssText='position:fixed;inset:0 0 -160px 0;z-index:0;pointer-events:none;transition:opacity .5s';const bg=$('#bg');bg.parentNode.insertBefore(wl,bg.nextSibling)}wl.style.background=w[2];wl.style.display=TC2.curGame?'none':'block'}else if(wl)wl.remove()}
TC2.applyDress=applyDress;
const oApply=TC2.applySettings;TC2.applySettings=()=>{oApply();applyDress()};
setInterval(()=>{const wl=$('#wallp');if(wl)wl.style.display=TC2.curGame?'none':'block'},500);
function dressApp(){const u=TC2.user;u.items=u.items||{};u.theme2=u.theme2||{};const own=id=>id==='ac_orange'||id==='wl_none'||!!u.items[id];
  const card=([id,name,val,price],kind)=>{const on=(kind==='ac'?(u.theme2.ac||'ac_orange'):(u.theme2.wall||'wl_none'))===id;const sw=kind==='ac'?`background:${val}`:`background:${val||'linear-gradient(160deg,#ddd,#f4f4f4)'}`;
    return `<button class="nv card glass" data-it="${id}" style="height:auto;min-height:7.5rem;flex-direction:column;align-items:stretch;gap:.6rem;${on?'outline:3px solid var(--ac)':''}"><span style="display:block;height:4.2rem;border-radius:1rem;${sw}"></span><span style="display:flex;justify-content:space-between;align-items:center"><b>${name}</b><small style="color:var(--tx2)">${on?'使用中':own(id)?'持っている':I('coin')+TC2.fmt(price)}</small></span></button>`};
  const el=screen('dress',`<div class="grid scroll"><div class="secT">${I('star')}きせかえ<small>コインでアクセントの色や壁紙を買って、TC2を自分好みに</small></div>
    <div class="secT" style="font-size:1.1rem">${I('sun')}アクセントカラー</div><div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(13rem,1fr))">${ACC.map(x=>card(x,'ac')).join('')}</div>
    <div class="secT" style="font-size:1.1rem">${I('image')}壁紙（ホームやメニューの背景）</div><div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(13rem,1fr))">${WALL.map(x=>card(x,'wl')).join('')}</div></div>`);
  $$('[data-it]',el).forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.it;const it=[...ACC,...WALL].find(x=>x[0]===id);
    const use=()=>{if(id.startsWith('ac_'))u.theme2.ac=id;else u.theme2.wall=id;TC2.touch();applyDress();dressApp()};
    if(own(id)){use();TC2.sfx('ok');return}
    if(u.coins<it[3]){TC2.sfx('err');TC2.toast(`${I('coin')} コインが ${TC2.fmt(it[3]-u.coins)} 足りません`);return}
    const m=TC2.modal(`<h2>「${esc(it[1])}」を買う</h2><div class="lead">${I('coin')}${TC2.fmt(it[3])} コインで買って、すぐに使います。</div><div class="btns"><button class="nv btnP" data-first data-y>${I('coin')}買う</button><button class="nv btnS glass" data-n>やめる</button></div>`);
    $('[data-y]',m.box).addEventListener('click',()=>{m.close();u.coins-=it[3];u.items[id]=Date.now();document.dispatchEvent(new CustomEvent('tc2:coins'));TC2.sfx('coin');TC2.toast(`${I('check')} 「${esc(it[1])}」を手に入れました`);use()});$('[data-n]',m.box).addEventListener('click',()=>m.close())}));
  TC2.hints([['a','えらぶ・買う'],['b','ホーム']])}

/* ================= ランキング ================= */
TC2.onBest=async(gid,v,mode)=>{try{const c=await cloud();if(c)await c.rankSubmit(gid,v,mode)}catch(e){console.warn(e)}};
let rkTab='local',rkG=null;
async function rankApp(){const u=TC2.user;const played=Object.keys(u.stats).filter(k=>u.stats[k].best!=null).map(k=>TC2.byId(k)).filter(Boolean);
  if(!rkG||!played.find(g=>g.id===rkG))rkG=played[0]&&played[0].id;
  const g=TC2.byId(rkG);
  const el=screen('rank',`<div class="pageHead hscroll"><button class="nv chip glass ${rkTab==='local'?'on':''}" data-t="local" ${rkTab==='local'?'data-first':''}>${I('users')}この端末</button><button class="nv chip glass ${rkTab==='world'?'on':''}" data-t="world" ${rkTab==='world'?'data-first':''}>${I('globe')}全国（たいアカウント）</button><button class="nv chip glass" data-pick>${I('grid')}${g?esc(g.t):'ゲームをえらぶ'}</button></div>
    <div class="grid scroll"><div class="secT">${I('crown')}${g?esc(g.t)+' のランキング':'ランキング'}<small>ベスト記録が出ると自動で登録されます</small></div><div id="rkb" style="max-width:56rem"><div class="lead">読み込み中…</div></div></div>`);
  $$('[data-t]',el).forEach(b=>b.addEventListener('click',()=>{rkTab=b.dataset.t;rankApp()}));
  $('[data-pick]',el).addEventListener('click',async()=>{if(!played.length){TC2.toast('まだ記録のあるゲームがありません');return}const v=await TC2.choose('どのゲームのランキング？','記録のあるゲーム',played.slice(0,40).map(x=>({label:x.t,icon:'crown',value:x.id})),{cols:2});if(v){rkG=v;rankApp()}});
  const box=$('#rkb',el);TC2.hints([['a','えらぶ'],['b','ホーム']]);
  if(!g){box.innerHTML='<div class="lead">ゲームで記録（ベスト）を出すと、ここにランキングが出ます。</div>';return}
  let rows=[];
  if(rkTab==='local'){rows=TC2.users().map(x=>x.stats[g.id]&&x.stats[g.id].best!=null?{name:x.name,avatar:x.avatar,score:x.stats[g.id].best,me:x.id===u.id}:null).filter(Boolean)}
  else{const c=await cloud();if(!c){box.innerHTML=needLink('全国ランキング');wireLink(box);return}try{rows=(await c.rankList(g.id)).map(r=>({name:r.name,avatar:r.avatar,score:r.score,me:r.uid===c.me(),mode:r.mode}))}catch(e){box.innerHTML=`<div class="lead">ランキングを読み込めませんでした（${esc(e.code||e.message)}）</div>`;return}}
  const mode=(rows.find(r=>r.mode)||{}).mode||(u.stats[g.id]&&u.stats[g.id].mode)||(TC2._bestMode&&TC2._bestMode[g.id])||'high';rows.sort((a,b)=>mode==='low'?a.score-b.score:b.score-a.score);
  box.innerHTML=rows.length?rows.slice(0,100).map((r,i)=>`<div class="srow" style="${r.me?'background:rgba(233,130,28,.12);border-radius:1rem':''}"><span style="width:3rem;font-weight:800;font-size:1.3rem;color:${i<3?['#c9952a','#8a8f9a','#b07a4a'][i]:'var(--tx2)'}">${i+1}</span>${AVA(r.avatar,'2.6rem')}<span class="st"><b>${esc(r.name)}${r.me?'（あなた）':''}</b></span><span class="sv" style="font-weight:800">${esc(String(r.score))}</span></div>`).join(''):'<div class="lead">まだだれも記録がありません。</div>'}

/* ================= フレンド・プレゼント ================= */
async function friendApp(){const u=TC2.user;u.friends=u.friends||[];
  const el=screen('friends',`<div class="grid scroll"><div class="secT">${I('users')}フレンド<small>たいアカウントで連携した人どうしで、フレンドになってコインを送りあえます</small></div><div id="fb" style="max-width:60rem"><div class="lead">読み込み中…</div></div>
    <div class="secT">${I('gift')}この端末のユーザーにコインを送る</div><div style="max-width:60rem">${TC2.users().filter(x=>x.id!==u.id).map((x,i)=>`<button class="nv srow" data-lu="${x.id}">${AVA(x.avatar,'2.6rem')}<span class="st"><b>${esc(x.name)}</b><small>所持 ${TC2.fmt(x.coins||0)} コイン</small></span><span class="sv">${I('gift')}送る</span></button>`).join('')||'<div class="lead">この端末にはほかのユーザーがいません。</div>'}</div></div>`);
  $$('[data-lu]',el).forEach(b=>b.addEventListener('click',async()=>{const to=TC2.getUser(b.dataset.lu);const n=await askAmount(to.name);if(!n)return;if(u.coins<n){TC2.sfx('err');TC2.toast('コインが足りません');return}
    u.coins-=n;TC2.touch();to.coins=(to.coins||0)+n;to.giftLog=(to.giftLog||[]).concat([{from:u.name,n,t:Date.now()}]).slice(-20);TC2.saveUser(to,true);document.dispatchEvent(new CustomEvent('tc2:coins'));TC2.sfx('coin');TC2.toast(`${I('gift')} ${esc(to.name)} さんに ${n} コイン送りました`);friendApp()}));
  TC2.hints([['a','えらぶ'],['b','ホーム']]);
  const fb=$('#fb',el);const c=await cloud();if(!c){fb.innerHTML=needLink('フレンド');wireLink(fb);return}
  let code='';try{code=await c.myCode()}catch(e){fb.innerHTML=`<div class="lead">フレンド機能につながりませんでした（${esc(e.code||e.message)}）</div>`;return}
  const pres=await Promise.all(u.friends.map(f=>c.getPresence(f.uid)));
  fb.innerHTML=`<div class="card glass" style="height:auto;padding:1.4rem 1.8rem;justify-content:space-between;margin-bottom:1rem"><span><span class="k" style="color:var(--tx2)">あなたのフレンドコード</span><div style="font-size:2.2rem;font-weight:800;letter-spacing:.18em">${code}</div></span><button class="nv btnP" data-add data-first>${I('useradd')}コードで追加</button></div>
    ${u.friends.length?u.friends.map((f,i)=>{const p=pres[i];const on=p&&Date.now()-p.t<3*60e3;return `<div class="srow"><span style="width:.8rem;height:.8rem;border-radius:50%;background:${on?'#3fa56a':'#bbb'}"></span>${AVA((p&&p.avatar)??f.avatar,'2.6rem')}<span class="st"><b>${esc((p&&p.name)||f.name)}</b><small>${on?(p.playing?'あそんでいる：'+esc(p.playing):'オンライン'):p?'さいごに見たのは '+new Date(p.t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'まだ情報がありません'}</small></span><button class="nv btnS glass" data-fg="${i}">${I('gift')}コインを送る</button><button class="nv btnR glass" data-fd="${i}">${I('trash')}</button></div>`}).join(''):'<div class="lead">まだフレンドがいません。相手のフレンドコードを教えてもらって追加しよう。</div>'}`;
  $('[data-add]',fb).addEventListener('click',async()=>{const v=await new Promise(r=>{const m=TC2.modal(`<h2>フレンドを追加</h2><div class="lead">相手のフレンドコード（8文字）を入れてください</div><div class="field"><input class="nv" maxlength="8" data-osk="abc" placeholder="ABCD2345" data-first style="text-transform:uppercase;letter-spacing:.2em"></div><div class="btns"><button class="nv btnP" data-ok>${I('useradd')}追加</button><button class="nv btnS glass" data-no>やめる</button></div>`,{onClose:()=>r(null)});
      $('[data-ok]',m.box).addEventListener('click',()=>{const x=$('input',m.box).value;m.close();r(x)});$('[data-no]',m.box).addEventListener('click',()=>{m.close();r(null)})});
    if(!v)return;try{const f=await c.findCode(v);if(!f){TC2.toast('そのコードのユーザーは見つかりません');return}if(f.uid===c.me()){TC2.toast('自分のコードです');return}if(u.friends.find(x=>x.uid===f.uid)){TC2.toast('もうフレンドです');return}
      u.friends.push({uid:f.uid,name:f.name,avatar:f.avatar,code:v.toUpperCase(),t:Date.now()});TC2.touch();TC2.sfx('ok');TC2.toast(`${I('users')} ${esc(f.name)} さんとフレンドになりました`);friendApp()}catch(e){TC2.toast('追加できませんでした（'+esc(e.code||e.message)+'）')}});
  $$('[data-fg]',fb).forEach(b=>b.addEventListener('click',async()=>{const f=u.friends[+b.dataset.fg];const n=await askAmount(f.name);if(!n)return;if(u.coins<n){TC2.sfx('err');TC2.toast('コインが足りません');return}
    try{await c.sendGift(f.uid,n);u.coins-=n;TC2.touch();document.dispatchEvent(new CustomEvent('tc2:coins'));TC2.sfx('coin');TC2.toast(`${I('gift')} ${esc(f.name)} さんに ${n} コイン送りました`)}catch(e){TC2.toast('送れませんでした（'+esc(e.code||e.message)+'）')}}));
  $$('[data-fd]',fb).forEach(b=>b.addEventListener('click',async()=>{const f=u.friends[+b.dataset.fd];const v=await TC2.choose(`${esc(f.name)} さんをフレンドから外す？`,'',[{label:'外す',icon:'trash',value:1},{label:'やめる',icon:'back',value:0}],{cols:2});if(v){u.friends.splice(+b.dataset.fd,1);TC2.touch();friendApp()}}));
}
async function askAmount(name){return TC2.choose(`${esc(name)} さんにコインを送る`,`所持 ${TC2.fmt(TC2.user.coins)} コイン`,[50,100,300,500,1000].map(n=>({label:n+' コイン',icon:'coin',value:n,dis:TC2.user.coins<n,disMsg:'コインが足りません'})),{cols:3})}
// gifts received + presence
async function tick(){const u=TC2.user;if(!u)return;
  if(u.giftLog&&u.giftLog.length){const g=u.giftLog.splice(0);g.forEach(x=>TC2.toast(`${I('gift')} ${esc(x.from)} さんから ${x.n} コインが届きました`));TC2.touch()}
  const c=await cloud().catch(()=>null);if(!c)return;c.presence(TC2.curGame&&TC2.opt('presence')!==1?TC2.curGame.g.t:'');
  try{const gs=await c.myGifts();for(const g of gs){const n=await c.takeGift(g.id);if(n){TC2.addCoins(n,`${g.fromName} さんからのプレゼント`,true)}}}catch(e){}}
setInterval(tick,60000);setTimeout(tick,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});

Object.assign(TC2.sysApps,{
  dress:{id:'dress',name:'きせかえ',en:'DRESS UP',icon:'star',bg:'linear-gradient(145deg,#ffb36b,#e2496f)',desc:'コインでアクセントカラーや壁紙を買って、TC2を自分好みにかざろう。',open:()=>dressApp()},
  rank:{id:'rank',name:'ランキング',en:'RANKING',icon:'crown',bg:'linear-gradient(145deg,#f5c23b,#c9952a)',desc:'ゲームのベスト記録をくらべるランキング。この端末のユーザーどうしと、たいアカウントの全国ランキング。',open:()=>rankApp()},
  friends:{id:'friends',name:'フレンド',en:'FRIENDS',icon:'users',bg:'linear-gradient(145deg,#6fb8f0,#3a6fd0)',desc:'フレンドコードでフレンドになって、遊んでいるゲームを見たり、コインを送りあえます。この端末のユーザーにもコインを送れます。',open:()=>friendApp()},
});
const oTiles=TC2.sysTiles;TC2.sysTiles=()=>{const a=TC2.sysApps;const o=oTiles();o.splice(3,0,a.friends,a.rank,a.dress);return o};
})();
