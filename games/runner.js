/* ジャンプラン */
(function(){
const D=TC2.draw;
TC2.games.runner={help:'キャラクターは自動で走ります。障害物をジャンプでかわして、コインを集めよう。空中でもう一度押すと2段ジャンプ。だんだん速くなります。<br>{a} か {up} でジャンプ。タッチは画面のどこでもタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const AW=900,AH=420,GY=330;
  let p={y:GY,vy:0,j:0,run:0},obs=[],coins=[],sp=330,dist=0,got=0,done=false,spawn=1,cl=[],started=false,hills=[];
  for(let i=0;i<6;i++)cl.push({x:Math.random()*AW,y:30+Math.random()*90,s:.6+Math.random()*.8});
  function jump(){if(done)return;if(!started){started=true;api.msg(null)}if(p.j<2){p.vy=p.j?-560:-640;p.j++;TC2.tone(p.j>1?760:560,.06,'sine',.12,0,p.j>1?1100:900)}}
  C.cv.addEventListener('pointerdown',jump);
  api.msg(TC2.dev==='touch'?'タップでスタート':'ジャンプボタンでスタート');
  api.loop((dt,t)=>{if(started&&!done&&dt){dist+=sp*dt/10;sp=Math.min(760,330+dist*.35);p.run+=dt*sp/40;
      p.vy+=1800*dt;p.y+=p.vy*dt;if(p.y>=GY){p.y=GY;p.vy=0;p.j=0}
      spawn-=dt;if(spawn<=0){const k=Math.random();if(k<.6)obs.push({x:AW+30,w:30+Math.random()*24,h:34+Math.random()*30,t:'b'});else if(k<.8)obs.push({x:AW+30,w:60,h:26,t:'l'});else obs.push({x:AW+30,w:34,h:30,t:'f',fy:GY-110-Math.random()*40});
        if(Math.random()<.7){const n=3+Math.random()*4|0,base=Math.random()<.5?GY-40:GY-150;for(let i=0;i<n;i++)coins.push({x:AW+160+i*36,y:base-Math.sin(i/(n-1||1)*Math.PI)*40})}
        spawn=Math.max(.55,1.3-dist*.0006)+Math.random()*.6}
      obs.forEach(o=>o.x-=sp*dt);coins.forEach(c=>c.x-=sp*dt);obs=obs.filter(o=>o.x>-80);coins=coins.filter(c=>c.x>-30&&!c.got);
      cl.forEach(c=>{c.x-=sp*dt*.08*c.s;if(c.x<-120)c.x=AW+60});
      const px=150;for(const o of obs){const top=o.t==='f'?o.fy:GY-o.h,bot=o.t==='f'?o.fy+o.h:GY;if(px+14>o.x&&px-14<o.x+o.w&&p.y>top+6&&p.y-44<bot){done=true;TC2.sfx('boom');const sc=Math.floor(dist)+got*10;const nb=api.best(sc,'high');if(dist>=1000)api.trophy('d1k','1000m走った');if(dist>=3000)api.trophy('d3k','3000m走った');if(sc>=500)api.win();
          TC2.addCoins(Math.min(60,got+Math.floor(dist/100)),'ジャンプラン');api.after(800,()=>api.result({title:'ころんだ！',win:null,lines:[['きょり',Math.floor(dist)+' m'],['コイン',got],['スコア',sc+(nb?'（ベスト）':'')]]}));break}}
      coins.forEach(c=>{if(Math.abs(c.x-px)<22&&Math.abs(c.y-(p.y-24))<30){c.got=true;got++;TC2.tone(1320,.05,'square',.05);if(got>=50)api.trophy('c50','コイン50枚')}})}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);const s=Math.min(w/AW,(h-5*R)/AH);const x0=(w-AW*s)/2,y0=4*R+(h-5*R-AH*s)/2;
    const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfe3f5');g.addColorStop(1,'#e8f4fa');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);
    ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(AW-120,70,34,0,7);ctx.fill();
    cl.forEach(c=>{ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(c.x,c.y,50*c.s,16*c.s,0,0,7);ctx.ellipse(c.x+20*c.s,c.y-10*c.s,30*c.s,16*c.s,0,0,7);ctx.fill()});
    const off=(dist*3)%400;ctx.fillStyle='#9ccf7a';ctx.beginPath();ctx.moveTo(-10,GY);for(let x=-off;x<AW+400;x+=200){ctx.quadraticCurveTo(x+100,GY-90,x+200,GY)}ctx.lineTo(AW+10,GY);ctx.fill();
    ctx.fillStyle='#d9b27a';ctx.fillRect(-10,GY,AW+20,AH-GY+20);ctx.fillStyle='#8a6a3a';ctx.fillRect(-10,GY,AW+20,5);
    ctx.fillStyle='rgba(138,106,58,.35)';for(let x=-(dist*10)%60;x<AW;x+=60)ctx.fillRect(x,GY+30,26,5);
    coins.forEach(c=>{const sw=Math.abs(Math.sin(t*5+c.x*.05));ctx.fillStyle='#f5c23b';ctx.beginPath();ctx.ellipse(c.x,c.y,10*sw+2,11,0,0,7);ctx.fill();ctx.strokeStyle='#c98a2c';ctx.lineWidth=2;ctx.stroke()});
    obs.forEach(o=>{if(o.t==='b'){ctx.fillStyle='#3fa56a';D.rr(ctx,o.x,GY-o.h,o.w,o.h,6);ctx.fill();ctx.fillStyle='#2f8a55';D.rr(ctx,o.x-4,GY-o.h-4,o.w+8,12,5);ctx.fill()}
      else if(o.t==='l'){ctx.fillStyle='#8a5a3a';D.rr(ctx,o.x,GY-o.h,o.w,o.h,12);ctx.fill();ctx.fillStyle='#b07a45';ctx.beginPath();ctx.ellipse(o.x+o.w-6,GY-o.h/2,7,o.h/2-2,0,0,7);ctx.fill()}
      else{const fy=o.fy+Math.sin(t*6)*6;ctx.fillStyle='#e2493f';ctx.beginPath();ctx.ellipse(o.x+17,fy+15,18,12,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(o.x+10,fy+6-Math.abs(Math.sin(t*20))*6,10,5,-.4,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(o.x+6,fy+12,2.5,0,7);ctx.fill()}});
    // player
    const px=150,py=p.y;const air=p.y<GY-1;ctx.save();ctx.translate(px,py);if(done)ctx.rotate(.9);
    const lg=air?.6:Math.sin(p.run);ctx.strokeStyle='#2b2f3a';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4,-14);ctx.lineTo(-4+lg*10,0);ctx.moveTo(4,-14);ctx.lineTo(4-lg*10,0);ctx.stroke();
    ctx.fillStyle='#e9821c';D.rr(ctx,-14,-46,28,34,10);ctx.fill();ctx.strokeStyle='#ffe0bf';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-10,-36);ctx.lineTo(-18-lg*6,-24);ctx.moveTo(10,-36);ctx.lineTo(18+lg*6,-24);ctx.stroke();
    ctx.fillStyle='#ffe0bf';ctx.beginPath();ctx.arc(0,-60,15,0,7);ctx.fill();ctx.fillStyle='#3b2a20';ctx.beginPath();ctx.arc(0,-64,15,Math.PI*1.05,Math.PI*1.95);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(6,-60,2.4,0,7);ctx.fill();ctx.restore();
    ctx.restore();api.hud(`<span>きょり <b>${Math.floor(dist)}</b> m</span><span>コイン <b>${got}</b></span>`)});
  api.hints([['a','ジャンプ'],['start','ポーズ']]);
  return {onBtn(k){if(k==='a'||k==='up')jump()}};
}};
})();
