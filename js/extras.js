/* TC2 extra system software: Missions, Lucky Wheel, Records, Random Play, Play Timer, Daily Sale */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG,GEN=TC2_GENRES;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const hash=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const screen=(id,body,layer)=>{const el=TC2._show(id,`${TC2._topbar('')}${body}`,Object.assign({onBack:()=>TC2.go('home')},layer||{}));TC2._wireTop(el);return el};

/* ================= DAILY SALE ================= */
TC2.saleIds=()=>{const d=today();if(TC2._sale&&TC2._sale[0]===d)return TC2._sale[1];const r=TC2.rng(hash('sale'+d));const pool=CAT.filter(g=>g.price>=200);const s=new Set();while(s.size<Math.min(8,pool.length))s.add(pool[Math.floor(r()*pool.length)].id);TC2._sale=[d,s];return s};
TC2.onSale=g=>g&&g.price>0&&TC2.saleIds().has(g.id);
TC2.priceOf=g=>!g?0:TC2.onSale(g)?Math.max(50,Math.round(g.price/2/10)*10):g.price;

/* ================= MISSIONS ================= */
const MT=[
 {k:'play',f:n=>`ちがうゲームを ${n} 本あそぶ`,n:[3,4,5],rw:200},
 {k:'win',f:n=>`ゲームで ${n} 回勝つ（NPC対戦・クリアなど）`,n:[1,2,3],rw:250},
 {k:'trophy',f:n=>`トロフィーを ${n} こ取る`,n:[1,2],rw:250},
 {k:'coins',f:n=>`ゲームでコインを ${n} 枚かせぐ`,n:[150,250,400],rw:200},
 {k:'new',f:n=>`はじめて遊ぶゲームを ${n} 本あそぶ`,n:[1,2],rw:200},
 {k:'genre',f:(n,gn)=>`${GEN[gn][0]}のゲームを ${n} 回あそぶ`,n:[2,3],rw:150},
 {k:'minutes',f:n=>`合計 ${n} 分あそぶ`,n:[5,10,15],rw:200},
];
function missions(){const u=TC2.user;if(!u)return null;const d=today();
  if(!u.missions||u.missions.day!==d){const r=TC2.rng(hash(d+u.id));const types=TC2.shuffle(MT.slice(),r).slice(0,3);
    u.missions={day:d,all:false,list:types.map(t=>{const n=t.n[Math.floor(r()*t.n.length)];const gn=Object.keys(GEN)[Math.floor(r()*Object.keys(GEN).length)];return {k:t.k,n,gn,have:0,seen:[],done:false,claimed:false,rw:t.rw+(n>t.n[0]?50:0)}})};TC2.touch()}
  return u.missions}
function prog(kind,val,g){const m=missions();if(!m||TC2.trial)return;let ch=false;
  m.list.forEach(x=>{if(x.done)return;let inc=0;
    if(x.k===kind){if(kind==='play'){if(!x.seen.includes(val)){x.seen.push(val);inc=1}}else if(kind==='genre'){if(g&&g.g===x.gn)inc=1}else inc=kind==='coins'?val:1}
    if(kind==='play'&&x.k==='genre'){const gg=TC2.byId(val);if(gg&&gg.g===x.gn)inc=1}
    if(inc){x.have=Math.min(x.n,x.have+inc);ch=true;if(x.have>=x.n){x.done=true;TC2.toast(`${I('flag')} ミッション達成：${esc(MT.find(t=>t.k===x.k).f(x.n,x.gn))}　（ミッションで受け取れます）`);TC2.sfx('ok')}}});
  if(ch)TC2.touch()}
TC2.missionReady=()=>{const m=TC2.user&&TC2.user.missions;if(!m||m.day!==today())return true;return m.list.some(x=>x.done&&!x.claimed)||(!m.all&&m.list.every(x=>x.claimed))};
// hooks
const oPlayed=TC2.played;TC2.played=gid=>{const u=TC2.user;const first=!(u.stats[gid]&&u.stats[gid].plays);oPlayed(gid);prog('play',gid);if(first)prog('new',gid)};
const oStat=TC2.stat;TC2.stat=(gid,fn)=>{const u=TC2.user;const b=u&&u.stats[gid]?u.stats[gid].wins:0;const r=oStat(gid,fn);const a=u&&u.stats[gid]?u.stats[gid].wins:0;if(a>b)prog('win',gid);return r};
const oTrophy=TC2.trophy;TC2.trophy=(gid,key,name)=>{const u=TC2.user;const had=u&&u.trophies[gid]&&u.trophies[gid][key];oTrophy(gid,key,name);if(u&&!had&&u.trophies[gid]&&u.trophies[gid][key])prog('trophy',gid)};
const oCoins=TC2.addCoins;TC2.addCoins=(n,why,raw)=>{const u=TC2.user;const b=u?u.coins:0;oCoins(n,why,raw);if(u&&!raw&&u.coins>b)prog('coins',u.coins-b);if(u&&u.coins>b){u.earned=(u.earned||0)+(u.coins-b);}};
TC2.playMinute=()=>{const u=TC2.user;if(!u)return;u.playMin=(u.playMin||0)+1;prog('minutes');timerCheck()};

function missionApp(){const m=missions();const u=TC2.user;
  const all=m.list.every(x=>x.claimed);
  const el=screen('missions',`<div class="grid scroll"><div class="secT">${I('flag')}今日のミッション<small>毎日0時に新しくなります</small></div>
   <div style="display:flex;flex-direction:column;gap:1rem;max-width:60rem">${m.list.map((x,i)=>{const t=MT.find(q=>q.k===x.k);const pct=Math.round(x.have/x.n*100);
     return `<div class="card glass" style="height:auto;min-height:7rem;gap:1.4rem"><span class="tile" style="width:4.6rem;height:4.6rem;border-radius:1rem;display:grid;place-items:center;background:${x.claimed?'#3fa56a':x.done?'#e9821c':'var(--gl2,#fff)'};color:${x.done?'#fff':'var(--tx2)'}">${I(x.claimed?'check':x.done?'gift':'flag','2rem')}</span>
       <span style="flex:1;min-width:0"><b style="font-size:1.25rem">${esc(t.f(x.n,x.gn))}</b><div style="height:.7rem;border-radius:1rem;background:rgba(0,0,0,.08);margin:.7rem 0 .3rem;overflow:hidden"><div style="height:100%;width:${pct}%;background:${x.done?'#3fa56a':'var(--ac)'}"></div></div><small style="color:var(--tx2)">${x.k==='coins'?x.have+' / '+x.n:x.have+' / '+x.n}　ほうび ${I('coin')}${x.rw}</small></span>
       <button class="nv ${x.done&&!x.claimed?'btnP':'btnS glass'}" data-m="${i}" ${i===0?'data-first':''} ${x.done&&!x.claimed?'':'style="opacity:.55"'}>${x.claimed?'受け取りずみ':x.done?'受け取る':'まだ'}</button></div>`}).join('')}
     <div class="card glass" style="height:auto;min-height:6rem;gap:1.4rem"><span class="tile" style="width:4.6rem;height:4.6rem;border-radius:1rem;display:grid;place-items:center;background:${m.all?'#3fa56a':all?'#e9821c':'rgba(0,0,0,.06)'};color:#fff">${I('star','2rem')}</span><span style="flex:1"><b style="font-size:1.25rem">3つ全部たっせいボーナス</b><br><small style="color:var(--tx2)">${I('coin')}300 と、くじ引き券1まい</small></span>
       <button class="nv ${all&&!m.all?'btnP':'btnS glass'}" data-all ${all&&!m.all?'':'style="opacity:.55"'}>${m.all?'受け取りずみ':all?'受け取る':'まだ'}</button></div></div></div>`);
  $$('[data-m]',el).forEach(b=>b.addEventListener('click',()=>{const x=m.list[+b.dataset.m];if(!x.done||x.claimed){TC2.sfx('err');return}x.claimed=true;TC2.addCoins(x.rw,'ミッション',true);TC2.touch();missionApp()}));
  $('[data-all]',el).addEventListener('click',()=>{if(!all||m.all){TC2.sfx('err');return}m.all=true;u.kujiT=(u.kujiT||0)+1;TC2.addCoins(300,'ミッション全部たっせい',true);TC2.toast(`${I('gift')} くじ引き券をもらいました`);TC2.touch();missionApp()});
  TC2.hints([['a','受け取る'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ================= LUCKY WHEEL ================= */
const WHEEL=[[50,'#f5c23b',22],[100,'#4fb3e8',22],[150,'#3fa56a',18],[300,'#e9821c',14],[100,'#9b6fd6',10],[500,'#e2493f',8],[200,'#2aa198',5],[1000,'#c9952a',1]];
function kujiApp(){const u=TC2.user;const free=u.kujiDay!==today();const tickets=u.kujiT||0;let spinning=false;
  const el=screen('kuji',`<div class="grid scroll" style="display:flex;flex-direction:column;align-items:center"><div class="secT" style="align-self:stretch">${I('gift')}くじ引き<small>1日1回むりょう。ミッションを全部たっせいすると券がもらえます</small></div>
    <canvas id="wh" width="760" height="760" style="width:min(44vh,34rem);height:min(44vh,34rem)"></canvas>
    <div class="btns" style="justify-content:center"><button class="nv btnP" data-first data-spin ${free||tickets?'':'style="opacity:.5"'}>${I('refresh')}${free?'むりょうで回す':tickets?`券で回す（のこり ${tickets} まい）`:'今日はもう回しました'}</button></div></div>`);
  const cv=$('#wh',el),c=cv.getContext('2d');let ang=0;const tot=WHEEL.reduce((a,w)=>a+1,0),seg=Math.PI*2/tot;
  function draw(){c.clearRect(0,0,760,760);c.save();c.translate(380,380);c.rotate(ang);WHEEL.forEach(([v,col],i)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.arc(0,0,340,i*seg,(i+1)*seg);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=6;c.stroke();
      c.save();c.rotate(i*seg+seg/2);c.fillStyle='#fff';c.font='800 52px "Noto Sans JP",sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillText(String(v),300,0);c.restore()});
    c.fillStyle='#fff';c.beginPath();c.arc(0,0,60,0,7);c.fill();c.restore();c.fillStyle='#2b2f3a';c.beginPath();c.moveTo(380,60);c.lineTo(350,0);c.lineTo(410,0);c.fill()}
  draw();
  $('[data-spin]',el).addEventListener('click',()=>{if(spinning)return;const f=u.kujiDay!==today();if(!f&&!(u.kujiT>0)){TC2.sfx('err');TC2.toast('今日はもう回しました。ミッションを全部たっせいすると券がもらえます');return}
    if(f)u.kujiDay=today();else u.kujiT--;TC2.touch();spinning=true;
    const wsum=WHEEL.reduce((a,w)=>a+w[2],0);let r=Math.random()*wsum,idx=0;for(;idx<WHEEL.length;idx++){r-=WHEEL[idx][2];if(r<=0)break}idx=Math.min(idx,WHEEL.length-1);
    const target=-Math.PI/2-(idx*seg+seg/2);const start=ang;const fin=start-((start-target)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI*12;
    const t0=performance.now(),D=4200;let lastTick=0;
    (function step(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);ang=start+(fin-start)*e;draw();const tick=Math.floor(ang/seg);if(tick!==lastTick){lastTick=tick;TC2.tone(900,.015,'square',.03,0,0,'seUi')}
      if(k<1)requestAnimationFrame(step);else{spinning=false;const v=WHEEL[idx][0];TC2.addCoins(v,'くじ引き',true);if(v>=500)TC2.sfx('win');setTimeout(()=>{if(TC2.screen==='kuji')kujiApp()},1400)}})(t0)});
  TC2.hints([['a','回す'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ================= RECORDS ================= */
function recordsApp(){const u=TC2.user;const st=u.stats;const ids=Object.keys(st);const plays=ids.reduce((a,k)=>a+(st[k].plays||0),0),wins=ids.reduce((a,k)=>a+(st[k].wins||0),0);
  const tro=Object.entries(u.trophies).reduce((a,[k,v])=>a+(k==='_sys'?0:Object.keys(v).length),0);const owned=CAT.filter(g=>TC2.owned(g)).length;
  const top=ids.map(k=>[TC2.byId(k),st[k]]).filter(x=>x[0]).sort((a,b)=>(b[1].plays||0)-(a[1].plays||0)).slice(0,10);
  const byG={};ids.forEach(k=>{const g=TC2.byId(k);if(g)byG[g.g]=(byG[g.g]||0)+(st[k].plays||0)});const mx=Math.max(1,...Object.values(byG));
  const tile=(ic,k,v)=>`<div class="card glass" style="height:auto;min-height:7rem"><span class="ic2" style="font-size:2rem;color:var(--ac)">${I(ic)}</span><span><span class="k" style="color:var(--tx2)">${k}</span><div class="v" style="font-size:1.8rem;font-weight:800">${v}</div></span></div>`;
  const el=screen('records',`<div class="grid scroll"><div class="secT">${I('crown')}${esc(u.name)} のきろく<small>${new Date(u.created).toLocaleDateString('ja-JP')} から</small></div>
    <div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(16rem,1fr))">${tile('play','プレイ回数',TC2.fmt(plays)+' 回')}${tile('clock','あそんだ時間',Math.floor((u.playMin||0)/60)+' 時間 '+((u.playMin||0)%60)+' 分')}${tile('trophy','勝ち・クリア',TC2.fmt(wins)+' 回')}${tile('star','トロフィー',tro+' こ')}${tile('bag','持っているゲーム',owned+' / '+CAT.length)}${tile('coin','かせいだコイン',TC2.fmt(u.earned||0))}${tile('flag','れんぞくログイン',(u.streak||1)+' 日')}${tile('heart','お気に入り',Object.keys(u.fav||{}).length+' 本')}</div>
    <div class="secT">${I('grid')}ジャンル別プレイ回数</div><div style="max-width:50rem;display:flex;flex-direction:column;gap:.6rem">${Object.entries(GEN).map(([k,v])=>`<div style="display:flex;align-items:center;gap:1rem"><span style="width:7rem">${v[0]}</span><span style="flex:1;height:1.2rem;background:rgba(0,0,0,.06);border-radius:1rem;overflow:hidden"><span style="display:block;height:100%;width:${(byG[k]||0)/mx*100}%;background:var(--ac)"></span></span><b style="width:4rem;text-align:right">${byG[k]||0}</b></div>`).join('')}</div>
    <div class="secT">${I('crown')}よく遊んだゲーム</div><div style="max-width:60rem">${top.length?top.map(([g,s],i)=>`<button class="nv srow" data-g="${g.id}" ${i===0?'data-first':''}><span class="tile" style="width:3.2rem;height:3.2rem;border-radius:.7rem">${g.art}</span><span class="st"><b>${i+1}. ${esc(g.t)}</b><small>${s.plays}回　${s.wins}勝${s.best!=null?'　ベスト '+esc(s.best):''}</small></span></button>`).join(''):'<div class="lead">まだ遊んだゲームがありません</div>'}</div></div>`);
  $$('[data-g]',el).forEach(b=>b.addEventListener('click',()=>TC2.detail(TC2.byId(b.dataset.g))));
  TC2.hints([['a','くわしく'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ================= RANDOM PLAY ================= */
async function randomApp(){const own=CAT.filter(g=>TC2.owned(g));const u=TC2.user;
  const pick=(gn)=>{const l=own.filter(g=>!gn||g.g===gn);return l[Math.floor(Math.random()*l.length)]};
  const v=await TC2.choose('おまかせプレイ','持っているゲームから1本えらんで、すぐに始めます',[{label:'なんでも',icon:'star',value:'any'},...Object.entries(GEN).filter(([k])=>own.some(g=>g.g===k)).map(([k,v])=>({label:v[0],icon:v[1],value:k}))],{cols:3});
  if(!v)return;const g=pick(v==='any'?null:v);if(!g)return;TC2.toast(`${I('star')} 「${esc(g.t)}」にきまりました`);setTimeout(()=>TC2.launch(g.id),500)}

/* ================= PLAY TIMER ================= */
let timerStart=null;
function timerCheck(){const u=TC2.user;if(!u||!u.timer)return;const d=today();if(u.timerDay!==d){u.timerDay=d;u.timerUsed=0}u.timerUsed=(u.timerUsed||0)+1;
  const left=u.timer-u.timerUsed;if(left===5)TC2.toast(`${I('clock')} あと5分で、きめた時間になります`);
  if(left<=0&&TC2.curGame){TC2.sfx('ok');const m=TC2.modal(`<div style="text-align:center"><div style="font-size:3rem;color:var(--ac)">${I('clock')}</div><h2>きめた時間になりました</h2><div class="lead">今日は ${u.timer} 分あそびました。少し休けいしよう。</div><div class="btns" style="justify-content:center"><button class="nv btnP" data-first data-q>${I('door')}ゲームを終わる</button><button class="nv btnS glass" data-c>あと10分だけ</button></div></div>`,{});
    $('[data-q]',m.box).addEventListener('click',()=>{m.close();TC2.curGame&&TC2.curGame.quit()});$('[data-c]',m.box).addEventListener('click',()=>{u.timerUsed=u.timer-10;TC2.touch();m.close()})}}
function timerApp(){const u=TC2.user;const opts=[0,15,30,45,60,90,120];const d=today();const used=u.timerDay===d?(u.timerUsed||0):0;
  const el=screen('timer',`<div class="grid scroll"><div class="secT">${I('clock')}あそぶ時間タイマー<small>1日にゲームであそぶ時間をきめておくと、その時間になったときにお知らせします</small></div>
    <div class="lead" style="margin-bottom:1.4rem">今日あそんだ時間：<b>${used} 分</b>${u.timer?`　（きめた時間 ${u.timer} 分）`:''}</div>
    <div class="gridIn" style="grid-template-columns:repeat(auto-fill,minmax(12rem,1fr))">${opts.map((m,i)=>`<button class="nv card glass ${u.timer===m||(!u.timer&&!m)?'on':''}" data-t="${m}" ${i===0?'data-first':''} style="height:6rem;justify-content:center;font-size:1.4rem;font-weight:800;${(u.timer||0)===m?'outline:3px solid var(--ac)':''}">${m?m+' 分':'つかわない'}</button>`).join('')}</div></div>`);
  $$('[data-t]',el).forEach(b=>b.addEventListener('click',()=>{u.timer=+b.dataset.t;TC2.touch();TC2.toast(u.timer?`${I('clock')} 1日 ${u.timer} 分にしました`:'タイマーをオフにしました');timerApp()}));
  TC2.hints([['a','えらぶ'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* time reward: every 10 minutes of TC2 open */
setInterval(()=>{const u=TC2.user;if(!u||document.hidden)return;u.trw=(u.trw||0)+15;if(u.trw>=600){u.trw-=600;TC2.addCoins(100,'時間報酬（10分ごと）',true)}},15000);
Object.assign(TC2.sysApps,{
  missions:{id:'missions',name:'ミッション',en:'DAILY MISSIONS',icon:'flag',bg:'linear-gradient(145deg,#f5b74a,#e07a1c)',desc:'毎日3つのミッション。たっせいするとコインがもらえます。3つ全部でボーナスとくじ引き券。',open:()=>missionApp(),dot:()=>TC2.missionReady()},
  kuji:{id:'kuji',name:'くじ引き',en:'LUCKY WHEEL',icon:'gift',bg:'linear-gradient(145deg,#f28ab0,#d9466f)',desc:'1日1回むりょうで回せるくじ。最大1000コイン。',open:()=>kujiApp(),dot:()=>TC2.user&&(TC2.user.kujiDay!==today()||TC2.user.kujiT>0)},
  records:{id:'records',name:'きろく',en:'RECORDS',icon:'crown',bg:'linear-gradient(145deg,#8a7ad6,#5b4ab0)',desc:'プレイ回数、あそんだ時間、トロフィー、よく遊んだゲームなど、あなたのきろく。',open:()=>recordsApp()},
  random:{id:'random',name:'おまかせ',en:'RANDOM PLAY',icon:'star',bg:'linear-gradient(145deg,#5cc8c0,#2a9a92)',desc:'持っているゲームから1本をえらんで、すぐに始めます。ジャンルもえらべます。',open:()=>randomApp()},
  timer:{id:'timer',name:'タイマー',en:'PLAY TIMER',icon:'clock',bg:'linear-gradient(145deg,#9aa6b8,#5a6a80)',desc:'1日にあそぶ時間をきめておくと、その時間になったらお知らせします。',open:()=>timerApp()},
});
const oTiles=TC2.sysTiles;TC2.sysTiles=()=>{const a=TC2.sysApps;const o=oTiles();return [a.missions,a.kuji,a.random,...o.slice(0,1),a.records,...o.slice(1),a.timer]};
})();
