/* ふわふわバード */
(function(){
const D=TC2.draw;
TC2.games.flappy={help:'ボタンを押すと鳥がはばたいて上がります。土管のすきまをくぐりぬけて、どこまで行けるか。<br>{a} か {up} ではばたく。タッチは画面をタップ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const AW=420,AH=640;let bird={y:AH/2,vy:0},pipes=[],score=0,started=false,done=false,t=0,gx=0;
  function flap(){if(done)return;if(!started){started=true;api.msg(null)}bird.vy=-330;TC2.tone(700,.05,'sine',.1,0,900)}
  C.cv.addEventListener('pointerdown',flap);api.msg(TC2.dev==='touch'?'タップでスタート':'Aボタンでスタート');
  api.loop((dt,tt)=>{t=tt;if(started&&!done&&dt){bird.vy+=980*dt;bird.y+=bird.vy*dt;gx+=150*dt;
      if(!pipes.length||pipes[pipes.length-1].x<AW-200)pipes.push({x:AW+40,gap:Math.max(130,175-score*2),y:120+Math.random()*(AH-320),s:false});
      pipes.forEach(p=>{p.x-=150*dt;if(!p.s&&p.x+30<100){p.s=true;score++;TC2.tone(1050,.06,'square',.05);if(score===10)api.trophy('s10','10本くぐった');if(score===30)api.trophy('s30','30本くぐった')}});pipes=pipes.filter(p=>p.x>-80);
      const hit=bird.y>AH-70||bird.y<0||pipes.some(p=>100+14>p.x-30&&100-14<p.x+30&&(bird.y-12<p.y-p.gap/2||bird.y+12>p.y+p.gap/2));
      if(hit){done=true;TC2.sfx('hit');const nb=api.best(score,'high');TC2.addCoins(Math.min(40,score*2),'ふわふわバード');if(score>=15)api.win();api.after(800,()=>api.result({title:`${score} 本`,win:null,lines:[['スコア',score+(nb?'（ベスト）':'')]]}))}}
    else if(done&&bird.y<AH-70){bird.vy+=980*dt;bird.y=Math.min(AH-70,bird.y+bird.vy*dt)}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#cfe9f7';ctx.fillRect(0,0,w,h);const s=Math.min(w/AW,(h-5*R)/AH);const x0=(w-AW*s)/2,y0=4.5*R+(h-5*R-AH*s)/2;
    ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);ctx.beginPath();ctx.rect(0,0,AW,AH);ctx.clip();
    const g=ctx.createLinearGradient(0,0,0,AH);g.addColorStop(0,'#9fd6f2');g.addColorStop(1,'#e2f4fb');ctx.fillStyle=g;ctx.fillRect(0,0,AW,AH);
    ctx.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<4;k++){const cx=((k*150-gx*.3)%(AW+150)+AW+150)%(AW+150)-75;ctx.beginPath();ctx.ellipse(cx,90+k*40,50,16,0,0,7);ctx.fill()}
    ctx.fillStyle='#a8d672';for(let k=0;k<6;k++){const cx=((k*110-gx*.6)%(AW+110)+AW+110)%(AW+110)-55;ctx.beginPath();ctx.arc(cx,AH-70,60,Math.PI,0);ctx.fill()}
    pipes.forEach(p=>{[[0,p.y-p.gap/2,-1],[p.y+p.gap/2,AH-70,1]].forEach(([a,b2,d])=>{ctx.fillStyle='#3fa56a';ctx.fillRect(p.x-30,a,60,b2-a);ctx.fillStyle='#2f8a55';ctx.fillRect(p.x-36,d<0?b2-22:a,72,22);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(p.x-24,a,8,b2-a)})});
    ctx.fillStyle='#d9b27a';ctx.fillRect(0,AH-70,AW,70);ctx.fillStyle='#8a6a3a';ctx.fillRect(0,AH-70,AW,5);
    ctx.save();ctx.translate(100,bird.y);ctx.rotate(Math.max(-.5,Math.min(1.2,bird.vy/500)));ctx.fillStyle='#f5c23b';ctx.beginPath();ctx.ellipse(0,0,17,14,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(7,-5,5.5,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(8.5,-5,2.4,0,7);ctx.fill();
    ctx.fillStyle='#e9821c';ctx.beginPath();ctx.moveTo(13,1);ctx.lineTo(23,4);ctx.lineTo(13,8);ctx.fill();ctx.fillStyle='#f2a93b';ctx.beginPath();ctx.ellipse(-5,3+Math.sin(t*20)*3,9,5,-.3,0,7);ctx.fill();ctx.restore();
    D.text(ctx,String(score),AW/2,70,48,'#fff');ctx.restore()});
  api.hints([['a','はばたく'],['start','ポーズ']]);
  return {onBtn(k){if(k==='a'||k==='up')flap()}};
}};
})();
