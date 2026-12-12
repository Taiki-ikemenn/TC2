/* スネーク */
(function(){
const D=TC2.draw;
TC2.games.snake={help:'ヘビを動かしてリンゴを食べると長くなり、少しずつ速くなります。壁や自分の体にぶつかったらおしまい。金色のリンゴはボーナス。<br>{dir} で向きを変える。タッチはスワイプかパッド。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const W=24,H=15;let sn,dir,q,food,gold,score,tick,acc,over,eaten,started=false;
  function reset(){sn=[{x:6,y:7},{x:5,y:7},{x:4,y:7}];dir={x:1,y:0};q=[];score=0;tick=.14;acc=0;over=false;eaten=0;gold=null;place()}
  function free(){let p;do{p={x:Math.random()*W|0,y:Math.random()*H|0}}while(sn.some(s=>s.x===p.x&&s.y===p.y)||(food&&food.x===p.x&&food.y===p.y));return p}
  function place(){food=free()}
  reset();api.tpad({dpad:true,btns:[]});
  function turn(d){const last=q.length?q[q.length-1]:dir;if(d.x===-last.x&&d.y===-last.y)return;if(d.x===last.x&&d.y===last.y)return;if(q.length<3)q.push(d);started=true}
  let sx,sy;C.cv.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});C.cv.addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>28){turn(Math.abs(dx)>Math.abs(dy)?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)});sx=e.clientX;sy=e.clientY}});C.cv.addEventListener('pointerup',()=>sx=null);
  api.loop((dt,t)=>{if(!over&&started){acc+=dt;while(acc>=tick){acc-=tick;stepG()}}draw(t)});
  function stepG(){if(q.length)dir=q.shift();const h={x:sn[0].x+dir.x,y:sn[0].y+dir.y};
    if(h.x<0||h.x>=W||h.y<0||h.y>=H||sn.some((s,i)=>i<sn.length-1&&s.x===h.x&&s.y===h.y)){over=true;TC2.sfx('boom');const nb=api.best(score,'high');TC2.addCoins(Math.min(50,Math.floor(score/5)),'スネーク');if(score>=50)api.win();api.after(800,()=>api.result({title:'ゲームオーバー',win:null,lines:[['スコア',score+(nb?'（ベスト）':'')],['長さ',sn.length]]}));return}
    sn.unshift(h);let grow=false;
    if(h.x===food.x&&h.y===food.y){score+=1;eaten++;grow=true;place();TC2.tone(880,.05,'square',.08);tick=Math.max(.06,tick*.97);if(eaten%7===0)gold={...free(),t:performance.now()}}
    if(gold&&h.x===gold.x&&h.y===gold.y){score+=5;gold=null;grow=true;TC2.sfx('coin');sn.push({...sn[sn.length-1]},{...sn[sn.length-1]})}
    if(gold&&performance.now()-gold.t>6000)gold=null;
    if(!grow)sn.pop();if(sn.length>=30)api.trophy('l30','長さ30');if(score>=100)api.trophy('s100','100点')}
  function draw(t){const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#8cc66a';ctx.fillRect(0,0,w,h);
    const cs=Math.floor(Math.min((w-4*R)/W,(h-(TC2.dev==='touch'?20:9)*R)/H));const x0=(w-cs*W)/2,y0=5*R;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){ctx.fillStyle=(x+y)%2?'#a8d672':'#b3dd7f';ctx.fillRect(x0+x*cs,y0+y*cs,cs,cs)}
    ctx.strokeStyle='#5d8f3e';ctx.lineWidth=4;ctx.strokeRect(x0-2,y0-2,cs*W+4,cs*H+4);
    const f=food;ctx.fillStyle='#e2493f';ctx.beginPath();ctx.arc(x0+(f.x+.5)*cs,y0+(f.y+.55)*cs,cs*.38,0,7);ctx.fill();ctx.strokeStyle='#3a7a2a';ctx.lineWidth=cs*.1;ctx.beginPath();ctx.moveTo(x0+(f.x+.5)*cs,y0+(f.y+.2)*cs);ctx.lineTo(x0+(f.x+.65)*cs,y0+(f.y+.05)*cs);ctx.stroke();
    if(gold){const a=.6+.4*Math.sin(t*8);ctx.globalAlpha=a;ctx.fillStyle='#f5c23b';ctx.beginPath();ctx.arc(x0+(gold.x+.5)*cs,y0+(gold.y+.5)*cs,cs*.4,0,7);ctx.fill();ctx.globalAlpha=1}
    const k=started&&!over?Math.min(1,acc/tick):0;
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#2f6b3a';ctx.lineWidth=cs*.78;ctx.beginPath();sn.forEach((s,i)=>{const x=x0+(s.x+.5)*cs,y=y0+(s.y+.5)*cs;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
    ctx.strokeStyle='#4c9a57';ctx.lineWidth=cs*.6;ctx.stroke();
    const hd=sn[0],hx=x0+(hd.x+.5)*cs,hy=y0+(hd.y+.5)*cs;ctx.fillStyle='#fff';[[-1,1],[1,1]].forEach(([a])=>{const ex=hx+dir.x*cs*.15+(dir.y?a*cs*.18:0),ey=hy+dir.y*cs*.15+(dir.x?a*cs*.18:0);ctx.beginPath();ctx.arc(ex,ey,cs*.12,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(ex+dir.x*cs*.04,ey+dir.y*cs*.04,cs*.06,0,7);ctx.fill();ctx.fillStyle='#fff'});
    if(!started&&!over)D.text(ctx,'方向を押すとスタート',w/2,y0+cs*H/2,cs*.8,'#1f3d18');
    api.hud(`<span>スコア <b>${score}</b></span><span>長さ <b>${sn.length}</b></span>`)}
  api.hints([['dir','向きを変える'],['start','ポーズ']]);
  return {onBtn(k){if(over)return;if(k==='up')turn({x:0,y:-1});if(k==='down')turn({x:0,y:1});if(k==='left')turn({x:-1,y:0});if(k==='right')turn({x:1,y:0})}};
}};
})();
