/* ブロックくずし */
(function(){
const D=TC2.draw;const BC=['#e2493f','#e9821c','#f5c23b','#3fa56a','#2f9ec4','#2f5fc4','#9b6fd6'];
const LV=[
 ['.......','RRRRRRR','OOOOOOO','YYYYYYY','GGGGGGG'],
 ['B.B.B.B','.P.P.P.','B.B.B.B','.P.P.P.','B.B.B.B'],
 ['...R...','..OOO..','.YYYYY.','GGGGGGG','#.#.#.#'],
 ['RRR.RRR','O#O.O#O','YYY.YYY','G.G.G.G','BBBBBBB'],
 ['P#P#P#P','BBBBBBB','#GGGGG#','YYYYYYY','#######'],
];
const CM={R:0,O:1,Y:2,G:3,C:4,B:5,P:6};
TC2.games.breakout={help:'パドルを動かしてボールを打ち返し、ブロックを全部こわすとステージクリア。灰色のブロックは2回当てるとこわれます。ボールを落とすとライフが減ります。<br>{dir} 左右でパドルを動かす　{a} ボールを発射。タッチはドラッグ。',
create(api){
  const C=api.canvas(),ctx=C.ctx;let lv=0,bricks,ball,pad,lives=3,score=0,stuck=true,parts=[],done=false;
  const AW=700,AH=560;// logical arena
  function load(n){lv=n;bricks=[];const L=LV[n%LV.length];L.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='.')return;bricks.push({x:20+c*94,y:70+r*34,w:90,h:28,col:ch==='#'?-1:CM[ch],hp:ch==='#'?2:1})}));resetBall()}
  function resetBall(){pad={x:AW/2,w:110,y:AH-40};ball={x:pad.x,y:pad.y-14,vx:0,vy:0,r:9,sp:360+lv*30};stuck=true}
  load(0);
  function launch(){if(!stuck)return;stuck=false;const a=-Math.PI/2+(Math.random()-.5)*.6;ball.vx=Math.cos(a)*ball.sp;ball.vy=Math.sin(a)*ball.sp;TC2.tone(600,.05,'sine',.1)}
  let ptrX=null;const toA=e=>{const r=C.cv.getBoundingClientRect();return (e.clientX-r.left-geo.x0)/geo.s};
  C.cv.addEventListener('pointerdown',e=>{ptrX=toA(e);if(stuck)launch()});C.cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='mouse')ptrX=toA(e)});C.cv.addEventListener('pointerup',()=>{});
  let geo={x0:0,y0:0,s:1};
  api.loop((dt,t)=>{if(!done&&dt){
      const ax=api.axis().x;if(Math.abs(ax)>.1){pad.x+=ax*620*dt;ptrX=null}else if(ptrX!=null)pad.x+=(ptrX-pad.x)*Math.min(1,dt*18);
      pad.x=Math.max(pad.w/2,Math.min(AW-pad.w/2,pad.x));
      if(stuck){ball.x=pad.x;ball.y=pad.y-14}
      else{const steps=3;for(let k=0;k<steps;k++){const sdt=dt/steps;ball.x+=ball.vx*sdt;ball.y+=ball.vy*sdt;
        if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx);TC2.tone(300,.02,'sine',.06)}if(ball.x>AW-ball.r){ball.x=AW-ball.r;ball.vx=-Math.abs(ball.vx);TC2.tone(300,.02,'sine',.06)}if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy);TC2.tone(300,.02,'sine',.06)}
        if(ball.vy>0&&ball.y+ball.r>=pad.y-6&&ball.y<pad.y+8&&Math.abs(ball.x-pad.x)<pad.w/2+ball.r){const off=(ball.x-pad.x)/(pad.w/2);const a=-Math.PI/2+off*1.05;const sp=Math.hypot(ball.vx,ball.vy)*1.01;ball.vx=Math.cos(a)*sp;ball.vy=Math.sin(a)*sp;ball.y=pad.y-6-ball.r;TC2.tone(440,.04,'triangle',.12)}
        for(const b of bricks){if(b.hp<=0)continue;if(ball.x+ball.r<b.x||ball.x-ball.r>b.x+b.w||ball.y+ball.r<b.y||ball.y-ball.r>b.y+b.h)continue;
          const ox=Math.min(ball.x+ball.r-b.x,b.x+b.w-(ball.x-ball.r)),oy=Math.min(ball.y+ball.r-b.y,b.y+b.h-(ball.y-ball.r));if(ox<oy)ball.vx*=-1;else ball.vy*=-1;
          b.hp--;if(b.hp<=0){score+=10;for(let i=0;i<8;i++)parts.push({x:b.x+b.w/2,y:b.y+b.h/2,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,c:b.col<0?'#9aa3ad':BC[b.col],t:0});TC2.tone(700+Math.random()*200,.04,'square',.06)}else TC2.tone(250,.04,'square',.08);break}
        if(ball.y>AH+20){lives--;TC2.sfx('lose');if(lives<=0){done=true;const nb=api.best(score,'high');TC2.addCoins(Math.floor(score/40),'ブロックくずし');api.after(600,()=>api.result({title:'ゲームオーバー',win:null,lines:[['スコア',score+(nb?'（ベスト）':'')],['ステージ',lv+1]]}));break}resetBall();break}}
        if(bricks.every(b=>b.hp<=0||b.col<0&&false)&&bricks.filter(b=>b.hp>0).length===0){TC2.sfx('win');score+=100;api.win();api.trophy('st'+Math.min(lv+1,5),`ステージ${lv+1}クリア`);if(lv+1>=LV.length){done=true;TC2.addCoins(60,'全ステージ');api.after(500,()=>api.result({title:'全ステージクリア！',win:true,lines:[['スコア',score]]}))}else{api.msg(`ステージ ${lv+2}`,1200);load(lv+1)}}}}
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt});parts=parts.filter(p=>p.t<.6);
    // draw
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#1f2a44';ctx.fillRect(0,0,w,h);
    const s=Math.min((w-4*R)/AW,(h-8*R)/AH);const x0=(w-AW*s)/2,y0=5*R+(h-8*R-AH*s)/2;geo={x0,y0,s};ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);
    ctx.fillStyle='#24325a';ctx.fillRect(0,0,AW,AH+10);
    bricks.forEach(b=>{if(b.hp<=0)return;ctx.fillStyle=b.col<0?(b.hp>1?'#9aa3ad':'#c9ced6'):BC[b.col];D.rr(ctx,b.x,b.y,b.w,b.h,5);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';D.rr(ctx,b.x+6,b.y+4,b.w-12,6,3);ctx.fill()});
    parts.forEach(p=>{ctx.globalAlpha=1-p.t/.6;ctx.fillStyle=p.c;ctx.fillRect(p.x-3,p.y-3,6,6)});ctx.globalAlpha=1;
    ctx.fillStyle='#fff';D.rr(ctx,pad.x-pad.w/2,pad.y-6,pad.w,12,6);ctx.fill();ctx.fillStyle='#e9821c';D.rr(ctx,pad.x-pad.w/2+8,pad.y-2,pad.w-16,4,2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,7);ctx.fill();
    if(stuck&&!done)D.text(ctx,TC2.dev==='touch'?'タップで発射':'Aボタンで発射',AW/2,AH*.62,22,'rgba(255,255,255,.7)',undefined,500);
    ctx.restore();
    api.hud(`<span>スコア <b>${score}</b></span><span>ステージ <b>${lv+1}</b> / ${LV.length}</span><span>ライフ <b>${'●'.repeat(Math.max(0,lives))}</b></span>`)});
  api.hints([['dir','パドル'],['a','発射'],['start','ポーズ']]);
  return {onBtn(k){if(k==='a')launch()}};
}};
})();
