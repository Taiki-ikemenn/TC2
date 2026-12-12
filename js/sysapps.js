/* TC2 system software: Help, Album (screenshots), Controller, Game News */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG,GEN=TC2_GENRES;
TC2.kbSeen=false;
addEventListener('keydown',()=>{if(!TC2.kbSeen){TC2.kbSeen=true;if(TC2.screen==='home'&&TC2.topLayer()&&!TC2.topLayer().modal)TC2.refresh()}});
addEventListener('gamepadconnected',()=>{setTimeout(()=>{if(TC2.screen==='home'&&TC2.topLayer()&&!TC2.topLayer().modal)TC2.refresh()},300)});
const padOn=()=>Object.keys(TC2.pads).length>0||(navigator.getGamepads&&[...navigator.getGamepads()].some(Boolean));
const APPS=TC2.sysApps={
  news:{id:'news',name:'ゲームニュース',en:'GAME NEWS',icon:'news',bg:'linear-gradient(145deg,#4fa3e0,#2f5fc4)',desc:'新作のお知らせ、特集、攻略のコツ、今週のチャレンジなど。ゲームが増えるたびに記事も増えます。',open:()=>news()},
  help:{id:'help',name:'ヘルプ',en:'HELP',icon:'help',bg:'linear-gradient(145deg,#5cc08a,#2f8a55)',desc:'TC2の使い方と、すべてのゲームの遊びかた。アップデートの内容もここで読めます。',open:()=>help()},
  album:{id:'album',name:'アルバム',en:'ALBUM',icon:'image',bg:'linear-gradient(145deg,#f08aa8,#c94a7a)',desc:'ゲーム中に撮ったスクリーンショット。カメラボタン、コントローラーのL+R同時押し（キーボードはTab）で撮れます。',open:()=>album()},
  controller:{id:'controller',name:'コントローラー',en:'CONTROLLER',icon:'pad',bg:'linear-gradient(145deg,#8a8fa0,#3a3f4c)',desc:'つながっているコントローラーとキーボードの状態を確認。ボタンを押すと画面の中でも光ります。',open:()=>controller()},
};
TC2.sysTiles=()=>{const o=[APPS.news,APPS.help,APPS.album];if(padOn()||TC2.kbSeen)o.push(APPS.controller);return o};
const screen=(id,body,layer)=>{const el=TC2._show(id,`${TC2._topbar('')}${body}`,Object.assign({onBack:()=>TC2.go('home')},layer||{}));TC2._wireTop(el);return el};

/* ================= ALBUM / SCREENSHOTS ================= */
const DB={db:null,open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{const r=indexedDB.open('tc2',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('shots'))r.result.createObjectStore('shots',{keyPath:'id'})};r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)})},
  tx(mode,fn){return this.open().then(d=>new Promise((res,rej)=>{const t=d.transaction('shots',mode);const st=t.objectStore('shots');const r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)}))},
  put(o){return this.tx('readwrite',s=>s.put(o))},all(){return this.tx('readonly',s=>s.getAll())},del(id){return this.tx('readwrite',s=>s.delete(id))}};
TC2.screenshot=async function(){const g=TC2.curGame;if(!g){TC2.toast(`${I('camera')} スクリーンショットはゲーム中に撮れます`);return}
  const cvs=[...document.querySelectorAll('#game canvas')];if(!cvs.length)return;const base=cvs[0];const W=base.width,H=base.height;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim()||'#e8ecf1';x.fillRect(0,0,W,H);
  cvs.forEach(cv=>{try{x.drawImage(cv,0,0,W,H)}catch(e){}});
  // side panels (board games) as simple cards
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));const tc=document.createElement('canvas');const tw=360;tc.width=tw;tc.height=Math.round(tw*H/W);tc.getContext('2d').drawImage(c,0,0,tc.width,tc.height);const thumb=await new Promise(r=>tc.toBlob(r,'image/jpeg',.8));
  try{await DB.put({id:Date.now(),uid:TC2.user.id,game:g.g.id,title:g.g.t,t:Date.now(),w:W,h:H,blob,thumb})}catch(e){TC2.toast('保存できませんでした');return}
  const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;z-index:300;opacity:.85;transition:opacity .35s;pointer-events:none';document.body.appendChild(fl);requestAnimationFrame(()=>fl.style.opacity=0);setTimeout(()=>fl.remove(),400);
  TC2.noise(.05,.15,0,3000,'seUi');TC2.tone(1800,.04,'square',.04,.03,0,'seUi');TC2.toast(`${I('image')} スクリーンショットをアルバムに保存しました`);TC2.trophy('_sys','shot1','はじめてのスクリーンショット')};
async function album(){let items=[];try{items=(await DB.all()).filter(x=>!TC2.user||x.uid===TC2.user.id).sort((a,b)=>b.t-a.t)}catch(e){}
  const urls=[];const el=screen('album',`<div class="pageHead"><div class="secT" style="margin:0">${I('image')}アルバム<small>${items.length} 枚</small></div></div>
   <div class="grid scroll"><div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(17rem,1fr))">${items.map((it,i)=>{const u=URL.createObjectURL(it.thumb);urls.push(u);return `<div class="gi"><button class="nv tile lift" data-i="${i}" ${i===0?'data-first':''} style="aspect-ratio:16/10;background:#000"><img src="${u}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></button><div class="t">${esc(it.title)}</div><div class="s">${new Date(it.t).toLocaleString('ja-JP')}</div></div>`}).join('')}</div>
   ${items.length?'':`<div class="empty">まだスクリーンショットがありません。<br>ゲーム中に右上のカメラボタン、コントローラーの L+R 同時押し、キーボードの Tab、またはコントロールセンターの「スクショ」で撮れます。</div>`}</div>`);
  $$('[data-i]',el).forEach(b=>b.addEventListener('click',()=>view(items,+b.dataset.i)));TC2.hints([['a','見る'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}
function view(items,i){const it=items[i];const u=URL.createObjectURL(it.blob);
  const m=TC2.modal(`<img src="${u}" style="width:100%;max-height:62vh;object-fit:contain;border-radius:1rem;background:#000;display:block">
    <div style="display:flex;align-items:center;gap:1rem;margin-top:1rem"><div style="flex:1"><b style="font-size:1.2rem">${esc(it.title)}</b><div style="color:var(--tx2)">${new Date(it.t).toLocaleString('ja-JP')}　${i+1} / ${items.length}</div></div>
    <button class="nv btnP" data-save data-first>${I('dl')}保存・共有</button><button class="nv btnS glass" data-del>${I('trash')}削除</button></div>`,{style:'width:min(80rem,96vw)',hints:[['a','決定'],['l','前へ'],['r','次へ'],['b','とじる']],
    onBtn:(b,e,mm)=>{if(b==='l'&&i>0){mm.close();view(items,i-1);return true}if(b==='r'&&i<items.length-1){mm.close();view(items,i+1);return true}},onClose:()=>URL.revokeObjectURL(u)});
  $('[data-save]',m.box).addEventListener('click',async()=>{const f=new File([it.blob],`TC2_${it.game}_${it.id}.jpg`,{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'TC2 '+it.title})}catch(e){}return}
    const a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove()});
  $('[data-del]',m.box).addEventListener('click',async()=>{if(!await TC2.confirm('このスクリーンショットを削除しますか？','','削除する','やめる'))return;await DB.del(it.id);m.close();album()})}

/* ================= CONTROLLER ================= */
let ctlRAF=null;
function controller(){const el=screen('controller',`<div class="setWrap"><div class="setBody glass scroll" style="flex:1.3">
   <h2>コントローラー</h2><div id="ctlList"></div>
   <svg id="ctlPad" viewBox="0 0 600 340" style="width:100%;max-width:44rem;display:block;margin:1rem auto">
    <path d="M150 60h300c70 0 110 60 120 140l10 70c6 44-40 70-74 40l-56-50H150l-56 50c-34 30-80 4-74-40l10-70c10-80 50-140 120-140z" fill="var(--glass2)" stroke="var(--tx3)" stroke-width="3"/>
    ${[['b12',150,120,'M138 100h24v18h18v24h-18v18h-24v-18h-18v-24h18z'],].map(()=>'').join('')}
    <g id="dpad">${[['12',150,104],['13',150,156],['14',124,130],['15',176,130]].map(([k,x,y])=>`<rect data-b="${k}" x="${x-13}" y="${y-13}" width="26" height="26" rx="5" fill="var(--tx3)" opacity=".55"/>`).join('')}</g>
    ${[['3',450,96,'Y'],['1',484,130,'B'],['0',450,164,'A'],['2',416,130,'X']].map(([k,x,y,t])=>`<g data-b="${k}"><circle cx="${x}" cy="${y}" r="17" fill="var(--tx3)" opacity=".55"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${t}</text></g>`).join('')}
    ${[['4',170,48,'L'],['5',430,48,'R'],['6',120,40,'L2'],['7',480,40,'R2']].map(([k,x,y,t])=>`<g data-b="${k}"><rect x="${x-34}" y="${y-12}" width="68" height="22" rx="10" fill="var(--tx3)" opacity=".55"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${t}</text></g>`).join('')}
    ${[['8',255,110,'SELECT'],['9',345,110,'START'],['16',300,150,'HOME']].map(([k,x,y,t])=>`<g data-b="${k}"><rect x="${x-26}" y="${y-10}" width="52" height="20" rx="10" fill="var(--tx3)" opacity=".55"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${t}</text></g>`).join('')}
    <circle cx="230" cy="215" r="34" fill="none" stroke="var(--tx3)" stroke-width="3"/><circle id="stL" cx="230" cy="215" r="16" fill="var(--tx2)"/>
    <circle cx="370" cy="215" r="34" fill="none" stroke="var(--tx3)" stroke-width="3"/><circle id="stR" cx="370" cy="215" r="16" fill="var(--tx2)"/>
   </svg><div style="text-align:center;color:var(--tx2)">ボタンを押すと光ります</div><pre id="ctlRaw" style="white-space:pre-wrap;font-size:.85rem;color:var(--tx3);text-align:center;margin-top:.6rem"></pre>
   <div class="btns" style="justify-content:center"><button class="nv btnS glass" data-vib data-first>${I('bolt')}振動テスト</button><button class="nv btnS glass" data-set>${I('gear')}操作の設定</button></div></div>
   <div class="setBody glass scroll"><h2>キーボード</h2><div id="kbState" style="color:var(--tx2);margin-bottom:1rem"></div>
   ${[['矢印 / WASD','移動'],['Enter / Space / Z','決定（A）'],['Esc / X / Backspace','もどる（B）'],['C','Xボタン'],['V','Yボタン'],['Q / E','L / R'],['P','ポーズ'],['Tab','スクリーンショット（ゲーム中）'],['H','コントロールセンター']].map(([k,v])=>`<div class="srow" data-k="${k}"><span class="st"><b>${k}</b></span><span class="sv">${v}</span></div>`).join('')}</div></div>`,
   {onBtn:(b)=>{if(b==='b'){return false}}});
  $('[data-vib]',el).addEventListener('click',()=>{let n=0;for(const gp of navigator.getGamepads?navigator.getGamepads():[]){if(gp&&gp.vibrationActuator){gp.vibrationActuator.playEffect('dual-rumble',{duration:400,strongMagnitude:.8,weakMagnitude:.5}).catch(()=>{});n++}}if(!n)for(const gp of navigator.getGamepads?navigator.getGamepads():[]){const h=gp&&gp.hapticActuators&&gp.hapticActuators[0];if(h&&h.pulse){h.pulse(.8,300);n++}}
  TC2.toast(n?`${I('bolt')} 振動させました（ブラウザによっては振動しません）`:`${I('info')} このブラウザでは、このコントローラーを振動させられません（iPadのSafariはSwitchコントローラーの振動に対応していません）`,4000)});
  $('[data-set]',el).addEventListener('click',()=>TC2.settings('control'));
  const kbKeys={};const kd=e=>{kbKeys[e.key]=true},ku=e=>{delete kbKeys[e.key]};addEventListener('keydown',kd);addEventListener('keyup',ku);
  cancelAnimationFrame(ctlRAF);const loop=()=>{if(TC2.screen!=='controller'){removeEventListener('keydown',kd);removeEventListener('keyup',ku);return}
    const pads=(navigator.getGamepads?[...navigator.getGamepads()]:[]).filter(Boolean);const L=$('#ctlList');if(!L)return;
    const sig=pads.map(p=>p.id).join('|');if(L.dataset.sig!==sig){L.dataset.sig=sig;L.innerHTML=pads.length?pads.map((p,i)=>`<div class="srow"><span class="si">${I('pad')}</span><span class="st"><b>コントローラー ${i+1}</b><small>${esc(p.id)}</small></span><span class="sv" style="color:var(--ok)">接続中</span></div>`).join(''):`<div class="srow"><span class="si">${I('pad')}</span><span class="st"><b>コントローラーがつながっていません</b><small>Bluetoothでつないだら、どれかのボタンを押してください</small></span></div>`}
    const p=pads[0];$$('#ctlPad [data-b]').forEach(g=>{const on=p&&p.buttons[+g.dataset.b]&&p.buttons[+g.dataset.b].pressed;const sh=g.tagName==='g'?g.firstElementChild:g;sh.setAttribute('fill',on?'#e9821c':'var(--tx3)');sh.setAttribute('opacity',on?'1':'.55')});
    if(p){$('#stL').setAttribute('cx',230+p.axes[0]*18);$('#stL').setAttribute('cy',215+p.axes[1]*18);$('#stR').setAttribute('cx',370+(p.axes[2]||0)*18);$('#stR').setAttribute('cy',215+(p.axes[3]||0)*18)}
    const raw=$('#ctlRaw');if(raw)raw.textContent=pads.map((g,i)=>`#${i+1} mapping:${g.mapping||'なし'}  押しているボタン:[${g.buttons.map((b,j)=>b.pressed?j:null).filter(x=>x!=null).join(',')}]  スティック:[${g.axes.map(a=>a.toFixed(1)).join(' ')}]`).join('\n')||'';
    const ks=$('#kbState');if(ks)ks.textContent=TC2.kbSeen?('キーボード：つながっています'+(Object.keys(kbKeys).length?'　押しているキー：'+Object.keys(kbKeys).join(' '):'')):'キーボード：キーを押すと認識します';
    ctlRAF=requestAnimationFrame(loop)};loop();
  TC2.hints([['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ================= HELP ================= */
const HELP=[
 ['start','はじめに','home',`TC2（たいコンソール2）は、ブラウザで遊べるゲーム機です。ホームで遊びたいゲームをえらんで「プレイ」。ショップでゲームを増やせます。<br>上のタブで「ホーム」「ライブラリ」「ショップ」を切り替えます。右上のアイコンから、全画面・設定・コントロールセンターを開けます。`],
 ['ctrl','操作のしかた','pad',`<b>コントローラー</b>：十字キー/スティックで移動、{a} 決定、{b} もどる、{l}{r} タブ切り替え、{start} ポーズ、L+R同時押しでスクリーンショット（ゲーム中）、−（SELECT）でコントロールセンター（iPadではHOMEとキャプチャーボタンはiPadが使うため使えません）。<br><b>キーボード</b>：矢印/WASD 移動、Enter・Space・Z 決定、Esc・X もどる、C/V が X/Y ボタン、Q/E が L/R、P ポーズ、Tab スクリーンショット、H コントロールセンター。<br><b>タッチ</b>：えらんだものを、もう一度タップで決定。アクションゲームでは画面に操作パッドが出ます（設定 › 操作 で変更）。<br>名前などの文字入力は、コントローラーのときは画面のキーボードが出ます。`],
 ['user','ユーザー','user',`1台のTC2に何人でもユーザーを作れます。ユーザーごとに、セーブデータ・トロフィー・コイン・設定が分かれます。アカウントがなくてもすぐ遊べます。<br>ユーザーの切り替えは、コントロールセンターの「ユーザー切替」から。`],
 ['acct','たいアカウント連携','link',`設定 › たいアカウント連携 でサインインすると、データがクラウドに保存され、別のデバイスでも同じユーザーで続きから遊べます。何を同期するかも選べます。<br>別のデバイスでは、ユーザー選択の「たいアカウントから読み込む」でユーザーを取り込めます。<br>ホーム画面に追加したTC2ではGoogleのサインインが使えないことがあります。そのときは Safari の TC2 で Googleでサインインして「パスワードを設定」し、メールアドレスとパスワードで入ってください。`],
 ['shop','ショップとコイン','bag',`ゲームで勝ったりクリアしたりするとコインがもらえます。ショップでコインを使うと、ゲームがライブラリに追加されます。無料のゲームは最初から遊べます。`],
 ['trophy','トロフィー','trophy',`ゲームごとに、はじめての勝利や高得点などの条件を満たすとトロフィーがもらえます。ホームの「トロフィー」カードで一覧を見られます。`],
 ['online','オンライン対戦','globe',`オンライン対戦できるゲームでは「オンライン対戦」をえらびます。<br><b>クイックマッチ</b>：待っている人とすぐ対戦。<b>ルームをつくる</b>：6ケタのIDを友だちに伝えて対戦。<b>IDで参加</b>：友だちのIDを入力。<br>対戦中に相手がいなくなったら不戦勝になります。`],
 ['npc','NPC対戦とふたりで','bot',`NPC（コンピューター）の強さは、よわい・ふつう・つよいの3段階。つよいNPCに勝つと特別なトロフィー。NPC戦では {x} で「待った」ができます。<br>「ふたりで対戦」は、1台を交代で使うか、コントローラー2台で遊べます。`],
 ['sound','サウンド','vol',`設定 › サウンド で、マスター・BGM・効果音（操作音・ゲーム・通知・サウンドロゴ）の音量を細かく変えられます。ミュートはコントロールセンターからも。BGMはゲーム中だけ流れ、ゲームごとに曲がちがいます。`],
 ['shot','スクリーンショットとアルバム','camera',`ゲーム中に右上のカメラボタン、コントローラーの L+R 同時押し、キーボードの Tab、またはコントロールセンターの「スクショ」で撮れます。撮った画像は「アルバム」で見られ、保存や共有、削除ができます。`],
 ['full','全画面とホーム画面','full',`上のバーの全画面ボタンでブラウザのバーを消せます。iPhone/iPad は Safari の共有ボタンから「ホーム画面に追加」すると、アプリのように全画面で起動できます。`],
 ['ctrlapp','コントローラー（ソフト）','pad',`コントローラーやキーボードがつながると、ホームに「コントローラー」ソフトが出ます。ボタンの反応や振動を確認できます。キーボードは、何かキーを押すと認識されます。`],
 ['upd','アップデート','dl',`TC2は1分ごとに新しいバージョンがないか確認しています。新しいバージョンがあると通知が出るので、設定 › ソフトウェアアップデート の「最新にアップデート」で更新してください。下の「アップデートの内容」で、これまでの変更を読めます。`],
];
let helpSec='start';
async function help(sec){helpSec=sec||helpSec;
  const games=CAT.slice().sort((a,b)=>a.t.localeCompare(b.t,'ja'));
  const el=screen('help',`<div class="setWrap"><div class="setNav scroll" style="overflow-y:auto">${HELP.map(([k,t,ic])=>`<button class="nv sn ${k===helpSec?'on':''}" data-h="${k}" ${k===helpSec?'data-first':''}>${I(ic)}${t}</button>`).join('')}
    <button class="nv sn ${helpSec==='games'?'on':''}" data-h="games">${I('grid')}ゲームの遊びかた（${CAT.length}）</button><button class="nv sn ${helpSec==='log'?'on':''}" data-h="log">${I('edit')}アップデートの内容</button></div>
   <div class="setBody glass scroll" id="hb"></div></div>`);
  $$('[data-h]',el).forEach(b=>b.addEventListener('click',()=>help(b.dataset.h)));
  const hb=$('#hb');const g2=t=>t.replace(/\{(\w+)\}/g,(m,b)=>TC2.glyph(b));
  const sec2=HELP.find(x=>x[0]===helpSec);
  if(sec2)hb.innerHTML=`<h2>${sec2[1]}</h2><div class="desc" style="max-width:none;font-size:1.1rem;line-height:2">${g2(sec2[3])}</div>`;
  if(helpSec==='games'){hb.innerHTML=`<h2>ゲームの遊びかた</h2>${Object.entries(GEN).map(([k,v])=>`<div class="secT" style="font-size:1.1rem;margin:1.2rem 0 .4rem">${I(v[1])}${v[0]}</div>`+games.filter(g=>g.g===k).map(g=>`<button class="nv srow" data-g="${g.id}"><span class="tile" style="width:3.2rem;height:3.2rem;border-radius:.7rem">${g.art}</span><span class="st"><b>${esc(g.t)}</b><small>${esc(g.d)}</small></span><span class="sv">${I('chev')}</span></button>`).join('')).join('')}`;
    $$('[data-g]',hb).forEach(b=>b.addEventListener('click',async()=>{const g=TC2.byId(b.dataset.g);try{if(!TC2.games[g.id])await TC2.loadScript('games/'+g.id+'.js')}catch(e){}const h=(TC2.games[g.id]&&TC2.games[g.id].help)||esc(g.d);
      TC2.modal(`<div class="detailWrap"><div class="tile" style="width:10rem;height:10rem;flex:none">${g.art}</div><div><h2>${esc(g.t)}</h2><div class="lead">${GEN[g.g][0]}　${g.pl}</div></div></div><div class="desc" style="max-width:none;font-size:1.1rem;line-height:2;margin-top:1.2rem">${g2(h)}</div>
        <div class="btns"><button class="nv btnP" data-first data-p>${I('info')}ゲームのページへ</button></div>`,{style:'width:min(60rem,94vw)'}).box.querySelector('[data-p]').addEventListener('click',()=>{document.querySelector('.modalBack [data-x]').click();TC2.detail(g)})}))}
  if(helpSec==='log'){if(!TC2.upd.remote)await TC2.upd.check();hb.innerHTML=`<h2>アップデートの内容</h2>${(TC2.upd.log||[]).map(e=>`<div class="srow" style="align-items:flex-start"><span class="si">${I('dl')}</span><span class="st"><b>バージョン ${esc(e.v)}　<span style="color:var(--tx3);font-weight:400;font-size:.9rem">${esc(e.date||'')}</span></b><small style="line-height:1.8;font-size:.95rem;color:var(--tx2)">${(e.items||[]).map(x=>'・'+esc(x)).join('<br>')}</small></span></div>`).join('')||'<div class="empty">読み込めませんでした</div>'}`}
  TC2.hints([['a','決定'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ================= GAME NEWS ================= */
const TIPS=[['othello','オセロは「角」が命','角に置いた石は二度とひっくり返されません。角のとなり（Xの位置）に先に置くと角を取られやすいので注意。序盤は自分の石を少なめにして、相手の置ける場所を減らすのがコツ。'],
 ['gomoku','五目ならべ：「四三」をねらえ','4つ並び（あと1つで5）と、両はしがあいた3つ並びを同時に作ると、相手は片方しか止められません。相手の両はしがあいた3つは早めに止めよう。'],
 ['connect4','四目ならべは真ん中から','まん中の列に置いたコマは、たて・よこ・ななめのいちばん多くの並びに関われます。相手が4つそろう1つ手前のマスの「下」を埋めない工夫も大切。'],
 ['g2048','2048：大きい数字は角に','いちばん大きいタイルを角に置いたまま、2方向だけを中心に動かすと、盤がくずれにくくなります。上に動かすのはできるだけがまん。'],
 ['mines','マインスイーパー：数字を引き算','となりの数字どうしを比べると、地雷の場所がしぼれます。旗を立ててから数字のマスで {y}（まとめて開ける）を使うと速い。'],
 ['sudoku','ナンプレ：まず「ここにしか入らない」をさがす','ある数字が、行・列・ブロックのどこか1マスにしか入らない場所を見つけよう。メモ機能（{x}）で候補を書いておくと、むずかしい問題でも進めます。'],
 ['blocks','ブロックつみ：はしを1列あけておく','右はしを1列あけて積み、長い棒ブロックで4列まとめて消すと高得点。ホールド（{y}）で棒をとっておくのも手。'],
 ['sokoban','倉庫番：荷物を角に押しこまない','角や壁ぞいに押した荷物は、二度と引き出せなくなることがあります。動かす前にゴールまでの通り道をイメージしよう。{x} で1手もどせます。'],
 ['nim','石取りゲームの必勝法','すべての山の数を2進数にして、桁ごとに足した結果がどの桁も偶数になるように取ると、相手を必ず負けに追いこめます（ニム和を0にする）。'],
 ['hex','ヘックス：「はし」より「真ん中」','ヘックスは真ん中のマスがいちばん強力。2マス離れた「ブリッジ」の形で石を置くと、相手は2つ同時には切れません。'],
 ['mancala','マンカラ：ゴールにぴったり','最後の石がゴールに入るともう一回。自分の右はしから順に「ちょうどゴールに届く」くぼみを使うと連続で動けます。'],
 ['blackjack','ブラックジャックの基本','自分が12〜16でディーラーの見えているカードが2〜6なら、止めて（スタンド）ディーラーのバーストを待つのが基本。11ならダブルのチャンス。'],
 ['klondike','ソリティア：裏向きのカードを先に','裏になっているカードが多い列から崩していくと、手づまりになりにくいです。空いた列にはKしか置けないので、Kの出し方に注意。'],
 ['dots','ドット&ボックス：3本目は引かない','四角の3本目の線を引くと、相手に四角を取られます。最後は「長い列」を相手にわたさないよう、短い列から犠牲にしよう。'],
 ['sim','シム：三角形を作らない読み','自分の線が2本でつながっている形（あと1本で三角形）を増やさないように。相手の線との交差を使うと安全な線が見つかります。'],
 ['chomp','チョコかじり：先手は必ず勝てる','長方形のチョコでは、理論上は先手が必ず勝てることが知られています。つよいNPCは必勝の手を知っているので、先手で挑戦しよう。'],
];
const CH=[['snake','スネークで30点以上',30],['g2048','2048で512のタイルを作る',512],['mole','もぐらたたきで40点以上',40],['blocks','ブロックつみで10ライン',10],['flappy','ふわふわバードで15本',15],['runner','ジャンプランで1500m',1500],['stacker','タワーつみで25だん',25],['breakout','ブロックくずしでステージ3',3],['simon','おぼえてタッチで12こ',12],['match3','ジュエルそろえで2000点',2000]];
function articles(){const log=(TC2.upd.log||[]);const A=[];const now=new Date();const wk=Math.floor((now-new Date(2026,0,5))/6048e5);
  const c=CH[wk%CH.length];const cg=TC2.byId(c[0]);if(cg)A.push({cat:'チャレンジ',title:`今週のチャレンジ：${c[1]}`,date:'今週',g:cg,body:`今週のチャレンジは「${c[1]}」。クリアしたら、ぜひスクリーンショットを撮ってアルバムに残そう。チャレンジは毎週月曜日に変わります。`,pin:1});
  log.forEach(e=>A.push({cat:'お知らせ',title:`バージョン ${e.v} を配信しました`,date:e.date,body:(e.items||[]).map(x=>'・'+esc(x)).join('<br>'),v:e.v}));
  const dateOf=g=>{const e=log.slice().reverse().find(e=>(e.items||[]).some(x=>x.includes(g.t)));return e?e.date:(log.length?log[log.length-1].date:'')};
  CAT.forEach((g,i)=>{if(i<26)return;A.push({cat:'新作',title:`新作『${g.t}』が登場`,date:dateOf(g),g,body:`${esc(g.d)}<br><br>ジャンル：${GEN[g.g][0]}　人数：${g.pl}　${g.m.includes('online')?'オンライン対戦に対応。':''}${g.m.includes('npc')?'NPCと対戦できます。':''}<br>${g.price?`ショップで ${g.price} コインで入手できます。`:'無料で遊べます。'}`})});
  const feat=[['オンラインで遊べるゲーム特集',g=>g.m.includes('online'),'友だちや知らない人と、ネットごしに対戦できるゲームを集めました。クイックマッチならすぐに相手が見つかります。'],
    ['NPCと対戦できるゲーム特集',g=>g.m.includes('npc'),'ひとりでも対戦の楽しさを。NPCは3段階の強さから選べます。'],['ふたりで遊べるゲーム',g=>g.m.includes('local'),'1台のTC2で、家族や友だちと交代で遊べるゲーム。'],
    ['無料で遊べるゲーム',g=>g.price===0,'コインがなくても今すぐ遊べるゲームたち。'],['じっくり考えるパズル特集',g=>g.g==='puzzle','頭をひねるのが好きな人へ。'],['手に汗にぎるアクション特集',g=>g.g==='action','反射神経が試されるゲーム。'],['カードゲーム特集',g=>g.g==='card','トランプを使ったゲームをまとめました。'],['300コイン以下で買えるゲーム',g=>g.price>0&&g.price<=300,'コインが少なくても手に入るおすすめ。']];
  feat.forEach(([t,f,d])=>{const gs=CAT.filter(f);if(gs.length)A.push({cat:'特集',title:t,date:'',g:gs[0],list:gs,body:d})});
  TIPS.forEach(([id,t,b])=>{const g=TC2.byId(id);if(g)A.push({cat:'攻略のコツ',title:t,date:'',g,body:b})});
  if(TC2.user){const st=Object.entries(TC2.user.stats).sort((a,b)=>b[1].plays-a[1].plays).slice(0,5);if(st.length)A.push({cat:'あなたの記録',title:`${esc(TC2.user.name)} さんのよく遊ぶゲーム`,date:'',g:TC2.byId(st[0][0]),body:st.map(([id,s],i)=>{const g=TC2.byId(id);return g?`${i+1}. ${esc(g.t)}　${s.plays}回・${s.wins}勝`:''}).join('<br>')+`<br><br>トロフィー ${TC2.trophyCount()} 個、コイン ${TC2.fmt(TC2.user.coins)}。`})}
  return A.sort((a,b)=>(b.pin||0)-(a.pin||0)||String(b.date).localeCompare(String(a.date)))}
let newsCat='すべて';
async function news(){if(!TC2.upd.remote)TC2.upd.check().then(()=>{if(TC2.screen==='news')news()});
  const all=articles();const cats=['すべて','チャレンジ','お知らせ','新作','特集','攻略のコツ','あなたの記録'].filter(c=>c==='すべて'||all.some(a=>a.cat===c));const list=all.filter(a=>newsCat==='すべて'||a.cat===newsCat);
  const el=screen('news',`<div class="pageHead hscroll">${cats.map(c=>`<button class="nv chip glass ${c===newsCat?'on':''}" data-c="${c}">${c}<span class="n">${c==='すべて'?all.length:all.filter(a=>a.cat===c).length}</span></button>`).join('')}</div>
   <div class="grid scroll"><div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(22rem,1fr))">${list.map((a,i)=>`<button class="nv card glass" data-a="${i}" ${i===0?'data-first':''} style="height:auto;min-height:8rem;align-items:flex-start;text-align:left"><span class="tile" style="width:6rem;height:6rem;border-radius:1rem">${a.g?a.g.art:TC2_ART.welcome}</span><span style="min-width:0;flex:1"><span class="k" style="color:var(--ac);font-weight:700">${a.cat}${a.date?'　'+esc(a.date):''}</span><div class="v" style="white-space:normal;line-height:1.4;margin-top:.3rem">${a.title}</div></span></button>`).join('')}</div></div>`);
  $$('[data-c]',el).forEach(b=>b.addEventListener('click',()=>{newsCat=b.dataset.c;news()}));
  $$('[data-a]',el).forEach(b=>b.addEventListener('click',()=>{const a=list[+b.dataset.a];
    const m=TC2.modal(`<div class="detailWrap"><div class="tile" style="width:12rem;height:12rem;flex:none">${a.g?a.g.art:TC2_ART.welcome}</div><div style="min-width:0"><div style="color:var(--ac);font-weight:700">${a.cat}${a.date?'　'+esc(a.date):''}</div><h2 style="margin-top:.3rem">${a.title}</h2><div class="desc" style="max-width:none;font-size:1.08rem;line-height:1.95">${a.body.replace(/\{(\w+)\}/g,(m2,k)=>TC2.glyph(k))}</div></div></div>
      ${a.list?`<div class="scroll" style="max-height:28vh;margin-top:1rem">${a.list.map(g=>`<button class="nv srow" data-g="${g.id}"><span class="tile" style="width:3rem;height:3rem;border-radius:.6rem">${g.art}</span><span class="st"><b>${esc(g.t)}</b><small>${esc(g.d)}</small></span><span class="sv">${TC2.owned(g)?'入手済み':g.price+' コイン'}</span></button>`).join('')}</div>`:''}
      ${a.g&&!a.list?`<div class="btns"><button class="nv btnP" data-first data-g="${a.g.id}">${I('info')}このゲームを見る</button></div>`:''}`,{style:'width:min(64rem,94vw)'});
    $$('[data-g]',m.box).forEach(x=>x.addEventListener('click',()=>{m.close();TC2.detail(TC2.byId(x.dataset.g))}))}));
  TC2.hints([['a','読む'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}
})();
