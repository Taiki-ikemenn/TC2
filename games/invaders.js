/* スペースディフェンダー（インベーダー風） */
(function(){
const D=TC2.draw;
TC2.games.invaders={help:'横に並んで少しずつおりてくる敵をうちおとします。敵が地面まで来るか、3回当たるとおしまい。バリアのうしろにかくれよう。<br>{dir} 左右で移動　{a} でショット（同時に2発まで）。タッチは左右ドラッグで移動、自動で撃ちます。',
create(api){
  const C=api.canvas(),ctx=C.ctx;const AW=560,AH=640;let ship={x:AW/2,hp:3,inv:0},shots=[],eb=[],en=[],dirx=1,stepT=0,wave=0,score=0,done=false,shields=[],ufo=null,touchX=null;
  function newWave(){wave++;en=[];for(let r=0;r<5;r++)for(let c=0;c<9;c++)en.push({x:60+c*48,y:70+r*40+Math.min(wave-1,4)*12,k:r<1?2:r<3?1:0,a:true});dirx=1;
    shields=[];for(let s=0;s<4;s++)for(let y=0;y<3;y++)for(let x=0;x<6;x++)if(!(y===2&&x>1&&x<4))shields.push({x:70+s*130+x*10,y:AH-150+y*10,hp:2})}
  newWave();
  let geo={x0:0,s:1};C.cv.addEventListener('pointerdown',e=>{touchX=e.clientX});C.cv.addEventListener('pointermove',e=>{if(touchX==null)return;const r=C.cv.getBoundingClientRect();ship.x=(e.clientX-r.left-geo.x0)/geo.s});C.cv.addEventListener('pointerup',()=>touchX=null);
  let auto=0;function shoot(){if(done||shots.length>=2)return;shots.push({x:ship.x,y:AH-60});TC2.tone(1100,.04,'square',.05,0,600)}
  api.loop((dt,t)=>{if(!done&&dt){ship.x+=api.axis().x*300*dt;ship.x=Math.max(20,Math.min(AW-20,ship.x));if(ship.inv>0)ship.inv-=dt;
      if(TC2.dev==='touch'){auto-=dt;if(auto<=0){auto=.35;shoot()}}
      shots.forEach(s=>s.y-=520*dt);
      const alive=en.filter(e=>e.a);const spd=Math.max(.06,.7-(45-alive.length)*.014-wave*.04);stepT+=dt;
      if(stepT>spd){stepT=0;let edge=false;alive.forEach(e=>{e.x+=dirx*10;if(e.x<24||e.x>AW-24)edge=true});if(edge){dirx*=-1;alive.forEach(e=>e.y+=16)}TC2.tone(110+(Math.floor(t*4)%4)*10,.05,'square',.04)}
      if(alive.length&&Math.random()<dt*(1+wave*.4)){const s=alive[Math.random()*alive.length|0];eb.push({x:s.x,y:s.y+12})}
      eb.forEach(b=>b.y+=240*dt);
      if(!ufo&&Math.random()<dt*.05)ufo={x:-40,d:1};if(ufo){ufo.x+=ufo.d*120*dt;if(ufo.x>AW+40)ufo=null}
      for(const s of shots){for(const e of alive)if(Math.abs(s.x-e.x)<16&&Math.abs(s.y-e.y)<12){e.a=false;s.y=-99;score+=[10,20,30][e.k];TC2.noise(.08,.1,0,1500);break}
        if(ufo&&Math.abs(s.x-ufo.x)<22&&Math.abs(s.y-40)<12){score+=150;ufo=null;s.y=-99;TC2.sfx('coin');api.trophy('ufo','UFOをうちおとした')}
        for(const sh of shields)if(sh.hp>0&&Math.abs(s.x-sh.x-5)<6&&Math.abs(s.y-sh.y-5)<8){sh.hp--;s.y=-99;break}}
      for(const b of eb){for(const sh of shields)if(sh.hp>0&&Math.abs(b.x-sh.x-5)<6&&Math.abs(b.y-sh.y-5)<8){sh.hp--;b.y=AH+99;break}
        if(Math.abs(b.x-ship.x)<18&&Math.abs(b.y-(AH-50))<12&&ship.inv<=0){b.y=AH+99;ship.hp--;ship.inv=1.5;TC2.sfx('boom')}}
      shots=shots.filter(s=>s.y>-20);eb=eb.filter(b=>b.y<AH+20);
      if(!alive.length){TC2.sfx('win');api.msg(`ウェーブ ${wave+1}`,1200);if(wave===3)api.trophy('w3','ウェーブ3突破');newWave()}
      if(ship.hp<=0||alive.some(e=>e.y>AH-80)){done=true;TC2.sfx('lose');const nb=api.best(score,'high');TC2.addCoins(Math.min(60,Math.floor(score/100)),'スペースディフェンダー');if(wave>=3)api.win();api.after(700,()=>api.result({title:'ゲームオーバー',win:null,lines:[['スコア',TC2.fmt(score)+(nb?'（ベスト）':'')],['ウェーブ',wave]]}))}}
    const w=C.w,h=C.h,R=TC2.rem();ctx.clearRect(0,0,w,h);ctx.fillStyle='#10142a';ctx.fillRect(0,0,w,h);const s=Math.min(w/AW,(h-5*R)/AH);const x0=(w-AW*s)/2,y0=4.5*R+(h-5*R-AH*s)/2;geo={x0,s};
    ctx.save();ctx.translate(x0,y0);ctx.scale(s,s);ctx.fillStyle='#161c3a';ctx.fillRect(0,0,AW,AH);
    en.forEach(e=>{if(!e.a)return;const fr=Math.floor(t*2)%2;ctx.fillStyle=['#4fb3e8','#9b6fd6','#e2493f'][e.k];ctx.fillRect(e.x-14,e.y-8,28,14);ctx.fillRect(e.x-(fr?18:10),e.y+4,6,6);ctx.fillRect(e.x+(fr?12:4),e.y+4,6,6);ctx.fillStyle='#10142a';ctx.fillRect(e.x-8,e.y-4,5,5);ctx.fillRect(e.x+3,e.y-4,5,5)});
    if(ufo){ctx.fillStyle='#f5c23b';ctx.beginPath();ctx.ellipse(ufo.x,40,22,8,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(ufo.x,34,10,7,0,Math.PI,0);ctx.fill()}
    shields.forEach(sh=>{if(sh.hp<=0)return;ctx.fillStyle=sh.hp>1?'#3fa56a':'#2a6e48';ctx.fillRect(sh.x,sh.y,10,10)});
    ctx.fillStyle='#ffd34d';shots.forEach(sh=>ctx.fillRect(sh.x-2,sh.y-8,4,12));ctx.fillStyle='#ff8a80';eb.forEach(b=>ctx.fillRect(b.x-2,b.y-6,4,10));
    if(!(ship.inv>0&&Math.floor(t*12)%2)){ctx.fillStyle='#f4f1ea';ctx.fillRect(ship.x-18,AH-50,36,12);ctx.fillRect(ship.x-4,AH-60,8,10)}
    ctx.fillStyle='#3a4370';ctx.fillRect(0,AH-30,AW,2);ctx.restore();
    api.hud(`<span>スコア <b>${TC2.fmt(score)}</b></span><span>ウェーブ <b>${wave}</b></span><span>ライフ <b>${'●'.repeat(Math.max(0,ship.hp))}</b></span>`)});
  api.hints([['dir','左右で移動'],['a','ショット'],['start','ポーズ']]);
  return {onBtn(k){if(k==='a')shoot()}};
}};
})();
