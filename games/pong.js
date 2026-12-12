/* ピンポン */
(function(){
const D=TC2.draw;
TC2.games.pong={help:'ラケットを上下に動かしてボールを打ち返します。11点先取。ラケットのはしで打つと角度がつきます。<br>{dir} 上下で移動。ふたりのときはキーボードの W/S と ↑/↓、またはコントローラー2台、タッチは左右に分かれてドラッグ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const o=api.opts,mode=o.mode;const AW=800,AH=480,PH=90;let p=[AH/2,AH/2],ball,sc=[0,0],serve=1,wait=1,done=false,trail=[];
  const keys={};const kd=e=>keys[e.code]=true,ku=e=>keys[e.code]=false;addEventListener('keydown',kd);addEventListener('keyup',ku);
  const names=[TC2.user.name,mode==='npc'?'NPC':'プレイヤー2'];
  function reset(dir){ball={x:AW/2,y:AH/2,vx:dir*320,vy:(Math.random()-.5)*240};wait=.8;trail=[]}
  reset(1);const touches={};let geo={x0:0,y0:0,s:1};
  C.cv.addEventListener('pointerdown',e=>{touches[e.pointerId]=e});C.cv.addEventListener('pointermove',e=>{if(touches[e.pointerId]||e.pointerType==='mouse')touches[e.pointerId]=e});const up=e=>delete touches[e.pointerId];C.cv.addEventListener('pointerup',up);C.cv.addEventListener('pointercancel',up);
  api.loop((dt,t)=>{if(!done&&dt){
      for(const k in touches){const e=touches[k];const r=C.cv.getBoundingClientRect();const x=(e.clientX-r.left-geo.x0)/geo.s,y=(e.clientY-r.top-geo.y0)/geo.s;const who=mode==='local'&&x>AW/2?1:0;p[who]+=(y-p[who])*Math.min(1,dt*20)}
      let a0=0,a1=0;const pads=Object.keys(TC2.pads);
      if(mode==='local'){if(pads.length>=2){const g0=TC2.pads[pads[0]],g1=TC2.pads[pads[1]];a0=Math.abs(g0.axes[1])>.15?g0.axes[1]:(g0.held.up?-1:g0.held.down?1:0);a1=Math.abs(g1.axes[1])>.15?g1.axes[1]:(g1.held.up?-1:g1.held.down?1:0)}else{a0=(keys.KeyS?1:0)-(keys.KeyW?1:0);a1=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);if(pads.length===1){const g=TC2.pads[pads[0]];if(Math.abs(g.axes[1])>.15)a0=g.axes[1];else if(g.held.up||g.held.down)a0=g.held.up?-1:1}}}
      else a0=api.axis().y;
      p[0]+=a0*520*dt;if(mode==='local')p[1]+=a1*520*dt;else{const sp=[0,230,340,470][o.level];const target=ball.vx>0?ball.y+(o.level===3?ball.vy*((AW-40-ball.x)/Math.max(1,ball.vx))*.6:0):AH/2;const d=target-p[1];p[1]+=Math.sign(d)*Math.min(Math.abs(d),sp*dt)}
      p=p.map(y=>Math.max(PH/2,Math.min(AH-PH/2,y)));
      if(wait>0)wait-=dt;else{ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;trail.push([ball.x,ball.y]);if(trail.length>10)trail.shift();
        if(ball.y<10){ball.y=10;ball.vy=Math.abs(ball.vy);TC2.tone(300,.03,'sine',.08)}if(ball.y>AH-10){ball.y=AH-10;ball.vy=-Math.abs(ball.vy);TC2.tone(300,.03,'sine',.08)}
        for(const [i,x] of [[0,40],[1,AW-40]]){if((i===0?ball.vx<0&&ball.x-10<x+8&&ball.x>x-10:ball.vx>0&&ball.x+10>x-8&&ball.x<x+10)&&Math.abs(ball.y-p[i])<PH/2+10){const off=(ball.y-p[i])/(PH/2);const sp=Math.min(900,Math.hypot(ball.vx,ball.vy)*1.06);const a=off*1.0;ball.vx=(i===0?1:-1)*Math.cos(a)*sp;ball.vy=Math.sin(a)*sp;TC2.tone(i?520:620,.05,'square',.08)}}
        if(ball.x<-20||ball.x>AW+20){const w=ball.x<0?1:0;sc[w]++;TC2.sfx(w===0?'pop':'hit');if(sc[w]>=11){done=true;let title,win=null,coins=0;if(mode==='local')title=names[w]+' の勝ち';else{win=w===0;title=win?'あなたの勝ち':'あなたの負け';if(win){api.win();coins=[0,15,30,60][o.level];api.trophy('w','ピンポンで勝利')}}
          api.after(500,()=>api.result({title,win,coins,lines:[[TC2.esc(names[0]),sc[0]],[TC2.esc(names[1]),sc[1]]]}))}else reset(w===0?1:-1)}}}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#dfe6ee';ctx.fillRect(0,0,w,h);const s=Math.min((w-2*R)/AW,(h-6*R)/AH);const x0=(w-AW*s)/2,y0=5*R+(h-6*R-AH*s)/2;geo={x0,y0,s};
    ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);ctx.fillStyle='#2f6f5a';D.rr(ctx,0,0,AW,AH,16);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.strokeRect(6,6,AW-12,AH-12);ctx.setLineDash([10,12]);ctx.beginPath();ctx.moveTo(AW/2,6);ctx.lineTo(AW/2,AH-6);ctx.stroke();ctx.setLineDash([]);
    D.text(ctx,String(sc[0]),AW/2-60,50,44,'rgba(255,255,255,.55)');D.text(ctx,String(sc[1]),AW/2+60,50,44,'rgba(255,255,255,.55)');
    trail.forEach(([x,y],i)=>{ctx.fillStyle=`rgba(255,255,255,${i/30})`;ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill()});
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,9,0,7);ctx.fill();
    [[40,'#e9821c'],[AW-40,'#4fb3e8']].forEach(([x,col],i)=>{ctx.fillStyle=col;D.rr(ctx,x-8,p[i]-PH/2,16,PH,8);ctx.fill()});ctx.restore()});
  api.hints([['dir','上下で移動'],['start','ポーズ']]);
  return {destroy(){removeEventListener('keydown',kd);removeEventListener('keyup',ku)}};
}};
})();
