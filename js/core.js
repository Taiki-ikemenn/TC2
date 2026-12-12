/* TC2 core: storage, users, input (pad / touch / keyboard), spatial navigation, sound, UI helpers */
(function(){
const TC2=window.TC2={ver:'1.0.0',games:{},boards:{}};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
TC2.$=$;TC2.$$=$$;
TC2.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
TC2.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
TC2.fmt=n=>Number(n||0).toLocaleString('ja-JP');

/* ================= storage / users ================= */
const IDX='tc2_index', UK=id=>'tc2_user_'+id;
const load=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){console.warn(e)}};
const idx=load(IDX,{users:[],last:null,device:TC2.uid()});put(IDX,idx);
TC2.index=idx;
TC2.defSettings=()=>({theme:'light',sfx:true,vol:.6,glyph:'auto',tpad:'auto',scale:1,
  sync:{settings:true,saves:true,trophies:true,coins:true,stats:true}});
TC2.newUser=(name,avatar)=>({id:TC2.uid(),name,avatar,created:Date.now(),updated:Date.now(),link:null,
  settings:TC2.defSettings(),coins:500,owned:{},fav:{},saves:{},stats:{},trophies:{},recent:[]});
TC2.users=()=>idx.users.map(id=>load(UK(id),null)).filter(Boolean);
TC2.getUser=id=>load(UK(id),null);
TC2.saveUser=(u,silent)=>{u.updated=Date.now();put(UK(u.id),u);if(!idx.users.includes(u.id)){idx.users.push(u.id);put(IDX,idx)}
  if(!silent&&TC2.user&&u.id===TC2.user.id&&TC2.cloud&&u.link)TC2.cloud.schedule()};
TC2.deleteUser=id=>{localStorage.removeItem(UK(id));idx.users=idx.users.filter(x=>x!==id);if(idx.last===id)idx.last=null;put(IDX,idx)};
TC2.setLast=id=>{idx.last=id;put(IDX,idx)};
TC2.user=null;
TC2.touch=()=>{if(TC2.user)TC2.saveUser(TC2.user)};
/* per-game helpers */
TC2.stat=(gid,fn)=>{const u=TC2.user;if(!u)return;const s=u.stats[gid]||(u.stats[gid]={plays:0,wins:0,best:null,last:0,time:0});fn(s);TC2.touch();return s};
TC2.addCoins=(n,why)=>{const u=TC2.user;if(!u||!n)return;u.coins=Math.max(0,(u.coins||0)+n);TC2.touch();if(n>0){TC2.toast(`${I('coin')} <b>+${n}</b> コイン${why?'　'+TC2.esc(why):''}`);TC2.sfx('coin')}
  document.dispatchEvent(new CustomEvent('tc2:coins'))};
TC2.trophy=(gid,key,name)=>{const u=TC2.user;if(!u)return;const t=u.trophies[gid]||(u.trophies[gid]={});if(t[key])return;t[key]={n:name,t:Date.now()};TC2.touch();
  TC2.toast(`${I('trophy')} トロフィー獲得　<b>${TC2.esc(name)}</b>`);TC2.sfx('trophy')};
TC2.trophyCount=u=>Object.values((u||TC2.user||{}).trophies||{}).reduce((a,t)=>a+Object.keys(t).length,0);

/* ================= theme / scale ================= */
TC2.applySettings=()=>{const s=(TC2.user&&TC2.user.settings)||TC2.defSettings();
  document.documentElement.dataset.theme=s.theme==='dark'?'dark':'light';fit()};
function fit(){const w=innerWidth,h=innerHeight;let s=Math.min(w/1680,h/945);
  if(w<h) s=Math.min(w/1000,h/1500);
  const us=(TC2.user&&TC2.user.settings&&TC2.user.settings.scale)||1;
  s=Math.max(.52,Math.min(1.6,s))*us;document.documentElement.style.setProperty('--s',s)}
addEventListener('resize',fit);fit();

/* ================= sound ================= */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
TC2.tone=(f,d=.08,type='sine',v=.25,when=0,slide)=>{const s=TC2.user?TC2.user.settings:null;if(s&&!s.sfx)return;const a=ac();if(!a)return;
  const t=a.currentTime+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  const vol=v*((s&&s.vol!=null)?s.vol:.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.02)};
TC2.noise=(d=.15,v=.2,when=0,hp=800)=>{const s=TC2.user?TC2.user.settings:null;if(s&&!s.sfx)return;const a=ac();if(!a)return;const t=a.currentTime+when;
  const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;
  const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=b;f.type='highpass';f.frequency.value=hp;
  g.gain.setValueAtTime(v*((s&&s.vol!=null)?s.vol:.6),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(f).connect(g).connect(a.destination);src.start(t)};
TC2.sfx=n=>{switch(n){
  case'move':TC2.tone(1250,.035,'sine',.07);break;
  case'ok':TC2.tone(880,.06,'sine',.16);TC2.tone(1320,.09,'sine',.14,.05);break;
  case'back':TC2.tone(700,.06,'sine',.13);TC2.tone(520,.08,'sine',.11,.04);break;
  case'err':TC2.tone(220,.14,'triangle',.2);break;
  case'coin':TC2.tone(1320,.06,'square',.08);TC2.tone(1760,.14,'square',.08,.06);break;
  case'trophy':[784,988,1175,1568].forEach((f,i)=>TC2.tone(f,.18,'triangle',.16,i*.08));break;
  case'win':[523,659,784,1047].forEach((f,i)=>TC2.tone(f,.22,'triangle',.18,i*.1));break;
  case'lose':[392,330,262].forEach((f,i)=>TC2.tone(f,.25,'triangle',.16,i*.13));break;
  case'place':TC2.tone(420,.05,'triangle',.22);TC2.noise(.04,.08,0,2000);break;
  case'pop':TC2.tone(660,.05,'sine',.18,0,990);break;
  case'hit':TC2.noise(.06,.18,0,1200);TC2.tone(180,.06,'square',.08);break;
  case'boom':TC2.noise(.35,.3,0,200);break;
  case'start':TC2.tone(392,.1,'sine',.15);TC2.tone(587,.1,'sine',.15,.09);TC2.tone(784,.18,'sine',.15,.18);break;
}};

/* ================= input ================= */
const layers=[];TC2.layers=layers;
TC2.dev='kb';
const held={};TC2.held=held; // merged held state
TC2.padHeld=[]; // per source
TC2.pushLayer=l=>{layers.push(l);if(l.nav!==false)setTimeout(()=>ensureFocus(l),0);return l};
TC2.popLayer=l=>{const i=layers.indexOf(l);if(i>=0)layers.splice(i,1);const t=top();if(t&&t.nav!==false)ensureFocus(t);updateHints()};
const top=()=>layers[layers.length-1];TC2.topLayer=top;
function setDev(d){if(TC2.dev===d)return;TC2.dev=d;document.body.dataset.dev=d;updateHints();document.dispatchEvent(new CustomEvent('tc2:dev'))}
TC2.press=(btn,src='kb',pad=0,repeat=false)=>{
  const l=top();if(!l)return;
  if(!repeat&&btn!=='up'&&btn!=='down'&&btn!=='left'&&btn!=='right')unlockAudio();
  if(l.onBtn&&l.onBtn(btn,{src,pad,repeat})===true)return;
  if(l.nav===false)return;
  if(['up','down','left','right'].includes(btn)){navMove(l,btn);return}
  if(btn==='a'){const f=l.focus;if(f&&document.contains(f)){TC2.sfx('ok');f.dispatchEvent(new MouseEvent('click',{bubbles:true}))}return}
  if(btn==='b'||btn==='esc'){if(l.onBack){TC2.sfx('back');l.onBack()}return}
  if(btn==='home'){TC2.controlCenter&&TC2.controlCenter();return}
};
function unlockAudio(){ac()}
TC2.setHeld=(btn,v,src)=>{held[btn]=v};
/* keyboard */
const KM={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right',
  Enter:'a',' ':'a',z:'a',Z:'a',x:'b',X:'b',Backspace:'b',Escape:'esc',c:'x',C:'x',v:'y',V:'y',q:'l',Q:'l',e:'r',E:'r',h:'home',H:'home',p:'start',P:'start',Tab:'select'};
addEventListener('keydown',e=>{
  const inInput=document.activeElement&&document.activeElement.tagName==='INPUT';
  let b=KM[e.key];if(!b)return;
  if(inInput&&!['Enter','Escape','ArrowUp','ArrowDown','Tab'].includes(e.key))return;
  setDev('kb');e.preventDefault();
  const hb=b==='esc'?'b':b;held[hb]=true;
  const l=top();const isNav=['up','down','left','right'].includes(b);
  if(e.repeat&&!(isNav&&l&&l.nav!==false))return;
  if(b==='esc'&&l&&l.game) b='start';
  TC2.press(b,'kb',0,e.repeat);
});
addEventListener('keyup',e=>{let b=KM[e.key];if(!b)return;if(b==='esc')b='b';held[b]=false});
/* gamepad */
const PM={0:'a',1:'b',2:'x',3:'y',4:'l',5:'r',6:'l2',7:'r2',8:'select',9:'start',12:'up',13:'down',14:'left',15:'right',16:'home'};
const pstate={};TC2.pads={};
function pollPads(t){
  const pads=navigator.getGamepads?navigator.getGamepads():[];
  for(const gp of pads){if(!gp)continue;
    const st=pstate[gp.index]||(pstate[gp.index]={b:{},rep:{}});
    const cur={};
    gp.buttons.forEach((bt,i)=>{const n=PM[i];if(n)cur[n]=cur[n]||bt.pressed||bt.value>.5});
    const ax=gp.axes[0]||0,ay=gp.axes[1]||0;
    if(ax<-.5)cur.left=true;if(ax>.5)cur.right=true;if(ay<-.5)cur.up=true;if(ay>.5)cur.down=true;
    TC2.pads[gp.index]={held:cur,axes:[ax,ay,gp.axes[2]||0,gp.axes[3]||0],id:gp.id};
    for(const n in cur){
      if(cur[n]&&!st.b[n]){setDev('pad');TC2.padId=gp.id;let bb=n;if(bb==='select'&&!(top()&&top().game))bb='home';TC2.press(bb,'pad',gp.index);st.rep[n]=t+380}
      else if(cur[n]&&st.b[n]&&['up','down','left','right'].includes(n)&&t>st.rep[n]){TC2.press(n,'pad',gp.index,true);st.rep[n]=t+105}
    }
    for(const n in st.b)if(st.b[n]&&!cur[n]){}
    st.b=cur;
  }
  // merged held
  const m={};for(const k in TC2.pads){const h=TC2.pads[k].held;for(const n in h)if(h[n])m[n]=true}
  TC2.padMerged=m;
  requestAnimationFrame(pollPads);
}
requestAnimationFrame(pollPads);
TC2.isHeld=(b,pad)=>{if(pad!=null&&pad!=='kb'){const p=TC2.pads[pad];return !!(p&&p.held[b])}if(pad==='kb')return !!held[b];return !!held[b]||!!(TC2.padMerged&&TC2.padMerged[b])};
addEventListener('gamepadconnected',e=>{setDev('pad');TC2.padId=e.gamepad.id;TC2.toast(`${I('pad')} コントローラーを接続しました`);document.dispatchEvent(new CustomEvent('tc2:dev'))});
addEventListener('gamepaddisconnected',()=>{TC2.toast(`${I('pad')} コントローラーが外れました`)});
/* touch / mouse */
addEventListener('pointerdown',e=>{setDev(e.pointerType==='mouse'?'kb':'touch');unlockAudio();
  const l=top();if(!l||l.nav===false)return;const nv=e.target.closest&&e.target.closest('.nv');if(nv&&l.root.contains(nv))focusEl(l,nv,true)},true);

/* ================= spatial navigation ================= */
function vis(el){const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&!el.closest('.hidden')}
function navEls(l){return $$('.nv',l.root).filter(el=>vis(el)&&!el.disabled)}
function ensureFocus(l){if(l.focus&&document.contains(l.focus)&&vis(l.focus)){focusEl(l,l.focus,true);return}
  const els=navEls(l);const pref=l.root.querySelector('.nv[data-first]')||els[0];if(pref)focusEl(l,pref,true)}
TC2.ensureFocus=()=>{const l=top();if(l&&l.nav!==false)ensureFocus(l)};
function focusEl(l,el,silent){if(l.focus&&l.focus!==el)l.focus.classList.remove('f');l.focus=el;el.classList.add('f');
  if(el.tagName==='INPUT'&&TC2.dev!=='pad'){}
  const sc=el.closest('.scroll,.hscroll');if(sc){const r=el.getBoundingClientRect(),s=sc.getBoundingClientRect();
    if(sc.classList.contains('scroll')){if(r.top<s.top+40)sc.scrollBy({top:r.top-s.top-60,behavior:'smooth'});else if(r.bottom>s.bottom-40)sc.scrollBy({top:r.bottom-s.bottom+90,behavior:'smooth'})}
    else{if(r.left<s.left+40)sc.scrollBy({left:r.left-s.left-80,behavior:'smooth'});else if(r.right>s.right-40)sc.scrollBy({left:r.right-s.right+120,behavior:'smooth'})}}
  if(!silent)TC2.sfx('move');l.onFocus&&l.onFocus(el)}
TC2.focus=(el,silent)=>{const l=top();if(l)focusEl(l,el,silent)};
function navMove(l,dir){
  const cur=l.focus&&document.contains(l.focus)?l.focus:null;const els=navEls(l);if(!els.length)return;
  if(!cur){focusEl(l,els[0]);return}
  if(l.onDir&&l.onDir(dir,cur)===true)return;
  const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;
  let best=null,bs=1e9;
  for(const el of els){if(el===cur)continue;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    let p,s;
    if(dir==='right'){if(x<=cx+2||r.left<c.left+2)continue;p=Math.max(0,r.left-c.right);s=Math.abs(y-cy)}
    if(dir==='left'){if(x>=cx-2||r.right>c.right-2)continue;p=Math.max(0,c.left-r.right);s=Math.abs(y-cy)}
    if(dir==='down'){if(y<=cy+2||r.top<c.top+2)continue;p=Math.max(0,r.top-c.bottom);s=Math.abs(x-cx)}
    if(dir==='up'){if(y>=cy-2||r.bottom>c.bottom-2)continue;p=Math.max(0,c.top-r.bottom);s=Math.abs(x-cx)}
    const sc=p+s*2.2;if(sc<bs){bs=sc;best=el}}
  if(best)focusEl(l,best);
}

/* ================= hints ================= */
let curHints=[];
const GL={xbox:{a:'A',b:'B',x:'X',y:'Y'},ps:{a:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',b:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>',x:'<svg viewBox="0 0 24 24"><rect x="5.5" y="5.5" width="13" height="13" stroke="currentColor" stroke-width="2.6" fill="none"/></svg>',y:'<svg viewBox="0 0 24 24"><path d="M12 4.5l8 14H4z" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round"/></svg>'},
  kb:{a:'Enter',b:'Esc',x:'C',y:'V',l:'Q',r:'E',start:'P',home:'H',select:'Tab',dir:'矢印'}};
TC2.glyphStyle=()=>{const s=TC2.user?TC2.user.settings.glyph:'auto';if(s&&s!=='auto')return s;const id=(TC2.padId||'').toLowerCase();return /054c|dualsense|dualshock|playstation|wireless controller/.test(id)?'ps':'xbox'};
TC2.glyph=b=>{if(TC2.dev==='kb'&&GL.kb[b])return `<i class="gb sq">${GL.kb[b]}</i>`;
  const st=TC2.glyphStyle();if(GL[st][b])return `<i class="gb">${GL[st][b]}</i>`;
  const m={l:'L',r:'R',start:'<svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>',home:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>',select:'SEL',dir:'<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>'};
  return `<i class="gb sq">${m[b]||b.toUpperCase()}</i>`};
TC2.hints=arr=>{curHints=arr||[];updateHints()};
TC2.getHints=()=>curHints.slice();
function updateHints(){let el=$('#hints');if(!el)return;if(TC2.dev==='touch'){el.innerHTML='';return}
  el.innerHTML=curHints.map(([b,t])=>`<span>${TC2.glyph(b)}${TC2.esc(t)}</span>`).join('')}

/* ================= UI helpers ================= */
TC2.toast=(html,ms=2600)=>{const box=$('#toasts');const t=document.createElement('div');t.className='toast glass2';t.innerHTML=html;box.appendChild(t);
  setTimeout(()=>{t.style.transition='opacity .4s,transform .4s';t.style.opacity=0;t.style.transform='translateY(-.6rem)';setTimeout(()=>t.remove(),400)},ms)};
TC2.modal=(html,opt={})=>{const back=document.createElement('div');back.className='modalBack';
  back.innerHTML=`<div class="modal glass2 ${opt.cls||''}" style="${opt.style||''}">${opt.noClose?'':`<button class="nv btnR glass mx" data-x>${I('x')}</button>`}${html}</div>`;
  document.body.appendChild(back);const prevHints=curHints;
  const m={el:back,box:back.firstElementChild,closed:false,close(v){if(m.closed)return;m.closed=true;TC2.popLayer(m.layer);back.remove();TC2.hints(prevHints);opt.onClose&&opt.onClose(v)}};
  m.layer=TC2.pushLayer({root:back,onBack:()=>{if(!opt.noClose)m.close()},onBtn:opt.onBtn?(b,e)=>opt.onBtn(b,e,m):null,modal:true});
  back.addEventListener('click',e=>{if(e.target===back&&!opt.noClose)m.close();const x=e.target.closest('[data-x]');if(x)m.close()});
  TC2.hints(opt.hints||[['a','決定'],['b','もどる']]);
  return m};
TC2.choose=(title,lead,options,opt={})=>new Promise(res=>{
  const html=`<h2>${title}</h2>${lead?`<div class="lead">${lead}</div>`:''}<div class="opts" style="${opt.cols?`grid-template-columns:repeat(${opt.cols},1fr)`:''}">${options.map((o,i)=>`
    <button class="nv opt glass ${o.dis?'dis':''}" data-i="${i}" ${i===(opt.first||0)?'data-first':''}><span class="oi">${I(o.icon||'chev')}</span><span><b>${o.label}</b>${o.sub?`<small>${o.sub}</small>`:''}</span></button>`).join('')}</div>`;
  let done=false;const m=TC2.modal(html,{onClose:()=>{if(!done)res(null)},style:opt.width?`width:${opt.width}`:'',noClose:opt.noClose});
  $$('.opt',m.box).forEach(b=>b.addEventListener('click',()=>{const o=options[+b.dataset.i];if(o.dis){TC2.sfx('err');if(o.disMsg)TC2.toast(o.disMsg);return}done=true;m.close();res(o.value!==undefined?o.value:+b.dataset.i)}));
});
TC2.confirm=(title,lead,yes='はい',no='いいえ')=>TC2.choose(title,lead,[{label:yes,icon:'check',value:true},{label:no,icon:'x',value:false}],{cols:2,width:'44rem'}).then(v=>!!v);

/* ================= on-screen keyboard (for controllers) ================= */
const HIRA='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよわをらりるれろんゃゅょっーぁぃぅぇぉ、。！？';
const ALNUM='abcdefghijklmnopqrstuvwxyz0123456789@._-+!?#';
const DAK={'か':'が','き':'ぎ','く':'ぐ','け':'げ','こ':'ご','さ':'ざ','し':'じ','す':'ず','せ':'ぜ','そ':'ぞ','た':'だ','ち':'ぢ','つ':'づ','て':'で','と':'ど','は':'ば','ひ':'び','ふ':'ぶ','へ':'べ','ほ':'ぼ','う':'ゔ'};
const HAN={'は':'ぱ','ひ':'ぴ','ふ':'ぷ','へ':'ぺ','ほ':'ぽ','ば':'ぱ','び':'ぴ','ぶ':'ぷ','べ':'ぺ','ぼ':'ぽ'};
const toKata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
TC2.osk=(input,opt={})=>new Promise(res=>{
  let mode=opt.mode||'hira',caps=false,val=input.value;const max=+input.maxLength>0?+input.maxLength:64;
  const el=document.createElement('div');el.className='osk glass2';document.body.appendChild(el);
  const prevHints=curHints;
  function chars(){if(mode==='hira')return [...HIRA];if(mode==='kata')return [...toKata(HIRA)];return [...(caps?ALNUM.toUpperCase():ALNUM)]}
  function render(keepIdx){const pv=opt.secret?'•'.repeat(val.length):TC2.esc(val);
    el.innerHTML=`<div class="pv">${pv}</div><div class="keys">${chars().map(c=>`<button class="nv k" data-c="${TC2.esc(c)}">${TC2.esc(c)}</button>`).join('')}
    ${mode!=='abc'?`<button class="nv k" data-f="dak">゛</button><button class="nv k" data-f="han">゜</button>`:`<button class="nv k w2" data-f="caps">${caps?'abc':'ABC'}</button>`}
    <button class="nv k w2" data-f="mode">${mode==='hira'?'カナ':mode==='kata'?'英数':'かな'}</button><button class="nv k w2" data-f="sp">スペース</button>
    <button class="nv k w2" data-f="del">${I('back')} 削除</button><button class="nv k w3 dk" data-f="ok">決定</button></div>`;
    const ks=$$('.nv',el);const f=ks[Math.min(keepIdx||0,ks.length-1)];if(f)focusEl(layer,f,true)}
  function idxOf(e){return $$('.nv',el).indexOf(e)}
  el.addEventListener('click',e=>{const k=e.target.closest('.k');if(!k)return;const i=idxOf(k);
    if(k.dataset.c!=null){if(val.length<max)val+=k.dataset.c}
    else{const f=k.dataset.f;
      if(f==='del')val=val.slice(0,-1);
      else if(f==='sp'){if(val.length<max)val+=' '}
      else if(f==='mode')mode=mode==='hira'?'kata':mode==='kata'?'abc':'hira';
      else if(f==='caps')caps=!caps;
      else if(f==='dak'||f==='han'){const last=val.slice(-1);const h=last.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));const map=f==='dak'?DAK:HAN;
        if(map[h]){let r=map[h];if(/[ァ-ヶ]/.test(last))r=toKata(r);val=val.slice(0,-1)+r}}
      else if(f==='ok'){close(true);return}}
    input.value=val;input.dispatchEvent(new Event('input',{bubbles:true}));render(i)});
  const layer=TC2.pushLayer({root:el,onBack:()=>{if(val.length){val=val.slice(0,-1);input.value=val;render(idxOf(layer.focus))}else close(false)},
    onBtn:(b)=>{if(b==='x'){val=val.slice(0,-1);input.value=val;render(idxOf(layer.focus));return true}if(b==='y'){if(val.length<max)val+=' ';input.value=val;render(idxOf(layer.focus));return true}
      if(b==='start'){close(true);return true}if(b==='l'||b==='r'){mode=mode==='hira'?'kata':mode==='kata'?'abc':'hira';render(0);return true}}});
  TC2.hints([['a','入力'],['b','1文字消す'],['y','スペース'],['l','文字の種類'],['start','決定']]);
  function close(ok){TC2.popLayer(layer);el.remove();TC2.hints(prevHints);res(ok?val:null)}
  render(0);
});
/* inputs: on pad -> OSK ; on touch / kb -> native */
document.addEventListener('click',e=>{const inp=e.target.closest&&e.target.closest('input[data-osk]');if(!inp)return;
  if(TC2.dev==='pad'){e.preventDefault();inp.blur();TC2.osk(inp,{mode:inp.dataset.osk,secret:inp.type==='password'})}
  else{inp.focus()}},true);

/* clock */
TC2.timeStr=()=>{const d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
setInterval(()=>$$('.clock').forEach(c=>c.textContent=TC2.timeStr()),5000);

/* loader for game scripts */
const loaded={};
TC2.loadScript=src=>loaded[src]||(loaded[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src+'?v='+TC2.ver;s.onload=res;s.onerror=()=>{delete loaded[src];rej(new Error('load '+src))};document.head.appendChild(s)}));
document.body.dataset.dev='kb';
})();
