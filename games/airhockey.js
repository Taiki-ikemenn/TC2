/* エアホッケー */
(function(){
const D=TC2.draw;
TC2.games.airhockey={help:'自分のマレット（手前）を動かしてパックを打ち、相手のゴールに入れます。7点先取。<br>{dir} かスティックで動かす。タッチは手前半分をドラッグ。ふたりで遊ぶときは、2台目のコントローラーか、キーボードの WASD（奥）と矢印（手前）、タッチなら上下に分かれて操作。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const o=api.opts,mode=o.mode;const TW=440,TH=760,GW=150;
  let puck,m=[{x:TW/2,y:TH-110,vx:0,vy:0},{x:TW/2,y:110,vx:0,vy:0}],sc=[0,0],done=false,serveT=0,flash=0;
  const MR=34,PR=22;const names=[TC2.user.name,mode==='npc'?'NPC':'プレイヤー2'];
  function serve(to){puck={x:TW/2,y:TH/2+(to===0?60:-60),vx:0,vy:0};serveT=.6}
  serve(Math.random()<.5?0:1);
  const touches={};let geo={x0:0,y0:0,s:1};
  const toT=e=>{const r=C.cv.getBoundingClientRect();return {x:(e.clientX-r.left-geo.x0)/geo.s,y:(e.clientY-r.top-geo.y0)/geo.s}};
  C.cv.addEventListener('pointerdown',e=>{const p=toT(e);const who=(mode==='local'&&p.y<TH/2)?1:0;touches[e.pointerId]={who,...p}});
  C.cv.addEventListener('pointermove',e=>{if(touches[e.pointerId]){const p=toT(e);Object.assign(touches[e.pointerId],p)}else if(e.pointerType==='mouse'){touches.mouse={who:0,...toT(e)}}});
  const up=e=>{delete touches[e.pointerId]};C.cv.addEventListener('pointerup',up);C.cv.addEventListener('pointercancel',up);
  function ctl(i,dt){const mm=m[i];let tx=null,ty=null;
    for(const k in touches){const t=touches[k];if(t.who===i){tx=t.x;ty=t.y}}
    let ax=0,ay=0;
    if(mode==='local'){const pads=Object.keys(TC2.pads);if(pads.length>=2){const p=TC2.pads[pads[i]];if(p){ax=Math.abs(p.axes[0])>.15?p.axes[0]:(p.held.left?-1:p.held.right?1:0);ay=Math.abs(p.axes[1])>.15?p.axes[1]:(p.held.up?-1:p.held.down?1:0)}}
      else{if(i===0){ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);ay=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);if(pads.length===1){const p=TC2.pads[pads[0]];if(Math.hypot(p.axes[0],p.axes[1])>.15){ax=p.axes[0];ay=p.axes[1]}}}
        else{ax=(keys.KeyD?1:0)-(keys.KeyA?1:0);ay=(keys.KeyS?1:0)-(keys.KeyW?1:0)}}}
    else if(i===0){const a=api.axis();ax=a.x;ay=a.y}
    const ox=mm.x,oy=mm.y;
    if(tx!=null){mm.x+=(tx-mm.x)*Math.min(1,dt*25);mm.y+=(ty-mm.y)*Math.min(1,dt*25)}else{mm.x+=ax*560*dt;mm.y+=ay*560*dt}
    clampM(i);mm.vx=(mm.x-ox)/Math.max(dt,1e-3);mm.vy=(mm.y-oy)/Math.max(dt,1e-3)}
  const keys={};const kd=e=>{keys[e.code]=true},ku=e=>{keys[e.code]=false};addEventListener('keydown',kd);addEventListener('keyup',ku);
  function clampM(i){const mm=m[i];mm.x=Math.max(MR,Math.min(TW-MR,mm.x));if(i===0)mm.y=Math.max(TH/2+MR,Math.min(TH-MR,mm.y));else mm.y=Math.max(MR,Math.min(TH/2-MR,mm.y))}
  function npc(dt){const mm=m[1],lv=o.level;const sp=[0,260,420,620][lv];const ox=mm.x,oy=mm.y;let tx,ty;
    if(puck.y<TH/2+20&&(puck.vy<80||puck.y<mm.y)){tx=puck.x;ty=puck.y-(lv>1?PR*.6:0);if(puck.y<mm.y){tx=puck.x+(puck.x<TW/2?30:-30);ty=40}}
    else{tx=TW/2+(puck.x-TW/2)*.45;ty=70}
    const dx=tx-mm.x,dy=ty-mm.y,d=Math.hypot(dx,dy);if(d>1){const mv=Math.min(d,sp*dt);mm.x+=dx/d*mv;mm.y+=dy/d*mv}
    clampM(1);mm.vx=(mm.x-ox)/Math.max(dt,1e-3);mm.vy=(mm.y-oy)/Math.max(dt,1e-3)}
  function collide(mm){const dx=puck.x-mm.x,dy=puck.y-mm.y,d=Math.hypot(dx,dy);if(d<MR+PR&&d>0){const nx=dx/d,ny=dy/d;puck.x=mm.x+nx*(MR+PR);puck.y=mm.y+ny*(MR+PR);
    const rv=(puck.vx-mm.vx)*nx+(puck.vy-mm.vy)*ny;if(rv<0){puck.vx-=1.9*rv*nx;puck.vy-=1.9*rv*ny}const sp=Math.hypot(puck.vx,puck.vy);if(sp>1500){puck.vx*=1500/sp;puck.vy*=1500/sp}TC2.tone(520,.03,'triangle',.15)}}
  api.loop((dt,t)=>{if(!done&&dt){ctl(0,dt);if(mode==='npc')npc(dt);else ctl(1,dt);
      if(serveT>0)serveT-=dt;else{const st=4;for(let k=0;k<st;k++){const sdt=dt/st;puck.x+=puck.vx*sdt;puck.y+=puck.vy*sdt;collide(m[0]);collide(m[1]);
        if(puck.x<PR){puck.x=PR;puck.vx=Math.abs(puck.vx)*.92;TC2.tone(300,.02,'sine',.08)}if(puck.x>TW-PR){puck.x=TW-PR;puck.vx=-Math.abs(puck.vx)*.92;TC2.tone(300,.02,'sine',.08)}
        const inGoal=Math.abs(puck.x-TW/2)<GW/2;
        if(puck.y<PR&&!inGoal){puck.y=PR;puck.vy=Math.abs(puck.vy)*.92}if(puck.y>TH-PR&&!inGoal){puck.y=TH-PR;puck.vy=-Math.abs(puck.vy)*.92}
        if(puck.y<-PR){goal(0);break}if(puck.y>TH+PR){goal(1);break}}
        puck.vx*=Math.pow(.6,dt);puck.vy*=Math.pow(.6,dt)}}
    if(flash>0)flash-=dt;draw(t)});
  function goal(who){sc[who]++;flash=.5;TC2.sfx(who===0?'pop':'hit');TC2.noise(.2,.15,0,600);
    if(sc[who]>=7){done=true;let title,win=null,coins=0;if(mode==='local')title=names[who]+' の勝ち';else{win=who===0;title=win?'あなたの勝ち':'あなたの負け';if(win){api.win();coins=[0,20,40,70][o.level];api.trophy('w1','エアホッケーで勝利');if(sc[1]===0)api.trophy('perfect','完封勝ち')}}
      api.after(600,()=>api.result({title,win,coins,coinWhy:'勝利ボーナス',lines:[[TC2.esc(names[0]),sc[0]],[TC2.esc(names[1]),sc[1]]]}));return}
    serve(who===0?1:0)}
  function draw(t){const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#dfeaf5';ctx.fillRect(0,0,w,h);
    const s=Math.min((w-4*R)/TW,(h-7*R)/TH);const x0=(w-TW*s)/2,y0=5*R+(h-7*R-TH*s)/2;geo={x0,y0,s};ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);
    ctx.fillStyle='rgba(0,0,0,.12)';D.rr(ctx,-10,-6,TW+20,TH+22,40);ctx.fill();ctx.fillStyle='#2f5fc4';D.rr(ctx,-12,-12,TW+24,TH+24,40);ctx.fill();ctx.fillStyle=flash>0?'#fff6e8':'#f7fbff';D.rr(ctx,0,0,TW,TH,30);ctx.fill();
    ctx.strokeStyle='#e2493f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,TH/2);ctx.lineTo(TW,TH/2);ctx.stroke();ctx.beginPath();ctx.arc(TW/2,TH/2,60,0,7);ctx.stroke();
    ctx.strokeStyle='rgba(47,95,196,.3)';ctx.beginPath();ctx.arc(TW/2,0,90,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(TW/2,TH,90,Math.PI,0);ctx.stroke();
    ctx.fillStyle='#2b2f3a';ctx.fillRect(TW/2-GW/2,-12,GW,8);ctx.fillRect(TW/2-GW/2,TH+4,GW,8);
    D.text(ctx,String(sc[1]),TW-40,TH/2-40,48,'rgba(47,95,196,.35)');D.text(ctx,String(sc[0]),TW-40,TH/2+40,48,'rgba(226,73,63,.35)');
    D.stone(ctx,puck.x,puck.y,PR,'#2b2f3a','#555');
    [[0,'#e2493f','#b52c22'],[1,'#2f5fc4','#1d3d80']].forEach(([i,a,b])=>{const mm=m[i];D.stone(ctx,mm.x,mm.y,MR,a,'#ff8f86');ctx.fillStyle=b;ctx.beginPath();ctx.arc(mm.x,mm.y,MR*.4,0,7);ctx.fill()});
    if(serveT>0)D.text(ctx,'READY',TW/2,TH/2-90,28,'rgba(43,47,58,.5)');
    ctx.restore();api.hud(`<span>${TC2.esc(names[0])} <b>${sc[0]}</b></span><span>${TC2.esc(names[1])} <b>${sc[1]}</b></span><span>7点先取</span>`)}
  api.hints([['dir','マレットを動かす'],['start','ポーズ']]);
  return {destroy(){removeEventListener('keydown',kd);removeEventListener('keyup',ku)}};
}};
})();
