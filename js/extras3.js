/* TC2 extra software 3: Music player, Fullscreen clock, Power options */
(function(){
const {$,$$,esc}=TC2;const CAT=TC2_CATALOG;
const screen=(id,body)=>{const el=TC2._show(id,`${TC2._topbar('')}${body}`,{onBack:()=>TC2.go('home')});TC2._wireTop(el);return el};
/* ---------- player core (lives outside screens so music keeps playing) ---------- */
const M={q:[],i:-1,src:null,playing:false,yt:null,au:new Audio(),files:[]};M.au.addEventListener('ended',()=>next());
let host=document.createElement('div');host.id='musicHost';host.style.cssText='position:fixed;width:1px;height:1px;left:-10px;bottom:0;opacity:0;pointer-events:none';document.body.appendChild(host);
const ytId=u=>{const m=String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:null)};
function stopAll(){M.au.pause();host.innerHTML='';TC2.bgm&&TC2.bgm.stop&&!TC2.curGame&&TC2.bgm.stop();M.playing=false}
function play(i){if(i<0||i>=M.q.length)return;stopAll();M.i=i;const t=M.q[i];M.playing=true;TC2.audioInit&&TC2.audioInit();
  if(t.k==='yt'){host.innerHTML=`<iframe width="200" height="120" allow="autoplay;encrypted-media" src="https://www.youtube-nocookie.com/embed/${t.id}?autoplay=1&playsinline=1&enablejsapi=1"></iframe>`}
  else if(t.k==='file'){M.au.src=t.url;M.au.volume=Math.min(1,(TC2.user?TC2.user.settings.audio.master:.8));M.au.play().catch(()=>{})}
  else if(t.k==='game'){TC2.bgm.play(t.genre,t.gid)}
  TC2.toast(`${I('music')} 再生中：${esc(t.title)}`);refresh()}
function next(){if(M.q.length)play((M.i+1)%M.q.length)}
function prev(){if(M.q.length)play((M.i-1+M.q.length)%M.q.length)}
function toggle(){if(!M.playing){play(Math.max(0,M.i));return}stopAll();refresh()}
TC2.music=M;TC2.musicCtl={play,next,prev,toggle,stop:()=>{stopAll();refresh()}};
// pause user music while a game is running, resume afterwards
let wasPlaying=false;setInterval(()=>{if(TC2.curGame&&M.playing&&M.q[M.i]&&M.q[M.i].k!=='game'){wasPlaying=true;stopAll()}else if(!TC2.curGame&&wasPlaying){wasPlaying=false;play(M.i)}},1000);
function refresh(){if(TC2.screen==='music')musicApp(true)}
function musicApp(keep){const cur=M.q[M.i];
  const el=screen('music',`<div class="grid scroll"><div class="secT">${I('music')}ミュージック<small>YouTube・自分のファイル・ゲームのオリジナル音楽。ほかの画面に行っても流れつづけます（ゲーム中はお休み）</small></div>
   <div class="card glass" style="height:auto;padding:1.4rem 1.8rem;gap:1.4rem;max-width:64rem"><span class="tile" style="width:5rem;height:5rem;border-radius:1rem;display:grid;place-items:center;background:var(--ac);color:#fff">${I('music','2.2rem')}</span>
     <span style="flex:1;min-width:0"><small style="color:var(--tx2)">${M.playing?'再生中':'停止中'}</small><div style="font-size:1.4rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${cur?esc(cur.title):'曲をえらんでください'}</div></span>
     <button class="nv btnS glass" data-m="prev">${I('back')}</button><button class="nv btnP" data-m="toggle" data-first>${I(M.playing?'pause':'play')}${M.playing?'とめる':'再生'}</button><button class="nv btnS glass" data-m="next"><span style="display:inline-block;transform:scaleX(-1)">${I('back')}</span></button></div>
   <div class="secT">${I('plus')}曲を追加</div><div class="btns"><button class="nv btnS glass" data-add="yt">${I('play')}YouTubeのURL</button><button class="nv btnS glass" data-add="file">${I('dl')}ファイル（mp3など）</button><button class="nv btnS glass" data-add="game">${I('pad')}ゲームの音楽をぜんぶ入れる</button><button class="nv btnS glass" data-add="clear">${I('trash')}リストを空に</button></div>
   <div class="secT">${I('grid')}プレイリスト（${M.q.length}曲）</div><div style="max-width:64rem">${M.q.map((t,i)=>`<button class="nv srow" data-q="${i}"><span class="si">${I(t.k==='yt'?'play':t.k==='file'?'music':'pad')}</span><span class="st"><b>${esc(t.title)}</b><small>${{yt:'YouTube',file:'ファイル',game:'ゲームのオリジナル音楽'}[t.k]}</small></span><span class="sv">${i===M.i&&M.playing?'再生中':''}</span></button>`).join('')||'<div class="lead">まだ曲がありません。上のボタンから追加してね。</div>'}</div>
   <input type="file" id="mf" accept="audio/*" multiple hidden></div>`);
  $$('[data-m]',el).forEach(b=>b.addEventListener('click',()=>TC2.musicCtl[b.dataset.m]()));
  $$('[data-q]',el).forEach(b=>b.addEventListener('click',()=>play(+b.dataset.q)));
  $('#mf',el).addEventListener('change',e=>{[...e.target.files].forEach(f=>M.q.push({k:'file',title:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)}));if(M.i<0)play(M.q.length-e.target.files.length);else refresh()});
  $$('[data-add]',el).forEach(b=>b.addEventListener('click',async()=>{const k=b.dataset.add;
    if(k==='file'){$('#mf',el).click();return}
    if(k==='clear'){stopAll();M.q=[];M.i=-1;refresh();return}
    if(k==='game'){const seen=new Set();CAT.filter(g=>TC2.owned(g)).forEach(g=>{if(seen.size<60&&!seen.has(g.id)){seen.add(g.id);M.q.push({k:'game',title:g.t+' のテーマ',gid:g.id,genre:g.g})}});TC2.toast(`${I('music')} ゲームの音楽を ${seen.size} 曲入れました`);refresh();return}
    if(k==='yt'){const v=await new Promise(r=>{const m=TC2.modal(`<h2>YouTubeを追加</h2><div class="lead">動画のURL（youtube.com や youtu.be）を入れてください</div><div class="field"><input class="nv" data-osk="abc" placeholder="https://youtu.be/..." data-first></div><div class="field"><input class="nv" data-osk="ja" placeholder="曲の名前（なくてもOK）"></div><div class="btns"><button class="nv btnP" data-ok>${I('plus')}追加</button><button class="nv btnS glass" data-no>やめる</button></div>`,{onClose:()=>r(null)});
        $('[data-ok]',m.box).addEventListener('click',()=>{const ins=$$('input',m.box);const x=[ins[0].value,ins[1].value];m.close();r(x)});$('[data-no]',m.box).addEventListener('click',()=>{m.close();r(null)})});
      if(!v)return;const id=ytId(v[0].trim());if(!id){TC2.toast('YouTubeのURLが読み取れませんでした');return}M.q.push({k:'yt',id,title:v[1]||('YouTube '+id)});play(M.q.length-1)}}));
  TC2.hints([['a','えらぶ'],['b','ホーム']]);TC2.setBg(TC2_ART.welcome)}

/* ---------- fullscreen clock ---------- */
function clockApp(){const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(160deg,#0f1530,#1d2a4a);color:#fff;cursor:pointer;user-select:none';
  el.innerHTML='<div id="ck1" style="font-size:min(26vw,40vh);font-weight:800;letter-spacing:.02em;line-height:1;font-variant-numeric:tabular-nums"></div><div id="ck2" style="font-size:min(4vw,5vh);opacity:.75;margin-top:2vh"></div><div style="position:absolute;bottom:3vh;font-size:.95rem;opacity:.45">タップかボタンでもどる</div>';document.body.appendChild(el);
  const W='日月火水木金土';const tick=()=>{const d=new Date();$('#ck1',el).textContent=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');$('#ck2',el).textContent=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日（${W[d.getDay()]}）　${String(d.getSeconds()).padStart(2,'0')}秒`};tick();const iv=setInterval(tick,1000);
  const close=()=>{clearInterval(iv);el.remove();TC2.popLayer(L)};const L=TC2.pushLayer({root:el,nav:false,onBtn:()=>{close();return true}});el.addEventListener('click',close)}

/* ---------- power ---------- */
TC2.sleep=function(msg){const el=document.createElement('div');el.style.cssText='position:fixed;inset:-200px 0;z-index:400;background:#000;opacity:0;transition:opacity .6s;cursor:pointer';el.innerHTML=msg?`<div style="position:absolute;top:50%;width:100%;text-align:center;color:#555;font-size:1.1rem">${msg}</div>`:'';document.body.appendChild(el);requestAnimationFrame(()=>el.style.opacity='1');
  const wasGame=TC2.curGame&&!TC2.curGame.api.paused;let open=false;const t0=Date.now();
  const wake=()=>{if(open||Date.now()-t0<500)return;open=true;el.style.opacity='0';setTimeout(()=>el.remove(),600);TC2.popLayer(L);removeEventListener('keydown',kd,true);TC2.sfx&&TC2.sfx('ok')};
  const kd=e=>{e.preventDefault();e.stopPropagation();wake()};addEventListener('keydown',kd,true);
  const L=TC2.pushLayer({root:el,nav:false,onBtn:()=>{wake();return true}});el.addEventListener('pointerdown',wake);if(wasGame)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))};
TC2.powerMenu=async function(){const v=await TC2.choose('電源オプション','',[{label:'スリープ',icon:'moon',sub:'画面を暗くする。ボタンかタップでもどる',value:'sleep'},{label:'再起動',icon:'refresh',sub:'TC2を読み込み直す',value:'reboot'},{label:'電源を切る',icon:'power',sub:'タブを閉じる（閉じられないときは画面を消す）',value:'off'}],{cols:3});
  if(v==='sleep')setTimeout(()=>TC2.sleep(),200);
  if(v==='reboot'){TC2.saveAll&&TC2.saveAll();document.body.style.transition='opacity .4s';document.body.style.opacity='0';setTimeout(()=>location.reload(),450)}
  if(v==='off'){TC2.musicCtl.stop();if(TC2.curGame)TC2.curGame.quit(true);setTimeout(()=>{try{window.close()}catch(e){}setTimeout(()=>{if(!window.closed)TC2.sleep('電源オフ　ボタンかタップで起動')},300)},200)}};

Object.assign(TC2.sysApps,{
  music:{id:'music',name:'ミュージック',en:'MUSIC',icon:'music',bg:'linear-gradient(145deg,#ff8a7a,#d9466f)',desc:'YouTube・自分の音楽ファイル・ゲームのオリジナル音楽を流せるプレイヤー。',open:()=>musicApp()},
  bigclock:{id:'bigclock',name:'時計',en:'CLOCK',icon:'clock',bg:'linear-gradient(145deg,#4a5a8a,#1f2a4a)',desc:'大きな時計を全画面で表示します。',open:()=>clockApp()},
  power:{id:'power',name:'電源',en:'POWER',icon:'power',bg:'linear-gradient(145deg,#6a7080,#3a3f4a)',desc:'スリープ・再起動・電源を切る。',open:()=>TC2.powerMenu()},
});
const oT=TC2.sysTiles;TC2.sysTiles=()=>{const o=oT();if(!o.length)return o;const a=TC2.sysApps;return [...o,a.music,a.bigclock,a.power]};
})();
