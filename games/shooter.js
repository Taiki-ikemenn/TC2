/* スターシューター */
(function(){
const D=TC2.draw;
TC2.games.shooter={help:'自分の機体を動かして敵をうちおとします。{a} を押している間、自動で連射。青いアイテムで弾が広がり、緑はシールド。5ウェーブごとにボスが出てきます。3回当たるとおしまい。<br>{dir} 移動　{a} ショット。タッチはドラッグで移動（自動で撃ちます）。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const AW=480,AH=720;
  let ship={x:AW/2,y:AH-80,hp:3,inv:0,pw:1,sh:0},bul=[],eb=[],en=[],items=[],parts=[],stars=[],score=0,wave=0,cool=0,done=false,waveT=1.5,boss=null,touch=null;
  for(let i=0;i<70;i++)stars.push({x:Math.random()*AW,y:Math.random()*AH,v:20+Math.random()*80,s:Math.random()*1.6+.3});
  let geo={x0:0,y0:0,s:1};const toA=e=>{const r=C.cv.getBoundingClientRect();return {x:(e.clientX-r.left-geo.x0)/geo.s,y:(e.clientY-r.top-geo.y0)/geo.s}};
  C.cv.addEventListener('pointerdown',e=>{const p=toA(e);touch={sx:p.x,sy:p.y,ox:ship.x,oy:ship.y}});C.cv.addEventListener('pointermove',e=>{if(!touch)return;const p=toA(e);ship.x=touch.ox+(p.x-touch.sx)*1.3;ship.y=touch.oy+(p.y-touch.sy)*1.3});
  C.cv.addEventListener('pointerup',()=>touch=null);C.cv.addEventListener('pointercancel',()=>touch=null);
  function nextWave(){wave++;if(wave%5===0){boss={x:AW/2,y:-80,hp:60+wave*12,max:60+wave*12,t:0};api.msg('ボス接近！',1500);return}
    const n=5+wave*2,type=wave%3;for(let i=0;i<n;i++)en.push({x:type===1?60+(i%6)*72:Math.random()*(AW-60)+30,y:-40-i*(type===2?30:55),t:Math.random()*6,k:type,hp:1+Math.floor(wave/4),vy:70+wave*6})}
  function boom(x,y,c,n=14){for(let i=0;i<n;i++){const a=Math.random()*7,v=60+Math.random()*200;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,c})}TC2.noise(.12,.12,0,700)}
  function hurt(){if(ship.inv>0)return;if(ship.sh>0){ship.sh=0;ship.inv=1;TC2.tone(300,.1,'sine',.15);return}ship.hp--;ship.inv=1.6;ship.pw=Math.max(1,ship.pw-1);boom(ship.x,ship.y,'#ffb347',20);TC2.sfx('boom');
    if(ship.hp<=0){done=true;const nb=api.best(score,'high');TC2.addCoins(Math.min(80,Math.floor(score/300)),'シューティング');if(wave>=5)api.win();api.after(900,()=>api.result({title:'ゲームオーバー',win:null,lines:[['スコア',TC2.fmt(score)+(nb?'（ベスト）':'')],['ウェーブ',wave]]}))}}
  api.loop((dt,t)=>{if(!done&&dt){
      const a=api.axis();ship.x+=a.x*330*dt;ship.y+=a.y*330*dt;ship.x=Math.max(20,Math.min(AW-20,ship.x));ship.y=Math.max(AH*.35,Math.min(AH-30,ship.y));
      if(ship.inv>0)ship.inv-=dt;cool-=dt;
      if((api.held('a')||touch||TC2.dev==='touch')&&cool<=0){cool=.12;const sp=ship.pw;for(let k=0;k<sp*2-1;k++){const ang=(k-(sp-1))*.13;bul.push({x:ship.x,y:ship.y-18,vx:Math.sin(ang)*560,vy:-Math.cos(ang)*560})}TC2.tone(1400,.02,'square',.025)}
      bul.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt});bul=bul.filter(b=>b.y>-20&&b.x>-20&&b.x<AW+20);
      if(!en.length&&!boss){waveT-=dt;if(waveT<=0){nextWave();waveT=1.6}}
      en.forEach(e=>{e.t+=dt;e.y+=e.vy*dt;if(e.k===0)e.x+=Math.sin(e.t*2)*80*dt;if(e.k===2)e.x+=Math.sin(e.t*3)*140*dt;
        if(e.y>40&&Math.random()<dt*(.15+wave*.03))eb.push({x:e.x,y:e.y+12,vx:(ship.x-e.x)*.4,vy:200});
        if(Math.hypot(e.x-ship.x,e.y-ship.y)<26){e.hp=0;boom(e.x,e.y,'#b48cf0');hurt()}});
      if(boss){boss.t+=dt;boss.y+=(110-boss.y)*dt;boss.x=AW/2+Math.sin(boss.t*.8)*150;if(Math.random()<dt*2.4){for(let k=-2;k<=2;k++)eb.push({x:boss.x+k*20,y:boss.y+40,vx:k*60,vy:220})}if(Math.floor(boss.t)%4===3&&Math.random()<dt*8)eb.push({x:boss.x,y:boss.y+40,vx:(ship.x-boss.x),vy:300})}
      for(const b of bul){for(const e of en){if(e.hp>0&&Math.abs(b.x-e.x)<20&&Math.abs(b.y-e.y)<18){e.hp--;b.y=-99;if(e.hp<=0){score+=100;boom(e.x,e.y,'#b48cf0');if(Math.random()<.08)items.push({x:e.x,y:e.y,k:Math.random()<.65?'p':'s'})}}}
        if(boss&&Math.abs(b.x-boss.x)<60&&Math.abs(b.y-boss.y)<36){boss.hp--;b.y=-99;if(boss.hp<=0){score+=3000+wave*200;boom(boss.x,boss.y,'#ffd34d',60);api.trophy('boss','ボスをたおした');if(wave>=10)api.trophy('b10','ウェーブ10突破');TC2.sfx('win');items.push({x:boss.x,y:boss.y,k:'p'});boss=null}}}
      en=en.filter(e=>e.hp>0&&e.y<AH+40);
      eb.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-ship.x,b.y-ship.y)<12){b.y=AH+99;hurt()}});eb=eb.filter(b=>b.y<AH+20&&b.y>-20);
      items.forEach(it=>{it.y+=90*dt;if(Math.hypot(it.x-ship.x,it.y-ship.y)<28){it.y=AH+99;TC2.sfx('coin');if(it.k==='p')ship.pw=Math.min(4,ship.pw+1);else ship.sh=1}});items=items.filter(i=>i.y<AH+20)}
    parts.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});parts=parts.filter(p=>p.t<.6);stars.forEach(s=>{s.y+=s.v*dt;if(s.y>AH){s.y=0;s.x=Math.random()*AW}});
    // draw
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#0f1428';ctx.fillRect(0,0,w,h);const s=Math.min((w-2*R)/AW,(h-6*R)/AH);const x0=(w-AW*s)/2,y0=4.5*R+(h-6*R-AH*s)/2;geo={x0,y0,s};
    ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);ctx.beginPath();ctx.rect(0,0,AW,AH);ctx.clip();ctx.fillStyle='#141a33';ctx.fillRect(0,0,AW,AH);
    stars.forEach(st=>{ctx.fillStyle=`rgba(255,255,255,${st.s/2})`;ctx.fillRect(st.x,st.y,st.s,st.s*2)});
    ctx.fillStyle='#ffd34d';bul.forEach(b=>ctx.fillRect(b.x-2,b.y-8,4,14));
    ctx.fillStyle='#ff7a6b';eb.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,5,0,7);ctx.fill()});
    en.forEach(e=>{ctx.fillStyle=['#9b6fd6','#d6559b','#4fb3e8'][e.k];ctx.beginPath();ctx.moveTo(e.x-20,e.y-10);ctx.lineTo(e.x+20,e.y-10);ctx.lineTo(e.x+10,e.y+12);ctx.lineTo(e.x-10,e.y+12);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e.x-7,e.y-1,3,0,7);ctx.arc(e.x+7,e.y-1,3,0,7);ctx.fill()});
    if(boss){ctx.fillStyle='#6b3fb0';D.rr(ctx,boss.x-60,boss.y-34,120,68,20);ctx.fill();ctx.fillStyle='#9b6fd6';D.rr(ctx,boss.x-80,boss.y-6,160,20,10);ctx.fill();ctx.fillStyle='#ffd34d';ctx.beginPath();ctx.arc(boss.x-22,boss.y-8,8,0,7);ctx.arc(boss.x+22,boss.y-8,8,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(40,14,AW-80,8);ctx.fillStyle='#e2493f';ctx.fillRect(40,14,(AW-80)*boss.hp/boss.max,8)}
    items.forEach(it=>{ctx.fillStyle=it.k==='p'?'#4fb3e8':'#3fa56a';ctx.beginPath();ctx.arc(it.x,it.y,11,0,7);ctx.fill();D.text(ctx,it.k==='p'?'P':'S',it.x,it.y+1,13,'#fff')});
    parts.forEach(p=>{ctx.globalAlpha=1-p.t/.6;ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4)});ctx.globalAlpha=1;
    if(!done&&!(ship.inv>0&&Math.floor(t*14)%2)){const x=ship.x,y=ship.y;ctx.fillStyle='#f7f7f7';ctx.beginPath();ctx.moveTo(x,y-22);ctx.lineTo(x+18,y+16);ctx.lineTo(x,y+8);ctx.lineTo(x-18,y+16);ctx.fill();ctx.fillStyle='#6cb6ff';ctx.beginPath();ctx.moveTo(x,y-12);ctx.lineTo(x+5,y+2);ctx.lineTo(x-5,y+2);ctx.fill();ctx.fillStyle=Math.floor(t*20)%2?'#e9821c':'#ffd34d';ctx.beginPath();ctx.moveTo(x-6,y+12);ctx.lineTo(x,y+24);ctx.lineTo(x+6,y+12);ctx.fill();
      if(ship.sh){ctx.strokeStyle='rgba(63,165,106,.8)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,28,0,7);ctx.stroke()}}
    ctx.restore();api.hud(`<span>スコア <b>${TC2.fmt(score)}</b></span><span>ウェーブ <b>${wave}</b></span><span>ライフ <b>${'●'.repeat(Math.max(0,ship.hp))}</b></span>`)});
  api.tpad({dpad:false,btns:[]});
  api.hints([['dir','移動'],['a','ショット（長押し）'],['start','ポーズ']]);
  return {};
}};
})();
