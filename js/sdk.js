/* TC2 game SDK: game host, canvas/loop helpers, touch pad, results, board-game kit with NPC search and online play */
(function(){
const {$,$$,esc}=TC2;

/* ---------- drawing helpers ---------- */
const D=TC2.draw={
  rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()},
  stone(c,x,y,r,col,hi,shadow=true){if(shadow){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(x+r*.06,y+r*.14,r,0,7);c.fill()}
    const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,hi||col);g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()},
  wood(c,x,y,w,h,a='#e4b877',b='#d29f5a',r=12){const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;D.rr(c,x,y,w,h,r);c.fill();
    c.save();D.rr(c,x,y,w,h,r);c.clip();c.globalAlpha=.08;c.strokeStyle='#5a3412';for(let i=0;i<w+h;i+=9){c.lineWidth=1+((i*7)%5)/3;c.beginPath();c.moveTo(x+i,y);c.bezierCurveTo(x+i-30,y+h*.3,x+i+30,y+h*.7,x+i-10,y+h);c.stroke()}c.restore()},
  text(c,t,x,y,size,col,align='center',weight=700,base='middle'){c.font=`${weight} ${size}px "Noto Sans JP",sans-serif`;c.fillStyle=col;c.textAlign=align;c.textBaseline=base;c.fillText(t,x,y)},
  ring(c,x,y,r,col='#e9821c',w=4){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,7);c.stroke()},
  focusRect(c,x,y,w,h,r=10,t=0){const a=.65+.35*Math.sin(t*6);c.save();c.strokeStyle=`rgba(233,130,28,${a})`;c.lineWidth=Math.max(3,w*.06);D.rr(c,x+2,y+2,w-4,h-4,r);c.stroke();c.restore()},
  card(c,x,y,w,h,card,opt={}){// card={r:1..13,s:'s|h|d|c',up}
    c.save();if(opt.shadow!==false){c.shadowColor='rgba(0,0,0,.22)';c.shadowBlur=w*.12;c.shadowOffsetY=w*.04}
    D.rr(c,x,y,w,h,w*.09);
    if(!card||!card.up){c.fillStyle=opt.back||'#3a5bb0';c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=Math.max(1,w*.025);D.rr(c,x+w*.09,y+w*.09,w-w*.18,h-w*.18,w*.05);c.stroke();
      c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.moveTo(x+w/2,y+h*.32);c.lineTo(x+w*.66,y+h/2);c.lineTo(x+w/2,y+h*.68);c.lineTo(x+w*.34,y+h/2);c.fill();c.restore();return}
    c.fillStyle='#fffdf8';c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=1;c.stroke();
    const red=card.s==='h'||card.s==='d';const col=red?'#c73b3b':'#24262b';const R=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][card.r];
    D.text(c,R,x+w*.08,y+h*.13,w*.26,col,'left',700);D.suit(c,card.s,x+w*.2,y+h*.29,w*.08,col);
    if(card.r>10){c.fillStyle=red?'rgba(199,59,59,.1)':'rgba(36,38,43,.08)';D.rr(c,x+w*.24,y+h*.24,w*.52,h*.52,w*.06);c.fill();D.text(c,R,x+w/2,y+h/2+w*.02,w*.42,col,'center',700)}
    else D.suit(c,card.s,x+w*.58,y+h*.6,w*.2,col);
    c.restore()},
  suit(c,s,x,y,r,col){c.fillStyle=col;c.beginPath();
    if(s==='h'){c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.4,y-r*.1,x-r*.9,y-r*1.2,x,y-r*.45);c.bezierCurveTo(x+r*.9,y-r*1.2,x+r*1.4,y-r*.1,x,y+r*.9);c.fill()}
    else if(s==='d'){c.moveTo(x,y-r);c.lineTo(x+r*.75,y);c.lineTo(x,y+r);c.lineTo(x-r*.75,y);c.fill()}
    else if(s==='s'){c.moveTo(x,y-r);c.bezierCurveTo(x+r*1.4,y,x+r*.8,y+r*.9,x+r*.1,y+r*.45);c.lineTo(x+r*.35,y+r);c.lineTo(x-r*.35,y+r);c.lineTo(x-r*.1,y+r*.45);c.bezierCurveTo(x-r*.8,y+r*.9,x-r*1.4,y,x,y-r);c.fill()}
    else{[[0,-.45],[-.5,.15],[.5,.15]].forEach(([a,b])=>{c.beginPath();c.arc(x+a*r,y+b*r,r*.42,0,7);c.fill()});c.beginPath();c.moveTo(x-r*.12,y);c.lineTo(x-r*.3,y+r);c.lineTo(x+r*.3,y+r);c.lineTo(x+r*.12,y);c.fill()}}
};
TC2.deck=(n=1)=>{const d=[];for(let k=0;k<n;k++)for(const s of 'shdc')for(let r=1;r<=13;r++)d.push({r,s,up:false});return TC2.shuffle(d)};
TC2.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
TC2.rng=seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const rem=()=>parseFloat(getComputedStyle(document.documentElement).fontSize)||16;TC2.rem=rem;


/* ===== game families: one file serves many catalog entries (g.f = family, g.p = params) ===== */
TC2.fam=TC2.fam||{};
TC2.ensureGame=async function(g){if(TC2.games[g.id])return;if(g.f==='g3d'&&!window.THREE)await TC2.loadScript('lib/three.min.js');if(g.f){if(!TC2.fam[g.f])await TC2.loadScript('games/'+g.f+'.js');TC2.fam[g.f](g,g.p||{})}else await TC2.loadScript('games/'+g.id+'.js')};
/* arcade frame: fixed logical W x H area scaled into the stage. o={W,H,bg,outer,init(G),step(G,dt),draw(G,ctx),btn(G,k),tap(G,x,y),drag(G,x,y),up(G,x,y),hints,tpad,coinDiv} */
TC2.arcade=function(api,o){
  const C=api.canvas(),ctx=C.ctx,F={s:1,x0:0,y0:0};
  const G={W:o.W,H:o.H,t:0,over:false,api,ctx,rnd:Math.random,
    end(score,e={}){if(G.over)return;G.over=true;const mode=e.mode||'high';const nb=score!=null&&e.noBest!==true?api.best(score,mode):false;if(e.win)api.win();
      const c=e.coins!=null?e.coins:Math.max(1,Math.min(60,Math.round((score||0)/(o.coinDiv||10))));if(c>0)TC2.addCoins(c,api.g.t);
      api.after(e.delay||700,()=>api.result({title:e.title||(score+(e.unit||'')),win:e.win===undefined?null:e.win,sub:e.sub,lines:[...(score!=null?[[e.label||'スコア',score+(e.unit||'')+(nb?'（ベスト）':'')]]:[]),...(e.lines||[])]}))}};
  const toL=ev=>{const r=C.cv.getBoundingClientRect();return [(ev.clientX-r.left-F.x0)/F.s,(ev.clientY-r.top-F.y0)/F.s]};
  C.cv.style.touchAction='none';
  C.cv.addEventListener('pointerdown',ev=>{if(api.paused||G.over)return;G.ptr=true;const [x,y]=toL(ev);G.px=x;G.py=y;o.tap&&o.tap(G,x,y,ev)});
  C.cv.addEventListener('pointermove',ev=>{if(api.paused||G.over)return;const [x,y]=toL(ev);G.px=x;G.py=y;if(o.drag&&(G.ptr||o.hover))o.drag(G,x,y,ev)});
  addEventListener('pointerup',ev=>{if(!G.ptr)return;G.ptr=false;if(api.paused||G.over)return;const [x,y]=toL(ev);o.up&&o.up(G,x,y,ev)});
  o.init(G);
  api.loop((dt,t)=>{G.t=t;if(dt&&!G.over&&o.step)o.step(G,dt);const R=TC2.rem(),w=C.w,h=C.h,top=4.6*R,bot=(o.botPad==null?1.2:o.botPad)*R;
    F.s=Math.min(w/o.W,(h-top-bot)/o.H);F.x0=(w-o.W*F.s)/2;F.y0=top+(h-top-bot-o.H*F.s)/2;
    ctx.clearRect(0,0,w,h);ctx.fillStyle=o.outer||'#e9eef4';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(F.x0,F.y0);ctx.scale(F.s,F.s);
    ctx.fillStyle='rgba(30,40,60,.12)';TC2.draw.rr(ctx,4,8,o.W,o.H,18);ctx.fill();TC2.draw.rr(ctx,0,0,o.W,o.H,18);ctx.save();ctx.clip();ctx.fillStyle=o.bg||'#fbfaf7';ctx.fillRect(0,0,o.W,o.H);o.draw(G,ctx);ctx.restore();ctx.restore()});
  if(o.tpad!==false)api.tpad(o.tpad||{dpad:true,btns:['a','b']});
  api.hints(o.hints||[['dir','うごく'],['a','けってい'],['start','ポーズ']]);
  return {onBtn(k){if(!G.over&&o.btn)o.btn(G,k)}};
};
/* grid cursor helper for puzzle families */
TC2.gridUI=function(cols,rows,x,y,cs,wrap=true){const g={cols,rows,x,y,cs,cx:Math.floor(cols/2),cy:Math.floor(rows/2),
  move(k){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];if(!d)return false;let nx=g.cx+d[0],ny=g.cy+d[1];if(wrap){nx=(nx+cols)%cols;ny=(ny+rows)%rows}else{nx=Math.max(0,Math.min(cols-1,nx));ny=Math.max(0,Math.min(rows-1,ny))}g.cx=nx;g.cy=ny;TC2.sfx('move');return true},
  hit(px,py){const c=Math.floor((px-g.x)/g.cs),r=Math.floor((py-g.y)/g.cs);if(c>=0&&r>=0&&c<cols&&r<rows){g.cx=c;g.cy=r;return [c,r]}return null},
  cx0(c){return g.x+c*g.cs},cy0(r){return g.y+r*g.cs},
  cursor(ctx,col='#e9821c'){if(TC2.dev==='touch')return;const p=g.cs*.04;ctx.strokeStyle=col;ctx.lineWidth=Math.max(3,g.cs*.07);TC2.draw.rr(ctx,g.x+g.cx*g.cs+p,g.y+g.cy*g.cs+p,g.cs-2*p,g.cs-2*p,g.cs*.18);ctx.stroke()}};return g};
TC2.shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ================= GAME HOST ================= */
TC2.runGame=async function(g,opts){
  try{await TC2.ensureGame(g)}catch(e){TC2.toast(`${I('info')} ゲームを読み込めませんでした`);return}
  if(TC2.suspended){const sp=TC2.suspended;TC2.suspended=null;sp.quit(true)}
  const def=TC2.games[g.id];if(!def){TC2.toast('ゲームが見つかりません');return}
  const back=TC2.screen;
  const el=document.createElement('div');el.id='game';
  el.innerHTML=`<div class="gstage"></div><div class="ghud"><button class="gPause glass2" data-pause>${I('pause')}</button><div class="gTitle glass2">${esc(g.t)}</div><div class="gInfo glass2 hidden"></div><div style="flex:1"></div><button class="gPause glass2" data-shot title="スクリーンショット">${I('camera')}</button><button class="gPause glass2" data-full2 title="全画面">${I('full')}</button><button class="gPause glass2" data-cc2>${I('grid')}</button></div>`;
  document.body.appendChild(el);TC2.setBg(null);
  let inst=null,paused=false,loops=[],timers=[],tpadEl=null,touchHeld={},hintsArr=[],quitting=false;
  const stage=$('.gstage',el),info=$('.gInfo',el);
  const api={g,opts,stage,el,user:TC2.user,
    get paused(){return paused},
    hud(html){if(html==null){info.classList.add('hidden');return}info.classList.remove('hidden');info.innerHTML=html},
    canvas(){const cv=document.createElement('canvas');cv.className='gc';stage.appendChild(cv);const ctx=cv.getContext('2d');const o={cv,ctx,w:0,h:0,dpr:1,cbs:[]};
      const rs=()=>{const r=stage.getBoundingClientRect();o.dpr=Math.min(2,devicePixelRatio||1);o.w=r.width;o.h=r.height;cv.width=r.width*o.dpr;cv.height=r.height*o.dpr;ctx.setTransform(o.dpr,0,0,o.dpr,0,0);o.cbs.forEach(f=>f(o))};
      o.resize=f=>{o.cbs.push(f)};o.fit=rs;const ro=new ResizeObserver(rs);ro.observe(stage);o.ro=ro;rs();api._cvs.push(o);return o},
    _cvs:[],
    loop(fn){let last=performance.now(),run=true,id;const f=t=>{if(!run)return;const dt=Math.min(.05,(t-last)/1000);last=t;if(!paused)fn(dt,t/1000);else fn(0,t/1000,true);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);
      const stop=()=>{run=false;cancelAnimationFrame(id)};loops.push(stop);return stop},
    after(ms,fn){const id=setTimeout(()=>{if(!quitting)fn()},ms);timers.push(id);return id},
    every(ms,fn){const id=setInterval(()=>{if(!quitting&&!paused)fn()},ms);timers.push(id);return id},
    held(b,pad){return !!touchHeld[b]||TC2.isHeld(b,pad)},
    axis(pad){let x=0,y=0;if(api.held('left',pad))x-=1;if(api.held('right',pad))x+=1;if(api.held('up',pad))y-=1;if(api.held('down',pad))y+=1;
      const p=pad!=null&&pad!=='kb'?TC2.pads[pad]:Object.values(TC2.pads)[0];if(p&&Math.hypot(p.axes[0],p.axes[1])>.2&&(pad==null||pad!=='kb')){x=p.axes[0];y=p.axes[1]}return {x,y}},
    tpad(cfg={dpad:true,btns:['a','b']}){const S=TC2.user.settings;const want=S.tpad==='on'||(S.tpad==='auto'&&(TC2.dev==='touch'||('ontouchstart' in window&&TC2.dev!=='pad')));
      if(!want)return;tpadEl=document.createElement('div');tpadEl.className='tpad';
      let h='';if(cfg.dpad){h+=`<div class="dp glass">${[['up',3.7,.2,'back','rotate(90deg)'],['down',3.7,7.2,'back','rotate(-90deg)'],['left',.2,3.7,'back',''],['right',7.2,3.7,'chev','']].map(([d,x,y,ic,rot])=>`<i data-d="${d}" class="glass2" style="left:${x}rem;top:${y}rem">${I(ic,'',`transform:${rot}`)}</i>`).join('')}</div>`}
      (cfg.btns||[]).forEach((b,i)=>{h+=`<div class="bt glass2" data-b="${b}" style="right:${2.2+i*6.4}rem;bottom:${2.4+(i%2)*3.2}rem">${(cfg.labels&&cfg.labels[i])||b.toUpperCase()}</div>`});
      tpadEl.innerHTML=h;el.appendChild(tpadEl);
      const bind=(node,key)=>{const dn=e=>{e.preventDefault();node.classList.add('dn');touchHeld[key]=true;press(key,'touch')};const up=e=>{e&&e.preventDefault();node.classList.remove('dn');touchHeld[key]=false};
        node.addEventListener('pointerdown',dn);node.addEventListener('pointerup',up);node.addEventListener('pointercancel',up);node.addEventListener('pointerleave',up)};
      $$('[data-d]',tpadEl).forEach(n=>bind(n,n.dataset.d));$$('[data-b]',tpadEl).forEach(n=>bind(n,n.dataset.b))},
    hints(arr){hintsArr=arr;TC2.hints(arr)},
    msg(t,ms){let m=$('.gmsg',el);if(!t){if(m)m.remove();return}if(!m){m=document.createElement('div');m.className='gmsg glass2';el.appendChild(m)}m.innerHTML=t;if(ms){clearTimeout(m._t);m._t=setTimeout(()=>m.remove(),ms)}},
    save(d){TC2.user.saves[g.id]={d,t:Date.now()};TC2.touch()},
    load(){const s=TC2.user.saves[g.id];return s?s.d:null},
    clearSave(){delete TC2.user.saves[g.id];TC2.touch()},
    sfx:TC2.sfx,tone:TC2.tone,noise:TC2.noise,
    trophy(k,n){TC2.trophy(g.id,k,n)},
    coins(n,why){TC2.addCoins(n,why)},
    best(v,mode='high'){if(opts.mode==='turns'){turn.v=v;turn.mode=mode;return false}if(TC2.trial)return false;(TC2._bestMode=TC2._bestMode||{})[g.id]=mode;let nb=false;TC2.stat(g.id,s=>{s.mode=mode;if(s.best==null||(mode==='high'?v>s.best:v<s.best)){s.best=v;nb=true}});if(nb&&TC2.onBest)TC2.onBest(g.id,v,mode);return nb},
    win(){if(TC2.trial)return;TC2.stat(g.id,s=>s.wins++)},
    choose:TC2.choose,
    async result(o){// {title,sub,win,score,lines,coins}
      if(opts.mode==='turns')return turnResult(o);
      api.msg(null);if(o.win===true)TC2.sfx('win');else if(o.win===false)TC2.sfx('lose');
      if(o.coins)TC2.addCoins(o.coins,o.coinWhy||'');
      return new Promise(res=>{let done=false;
        const m=TC2.modal(`<div style="text-align:center"><div style="font-size:1rem;letter-spacing:.3em;color:var(--tx2)">${o.win===true?'WIN':o.win===false?'LOSE':o.win==='draw'?'DRAW':'RESULT'}</div>
          <h2 style="font-size:2.6rem;margin-top:.4rem">${esc(o.title||'')}</h2>${o.sub?`<div class="lead">${o.sub}</div>`:''}
          ${o.lines?`<div style="margin:1.2rem auto 0;max-width:30rem">${o.lines.map(([a,b])=>`<div class="srow" style="min-height:3.2rem"><span class="st"><b>${a}</b></span><span class="sv" style="font-weight:700;color:var(--tx)">${b}</span></div>`).join('')}</div>`:''}
          <div class="btns" style="justify-content:center">${o.noRetry?'':`<button class="nv btnP" data-r data-first>${I('refresh')}${o.retryLabel||'もう一度'}</button>`}<button class="nv btnS glass" data-q ${o.noRetry?'data-first':''}>${I('door')}終了</button></div></div>`,{noClose:true,style:'width:min(44rem,92vw)',hints:[['a','決定']]});
        const r=$('[data-r]',m.box);if(r)r.addEventListener('click',()=>{done=true;m.close();res('retry');api.restart()});
        $('[data-q]',m.box).addEventListener('click',()=>{done=true;m.close();res('quit');quit()});
      })},
    /* on-screen button bar: [{label,icon,fn,dis,key}] ; returns {set(list),onBtn(b)->bool,el} */
    bar(list,pos='bottom'){const b=document.createElement('div');b.className='gbar';b.style.cssText=`position:absolute;left:50%;transform:translateX(-50%);${pos==='bottom'?'bottom:4.4rem':'top:5rem'};display:flex;gap:.8rem;z-index:7`;el.appendChild(b);
      let items=[],fi=0;const ctl={el:b,
        set(l){const keep=items.length===l.length&&items.every((x,i)=>x.label===l[i].label);items=l;const f=items.findIndex(x=>x.first);if(!keep||f<0)fi=f>=0?f:0;if(fi>=items.length)fi=0;while(items[fi]&&items[fi].dis&&fi<items.length-1)fi++;render()},
        onBtn(k){const vis=items.filter(x=>!x.hide);if(!vis.length)return false;
          if(k==='left'||k==='right'){let i=fi;for(let n=0;n<items.length;n++){i=(i+(k==='right'?1:items.length-1))%items.length;if(!items[i].dis&&!items[i].hide)break}fi=i;TC2.sfx('move');render();return true}
          for(const it of items)if(it.key&&k!=='a'&&it.key===k&&!it.dis&&!it.hide){TC2.sfx('ok');it.fn();return true}
          if(k==='a'&&items[fi]&&!items[fi].dis){TC2.sfx('ok');items[fi].fn();return true}return false}};
      function render(){b.innerHTML=items.map((it,i)=>it.hide?'':`<button class="${i===fi&&TC2.dev!=='touch'?'btnP':'btnS glass2'}" data-i="${i}" style="height:3.6rem;${it.dis?'opacity:.4':''}">${it.icon?I(it.icon):''}${it.label}${it.key&&TC2.dev!=='touch'?' '+TC2.glyph(it.key):''}</button>`).join('');
        b.querySelectorAll('[data-i]').forEach(x=>x.addEventListener('click',()=>{const it=items[+x.dataset.i];if(it.dis)return;fi=+x.dataset.i;TC2.sfx('ok');it.fn()}))}
      api._bars.push(b);return ctl},
    _bars:[],
    restart(){destroyInst();stage.innerHTML='';api._cvs=[];start()},
    quit:()=>quit(),
    onBtn:null,
    side:null,
  };
  function press(b,src,pad){if(paused)return;if(opts.demo&&src!=='demo'){if(b==='b'||b==='start'||b==='a')quit();return}if(b==='start'){pauseMenu();return}if(inst&&inst.onBtn)inst.onBtn(b,{src,pad})}
  const layer=TC2.pushLayer({root:el,nav:false,game:true,onBtn:(b,e)=>{if(b==='home'){TC2.controlCenter();return true}if(b==='select'){TC2.controlCenter();return true}press(b==='esc'?'start':b,e.src,e.pad);return true}});
  $('[data-pause]',el).addEventListener('click',pauseMenu);
  $('[data-cc2]',el).addEventListener('click',()=>TC2.controlCenter());$('[data-full2]',el).addEventListener('click',()=>TC2.toggleFull());$('[data-shot]',el).addEventListener('click',()=>TC2.screenshot());
  async function pauseMenu(){if(paused)return;paused=true;inst&&inst.pause&&inst.pause();
    const v=await TC2.choose('ポーズ',esc(g.t),[{label:'つづける',icon:'play',value:'go'},{label:'やりなおす',icon:'refresh',value:'re',dis:!!opts.online,disMsg:'オンライン対戦中はやりなおせません'},{label:'あそびかた',icon:'info',value:'help'},{label:'ゲームを終了',icon:'door',value:'quit'}],{cols:2});
    paused=false;inst&&inst.resume&&inst.resume();TC2.hints(hintsArr);
    if(v==='re')api.restart();if(v==='quit')quit();if(v==='help')help()}
  function help(){const h=(def.help||'').replace(/\{(\w+)\}/g,(m,b)=>TC2.glyph(b));paused=true;const m=TC2.modal(`<h2>あそびかた</h2><div class="desc" style="font-size:1.1rem;line-height:2;max-width:none">${h||esc(g.d)}</div>`,{onClose:()=>{paused=false;TC2.hints(hintsArr)}})}
  function destroyInst(){loops.forEach(f=>f());loops=[];timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];api._cvs.forEach(o=>o.ro&&o.ro.disconnect());try{inst&&inst.destroy&&inst.destroy()}catch(e){console.warn(e)}inst=null;if(tpadEl){tpadEl.remove();tpadEl=null}api._bars.forEach(x=>x.remove());api._bars=[];touchHeld={};api.msg(null);api.hud(null)}
  function quit(silent){if(quitting)return;quitting=true;TC2.trial=false;if(trialEl)trialEl.remove();destroyInst();TC2.popLayer(layer);el.remove();if(TC2.suspended&&TC2.suspended.g===g)TC2.suspended=null;TC2.curGame=null;TC2.bgm.stop();if(!silent){TC2.refresh();if(TC2.screen==='home'&&TC2.homeCards)TC2.homeCards()}}
  const turn={p:0,v:null,mode:'high',res:[]};
  function turnResult(o){api.msg(null);const r={v:turn.v,mode:turn.mode,win:o.win,title:o.title};turn.res.push(r);turn.v=null;
    if(turn.p===0){turn.p=1;TC2.sfx('ok');const m=TC2.modal(`<div style="text-align:center"><div style="font-size:1rem;letter-spacing:.3em;color:var(--tx2)">1P</div><h2 style="font-size:2.4rem">${esc(o.title||'')}</h2><div class="lead">つぎは <b>2P</b> の番です。コントローラーかタッチを交代してね。</div><div class="btns" style="justify-content:center"><button class="nv btnP" data-first data-p2go>${I('play')}2P スタート</button></div></div>`,{onClose:()=>{}});
      $('[data-p2go]',m.box).addEventListener('click',()=>{m.close();api.restart()});return Promise.resolve()}
    const [a,b]=turn.res;const md=a.mode||b.mode||'high';let w;
    if(a.v!=null&&b.v!=null&&a.v!==b.v)w=md==='low'?(a.v<b.v?0:1):(a.v>b.v?0:1);
    else if(a.win===true&&b.win!==true)w=0;else if(b.win===true&&a.win!==true)w=1;else if(a.v!=null&&b.v==null)w=0;else if(b.v!=null&&a.v==null)w=1;else w='draw';
    TC2.sfx(w==='draw'?'ok':'win');const rule=md==='low'?'記録（タイム・手数）が少ない方の勝ち':'スコアが高い方の勝ち';
    const m=TC2.modal(`<div style="text-align:center"><div style="font-size:1rem;letter-spacing:.3em;color:var(--tx2)">VERSUS</div><h2 style="font-size:2.6rem">${w==='draw'?'ひきわけ':(w===0?'1P':'2P')+' の勝ち'}</h2><div class="lead">${rule}</div>
      ${turn.res.map((r,i)=>`<div class="srow"><span class="st"><b>${i+1}P</b></span><span class="sv">${r.v!=null?esc(String(r.v)):esc(r.title||'-')}</span></div>`).join('')}
      <div class="btns" style="justify-content:center"><button class="nv btnP" data-first data-again>${I('refresh')}もう一回</button><button class="nv btnS glass" data-q>${I('door')}終了</button></div></div>`,{onClose:()=>quit()});
    $('[data-again]',m.box).addEventListener('click',()=>{turn.p=0;turn.res=[];m.close();api.restart()});$('[data-q]',m.box).addEventListener('click',()=>{m.close();quit()});return Promise.resolve()}
  const TRIAL=10;let trialLeft=TRIAL,trialEl=null,trialReset=true,trialShown=false;
  function trialEnd(){paused=true;inst&&inst.pause&&inst.pause();TC2.sfx('ok');
    const m=TC2.modal(`<div style="text-align:center"><div style="font-size:1rem;letter-spacing:.3em;color:var(--tx2)">TRIAL</div><h2 style="font-size:2.2rem;margin-top:.4rem">体験版はここまで</h2>
      <div class="lead">${esc(g.t)} を入手すると、時間を気にせず遊べます。<br>所持コイン ${TC2.fmt(TC2.user.coins)}</div>
      <div class="btns" style="justify-content:center"><button class="nv btnP" data-first data-tb>${I('coin')}${TC2.fmt(TC2.priceOf?TC2.priceOf(g):g.price)} コインで入手</button><button class="nv btnS glass" data-tr>${I('refresh')}もう一度体験</button><button class="nv btnS glass" data-tq>${I('door')}終了</button></div></div>`,{onClose:()=>{if(!done)quit()}});
    let done=false;
    $('[data-tb]',m.box).addEventListener('click',()=>{if(!TC2.buy(g))return;done=true;m.close();quit();setTimeout(()=>TC2.launch(g.id),80)});
    $('[data-tr]',m.box).addEventListener('click',()=>{done=true;m.close();paused=false;trialReset=true;trialShown=false;api.restart()});
    $('[data-tq]',m.box).addEventListener('click',()=>{done=true;m.close();quit()})}
  function start(){quitting=false;if(opts.mode==='turns'){setTimeout(()=>api.msg&&api.msg(`${turn.p+1}P の番`,1400),300)}TC2.trial=!!opts.trial;
    if(opts.trial){if(trialReset){trialLeft=TRIAL;trialReset=false}if(!trialEl){trialEl=document.createElement('div');trialEl.className='glass2';trialEl.style.cssText='position:absolute;top:calc(var(--sat,0px) + 1.1rem);left:50%;transform:translateX(-50%);z-index:9;padding:.5rem 1.2rem;border-radius:2rem;font-weight:800;font-size:1.05rem;pointer-events:none';el.appendChild(trialEl)}
      const tick=()=>{trialEl.textContent=`体験版　のこり ${Math.max(0,Math.ceil(trialLeft))} 秒`};tick();
      api.every(100,()=>{if(trialLeft<=0){if(!trialShown){trialShown=true;trialEnd()}return}trialLeft-=.1;tick();if(trialLeft<=0){trialShown=true;trialEnd()}})}
    else{TC2.played(g.id);api.every(60000,()=>{TC2.addCoins(20,'プレイ時間ボーナス',true);TC2.playMinute&&TC2.playMinute()})}try{inst=def.create(api)||{}}catch(e){console.error(e);TC2.toast('ゲームでエラーが起きました');}}
  TC2.curGame={g,quit:(s)=>quit(s),resumeHints:()=>TC2.hints(hintsArr),api,opts,
    suspend(){paused=true;inst&&inst.pause&&inst.pause();el.style.display='none';TC2.popLayer(layer);TC2.bgm.stop();TC2.suspended=TC2.curGame;TC2.curGame=null;TC2.toast(`${I('pause')} 「${esc(g.t)}」を中断しました。ホームの「つづきから」で再開できます`,3200);TC2.go('home')},
    resume(){if(TC2.curGame&&TC2.curGame!==this)TC2.curGame.quit(true);el.style.display='';TC2.pushLayer(layer);TC2.curGame=this;TC2.suspended=null;TC2.bgm.play(g.g,g.id);TC2.hints(hintsArr);paused=false;pauseMenu()}};
  if(opts.demo){TC2.trial=true;const ks=['left','right','up','down','a','a','a','b'];api.every(260,()=>{const k=ks[Math.floor(Math.random()*ks.length)];press(k,'demo',0)});if(!trialEl){trialEl=document.createElement('div');trialEl.className='glass2';trialEl.style.cssText='position:absolute;top:calc(var(--sat,0px) + 1.1rem);left:50%;transform:translateX(-50%);z-index:9;padding:.5rem 1.2rem;border-radius:2rem;font-weight:800;pointer-events:none';trialEl.textContent='デモプレイ（見本）　Bボタンかタップでもどる';el.appendChild(trialEl)}
    api.after(20000,()=>quit());el.addEventListener('pointerdown',()=>quit(),{capture:true})}
  TC2.sfx('start');start();TC2.bgm.play(def.bgm||{board:'board',card:'card',puzzle:'puzzle',action:'action'}[g.g]||'board',g.id);
};

/* ================= NPC search ================= */
function negamax(def,s,depth,alpha,beta,deadline){
  const p=def.turn(s);const w=def.winner(s);
  if(w!=null)return w==='draw'?0:(w===p?1e6+depth:-1e6-depth);
  if(depth<=0||performance.now()>deadline)return def.evaluate(s,p);
  let ms=def.legal(s);if(def.order)ms=def.order(s,ms);
  let best=-Infinity;
  for(const m of ms){const c=def.apply(s,m);const same=def.turn(c)===p;
    const v=same?negamax(def,c,depth-1,alpha,beta,deadline):-negamax(def,c,depth-1,-beta,-alpha,deadline);
    if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break}
  return best}
TC2.bestMove=function(def,s,depth,noise=0,timeMs=1500){const p=def.turn(s);let ms=def.legal(s);if(ms.length===1)return ms[0];if(def.order)ms=def.order(s,ms);
  const deadline=performance.now()+timeMs;let best=[],bv=-Infinity;
  for(const m of ms){const c=def.apply(s,m);const same=def.turn(c)===p;let v=same?negamax(def,c,depth-1,-Infinity,Infinity,deadline):-negamax(def,c,depth-1,-Infinity,Infinity,deadline);
    v+=noise?(Math.random()-.5)*noise:0;if(v>bv+1e-9){bv=v;best=[m]}else if(Math.abs(v-bv)<1e-9)best.push(m)}
  return best[Math.random()*best.length|0]};

/* fit a cols x rows grid inside the board area of view v */
TC2.gridFit=(v,cols,rows,pad=0.06)=>{const cs=Math.min(v.aw/(cols+pad*2*cols/Math.max(cols,rows)),v.ah/(rows+pad*2*rows/Math.max(cols,rows)));const c=Math.floor(Math.min(v.aw/(cols*(1+pad*2/cols*cols/cols)),v.ah/rows));
  const size=Math.min(v.aw/cols,v.ah/rows)*(1-pad);v.cs=size;v.bw=size*cols;v.bh=size*rows;v.bx=v.ax+(v.aw-v.bw)/2;v.by=v.ay+(v.ah-v.bh)/2;return v};
TC2.gridCells=(v,cols,rows,map)=>{const out=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const k=map?map(c,r):r*cols+c;if(k==null)continue;out.push({k,x:v.bx+(c+.5)*v.cs,y:v.by+(r+.5)*v.cs,w:v.cs,h:v.cs})}return out};
/* ================= BOARD KIT ================= */
/* def: {colors:[c0,c1], names:[n0,n1], init(), turn(s), legal(s), apply(s,m), winner(s), evaluate(s,p), depth:[d1,d2,d3], ai?(s,level),
         geom(v) sets v.*, cells(s,v)->[{k,x,y,w,h}], input(s,k,ui)->move|null, draw(c,s,v), score?(s,p), sound?(s,m), sameMove?(a,b), help } */
TC2.board=function(id,def){
  TC2.games[id]={help:def.help,create(api){return boardGame(api,def)}};
};
function boardGame(api,def){
  const o=api.opts,u=TC2.user,mode=o.mode;
  const npcSideKey='tc2_side_'+api.g.id;
  let human=[true,true];let names=[u.name,'プレイヤー2'],avas=[u.avatar,1];
  if(mode==='npc'){const side=(+sessionStorage.getItem(npcSideKey)||0);human=side===0?[true,false]:[false,true];
    const lv=['','よわい','ふつう','つよい'][o.level];names=side===0?[u.name,'NPC（'+lv+'）']:['NPC（'+lv+'）',u.name];avas=side===0?[u.avatar,4]:[4,u.avatar]}
  if(mode==='online'){const on=o.online;human=on.side===0?[true,false]:[false,true];const r=on.room;names=[r.host.name,r.guest?r.guest.name:'相手'];avas=[r.host.avatar,r.guest?r.guest.avatar:1]}
  let s=def.init(o.online?o.online.room.seed:undefined),hist=[s],ui={sel:null},last=null,lastT=0,cur=null,over=false,thinking=false,moveCount=0,usedUndo=false;
  const C=api.canvas(),ctx=C.ctx;const v={};
  // side panels
  const P=[0,1].map(i=>{const d=document.createElement('div');d.className='pside glass2';d.innerHTML=`${AVA(avas[i],'5rem')}<b>${esc(names[i])}</b><div style="display:flex;gap:.5rem;align-items:center"><span class="pc" style="background:${def.colors[i]}"></span><small>${esc(def.names[i])}</small></div><div class="sc"></div><small class="st"></small>`;api.stage.appendChild(d);return d});
  function layout(){const R=rem(),w=C.w,h=C.h;const land=w>h*1.15;const pw=15*R;
    if(land){P[0].style.cssText=`left:${2*R}px;right:auto;top:50%;bottom:auto;transform:translateY(-50%);width:${pw}px`;P[1].style.cssText=`right:${2*R}px;left:auto;top:50%;bottom:auto;transform:translateY(-50%);width:${pw}px`;
      v.ax=pw+4*R;v.ay=5*R;v.aw=w-2*(pw+4*R);v.ah=h-8*R}
    else{const ph=7*R;P[0].style.cssText=`left:${R}px;top:auto;bottom:${R}px;transform:none;width:calc(50% - ${1.5*R}px);flex-direction:row;padding:.8rem`;P[1].style.cssText=`right:${R}px;left:auto;top:auto;bottom:${R}px;transform:none;width:calc(50% - ${1.5*R}px);flex-direction:row;padding:.8rem`;
      v.ax=R;v.ay=5*R;v.aw=w-2*R;v.ah=h-ph-8*R}
    v.R=R;def.geom(v,s)}
  C.resize(layout);layout();
  function cells(){return def.cells(s,v)}
  function setCursor(k){cur=k}
  function curCell(){const cs=cells();return cs.find(c=>c.k===cur)||null}
  function initCursor(){const cs=cells();if(!cs.length)return;if(!curCell()){const pref=def.prefCell?def.prefCell(s,cs):null;cur=(pref||cs[Math.floor(cs.length/2)]).k}}
  initCursor();
  const isHumanTurn=()=>!over&&human[def.turn(s)]&&!thinking;
  function status(){const t=def.turn(s);P.forEach((p,i)=>{p.classList.toggle('turn',!over&&t===i);p.classList.toggle('idle',!over&&t!==i);
      $('.sc',p).textContent=def.score?def.score(s,i):'';})
    if(over)return;
    if(mode==='npc')api.msg(human[t]?'あなたの番です':'NPCが考えています…');
    else if(mode==='online')api.msg(human[t]?'あなたの番です':esc(names[t])+' の番です');
    else api.msg(esc(names[t])+' の番です');}
  function doMove(m,fromNet){
    const t=def.turn(s);s=def.apply(s,m);hist.push(s);last=m;lastT=performance.now();ui.sel=null;
    if(def.sound)def.sound(s,m,api);else TC2.sfx('place');
    if(mode==='online'&&!fromNet&&m!=='pass'){o.online.api.move(o.online.code,moveCount,m)}
    if(m!=='pass')moveCount++;
    after();}
  function after(){const w=def.winner(s);
    if(w!=null){finish(w);status();return}
    status();const ms=def.legal(s);
    if(ms.length===1&&ms[0]==='pass'){api.msg(esc(names[def.turn(s)])+' はパス',1400);api.after(900,()=>doMove('pass',true));return}
    if(mode==='npc'&&!human[def.turn(s)])npc();
    if(isHumanTurn())initCursor();}
  function npc(){thinking=true;status();api.after(380+Math.random()*300,()=>{
      const lv=o.level;let m;
      if(def.ai)m=def.ai(s,lv);
      else{const d=def.depth[lv-1];m=TC2.bestMove(def,s,d,lv===1?def.noise1||400:lv===2?(def.noise2||30):0,lv===3?2200:1200);
        if(lv===1&&Math.random()<.3){const ms=def.legal(s);m=ms[Math.random()*ms.length|0]}}
      thinking=false;doMove(m)})}
  async function finish(w){over=true;api.msg(null);
    let title,win=null,coins=0;
    if(w==='draw'){title='ひきわけ';win='draw';coins=mode==='local'?0:10}
    else if(mode==='local'){title=names[w]+' の勝ち'}
    else{win=human[w];title=win?'あなたの勝ち':'あなたの負け';
      if(win){api.win();coins=mode==='online'?60:[0,20,40,80][o.level];if(usedUndo)coins=Math.round(coins/2);
        api.trophy('win1','はじめての勝利');if(mode==='npc'&&o.level===3)api.trophy('win3','つよいNPCに勝った');if(mode==='online')api.trophy('online','オンラインで勝った')}}
    if(mode==='online')o.online.api.finish(o.online.code,w);
    const lines=def.score?[[esc(names[0]),def.score(s,0)],[esc(names[1]),def.score(s,1)]]:null;
    api.after(900,()=>api.result({title,win,lines,coins,coinWhy:'勝利ボーナス',noRetry:mode==='online',retryLabel:mode==='npc'?'先手と後手をかえてもう一度':'もう一度'}));
    if(mode==='npc')sessionStorage.setItem(npcSideKey,human[0]?1:0)}
  function tap(k){if(!isHumanTurn())return;const m=def.input(s,k,ui);if(m!=null)doMove(m);else TC2.sfx(ui.sel!=null?'pop':'err')}
  // pointer
  C.cv.addEventListener('pointerdown',e=>{const r=C.cv.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;
    let best=null,bd=1e9;for(const c of cells()){const inside=x>=c.x-c.w/2&&x<=c.x+c.w/2&&y>=c.y-c.h/2&&y<=c.y+c.h/2;if(inside){const d=Math.hypot(x-c.x,y-c.y);if(d<bd){bd=d;best=c}}}
    if(best){cur=best.k;tap(best.k)}});
  // buttons
  const inst={onBtn(b){
    if(over)return;
    if(['up','down','left','right'].includes(b)){const cs=cells();const c=curCell()||cs[0];if(!c)return;
      let best=null,bs=1e9;for(const n of cs){if(n===c)continue;const dx=n.x-c.x,dy=n.y-c.y;let p,q;
        if(b==='right'){if(dx<=2)continue;p=dx;q=Math.abs(dy)}if(b==='left'){if(dx>=-2)continue;p=-dx;q=Math.abs(dy)}
        if(b==='down'){if(dy<=2)continue;p=dy;q=Math.abs(dx)}if(b==='up'){if(dy>=-2)continue;p=-dy;q=Math.abs(dx)}
        const sc=p+q*2.5;if(sc<bs){bs=sc;best=n}}
      if(best){cur=best.k;TC2.sfx('move')}return}
    if(b==='a'){if(cur!=null)tap(cur)}
    if(b==='b'){if(ui.sel!=null){ui.sel=null;TC2.sfx('back')}}
    if(b==='x'&&mode==='npc'&&!thinking){// undo
      let i=hist.length-1;while(i>0){i--;if(human[def.turn(hist[i])]&&def.legal(hist[i])[0]!=='pass')break}
      if(i<hist.length-1&&human[def.turn(hist[i])]){hist=hist.slice(0,i+1);s=hist[i];last=null;usedUndo=true;ui.sel=null;TC2.sfx('back');api.msg('一手もどしました',1200);status()}}
  }};
  api.hints(mode==='npc'?[['dir','えらぶ'],['a','おく'],['b','とりけし'],['x','待った'],['start','ポーズ']]:[['dir','えらぶ'],['a','おく'],['b','とりけし'],['start','ポーズ']]);
  // online
  if(mode==='online'){const on=o.online;let applied=0;
    on.unsub=on.api.watch(on.code,room=>{if(!room)return;
      if(room.guest&&!names[1]){}
      const ms=(room.moves||[]).slice().sort((a,b)=>a.i-b.i);
      while(applied<ms.length&&ms[applied].i<moveCount){applied++}
      while(applied<ms.length&&ms[applied].i===moveCount){const m=JSON.parse(ms[applied].m);applied++;if(!human[def.turn(s)])doMove(m,true)}
      if(room.left!=null&&room.left!==on.side&&!over){over=true;api.msg(null);api.win();TC2.addCoins(30,'相手が退出');api.result({title:'相手が退出しました',win:true,sub:'不戦勝です',noRetry:true})}
    });
    inst.destroy=()=>{on.unsub&&on.unsub();if(!over)on.api.leave(on.code,on.side)}}
  // draw loop
  api.loop((dt,t)=>{ctx.clearRect(0,0,C.w,C.h);v.t=t;v.anim=Math.min(1,(performance.now()-lastT)/260);v.last=last;v.sel=ui.sel;v.cursor=(isHumanTurn()&&TC2.dev!=='touch')?curCell():null;v.human=human;v.over=over;
    v.legal=isHumanTurn()?def.legal(s):[];def.draw(ctx,s,v);
    if(v.cursor&&!def.ownCursor){const c=v.cursor;D.focusRect(ctx,c.x-c.w/2,c.y-c.h/2,c.w,c.h,Math.min(c.w,c.h)*.2,t)}});
  status();after();
  return inst;
}
})();
